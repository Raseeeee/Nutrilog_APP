import { BASIC_FOODS } from '../data/basicFoods'

const PRODUCT_API = 'https://world.openfoodfacts.org/api/v2/product'
const SEARCH_API = 'https://search.openfoodfacts.org/search'
const FIELDS = 'code,product_name,product_name_es,generic_name_es,brands,quantity,nutriments,image_front_small_url'
const SPAIN = 'countries:"en:spain"'

export const plain = (text) =>
  String(text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

const STOPWORDS = new Set(['de', 'del', 'la', 'el', 'los', 'las', 'con', 'sin', 'en', 'al', 'a', 'y', 'o', 'un', 'una', 'and', 'or', 'not'])
const tokens = (text) => plain(text).split(/[^a-z0-9]+/).filter(t => t && !STOPWORDS.has(t))
const singular = (word) => word.length > 4 ? word.replace(/(es|s)$/, '') : word.replace(/s$/, '')

// Todas las palabras buscadas deben ser el comienzo de alguna palabra del texto
const matches = (wanted, text) => {
  const words = tokens(text)
  return wanted.every(t => words.some(w => w.startsWith(singular(t))))
}

async function getJson(url) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 10000)
  try {
    const res = await fetch(url, { signal: controller.signal })
    if (res.status === 404) return null
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } catch {
    throw new Error('No se ha podido consultar la base de datos de productos. Comprueba tu conexión e inténtalo de nuevo.')
  } finally {
    clearTimeout(timer)
  }
}

// Fichas a las que les falta un dato o cuyas calorías no cuadran con sus macros
function looksWrong(n, kcal) {
  const macros = ['proteins_100g', 'carbohydrates_100g', 'fat_100g'].map(k => n[k])
  if (macros.some(v => v === undefined || v === null || v === '')) return true
  const [protein, carbs, fat] = macros.map(Number)
  const extra = 2 * (Number(n.fiber_100g) || 0) + 7 * (Number(n.alcohol_100g) || 0)
  return Math.abs(kcal - (4 * protein + 4 * carbs + 9 * fat + extra)) > Math.max(20, kcal * 0.2)
}

function parseProduct(p) {
  const n = p.nutriments || {}
  const num = (key) => Number(n[key]) || 0
  const energy = n['energy-kcal_100g'] ?? (n['energy-kj_100g'] ?? n['energy_100g']) / 4.184
  const brands = Array.isArray(p.brands) ? p.brands : String(p.brands || '').split(',')
  return {
    id:       p.code,
    name:     p.product_name_es || p.product_name || p.generic_name_es || 'Producto sin nombre',
    brand:    [...new Set(brands.map(b => b.replace(/^\w\w:/, '').trim()).filter(Boolean))].slice(0, 2).join(', '),
    quantity: p.quantity || '',
    imageUrl: p.image_front_small_url || null,
    // Muchos productos los suben sin la tabla nutricional: eso no son 0 kcal
    hasNutrition: Number.isFinite(Number(energy)),
    doubtful: looksWrong(n, Number(energy) || 0),
    kcal:    Math.round(Number(energy) || 0),
    protein: num('proteins_100g'),
    carbs:   num('carbohydrates_100g'),
    fat:     num('fat_100g'),
    fiber:   num('fiber_100g'),
    salt:    num('salt_100g'),
  }
}

export function searchBasics(query, limit = 6) {
  const wanted = tokens(query)
  if (!wanted.length) return []
  return BASIC_FOODS
    .filter(([name, alias]) => matches(wanted, `${name} ${alias}`))
    .map(food => ({ food, first: tokens(food[0])[0].startsWith(singular(wanted[0])) ? 0 : 1 }))
    .sort((a, b) => a.first - b.first)
    .slice(0, limit)
    .map(({ food: [name, , kcal, protein, carbs, fat, fiber, salt] }) => ({
      id: `basic:${name}`, name, brand: '', basic: true, kcal, protein, carbs, fat, fiber, salt,
    }))
}

const query = async (q, extra) => {
  const params = new URLSearchParams({ q, langs: 'es', page_size: 40, fields: `${FIELDS},unique_scans_n`, ...extra })
  return (await getJson(`${SEARCH_API}?${params}`))?.hits || []
}

const MERCADONA = ['hacendado', 'mercadona']
const brandFilter = (word) => {
  const names = MERCADONA.includes(word) ? MERCADONA : [word]
  const variants = names.flatMap(w => [w, w[0].toUpperCase() + w.slice(1), w.toUpperCase()])
  return `(${variants.map(v => `brands:"xx:${v}"`).join(' OR ')})`
}

export async function searchFoods(text, limit = 20) {
  const wanted = tokens(text)
  if (!wanted.length) return []
  const words = text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(w => tokens(w).length)

  // El buscador no combina nombre y marca, así que se prueba cada palabra como marca
  const searches = [`${words.join(' ')} ${SPAIN}`]
  if (words.length > 1) {
    for (const [i, word] of words.entries()) {
      if (i > 3) break
      searches.push(`${words.filter((_, j) => j !== i).join(' ')} ${SPAIN} ${brandFilter(plain(word))}`)
    }
  } else {
    searches.push(`${SPAIN} ${brandFilter(plain(words[0]))}`)
  }

  const rank = (hits) => {
    const seen = new Set()
    return hits
      .filter(h => h.code && !seen.has(h.code) && seen.add(h.code))
      .map(h => ({ ...parseProduct(h), scans: h.unique_scans_n || 0 }))
      .filter(p => p.hasNutrition && p.name !== 'Producto sin nombre')
      .filter(p => matches(wanted.filter(t => !MERCADONA.includes(t)), `${p.name} ${p.brand}`))
      .sort((a, b) => a.doubtful - b.doubtful || b.scans - a.scans)
  }

  const settled = await Promise.allSettled([
    ...searches.map(q => query(q)),
    query(searches[0], { sort_by: '-popularity_key' }),
  ])
  if (settled.every(r => r.status === 'rejected')) throw settled[0].reason
  let found = rank(settled.flatMap(r => r.value || []))
  if (found.length < 5) {
    // Pocos en España: completar con productos de otros países
    const world = await query(words.join(' ')).catch(() => [])
    const codes = new Set(found.map(p => p.id))
    found = [...found, ...rank(world).filter(p => !codes.has(p.id))]
  }
  return found.slice(0, limit)
}

export async function getProductByBarcode(code) {
  const data = await getJson(`${PRODUCT_API}/${code}?lc=es&fields=${FIELDS}`)
  if (!data?.product || data.status === 0) return null
  return parseProduct({ ...data.product, code })
}
