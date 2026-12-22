import { useEffect, useState } from 'react'
import Icon from './Icon'
import Sheet from './Sheet'

const HIDE_KEY = 'nutrilog_install_hidden_v1'
let promptEvent = null
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault()
  promptEvent = e
  window.dispatchEvent(new Event('nutrilog:installable'))
})

const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const installed = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true

/** Propone poner la app en la pantalla de inicio, que es lo que quita la barra del navegador. */
export default function InstallHint({ asRow = false }) {
  const [, refresh] = useState(0)
  const [help, setHelp] = useState(false)
  const [hidden, setHidden] = useState(() => localStorage.getItem(HIDE_KEY) === '1')

  useEffect(() => {
    const update = () => refresh(n => n + 1)
    window.addEventListener('nutrilog:installable', update)
    window.addEventListener('appinstalled', update)
    return () => {
      window.removeEventListener('nutrilog:installable', update)
      window.removeEventListener('appinstalled', update)
    }
  }, [])

  const mobile = navigator.maxTouchPoints > 0
  if (installed() || (!mobile && !promptEvent) || (hidden && !asRow)) return null

  async function install() {
    if (!promptEvent) { setHelp(true); return }
    promptEvent.prompt()
    await promptEvent.userChoice
    promptEvent = null
    refresh(n => n + 1)
  }

  return (
    <>
      {asRow ? (
        <button onClick={install} className="row"><Icon name="phone" className="text-brand" /><span className="flex-1">Instalar en el móvil</span><Icon name="next" size={18} className="text-muted" /></button>
      ) : (
        <div className="flex items-center bg-brandsoft text-brandink rounded-2xl mb-3">
          <button onClick={install} className="flex-1 flex items-center gap-3 text-left text-[15px] font-medium pl-4 py-3 active:opacity-60">
            <Icon name="phone" size={22} />Instala Kiloplato en tu móvil
          </button>
          <button onClick={() => { localStorage.setItem(HIDE_KEY, '1'); setHidden(true) }} aria-label="Ocultar aviso" className="w-12 h-12 flex items-center justify-center active:opacity-60">
            <Icon name="close" size={16} stroke={2.4} />
          </button>
        </div>
      )}
      {help && (
        <Sheet title="Instalar Kiloplato" onClose={() => setHelp(false)}>
          <ol className="space-y-3 text-[16px] list-decimal pl-5 mb-5">
            {(isIos
              ? ['Abre esta página en Safari.', 'Toca el botón Compartir (el cuadrado con una flecha hacia arriba).', 'Elige «Añadir a pantalla de inicio» y confirma.']
              : ['Abre el menú del navegador (los tres puntos).', 'Toca «Instalar aplicación» o «Añadir a pantalla de inicio».', 'Confirma y ábrela desde su icono.']
            ).map(step => <li key={step}>{step}</li>)}
          </ol>
          <button onClick={() => setHelp(false)} className="btn-main">Entendido</button>
        </Sheet>
      )}
    </>
  )
}
