import { applyOps, clearSent, readOutbox } from './outbox'

const PAGE = 1000

function check({ data, error }) {
  if (error) throw error
  return data
}

const chunks = (list, size) =>
  Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size))

export async function push(db) {
  const ops = readOutbox()
  const upserts = [], deletes = [], water = []
  for (const [key, value] of Object.entries(ops)) {
    if (key.startsWith('w:')) water.push({ day: key.slice(2), ml: Math.min(50000, Math.round(value)) })
    if (key.startsWith('e:')) {
      if (value.data) upserts.push({ id: key.slice(2), day: value.day, data: value.data })
      else deletes.push(key.slice(2))
    }
  }
  for (const rows of chunks(upserts, 500)) check(await db.from('food_entries').upsert(rows, { onConflict: 'user_id,id' }))
  for (const ids of chunks(deletes, 100))  check(await db.from('food_entries').delete().in('id', ids))
  for (const rows of chunks(water, 500))   check(await db.from('water_days').upsert(rows, { onConflict: 'user_id,day' }))
  if (ops.p) check(await db.from('profiles').upsert({ data: ops.p }, { onConflict: 'user_id' }))
  clearSent(ops)
}

async function selectAll(db, table, columns, order) {
  const rows = []
  for (let from = 0; ; from += PAGE) {
    let query = db.from(table).select(columns)
    for (const column of order) query = query.order(column)
    const page = check(await query.range(from, from + PAGE - 1))
    rows.push(...page)
    if (page.length < PAGE) return rows
  }
}

export async function pull(db) {
  const [entries, water, profiles] = await Promise.all([
    selectAll(db, 'food_entries', 'id,day,data', ['day', 'id']),
    selectAll(db, 'water_days', 'day,ml', ['day']),
    db.from('profiles').select('data').then(check),
  ])
  const log = {}
  const at = day => (log[day] ||= { entries: [], water: 0 })
  for (const row of entries) at(row.day).entries.push(row.data)
  for (const row of water) at(row.day).water = row.ml
  return { log, profile: profiles[0]?.data || null }
}

/** Sube lo pendiente y devuelve el estado de la nube más lo cambiado mientras tanto. */
export async function syncOnce(db) {
  await push(db)
  const remote  = await pull(db)
  const pending = readOutbox()
  return { log: applyOps(remote.log, pending), profile: pending.p || remote.profile }
}
