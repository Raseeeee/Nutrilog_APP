/**
 * Cambios hechos en este dispositivo que aún no están en la nube.
 * Claves: 'e:<id>' comida ({ day, data }, o data null si se borró),
 *         'w:<día>' agua en ml, 'p' perfil.
 */
const OUTBOX_KEY = 'nutrilog_outbox_v1'
const OWNER_KEY  = 'nutrilog_owner_v1'
const GUEST_KEY  = 'nutrilog_guest_v1'
export const QUEUED_EVENT = 'nutrilog:queued'

// Usuario al que pertenecen los datos de este dispositivo
export const getOwner = () => localStorage.getItem(OWNER_KEY)
export const setOwner = id => localStorage.setItem(OWNER_KEY, id)

// Quien eligió "Continuar como invitado" en este dispositivo
export const isGuest  = () => localStorage.getItem(GUEST_KEY) === '1'
export const setGuest = on => (on ? localStorage.setItem(GUEST_KEY, '1') : localStorage.removeItem(GUEST_KEY))

export function readOutbox() {
  try { return JSON.parse(localStorage.getItem(OUTBOX_KEY) || '{}') }
  catch { return {} }
}

const writeOutbox = ops => localStorage.setItem(OUTBOX_KEY, JSON.stringify(ops))

export function queue(ops) {
  // Sin cuenta no se guarda nada: al entrar por primera vez se sube el diario entero
  if (!getOwner() || !Object.keys(ops).length) return
  writeOutbox({ ...readOutbox(), ...ops })
  window.dispatchEvent(new Event(QUEUED_EVENT))
}

// Quita lo ya subido, salvo lo que haya vuelto a cambiar mientras tanto
export function clearSent(sent) {
  const now = readOutbox()
  for (const key of Object.keys(sent)) {
    if (JSON.stringify(now[key]) === JSON.stringify(sent[key])) delete now[key]
  }
  writeOutbox(now)
}

export function clearOwner() {
  localStorage.removeItem(OUTBOX_KEY)
  localStorage.removeItem(OWNER_KEY)
}

// Operaciones necesarias para pasar de un diario a otro que solo añade cosas
export function diffOps(before, after) {
  const ops = {}
  for (const [day, data] of Object.entries(after)) {
    const old     = before[day]
    const entries = Array.isArray(data) ? data : data.entries || []
    const known   = new Set((Array.isArray(old) ? old : old?.entries || []).map(e => String(e.id)))
    for (const e of entries) if (!known.has(String(e.id))) ops[`e:${e.id}`] = { day, data: e }
    if ((data.water || 0) !== (old?.water || 0)) ops[`w:${day}`] = data.water || 0
  }
  return ops
}

export function applyOps(log, ops) {
  const next = Object.fromEntries(
    Object.entries(log).map(([day, d]) => [day, { entries: [...d.entries], water: d.water }])
  )
  const at = day => (next[day] ||= { entries: [], water: 0 })
  for (const [key, value] of Object.entries(ops)) {
    if (key.startsWith('w:')) at(key.slice(2)).water = value
    if (key.startsWith('e:')) {
      for (const d of Object.values(next)) d.entries = d.entries.filter(e => String(e.id) !== key.slice(2))
      if (value.data) at(value.day).entries.push(value.data)
    }
  }
  return next
}
