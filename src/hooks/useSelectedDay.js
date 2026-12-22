import { useState, useEffect } from 'react'
import { todayInSpain, defaultDay, isLateNight } from '../utils/dates'

/**
 * Día en el que se está apuntando. Por defecto es hoy (o ayer de madrugada).
 * La elección manual caduca cuando cambia el día propuesto, para no seguir
 * apuntando en un día antiguo si la app se queda abierta.
 */
export function useSelectedDay() {
  const [now, setNow]   = useState(() => new Date())
  const [pick, setPick] = useState(null)

  useEffect(() => {
    const refresh = () => setNow(new Date())
    const timer = setInterval(refresh, 30000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  const today    = todayInSpain(now)
  const proposed = defaultDay(now)
  const period   = `${today}|${proposed}`
  const day      = pick?.period === period ? pick.day : proposed

  function setDay(newDay) {
    if (newDay && newDay <= today) setPick({ day: newDay, period })
  }

  return { day, setDay, today, lateNight: isLateNight(now) }
}
