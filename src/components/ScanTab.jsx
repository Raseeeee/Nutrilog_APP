import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { analyzeImageWithGemini } from '../services/gemini'
import { getProductByBarcode } from '../services/openFoodFacts'
import { hasAiConsent, setAiConsent } from '../services/consent'
import { isStoreCode } from '../utils/barcode'
import AddFoodSheet from './AddFoodSheet'
import Icon from './Icon'
import LoginForm from './LoginForm'
import Screen from './Screen'
import Sheet from './Sheet'

// El lector pesa bastante: se descarga al usarlo. Si hay una versión nueva de la app, se recarga.
const ScannerOffline = ({ onClose }) => (
  <Sheet title="Sin conexión" onClose={onClose}>
    <p className="text-[16px] text-muted mb-4">El lector necesita internet para buscar el producto. Conéctate y vuelve a abrir Kiloplato.</p>
  </Sheet>
)
const BarcodeScannerModal = lazy(() => import('./BarcodeScannerModal').catch(() => {
  if (navigator.onLine) window.location.reload()
  return { default: ScannerOffline }
}))

export default function ScanTab({ active, topSignal, meal, onAdd, cloud }) {
  const [preview, setPreview] = useState(null)
  const [found, setFound]     = useState(null)
  const [loading, setLoading] = useState('')
  const [error, setError]     = useState(null)
  const [scanner, setScanner] = useState(false)
  const [asking, setAsking]   = useState(null) // foto que espera el permiso para usar la IA
  const [login, setLogin]     = useState(false)
  const cameraRef  = useRef()
  const galleryRef = useRef()
  const lastRun    = useRef(0)

  useEffect(() => { if (cloud.user) setLogin(false) }, [cloud.user])
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

  function reset() {
    lastRun.current++
    setPreview(null); setFound(null); setError(null); setLoading('')
  }

  function pick(ref) {
    if (cloud.user) ref.current?.click()
    else setLogin(true)
  }

  function handleFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (hasAiConsent()) analyze(file)
    else setAsking(file)
  }

  async function analyze(file) {
    reset()
    const run = lastRun.current
    setPreview(URL.createObjectURL(file)); setLoading('Analizando tu plato…')
    try {
      const data = await analyzeImageWithGemini(file)
      if (run !== lastRun.current) return
      if (!data.detected) { setError('No se ve comida en la foto. Prueba con otra más cerca y con luz.'); return }
      setFound({
        food: { name: data.dish, ...data.estimatedPer100g },
        grams: data.portionGrams,
        note: `Estimación de la IA (confianza ${data.confidence}). Puede equivocarse: revisa la cantidad.`,
      })
    } catch (err) {
      if (run === lastRun.current) setError(err.message)
    } finally {
      if (run === lastRun.current) setLoading('')
    }
  }

  async function handleBarcode(code) {
    setScanner(false); reset()
    const run = lastRun.current
    if (isStoreCode(code)) {
      setError('Ese código es propio de la tienda (productos al peso, como carne, fruta o queso) y no dice qué alimento es. Búscalo por su nombre.')
      return
    }
    setLoading('Buscando el producto…')
    try {
      const product = await getProductByBarcode(code)
      if (run !== lastRun.current) return
      if (!product) setError(`El código ${code} no está en la base de datos. Búscalo por su nombre.`)
      else if (!product.hasNutrition) setError(`«${product.name}» está en la base de datos, pero sin información nutricional. Búscalo por su nombre o hazle una foto.`)
      else setFound({ food: product, grams: 100 })
    } catch (err) {
      if (run === lastRun.current) setError(err.message)
    } finally {
      if (run === lastRun.current) setLoading('')
    }
  }

  return (
    <Screen title="Escanear" active={active} topSignal={topSignal}>
      {preview && <img src={preview} alt="Tu foto" className={`w-full aspect-[4/3] object-cover rounded-3xl mb-3 ${loading ? 'animate-pulse' : ''}`} />}

      {loading && (
        <div role="status" className="flex items-center justify-center gap-3 py-6 text-[17px] font-medium">
          <span className="w-5 h-5 rounded-full border-[3px] border-line border-t-brand animate-spin" />{loading}
        </div>
      )}

      {error && !loading && (
        <div role="alert" className="card p-4 mb-3">
          <p className="flex gap-3 text-[16px]"><Icon name="alert" size={22} className="text-danger mt-0.5" />{error}</p>
        </div>
      )}

      {!loading && (
        <>
          {!preview && !error && <p className="text-[16px] text-muted px-1 mb-4">Haz una foto a tu plato o lee el código de barras de un producto.</p>}
          <button onClick={() => pick(cameraRef)} className="w-full rounded-3xl bg-brand text-onbrand p-5 flex items-center gap-4 text-left active:scale-[.98] transition mb-3">
            <Icon name="camera" size={34} />
            <span><span className="block text-[20px] font-bold">Foto del plato</span><span className="block text-[14px] opacity-90">La IA estima calorías y macros</span></span>
          </button>
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => setScanner(true)} className="card p-4 text-left active:scale-[.98] transition">
              <Icon name="barcode" size={30} className="text-brand mb-3" /><span className="block text-[16px] font-semibold">Código de barras</span>
            </button>
            <button onClick={() => pick(galleryRef)} className="card p-4 text-left active:scale-[.98] transition">
              <Icon name="image" size={30} className="text-brand mb-3" /><span className="block text-[16px] font-semibold">Elegir de la galería</span>
            </button>
          </div>
        </>
      )}

      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFile} />
      <input ref={galleryRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />

      {scanner && <Suspense fallback={<div className="fixed inset-0 z-50 bg-black" />}><BarcodeScannerModal onDetected={handleBarcode} onClose={() => setScanner(false)} /></Suspense>}

      {asking && (
        <Sheet title="¿Analizar tus fotos con IA?" onClose={() => setAsking(null)}>
          <p className="text-[16px] mb-3">Para estimar las calorías, la foto se envía a <b>Google Gemini</b>, un servicio de inteligencia artificial de Google. No enviamos tu nombre ni tu correo, y Kiloplato no guarda la foto.</p>
          <p className="text-[15px] text-muted mb-5">Procura que solo salga la comida. Puedes retirar el permiso en Perfil. <a href="/privacidad.html" target="_blank" rel="noreferrer" className="underline">Política de privacidad</a></p>
          <button onClick={() => { setAiConsent(true); setAsking(null); analyze(asking) }} className="btn-main mb-2">Permitir y analizar</button>
          <button onClick={() => setAsking(null)} className="btn-soft">Ahora no</button>
        </Sheet>
      )}

      {login && (
        <Sheet title="Entra para usar la IA" onClose={() => setLogin(false)}>
          <p className="text-[16px] text-muted mb-4">Las fotos necesitan una cuenta gratuita. Lo que ya tienes apuntado se añadirá a ella. El código de barras funciona sin cuenta.</p>
          <LoginForm />
        </Sheet>
      )}

      {found && (
        <AddFoodSheet {...found} meal={meal} onClose={() => { setFound(null); setPreview(null) }}
          onAdd={(...args) => { reset(); onAdd(...args) }} />
      )}
    </Screen>
  )
}
