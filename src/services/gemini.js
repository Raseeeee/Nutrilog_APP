import { supabase } from './supabase'

const MAX_SIDE = 1280

/** Analiza una foto de comida. La clave de Gemini vive en el servidor (api/analyze.js). */
export async function analyzeImageWithGemini(imageFile) {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) throw new Error('Entra con tu cuenta para analizar fotos.')
  const image = await toSmallJpeg(imageFile)

  let res
  try {
    res = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify({ image, mimeType: 'image/jpeg' }),
    })
  } catch {
    throw new Error('Sin conexión. Comprueba internet y prueba otra vez.')
  }

  const data = await res.json().catch(() => null)
  if (!res.ok || !data) throw new Error(data?.error || 'No se pudo analizar la foto. Prueba otra vez.')
  return data
}

// Reduce la foto antes de enviarla: las del móvil superan el límite del servidor
async function toSmallJpeg(file) {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const scale  = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width  = Math.max(1, Math.round(img.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale))
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/jpeg', 0.85).split(',')[1]
  } catch {
    throw new Error('No se pudo leer esa imagen. Prueba con otra foto.')
  } finally {
    URL.revokeObjectURL(url)
  }
}
