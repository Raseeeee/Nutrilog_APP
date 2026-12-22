import { shiftDay, dayLabel } from '../utils/dates'

const ARROW = 'w-8 h-8 rounded-lg border border-[#E0DED6] bg-white flex items-center justify-center text-[#888780] hover:bg-[#EAF3DE] active:scale-95 transition-all disabled:opacity-30'

export default function DayPicker({ day, today, lateNight, onChange }) {
  const yesterday = shiftDay(today, -1)

  return (
    <div className="mb-3">
      <div className="flex items-center justify-between gap-2">
        <button onClick={() => onChange(shiftDay(day, -1))} aria-label="Día anterior" className={ARROW}>‹</button>

        {/* El selector de fecha nativo, invisible, ocupa toda la etiqueta */}
        <div className="relative flex-1 text-center bg-white border border-[#E0DED6] rounded-lg py-1.5 focus-within:border-[#639922]">
          <span className="text-sm font-medium text-[#1C1C1A]">📆 {dayLabel(day, today)}</span>
          <input type="date" value={day} max={today} aria-label="Elegir día"
            onChange={e => onChange(e.target.value)}
            onClick={e => { try { e.currentTarget.showPicker?.() } catch { /* se abre de forma nativa */ } }}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
        </div>

        <button onClick={() => onChange(shiftDay(day, 1))} disabled={day >= today} aria-label="Día siguiente" className={ARROW}>›</button>
      </div>

      {day !== today && (
        <div className="flex items-center justify-between gap-2 mt-2 bg-[#FAEEDA] border border-[#FAC775] rounded-lg px-3 py-1.5 text-xs text-[#633806]">
          <span>
            {lateNight && day === yesterday
              ? 'Es de madrugada: se apunta en ayer.'
              : 'Estás apuntando en otro día.'}
          </span>
          <button onClick={() => onChange(today)} className="font-medium underline shrink-0">Cambiar a hoy</button>
        </div>
      )}
    </div>
  )
}
