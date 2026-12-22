// Función de servidor (Vercel): es la única que conoce la clave de Gemini.
// El navegador envía la foto aquí y nunca ve la clave.
import { SUPABASE_URL, SUPABASE_KEY } from '../src/config.js'

const MODEL = 'gemini-3.5-flash-lite'
const MAX_BASE64 = 4_000_000
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

const PROMPT = `Analiza esta imagen de comida y responde SOLO con un JSON válido, sin markdown ni explicaciones adicionales.
Formato exacto requerido:
{
  "detected": true,
  "dish": "nombre del plato",
  "ingredients": ["ingrediente1"],
  "estimatedPer100g": { "kcal": 0, "protein": 0, "carbs": 0, "fat": 0, "fiber": 0, "salt": 0 },
  "portionGrams": 200,
  "confidence": "alta",
  "notes": ""
}
Todos los valores de estimatedPer100g son números por cada 100 g de plato: kcal en kilocalorías y el resto en gramos.
"fiber" es la fibra alimentaria y "salt" es la sal total (no el sodio), contando la que suele llevar ese plato ya cocinado. Estímalas siempre; usa 0 solo si el alimento de verdad no tiene.`

const fail = (status, error) => Response.json({ error }, { status })
const num = v => (Number.isFinite(Number(v)) ? Math.max(0, Number(v)) : 0)

function callGemini(key, mimeType, image) {
  return fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      contents: [{ parts: [{ text: PROMPT }, { inline_data: { mime_type: mimeType, data: image } }] }],
      generationConfig: { responseMimeType: 'application/json' },
    }),
    signal: AbortSignal.timeout(25_000),
  })
}

// Comprueba la sesión y gasta uno de los análisis diarios del usuario
async function checkUser(request) {
  const auth = request.headers.get('authorization') || ''
  if (!/^Bearer \S+$/.test(auth)) return fail(401, 'Entra con tu cuenta para analizar fotos.')
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/consume_scan`, {
    method: 'POST',
    headers: { apikey: SUPABASE_KEY, Authorization: auth, 'Content-Type': 'application/json' },
    body: '{}',
    signal: AbortSignal.timeout(8_000),
  })
  if (res.status === 401 || res.status === 403) return fail(401, 'Tu sesión ha caducado. Vuelve a entrar.')
  if (!res.ok) { console.error('consume_scan', res.status); return fail(502, 'No se ha podido comprobar tu cuenta.') }
  return (await res.json()) === true ? null : fail(429, 'Has llegado al límite de 50 fotos por hoy.')
}

export async function POST(request) {
  const key = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY
  if (!key) return fail(500, 'El escáner no está configurado.')

  let body
  try { body = await request.json() } catch { return fail(400, 'Petición no válida.') }
  const { image, mimeType } = body || {}
  if (typeof image !== 'string' || !image || !IMAGE_TYPES.includes(mimeType)) return fail(400, 'Imagen no válida.')
  if (image.length > MAX_BASE64) return fail(413, 'La foto pesa demasiado.')

  try {
    const denied = await checkUser(request)
    if (denied) return denied

    let res = await callGemini(key, mimeType, image)
    if (res.status === 503) {
      await new Promise(r => setTimeout(r, 1500))
      res = await callGemini(key, mimeType, image)
    }
    if (!res.ok) {
      console.error('Gemini', res.status, (await res.text()).slice(0, 500))
      if (res.status === 503) return fail(503, 'La IA está saturada ahora mismo. Prueba otra vez en un momento.')
      if (res.status === 429) return fail(429, 'Se ha alcanzado el límite de análisis. Prueba más tarde.')
      return fail(502, 'La IA no ha podido analizar la foto.')
    }

    // Gemini puede partir la respuesta en varios trozos: hay que unirlos todos
    const data = await res.json()
    const parts = data?.candidates?.[0]?.content?.parts || []
    const result = JSON.parse(parts.filter(p => !p.thought).map(p => p.text || '').join(''))
    const per100 = result.estimatedPer100g || {}
    return Response.json({
      detected: result.detected === true,
      dish: String(result.dish || 'Plato'),
      portionGrams: Math.round(num(result.portionGrams)) || 100,
      confidence: String(result.confidence || 'media'),
      notes: String(result.notes || ''),
      estimatedPer100g: Object.fromEntries(
        ['kcal', 'protein', 'carbs', 'fat', 'fiber', 'salt'].map(k => [k, num(per100[k])])
      ),
    })
  } catch (err) {
    console.error('analyze', err?.name, err?.message)
    return fail(502, 'La IA no ha respondido bien. Prueba otra vez.')
  }
}
