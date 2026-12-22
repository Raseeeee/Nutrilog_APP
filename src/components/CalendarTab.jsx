import { useState } from 'react'
import { todayInSpain } from '../utils/dates'
import { MEALS } from '../utils/meals'
import Icon from './Icon'
import Screen from './Screen'
import Sheet from './Sheet'

const MONTHS = [
  'Enero','Febrero','Marzo','Abril','Mayo','Junio',
  'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'
]
const DAYS = ['L','M','X','J','V','S','D']

function getEntries(log, dateStr) {
  const d = log[dateStr]
  if (!d) return []
  return Array.isArray(d) ? d : (d.entries || [])
}

function getWater(log, dateStr) {
  const d = log[dateStr]
  if (!d || Array.isArray(d)) return 0
  return d.water || 0
}

function dayTotals(log, dateStr) {
  const entries = getEntries(log, dateStr)
  return entries.reduce(
    (a, e) => ({
      kcal:    a.kcal    + (e.kcal    || 0),
      protein: a.protein + (e.protein || 0),
      carbs:   a.carbs   + (e.carbs   || 0),
      fat:     a.fat     + (e.fat     || 0),
      fiber:   a.fiber   + (e.fiber   || 0),
      salt:    a.salt    + (e.salt    || 0),
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, salt: 0 }
  )
}

// 52340 → '52.340'
function formatKcal(n) {
  return Math.round(n).toLocaleString('es-ES', { useGrouping: 'always' })
}

function pad(n) { return String(n).padStart(2, '0') }
function dateStr(y, m, d) { return `${y}-${pad(m + 1)}-${pad(d)}` }

function kcalColor(kcal, goal) {
  if (!kcal || !goal) return null
  const pct = kcal / goal
  if (pct < 0.6)  return '#3B82C4'   // muy poco — azul
  if (pct < 0.9)  return '#D08A1E'   // bajo — naranja
  if (pct <= 1.05) return '#5E9E22'  // en objetivo — verde
  if (pct <= 1.2)  return '#E0673C'  // algo pasado — naranja-rojo
  return '#DC4545'                    // exceso — rojo
}

// ─── DayDetail ──────────────────────────────────────────────────────────────
function DayDetail({ dateStr, log, goals, onClose, onOpenDay }) {
  const entries = getEntries(log, dateStr)
  const water   = getWater(log, dateStr)
  const totals  = dayTotals(log, dateStr)
  const [y, m, d] = dateStr.split('-').map(Number)
  const items = [
    ['Proteína', totals.protein, 'text-protein'], ['Hidratos', totals.carbs, 'text-carbs'], ['Grasa', totals.fat, 'text-fat'],
    ['Fibra', totals.fiber, ''], ['Sal', totals.salt, ''],
  ]

  return (
    <Sheet title={`${d} de ${MONTHS[m - 1].toLowerCase()} de ${y}`} onClose={onClose}>
      {!entries.length ? (
        <p className="text-[16px] text-muted pb-4">No hay comidas apuntadas este día.</p>
      ) : (
        <>
          <div className="flex items-baseline justify-between mb-3">
            <span className="text-[34px] leading-none font-bold tabular-nums">{formatKcal(totals.kcal)} <span className="text-[17px] text-muted font-medium">kcal</span></span>
            {goals && <span className="text-[14px] text-muted tabular-nums">de {formatKcal(goals.kcal)}</span>}
          </div>
          <div className="grid grid-cols-5 text-center bg-fill rounded-2xl py-3 mb-4">
            {items.map(([label, value, color]) => (
              <div key={label}>
                <div className={`text-[15px] font-bold tabular-nums ${color}`}>{value.toLocaleString('es-ES', { maximumFractionDigits: label === 'Sal' ? 1 : 0 })} g</div>
                <div className="text-[11px] text-muted">{label}</div>
              </div>
            ))}
          </div>
          {MEALS.map(meal => {
            const list = entries.filter(e => e.meal === meal)
            return list.length > 0 && (
              <div key={meal} className="mb-4">
                <h3 className="text-[13px] font-medium text-muted mb-1">{meal}</h3>
                {list.map(e => (
                  <div key={e.id} className="flex gap-3 py-2.5 border-b border-line text-[16px]">
                    <span className="flex-1 min-w-0 truncate">{e.name} <span className="text-muted text-[14px]">{e.qty} g</span></span>
                    <span className="font-medium tabular-nums">{e.kcal}</span>
                  </div>
                ))}
              </div>
            )
          })}
        </>
      )}
      {water > 0 && <p className="flex items-center gap-2 text-[15px] text-muted mb-4"><Icon name="drop" size={18} className="text-water" />{water} ml de agua</p>}
      <button onClick={() => onOpenDay(dateStr)} className="btn-soft">Abrir en el diario</button>
    </Sheet>
  )
}

// ─── CalendarTab principal ───────────────────────────────────────────────────
export default function CalendarTab({ active, topSignal, log, goals, onOpenDay }) {
  const today = todayInSpain()
  const [thisYear, thisMonth] = [Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1]
  const [year,  setYear]  = useState(thisYear)
  const [month, setMonth] = useState(thisMonth)
  const [selectedDay, setSelectedDay] = useState(null)

  const g = goals || { kcal: 2000 }

  // Días del mes
  const firstDay = new Date(year, month, 1)
  const totalDays = new Date(year, month + 1, 0).getDate()
  // Lunes=0, así que ajustar (getDay devuelve 0=domingo)
  const startOffset = (firstDay.getDay() + 6) % 7

  function prevMonth() {
    if (month === 0) { setYear(y => y - 1); setMonth(11) }
    else setMonth(m => m - 1)
  }
  function nextMonth() {
    if (month === 11) { setYear(y => y + 1); setMonth(0) }
    else setMonth(m => m + 1)
  }

  // Estadísticas del mes
  const monthDays = Array.from({ length: totalDays }, (_, i) => i + 1)
  const daysWithData = monthDays.filter(d => {
    const ds = dateStr(year, month, d)
    return getEntries(log, ds).length > 0
  })
  const monthTotalKcal = daysWithData.reduce((sum, d) => {
    return sum + dayTotals(log, dateStr(year, month, d)).kcal
  }, 0)

  const legend = [
    { color: '#3B82C4', label: 'Menos del 60 %' },
    { color: '#D08A1E', label: '60–90 %' },
    { color: '#5E9E22', label: 'En objetivo' },
    { color: '#E0673C', label: '105–120 %' },
    { color: '#DC4545', label: 'Más del 120 %' },
  ]
  const isCurrent = year === thisYear && month === thisMonth

  return (
    <Screen title="Historial" active={active} topSignal={topSignal}>
      <div className="card p-4 mb-3">
        <div className="flex items-center mb-3">
          <h2 className="flex-1 text-[19px] font-bold">{MONTHS[month]} {year}</h2>
          <button onClick={prevMonth} aria-label="Mes anterior" className="w-11 h-11 flex items-center justify-center text-brand active:opacity-50"><Icon name="back" stroke={2.4} /></button>
          <button onClick={nextMonth} disabled={isCurrent} aria-label="Mes siguiente" className="w-11 h-11 flex items-center justify-center text-brand active:opacity-50 disabled:opacity-25"><Icon name="next" stroke={2.4} /></button>
        </div>
        <div className="grid grid-cols-7 mb-1">
          {DAYS.map(d => <div key={d} className="text-center text-[12px] font-medium text-muted py-1">{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: startOffset }).map((_, i) => <div key={`empty-${i}`} />)}
          {monthDays.map(day => {
            const ds = dateStr(year, month, day)
            const hasData = getEntries(log, ds).length > 0
            const color = hasData ? kcalColor(dayTotals(log, ds).kcal, g.kcal) || '#888780' : null
            return (
              <button key={day} disabled={ds > today} onClick={() => setSelectedDay(ds)} aria-label={`${day} de ${MONTHS[month].toLowerCase()}${hasData ? ', con comidas' : ''}`}
                style={hasData ? { background: color, color: '#fff' } : undefined}
                className={`aspect-square rounded-full text-[16px] tabular-nums active:scale-90 transition ${hasData ? 'font-semibold' : 'text-ink disabled:text-muted disabled:opacity-40'} ${ds === today ? 'ring-2 ring-brand ring-offset-2 ring-offset-card font-bold' : ''}`}>
                {day}
              </button>
            )
          })}
        </div>
        <div className="flex flex-wrap gap-x-3.5 gap-y-1.5 mt-4 pt-3 border-t border-line">
          {legend.map(({ color, label }) => (
            <span key={label} className="flex items-center gap-1.5 text-[12px] text-muted"><span className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />{label}</span>
          ))}
        </div>
      </div>

      {daysWithData.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {[['Días', `${daysWithData.length}/${totalDays}`], ['Media diaria', formatKcal(monthTotalKcal / daysWithData.length)], ['Total del mes', formatKcal(monthTotalKcal)]].map(([label, value]) => (
            <div key={label} className="card px-2 py-4 text-center">
              <div className="text-[20px] font-bold tabular-nums">{value}</div>
              <div className="text-[12px] text-muted">{label}{label !== 'Días' && ' (kcal)'}</div>
            </div>
          ))}
        </div>
      )}

      {selectedDay && (
        <DayDetail dateStr={selectedDay} log={log} goals={goals} onClose={() => setSelectedDay(null)}
          onOpenDay={d => { setSelectedDay(null); onOpenDay(d) }} />
      )}
    </Screen>
  )
}
