import { useEffect, useRef, useState } from 'react'

/** Pantalla con título grande que se encoge en la barra superior al desplazarse. */
export default function Screen({ title, action, children, active = true, topSignal, className = '' }) {
  const ref = useRef()
  const [small, setSmall] = useState(false)

  // Tocar la pestaña en la que ya estás vuelve arriba
  useEffect(() => { if (topSignal) ref.current?.scrollTo({ top: 0, behavior: 'smooth' }) }, [topSignal])

  return (
    <section hidden={!active} className="absolute inset-0">
      <header className={`absolute inset-x-0 top-0 z-10 pt-[env(safe-area-inset-top)] transition-colors ${small ? 'bg-bg/85 backdrop-blur-xl border-b border-line' : ''}`}>
        <div className="h-11 px-5 flex items-center justify-center">
          <span aria-hidden="true" className={`text-[17px] font-semibold transition-opacity ${small ? 'opacity-100' : 'opacity-0'}`}>{title}</span>
        </div>
        {action && <div className="absolute right-4 bottom-0 h-11 flex items-center">{action}</div>}
      </header>
      <div ref={ref} onScroll={e => setSmall(e.currentTarget.scrollTop > 34)}
        className={`scroller h-full px-4 pt-[calc(env(safe-area-inset-top)+44px)] pb-[calc(env(safe-area-inset-bottom)+110px)] ${className}`}>
        <h1 className="text-[32px] leading-tight font-bold tracking-tight px-1 mb-3">{title}</h1>
        {children}
      </div>
    </section>
  )
}
