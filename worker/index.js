// Entrada para Cloudflare Workers. Reutiliza la misma función que Vercel;
// los ficheros de la web los sirve Cloudflare directamente desde dist/.
import { POST } from '../api/analyze.js'

export default {
  async fetch(request) {
    const { pathname } = new URL(request.url)
    if (pathname !== '/api/analyze') return Response.json({ error: 'No existe.' }, { status: 404 })
    if (request.method !== 'POST') return Response.json({ error: 'Método no permitido.' }, { status: 405 })
    return POST(request)
  },
}
