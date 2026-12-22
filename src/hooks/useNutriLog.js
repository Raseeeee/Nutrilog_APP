import { useState, useCallback, useRef } from 'react'
import { mergeLogs } from '../utils/backup'
import { queue, diffOps } from '../services/outbox'

const STORAGE_KEY = 'nutrilog_v1'

function loadLog() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') }
  catch { return {} }
}

// Los registros antiguos podían ser un array plano, sin agua
function readDay(log, day) {
  const data = log[day]
  if (Array.isArray(data)) return { entries: data, water: 0 }
  return { entries: data?.entries || [], water: data?.water || 0 }
}

/** @param {string} day  Día que se muestra y en el que se apunta ('AAAA-MM-DD') */
export function useNutriLog(day) {
  const [log, setLog] = useState(loadLog)
  const latest = useRef(log)

  const replaceLog = useCallback((next) => {
    latest.current = next
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    setLog(next)
  }, [])

  const { entries, water } = readDay(log, day)

  const updateDay = useCallback((change) => {
    const next = change(readDay(latest.current, day))
    replaceLog({ ...latest.current, [day]: next })
    return next
  }, [day, replaceLog])

  const addFood = useCallback((food, qty, meal) => {
    const ratio = qty / 100
    const entry = {
      id:      Date.now(),
      name:    food.name,
      brand:   food.brand || '',
      qty,
      meal,
      kcal:    Math.round((food.kcal    || 0) * ratio),
      protein: +((food.protein || 0) * ratio).toFixed(1),
      carbs:   +((food.carbs   || 0) * ratio).toFixed(1),
      fat:     +((food.fat     || 0) * ratio).toFixed(1),
      fiber:   +((food.fiber   || 0) * ratio).toFixed(1),
      salt:    +((food.salt    || 0) * ratio).toFixed(2),
    }
    updateDay(d => ({ ...d, entries: [...d.entries, entry] }))
    queue({ [`e:${entry.id}`]: { day, data: entry } })
  }, [updateDay, day])

  const removeFood = useCallback((id) => {
    updateDay(d => ({ ...d, entries: d.entries.filter(e => e.id !== id) }))
    queue({ [`e:${id}`]: { day, data: null } })
  }, [updateDay, day])

  const addWater = useCallback((mlToAdd) => {
    const { water } = updateDay(d => ({ ...d, water: Math.max(0, d.water + mlToAdd) }))
    queue({ [`w:${day}`]: water })
  }, [updateDay, day])

  // Añade los registros de una copia sin borrar los actuales
  function importLog(imported) {
    const before = latest.current
    const { log: merged, added } = mergeLogs(before, imported)
    replaceLog(merged)
    queue(diffOps(before, merged))
    return added
  }

  const totals = entries.reduce(
    (acc, e) => ({
      kcal:    acc.kcal    + e.kcal,
      protein: acc.protein + e.protein,
      carbs:   acc.carbs   + e.carbs,
      fat:     acc.fat     + e.fat,
      fiber:   acc.fiber   + (e.fiber || 0),
      salt:    acc.salt    + (e.salt  || 0),
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, salt: 0 }
  )

  return { entries, totals, water, addFood, removeFood, addWater, importLog, log, replaceLog, getLog: () => latest.current }
}
