import { CONTACT_EMAIL } from '../config'

const BUTTON = 'flex-1 text-center py-2.5 rounded-xl border border-[#E0DED6] bg-white text-sm text-[#1C1C1A] hover:border-[#639922] hover:bg-[#EAF3DE] transition-all'

export function mailTo(subject, body = '') {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

// Datos del dispositivo: el usuario los ve en el correo y puede borrarlos antes de enviar
const problemBody = () =>
  `Qué ha pasado:\r\n\r\n\r\nQué estabas haciendo:\r\n\r\n\r\n---\r\nDispositivo: ${navigator.userAgent}`

export default function HelpPanel() {
  return (
    <div className="mt-8 pt-5 border-t border-[#E0DED6]">
      <h3 className="text-sm font-medium text-[#1C1C1A]">Ayuda y opiniones</h3>
      <p className="text-xs text-[#888780] mt-0.5 mb-3">
        Cuéntanos qué te parece NutriLog o qué no funciona. También puedes escribir a{' '}
        <span className="text-[#1C1C1A] select-all">{CONTACT_EMAIL}</span>.
      </p>
      <div className="flex gap-2">
        <a href={mailTo('Opinión sobre NutriLog')} className={BUTTON}>Dar mi opinión</a>
        <a href={mailTo('Problema con NutriLog', problemBody())} className={BUTTON}>Avisar de un fallo</a>
      </div>
    </div>
  )
}
