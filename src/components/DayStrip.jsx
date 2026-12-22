import { useEffect, useRef } from 'react'
import { shiftDay } from '../utils/dates'

const weekday = day => new Date(`${day}T12:00:00Z`).toLocaleDateString('es-ES', { timeZone: 'UTC', weekday: 'narrow' })
const fullDay = day => new Date(`${day}T12:00:00Z`).toLocaleDateString('es-ES', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' })

/** Últimas cuatro semanas, deslizando con el dedo. Para días más antiguos está el calendario. */
export default function DayStrip({ day, today, log, onChange }) {
  const boxRef = useRef()
  const last = day < shiftDay(today, -27) ? shiftDay(day, 3) : today
  const days = Array.from({ length: 28 }, (_, i) => shiftDay(last, i - 27))

  useEffect(() => {
    const box = boxRef.current
    const el = box?.querySelector('[aria-pressed="true"]')
    if (el) box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2 })
  }, [day, last])

  return (
    <div ref={boxRef} className="scroller relative flex overflow-x-auto -mx-4 px-3 mb-3">
      {days.map(d => {
        const data = log[d]
        const used = (Array.isArray(data) ? data : data?.entries || []).length > 0
        const on = d === day
        return (
          <button key={d} onClick={() => onChange(d)} aria-pressed={on} aria-label={fullDay(d)}
            className="shrink-0 w-[14.28%] flex flex-col items-center gap-1 py-1 active:scale-95 transition">
            <span className="text-[12px] font-medium text-muted uppercase">{weekday(d)}</span>
            <span className={`w-10 h-10 rounded-full flex items-center justify-center text-[17px] font-semibold tabular-nums ${on ? 'bg-brand text-onbrand' : d === today ? 'text-brand' : ''}`}>
              {Number(d.slice(8))}
            </span>
            <span className={`w-1.5 h-1.5 rounded-full ${used ? 'bg-brand' : ''}`} />
          </button>
        )
      })}
    </div>
  )
}
