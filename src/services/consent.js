// Permiso para enviar fotos a la IA de Cloudflare. Si cambia el proveedor, cambia la versión para volver a preguntar
const KEY = 'nutrilog_ai_consent_v2'
export const hasAiConsent = () => localStorage.getItem(KEY) === '1'
export const setAiConsent = on => (on ? localStorage.setItem(KEY, '1') : localStorage.removeItem(KEY))
