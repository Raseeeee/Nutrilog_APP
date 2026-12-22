import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useBackButton } from '../hooks/useBackButton'
import Icon from './Icon'

/** Panel que sube desde abajo. Se cierra arrastrándolo, tocando fuera, con ✕ o con "atrás". */
export default function Sheet({ title, onClose, children }) {
  const [drag, setDrag]   = useState(0)
  const [leaving, setLeaving] = useState(false)
  const start  = useRef(null)
  const boxRef = useRef()
  useBackButton(onClose)

  useEffect(() => {
    const before = document.activeElement
    boxRef.current?.focus({ preventScroll: true })
    const onKey = e => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); before?.focus?.({ preventScroll: true }) }
  }, [])

  function close() {
    setLeaving(true)
    setTimeout(onClose, 200)
  }

  const dragging = {
    onPointerDown: e => { start.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId) },
    onPointerMove: e => { if (start.current !== null) setDrag(Math.max(0, e.clientY - start.current)) },
    onPointerUp: () => { start.current = null; if (drag > 90) close(); else setDrag(0) },
    onPointerCancel: () => { start.current = null; setDrag(0) },
  }

  return createPortal(
    <div className="fixed inset-0 z-40 flex flex-col justify-end">
      <div onClick={close} className={`absolute inset-0 bg-black/45 fade-in transition-opacity duration-200 ${leaving ? 'opacity-0' : ''}`} />
      <div ref={boxRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title}
        style={{ transform: leaving ? 'translateY(100%)' : `translateY(${drag}px)`, transition: start.current === null ? 'transform .2s ease-out' : 'none' }}
        className="sheet-in relative w-full max-w-md mx-auto max-h-[92dvh] flex flex-col bg-card rounded-t-[28px] outline-none">
        <div {...dragging} className="touch-none pt-2.5 px-5 pb-1.5 cursor-grab">
          <div className="w-9 h-[5px] rounded-full bg-line mx-auto mb-3" />
          <h2 className="text-[20px] font-bold leading-tight pr-10 break-words">{title}</h2>
        </div>
        <button onClick={close} aria-label="Cerrar" className="absolute right-4 top-5 w-8 h-8 rounded-full bg-fill text-muted flex items-center justify-center active:opacity-60">
          <Icon name="close" size={16} stroke={2.6} />
        </button>
        <div className="scroller px-5 pb-[calc(env(safe-area-inset-bottom)+20px)]">{children}</div>
      </div>
    </div>,
    document.body
  )
}
