// Los días del diario van siempre con la hora de España (península),
// esté donde esté el móvil. Un día se representa como 'AAAA-MM-DD'.
const TIME_ZONE = 'Europe/Madrid'

// Antes de esta hora se propone el día anterior (cenas tardías)
const LATE_NIGHT_END_HOUR = 4

const formatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', hourCycle: 'h23',
})

function partsInSpain(date) {
  return Object.fromEntries(formatter.formatToParts(date).map(p => [p.type, p.value]))
}

export function todayInSpain(now = new Date()) {
  const { year, month, day } = partsInSpain(now)
  return `${year}-${month}-${day}`
}

export function isLateNight(now = new Date()) {
  return Number(partsInSpain(now).hour) < LATE_NIGHT_END_HOUR
}

export function shiftDay(day, amount) {
  // Mediodía UTC: sumar días nunca se ve afectado por los cambios de hora
  const d = new Date(`${day}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + amount)
  return d.toISOString().slice(0, 10)
}

// Día que se propone por defecto al apuntar
export function defaultDay(now = new Date()) {
  const today = todayInSpain(now)
  return isLateNight(now) ? shiftDay(today, -1) : today
}

export function dayLabel(day, today = todayInSpain()) {
  const text = new Date(`${day}T12:00:00Z`).toLocaleDateString('es-ES', {
    timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short',
  })
  if (day === today) return `Hoy · ${text}`
  if (day === shiftDay(today, -1)) return `Ayer · ${text}`
  return text
}
