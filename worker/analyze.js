import { SUPABASE_URL, SUPABASE_KEY } from '../src/config.js'
import { toResult } from './result.js'

const MODEL = '@cf/google/gemma-4-26b-a4b-it'
const MAX_BASE64 = 4_000_000
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

// Pedir gramos por alimento acierta más que pedir una ración total
const PROMPT = `Eres nutricionista. Mira la foto y estima lo que hay en el plato.
Trabaja por partes: identifica cada alimento visible y calcula cuántos gramos hay de cada uno por el espacio que ocupa y su grosor. Un plato llano mide unos 26 cm. No uses cantidades redondas por defecto: una ración ligera puede pesar 120 g y un plato lleno 450 g.
Después da las calorías y nutrientes de esa cantidad de cada alimento, ya cocinado y contando el aceite, la salsa o el queso que se vea.
Responde SOLO con un JSON válido, sin markdown, con esta forma:
{"detected": true si hay comida o false si no, "dish": "nombre corto del plato en español", "confidence": "alta", "media" o "baja", "items": [{"name": "alimento", "grams": número, "kcal": número, "protein": número, "carbs": número, "fat": número, "fiber": número, "salt": número}]}
Los nutrientes van en gramos para la cantidad de ese alimento, no por 100 g. "salt" es sal total, no sodio.`

const n = { type: 'number' }
const SCHEMA = {
  type: 'object',
  required: ['detected', 'dish', 'confidence', 'items'],
  properties: {
    detected: { type: 'boolean' },
    dish: { type: 'string' },
    confidence: { type: 'string', enum: ['alta', 'media', 'baja'] },
    items: {
      type: 'array',
      items: {
        type: 'object',
        required: ['name', 'grams', 'kcal', 'protein', 'carbs', 'fat', 'fiber', 'salt'],
        properties: { name: { type: 'string' }, grams: n, kcal: n, protein: n, carbs: n, fat: n, fiber: n, salt: n },
      },
    },
  },
}

const fail = (status, error) => Response.json({ error }, { status })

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

export async function askAI(ai, mimeType, image) {
  const out = await ai.run(MODEL, {
    max_tokens: 2000,
    temperature: 0.1,
    chat_template_kwargs: { enable_thinking: false },
    response_format: { type: 'json_schema', json_schema: { name: 'plato', schema: SCHEMA, strict: true } },
    messages: [{ role: 'user', content: [
      { type: 'text', text: PROMPT },
      { type: 'image_url', image_url: { url: `data:${mimeType};base64,${image}` } },
    ] }],
  }, { signal: AbortSignal.timeout(25_000) })
  return toResult(out.choices?.[0]?.message?.content ?? out.response)
}

export async function analyze(request, ai) {
  let body
  try { body = await request.json() } catch { return fail(400, 'Petición no válida.') }
  const { image, mimeType } = body || {}
  if (typeof image !== 'string' || !image || !IMAGE_TYPES.includes(mimeType)) return fail(400, 'Imagen no válida.')
  if (image.length > MAX_BASE64) return fail(413, 'La foto pesa demasiado.')

  try {
    const denied = await checkUser(request)
    if (denied) return denied
    return Response.json(await askAI(ai, mimeType, image))
  } catch (err) {
    console.error('analyze', err?.name, err?.message)
    // 4006/3036: se ha gastado la cuota gratuita del día. 3040: no hay sitio en este momento.
    if (/\b(4006|3036)\b|daily free allocation/i.test(err?.message)) return fail(429, 'Hoy ya no quedan análisis gratuitos. Vuelve a probar mañana o busca el alimento.')
    if (/\b3040\b|capacity/i.test(err?.message)) return fail(503, 'La IA está saturada ahora mismo. Prueba otra vez en un momento.')
    return fail(502, 'La IA no ha respondido bien. Prueba otra vez.')
  }
}
