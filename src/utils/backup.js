// Copia de seguridad en un archivo JSON: diario completo + perfil
const MEALS = ['Desayuno', 'Almuerzo', 'Cena', 'Snacks']
const INVALID = 'Este archivo no es una copia válida de Kiloplato.'

const num = v => (Number.isFinite(Number(v)) ? Math.max(0, Number(v)) : 0)
const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v)

export function createBackup(log, profile) {
  return JSON.stringify(
    { app: 'nutrilog', version: 1, exportedAt: new Date().toISOString(), profile, log },
    null, 2
  )
}

function cleanEntry(e) {
  if (!isObject(e) || !e.name || e.id == null) return null
  return {
    id: e.id, name: String(e.name), brand: String(e.brand || ''),
    qty: num(e.qty), meal: MEALS.includes(e.meal) ? e.meal : 'Snacks',
    kcal: num(e.kcal), protein: num(e.protein), carbs: num(e.carbs),
    fat: num(e.fat), fiber: num(e.fiber), salt: num(e.salt),
  }
}

function cleanProfile(p) {
  if (!isObject(p) || !num(p.age) || !num(p.weight) || !num(p.height)) return null
  return {
    name: String(p.name || ''), age: num(p.age), weight: num(p.weight), height: num(p.height),
    gender: p.gender === 'female' ? 'female' : 'male', goal: String(p.goal || 'maintain'),
  }
}

/** Valida el contenido del archivo. Lanza un error si no es una copia de Kiloplato. */
export function parseBackup(text) {
  let data
  try { data = JSON.parse(text) } catch { throw new Error(INVALID) }
  if (!isObject(data) || data.app !== 'nutrilog' || !isObject(data.log)) throw new Error(INVALID)
  if (data.version !== 1) throw new Error('La copia es de una versión más nueva de Kiloplato.')

  const log = {}
  for (const [day, value] of Object.entries(data.log)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) continue
    const entries = Array.isArray(value) ? value : value?.entries
    log[day] = {
      entries: (Array.isArray(entries) ? entries : []).map(cleanEntry).filter(Boolean),
      water: num(value?.water),
    }
  }
  return { log, profile: cleanProfile(data.profile) }
}

/** Une dos diarios sin borrar ni duplicar nada. `added` = comidas nuevas. */
export function mergeLogs(current, imported) {
  const log = { ...current }
  let added = 0
  for (const [day, data] of Object.entries(imported)) {
    const mine    = current[day]
    const entries = Array.isArray(mine) ? mine : mine?.entries || []
    const ids     = new Set(entries.map(e => e.id))
    const news    = data.entries.filter(e => !ids.has(e.id))
    added += news.length
    log[day] = { entries: [...entries, ...news], water: Math.max(mine?.water || 0, data.water) }
  }
  return { log, added }
}
