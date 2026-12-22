import { useState } from 'react'
import { shiftDay } from '../utils/dates'
import { MEALS } from '../utils/meals'
import DayStrip from './DayStrip'
import Icon from './Icon'
import InstallHint from './InstallHint'
import Screen from './Screen'
import Sheet from './Sheet'

const number = (n, decimals = 0) => n.toLocaleString('es-ES', { maximumFractionDigits: decimals, useGrouping: 'always' })
const RADIUS = 52
const LENGTH = 2 * Math.PI * RADIUS

function dayTitle(day, today) {
  if (day === today) return 'Hoy'
  if (day === shiftDay(today, -1)) return 'Ayer'
  const text = new Date(`${day}T12:00:00Z`).toLocaleDateString('es-ES', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'short' })
  return text[0].toUpperCase() + text.slice(1)
}

function Ring({ eaten, goal }) {
  const left = Math.round(goal - eaten)
  const part = Math.min(1, eaten / goal)
  return (
    <div className="relative w-[33vw] max-w-[136px] aspect-square shrink-0">
      <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={RADIUS} fill="none" strokeWidth="11" className="stroke-fill" />
        {part > 0 && (
          <circle cx="60" cy="60" r={RADIUS} fill="none" strokeWidth="11" strokeLinecap="round"
            strokeDasharray={LENGTH} strokeDashoffset={LENGTH * (1 - part)}
            className={`transition-[stroke-dashoffset] duration-700 ${left < 0 ? 'stroke-danger' : 'stroke-brand'}`} />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-[26px] min-[370px]:text-[30px] leading-none font-bold tabular-nums ${left < 0 ? 'text-danger' : ''}`}>{number(Math.abs(left))}</span>
        <span className="text-[12px] text-muted mt-1">{left < 0 ? 'kcal de más' : 'kcal restantes'}</span>
      </div>
    </div>
  )
}

function Bar({ label, value, goal, color }) {
  return (
    <div>
      <div className="flex justify-between gap-2 whitespace-nowrap text-[13px] min-[370px]:text-[14px] mb-1">
        <span className="font-medium">{label}</span>
        <span className="text-muted tabular-nums">{number(value)}/{goal} g</span>
      </div>
      <div className="h-[7px] rounded-full bg-fill overflow-hidden">
        <div className={`h-full rounded-full transition-[width] duration-700 ${color}`} style={{ width: `${Math.min(100, value / goal * 100)}%` }} />
      </div>
    </div>
  )
}

function Water({ water, goal, onAdd }) {
  return (
    <div className="card p-4 mb-6">
      <div className="flex items-center gap-3 mb-3">
        <span className="text-water"><Icon name="drop" /></span>
        <div className="flex-1">
          <div className="text-[17px] font-semibold">Agua</div>
          <div className="text-[14px] text-muted tabular-nums">{number(water)} de {number(goal)} ml</div>
        </div>
        {water > 0 && (
          <button onClick={() => onAdd(-250)} aria-label="Quitar 250 ml" className="w-10 h-10 rounded-full bg-fill text-muted flex items-center justify-center active:scale-95 transition">
            <Icon name="undo" size={20} />
          </button>
        )}
      </div>
      <div className="h-[7px] rounded-full bg-fill overflow-hidden mb-3">
        <div className="h-full rounded-full bg-water transition-[width] duration-500" style={{ width: `${Math.min(100, water / goal * 100)}%` }} />
      </div>
      <div className="grid grid-cols-4 gap-2">
        {[150, 250, 330, 500].map(ml => (
          <button key={ml} onClick={() => onAdd(ml)} aria-label={`Añadir ${ml} ml de agua`}
            className="h-10 rounded-xl bg-fill text-[14px] font-medium tabular-nums active:scale-95 transition">+{ml}</button>
        ))}
      </div>
    </div>
  )
}

export default function DiaryScreen({ active, topSignal, day, setDay, today, lateNight, log, entries, totals, goals, water, onAddWater, onRemove, onAddTo }) {
  const [detail, setDetail] = useState(null)
  const g = goals || { kcal: 2000, protein: 150, carbs: 250, fat: 65, fiber: 28, salt: 5, water: 2500 }

  return (
    <Screen title={dayTitle(day, today)} active={active} topSignal={topSignal}
      action={day !== today && (
        <button onClick={() => setDay(today)} className="h-9 px-3.5 rounded-full bg-brandsoft text-brandink text-[15px] font-semibold active:opacity-60">Ir a hoy</button>
      )}>
      <DayStrip day={day} today={today} log={log} onChange={setDay} />

      {lateNight && day === shiftDay(today, -1) && (
        <p className="text-[14px] text-warn bg-warnsoft rounded-2xl px-4 py-2.5 mb-3">Es de madrugada, así que se apunta en ayer.</p>
      )}
      <InstallHint />

      <div className="card p-5 mb-3">
        <div className="flex items-center gap-4">
          <Ring eaten={totals.kcal} goal={g.kcal} />
          <div className="flex-1 min-w-0 space-y-3">
            <Bar label="Proteína" value={totals.protein} goal={g.protein} color="bg-protein" />
            <Bar label="Hidratos" value={totals.carbs} goal={g.carbs} color="bg-carbs" />
            <Bar label="Grasa" value={totals.fat} goal={g.fat} color="bg-fat" />
          </div>
        </div>
        <div className="flex justify-between text-[13px] text-muted mt-4 pt-3 border-t border-line tabular-nums">
          <span>{number(totals.kcal)} de {number(g.kcal)} kcal</span>
          <span>Fibra {number(totals.fiber)}/{g.fiber} g</span>
          <span>Sal {number(totals.salt, 1)}/{g.salt} g</span>
        </div>
      </div>

      <Water water={water} goal={g.water} onAdd={onAddWater} />

      {MEALS.map(meal => {
        const list = entries.filter(e => e.meal === meal)
        return (
          <div key={meal} className="card mb-3 overflow-hidden">
            <div className="flex items-center pl-4 pr-2.5 min-h-[56px]">
              <h2 className="flex-1 text-[17px] font-semibold">{meal}</h2>
              {list.length > 0 && <span className="text-[14px] text-muted tabular-nums mr-2">{number(list.reduce((sum, e) => sum + e.kcal, 0))} kcal</span>}
              <button onClick={() => onAddTo(meal)} aria-label={`Añadir a ${meal}`}
                className="w-10 h-10 rounded-full bg-brandsoft text-brandink flex items-center justify-center active:scale-90 transition">
                <Icon name="plus" size={21} stroke={2.4} />
              </button>
            </div>
            {list.map(entry => (
              <button key={entry.id} onClick={() => setDetail(entry)} className="row border-t border-line">
                <span className="flex-1 min-w-0">
                  <span className="block text-[16px] truncate">{entry.name}</span>
                  <span className="block text-[13px] text-muted truncate">{[entry.brand, `${entry.qty} g`].filter(Boolean).join(' · ')}</span>
                </span>
                <span className="text-[16px] font-medium tabular-nums">{number(entry.kcal)}</span>
              </button>
            ))}
          </div>
        )
      })}

      {detail && (
        <Sheet title={detail.name} onClose={() => setDetail(null)}>
          <p className="text-[15px] text-muted mb-4">{[detail.brand, `${detail.qty} g`, detail.meal].filter(Boolean).join(' · ')}</p>
          <dl className="rounded-2xl bg-fill divide-y divide-line px-4 mb-4">
            {[['Calorías', detail.kcal, 'kcal'], ['Proteína', detail.protein, 'g'], ['Hidratos', detail.carbs, 'g'],
              ['Grasa', detail.fat, 'g'], ['Fibra', detail.fiber || 0, 'g'], ['Sal', detail.salt || 0, 'g']].map(([label, value, unit]) => (
              <div key={label} className="flex justify-between py-3 text-[16px]">
                <dt>{label}</dt><dd className="font-semibold tabular-nums">{number(value, 2)} {unit}</dd>
              </div>
            ))}
          </dl>
          <button onClick={() => { onRemove(detail.id); setDetail(null) }} className="btn-danger"><Icon name="trash" size={20} />Eliminar</button>
        </Sheet>
      )}
    </Screen>
  )
}
