import { useEffect, useRef, useState } from 'react'
import { createBarcodeReader, CAMERA } from '../services/barcodeScanner'
import { normalizeBarcode } from '../utils/barcode'
import { createPortal } from 'react-dom'
import { useBackButton } from '../hooks/useBackButton'
import Icon from './Icon'

export default function BarcodeScannerModal({ onDetected, onClose }) {
  const videoRef   = useRef()
  const controlRef = useRef()
  const doneRef    = useRef(false)
  useBackButton(onClose)
  const onDetectedRef = useRef(onDetected)
  onDetectedRef.current = onDetected
  const [status, setStatus]   = useState('Apunta al código de barras')
  const [detected, setDetected] = useState(false)
  const [torch, setTorch]     = useState(null) // null: el móvil no permite controlar la linterna
  const [typed, setTyped]     = useState('')

  useEffect(() => {
    let cancelled = false
    let lastCode = null
    doneRef.current = false

    async function start() {
      try {
        const controls = await createBarcodeReader().decodeFromConstraints(CAMERA, videoRef.current, (result) => {
          if (cancelled || doneRef.current || !result) return
          const code = normalizeBarcode(result.getText())
          if (!code) return
          // Dos lecturas iguales seguidas, para no aceptar una cifra mal leída
          if (code !== lastCode) { lastCode = code; return }
          doneRef.current = true
          setDetected(true)
          setStatus('Código leído')
          if (navigator.vibrate) navigator.vibrate(100)
          setTimeout(() => { if (!cancelled) onDetectedRef.current(code) }, 400)
        })
        // Si se cerró mientras arrancaba, no dejar la cámara encendida
        if (cancelled) { controls.stop(); return }
        controlRef.current = controls
        if (controls.switchTorch) setTorch(false)
      } catch {
        if (!cancelled) setStatus('No se pudo abrir la cámara. Revisa los permisos o escribe el número abajo.')
      }
    }

    // Con espera: si el visor se cierra al instante, la cámara no llega a abrirse
    const timer = setTimeout(start, 0)

    return () => {
      cancelled = true
      clearTimeout(timer)
      try { controlRef.current?.stop() } catch {}
    }
  }, [])

  async function toggleTorch() {
    try {
      await controlRef.current.switchTorch(!torch)
      setTorch(!torch)
    } catch {
      setTorch(null)
    }
  }

  function submitTyped(e) {
    e.preventDefault()
    const code = normalizeBarcode(typed)
    if (!code) {
      setStatus('Ese número no es correcto. Copia todas las cifras que hay bajo las barras.')
      return
    }
    doneRef.current = true
    onDetected(code)
  }

  return createPortal(
    <div className="fixed inset-0 z-50 bg-black text-white sheet-in" role="dialog" aria-modal="true" aria-label="Escanear código de barras">
      <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" playsInline muted />

      <div className="absolute inset-0 flex items-center justify-center pointer-events-none pb-[22vh]">
        <div className={`w-[82%] max-w-sm h-44 rounded-3xl border-[3px] transition-colors shadow-[0_0_0_100vmax_rgba(0,0,0,.5)] ${detected ? 'border-[#84C042]' : 'border-white/90'}`} />
      </div>

      <div className="absolute inset-x-0 top-0 pt-[calc(env(safe-area-inset-top)+10px)] px-4 flex justify-between">
        <button onClick={onClose} aria-label="Cerrar" className="w-11 h-11 rounded-full bg-black/50 backdrop-blur flex items-center justify-center active:opacity-60"><Icon name="close" size={20} stroke={2.4} /></button>
        {torch !== null && (
          <button onClick={toggleTorch} aria-label="Linterna" aria-pressed={torch} className={`w-11 h-11 rounded-full backdrop-blur flex items-center justify-center active:opacity-60 ${torch ? 'bg-white text-black' : 'bg-black/50'}`}><Icon name="torch" size={22} /></button>
        )}
      </div>

      <div className="absolute inset-x-0 bottom-0 max-w-md mx-auto px-5 pb-[calc(env(safe-area-inset-bottom)+20px)] text-center">
        <p role="status" className="text-[17px] font-semibold">{status}</p>
        <p className="text-[14px] text-white/75 mt-1 mb-4">A un palmo, sin sombras y con todas las barras dentro del marco</p>
        <form onSubmit={submitTyped} className="flex gap-2">
          <input value={typed} onChange={e => setTyped(e.target.value)} inputMode="numeric" autoComplete="off"
            aria-label="Número del código de barras" placeholder="O escribe el número"
            className="flex-1 min-w-0 h-[50px] rounded-2xl bg-white/20 backdrop-blur px-4 text-[17px] text-white placeholder-white/70 outline-none focus:ring-2 focus:ring-white" />
          <button className="h-[50px] px-5 rounded-2xl bg-white text-black text-[17px] font-semibold active:opacity-70">Buscar</button>
        </form>
      </div>
    </div>,
    document.body
  )
}
