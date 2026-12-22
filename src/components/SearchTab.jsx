import { useRef, useState } from 'react'
import { searchBasics, searchFoods } from '../services/openFoodFacts'
import AddFoodSheet from './AddFoodSheet'
import Icon from './Icon'
import Screen from './Screen'

const IDEAS = ['Arroz', 'Pollo', 'Huevo', 'Yogur', 'Plátano', 'Pan integral', 'Atún', 'Leche']

export default function SearchTab({ active, topSignal, meal, onAdd }) {
  const [query, setQuery]       = useState('')
  const [results, setResults]   = useState([])
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState(null)
  const [searched, setSearched] = useState(false)
  const [chosen, setChosen]     = useState(null)
  const lastSearch = useRef(0)
  const inputRef   = useRef()

  async function search(text) {
    const q = text.trim()
    if (!q) return
    const id = ++lastSearch.current
    const basics = searchBasics(q)
    setResults(basics); setLoading(true); setError(null); setSearched(true)
    try {
      const products = await searchFoods(q)
      if (id === lastSearch.current) setResults([...basics, ...products])
    } catch (e) {
      if (id === lastSearch.current) setError(e.message)
    } finally {
      if (id === lastSearch.current) setLoading(false)
    }
  }

  // Mientras se escribe salen los básicos, que están en la app; los productos se piden al buscar
  function type(text) {
    lastSearch.current++
    setQuery(text); setLoading(false); setError(null); setSearched(false)
    setResults(text.trim() ? searchBasics(text.trim()) : [])
  }

  function clear() {
    lastSearch.current++
    setQuery(''); setResults([]); setSearched(false); setError(null); setLoading(false)
    inputRef.current?.focus()
  }

  return (
    <Screen title="Buscar" active={active} topSignal={topSignal}>
      <form onSubmit={e => { e.preventDefault(); inputRef.current?.blur(); search(query) }} className="relative mb-4">
        <Icon name="search" size={20} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
        <input ref={inputRef} type="text" inputMode="search" enterKeyHint="search" autoComplete="off" autoCorrect="off" value={query}
          onChange={e => type(e.target.value)} aria-label="Buscar alimento" placeholder="Alimento, producto o marca" className="field pl-11 pr-11" />
        {query && (
          <button type="button" onClick={clear} aria-label="Borrar búsqueda" className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center text-muted">
            <Icon name="close" size={17} stroke={2.6} />
          </button>
        )}
      </form>

      {!searched && !query.trim() && (
        <>
          <h2 className="section">Prueba con</h2>
          <div className="flex flex-wrap gap-2">
            {IDEAS.map(idea => (
              <button key={idea} onClick={() => { setQuery(idea); search(idea) }} className="h-10 px-4 rounded-full bg-card text-[15px] font-medium active:scale-95 transition">{idea}</button>
            ))}
          </div>
        </>
      )}

      {error && <p role="alert" className="text-[15px] text-danger bg-dangersoft rounded-2xl px-4 py-3 mb-3">{error}</p>}

      {!searched && query.trim() && (
        <button onClick={() => search(query)} className="card row mb-3">
          <Icon name="search" size={20} className="text-brand" /><span className="flex-1 min-w-0 truncate">Buscar productos con «{query.trim()}»</span><Icon name="next" size={18} className="text-muted" />
        </button>
      )}

      {results.length > 0 && (
        <div className="card overflow-hidden divide-y divide-line">
          {results.map(food => (
            <button key={food.id} onClick={() => setChosen(food)} className="row">
              <span className="flex-1 min-w-0">
                <span className="block text-[16px] font-medium truncate">{food.name}</span>
                <span className="block text-[13px] text-muted truncate">
                  {food.basic ? 'Alimento básico' : food.brand || 'Sin marca'}{food.doubtful && <span className="text-warn"> · Datos dudosos</span>}
                </span>
              </span>
              <span className="text-right">
                <span className="block text-[16px] font-semibold tabular-nums">{Math.round(food.kcal)}</span>
                <span className="block text-[11px] text-muted">kcal/100 g</span>
              </span>
            </button>
          ))}
        </div>
      )}

      {loading && (
        <div className="card overflow-hidden divide-y divide-line mt-3" role="status" aria-label="Buscando productos">
          {[0, 1, 2, 3].map(i => (
            <div key={i} className="px-4 py-3.5 animate-pulse"><div className="h-4 w-2/3 rounded bg-fill mb-2" /><div className="h-3 w-1/3 rounded bg-fill" /></div>
          ))}
        </div>
      )}

      {!loading && !error && searched && results.length === 0 && (
        <div className="text-center text-muted py-14">
          <Icon name="search" size={40} className="mx-auto mb-3" />
          <p className="text-[17px] font-semibold text-ink">Sin resultados</p>
          <p className="text-[15px] mt-1">Prueba con menos palabras, por ejemplo «yogur».</p>
        </div>
      )}

      {searched && (
        <p className="text-[12px] text-muted text-center mt-4">
          Datos de <a href="https://world.openfoodfacts.org" target="_blank" rel="noreferrer" className="underline">OpenFoodFacts</a> y USDA FoodData Central
        </p>
      )}

      {chosen && (
        <AddFoodSheet food={chosen} meal={meal} onClose={() => setChosen(null)}
          onAdd={(...args) => { setChosen(null); onAdd(...args) }} />
      )}
    </Screen>
  )
}
