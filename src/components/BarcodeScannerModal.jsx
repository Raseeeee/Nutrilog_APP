import { useEffect, useRef, useState } from 'react'
import { createBarcodeReader, CAMERA } from '../services/barcodeScanner'
import { normalizeBarcode } from '../utils/barcode'

export default function BarcodeScannerModal({ onDetected, onClose }) {
  const videoRef   = useRef()
  const controlRef = useRef()
  const doneRef    = useRef(false)
  const onDetectedRef = useRef(onDetected)
  onDetectedRef.current = onDetected
  const [status, setStatus]   = useState('Apuntando al código de barras…')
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
          setStatus(`✅ Código detectado: ${code}`)
          if (navigator.vibrate) navigator.vibrate(100)
          setTimeout(() => { if (!cancelled) onDetectedRef.current(code) }, 400)
        })
        // Si se cerró mientras arrancaba, no dejar la cámara encendida
        if (cancelled) { controls.stop(); return }
        controlRef.current = controls
        if (controls.switchTorch) setTorch(false)
      } catch {
        if (!cancelled) setStatus('❌ No se pudo abrir la cámara. Revisa los permisos o escribe el número abajo.')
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

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-safe pt-4 pb-3 bg-black">
        <h2 className="text-white font-medium text-base">Escanear código de barras</h2>
        <button
          onClick={onClose}
          className="text-white/70 hover:text-white text-2xl leading-none px-2"
        >×</button>
      </div>

      {/* Visor de cámara */}
      <div className="flex-1 relative overflow-hidden">
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover"
          playsInline
          muted
        />

        {/* Overlay oscuro con ventana central */}
        <div className="absolute inset-0 flex items-center justify-center">
          {/* Sombra arriba */}
          <div className="absolute inset-x-0 top-0 h-[28%] bg-black/60" />
          {/* Sombra abajo */}
          <div className="absolute inset-x-0 bottom-0 h-[28%] bg-black/60" />
          {/* Sombra izquierda */}
          <div className="absolute left-0 top-[28%] bottom-[28%] w-[8%] bg-black/60" />
          {/* Sombra derecha */}
          <div className="absolute right-0 top-[28%] bottom-[28%] w-[8%] bg-black/60" />

          {/* Marco de escaneo */}
          <div
            className={`relative border-2 rounded-lg transition-colors duration-300 ${
              detected ? 'border-[#639922]' : 'border-white'
            }`}
            style={{ width: '84%', height: '44%' }}
          >
            {/* Esquinas decorativas */}
            {[
              'top-0 left-0 border-t-4 border-l-4 rounded-tl-lg',
              'top-0 right-0 border-t-4 border-r-4 rounded-tr-lg',
              'bottom-0 left-0 border-b-4 border-l-4 rounded-bl-lg',
              'bottom-0 right-0 border-b-4 border-r-4 rounded-br-lg',
            ].map((cls, i) => (
              <div
                key={i}
                className={`absolute w-5 h-5 ${detected ? 'border-[#639922]' : 'border-white'} ${cls}`}
              />
            ))}

            {/* Línea de escaneo animada */}
            {!detected && (
              <div
                className="absolute left-2 right-2 h-0.5 bg-[#639922]/80"
                style={{ animation: 'scanline 2s ease-in-out infinite' }}
              />
            )}

            {detected && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-4xl">✅</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Status bar */}
      <div className="bg-black px-4 py-4 pb-safe text-center">
        <p className="text-white/80 text-sm">{status}</p>
        <p className="text-white/40 text-xs mt-1">
          A un palmo, sin sombras y con todas las barras dentro del marco
        </p>
        {torch !== null && (
          <button onClick={toggleTorch} className="mt-3 border border-white/30 text-white text-sm rounded-xl px-4 py-2">
            {torch ? 'Apagar linterna' : '🔦 Encender linterna'}
          </button>
        )}
        <form onSubmit={submitTyped} className="flex gap-2 mt-3 max-w-sm mx-auto">
          <input value={typed} onChange={e => setTyped(e.target.value)} inputMode="numeric" autoComplete="off"
            aria-label="Número del código de barras" placeholder="O escribe el número"
            className="flex-1 min-w-0 bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-base text-white placeholder-white/40 outline-none focus:border-[#639922]" />
          <button className="bg-[#639922] text-white text-sm font-medium rounded-xl px-4">Buscar</button>
        </form>
      </div>

      <style>{`
        @keyframes scanline {
          0%   { top: 10%; }
          50%  { top: 85%; }
          100% { top: 10%; }
        }
      `}</style>
    </div>
  )
}
