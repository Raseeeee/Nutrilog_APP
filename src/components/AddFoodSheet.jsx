import { useState } from 'react'
import { MEALS, mealNow } from '../utils/meals'
import Icon from './Icon'
import Sheet from './Sheet'

const STEP = 'w-[50px] h-[50px] rounded-2xl bg-fill flex items-center justify-center active:scale-95 transition'

/** Cantidad y comida antes de apuntar. Los valores del alimento van por 100 g. */
export default function AddFoodSheet({ food, grams = 100, meal: initialMeal, note, onAdd, onClose }) {
  const [text, setText] = useState(String(grams))
  const [meal, setMeal] = useState(initialMeal || mealNow())
  const qty = Math.min(5000, Math.max(0, Number(text) || 0))
  const of  = (value, decimals = 1) => ((value || 0) * qty / 100).toLocaleString('es-ES', { maximumFractionDigits: decimals })
  const change = amount => setText(String(Math.min(5000, Math.max(5, qty + amount))))

  return (
    <Sheet title={food.name} onClose={onClose}>
      <p className="text-[15px] text-muted mb-4">
        {[food.brand, `${Math.round(food.kcal)} kcal por 100 g`].filter(Boolean).join(' · ')}
      </p>

      {(note || food.doubtful) && (
        <p className="flex gap-2 text-[14px] text-warn bg-warnsoft rounded-2xl px-3.5 py-2.5 mb-4">
          <Icon name="alert" size={18} className="mt-px" />
          <span>{note || 'Faltan datos o no cuadran. Compáralos con la etiqueta.'}</span>
        </p>
      )}

      <div className="flex items-center gap-2.5">
        <button onClick={() => change(-10)} aria-label="Quitar 10 gramos" className={STEP}><Icon name="minus" /></button>
        <label className="flex-1 min-w-0 flex items-baseline justify-center gap-1.5 h-[62px] rounded-2xl">
          <input type="number" inputMode="numeric" min={1} max={5000} value={text} aria-label="Cantidad en gramos"
            onChange={e => setText(e.target.value)} onFocus={e => e.target.select()}
            className="w-28 bg-transparent text-right text-[44px] leading-none font-bold tabular-nums outline-none" />
          <span className="text-[20px] text-muted font-medium">g</span>
        </label>
        <button onClick={() => change(10)} aria-label="Añadir 10 gramos" className={STEP}><Icon name="plus" /></button>
      </div>

      <div className="flex gap-2 my-4 -mx-5 px-5 overflow-x-auto scroller">
        {[...new Set([grams, 30, 50, 100, 150, 200, 250])].sort((a, b) => a - b).map(g => (
          <button key={g} onClick={() => setText(String(g))}
            className={`shrink-0 h-9 px-3.5 rounded-full text-[15px] font-medium active:scale-95 transition ${qty === g ? 'bg-brandsoft text-brandink' : 'bg-fill text-muted'}`}>
            {g} g
          </button>
        ))}
      </div>

      <div className="grid grid-cols-4 text-center py-3.5 border-y border-line">
        {[['Kcal', of(food.kcal, 0), 'text-ink'], ['Proteína', `${of(food.protein)} g`, 'text-protein'],
          ['Hidratos', `${of(food.carbs)} g`, 'text-carbs'], ['Grasa', `${of(food.fat)} g`, 'text-fat']].map(([label, value, color]) => (
          <div key={label}>
            <div className={`text-[17px] font-bold tabular-nums ${color}`}>{value}</div>
            <div className="text-[12px] text-muted">{label}</div>
          </div>
        ))}
      </div>
      <p className="text-center text-[13px] text-muted mt-2">Fibra {of(food.fiber)} g · Sal {of(food.salt, 2)} g</p>

      <div role="radiogroup" aria-label="Comida" className="flex bg-fill rounded-2xl p-1 my-4">
        {MEALS.map(m => (
          <button key={m} role="radio" aria-checked={meal === m} onClick={() => setMeal(m)}
            className={`flex-1 h-10 rounded-xl text-[14px] font-medium transition ${meal === m ? 'bg-card text-ink shadow-sm' : 'text-muted'}`}>
            {m}
          </button>
        ))}
      </div>

      <button disabled={qty < 1} onClick={() => onAdd(food, qty, meal)} className="btn-main">Añadir a {meal.toLowerCase()}</button>
    </Sheet>
  )
}
