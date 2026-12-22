// Permiso para enviar fotos a Google Gemini
const KEY = 'nutrilog_ai_consent_v1'
export const hasAiConsent = () => localStorage.getItem(KEY) === '1'
export const setAiConsent = on => (on ? localStorage.setItem(KEY, '1') : localStorage.removeItem(KEY))
