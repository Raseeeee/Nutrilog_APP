// Servidor de análisis de fotos (Cloudflare Workers AI). No hay claves: usa la IA de la propia cuenta.
// La app llama a /api/analyze y Vercel lo reenvía aquí (vercel.json).
import { analyze } from './analyze.js'

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    if (pathname !== '/api/analyze') return Response.json({ error: 'No existe.' }, { status: 404 })
    if (request.method !== 'POST') return Response.json({ error: 'Método no permitido.' }, { status: 405 })
    return analyze(request, env.AI)
  },
}
