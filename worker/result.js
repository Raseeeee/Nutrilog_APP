const NUTRIENTS = ['kcal', 'protein', 'carbs', 'fat', 'fiber', 'salt']
const num = v => (Number.isFinite(Number(v)) ? Math.max(0, Number(v)) : 0)

/** Suma los alimentos que ha visto la IA y los pasa a valores por 100 g. */
export function toResult(raw) {
  const data = typeof raw === 'string' ? JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1)) : raw
  const items = (Array.isArray(data?.items) ? data.items : []).filter(i => num(i?.grams) > 0)
  const total = key => items.reduce((sum, i) => sum + num(i[key]), 0)
  const grams = total('grams')
  if (data?.detected === true && !grams) throw new Error('Respuesta sin cantidades')
  return {
    detected: data?.detected === true,
    dish: String(data?.dish || 'Plato'),
    portionGrams: Math.round(grams),
    confidence: String(data?.confidence || 'media'),
    estimatedPer100g: Object.fromEntries(
      NUTRIENTS.map(k => [k, grams ? Math.round((total(k) / grams) * 1000) / 10 : 0])
    ),
  }
}
