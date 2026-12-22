import { CONTACT_EMAIL } from '../config'
import Icon from './Icon'

export function mailTo(subject, body = '') {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

// Datos del dispositivo: el usuario los ve en el correo y puede borrarlos antes de enviar
const problemBody = () =>
  `Qué ha pasado:\r\n\r\n\r\nQué estabas haciendo:\r\n\r\n\r\n---\r\nDispositivo: ${navigator.userAgent}`

export default function HelpPanel() {
  return (
    <>
      <h2 className="section">Ayuda y opiniones</h2>
      <div className="card overflow-hidden divide-y divide-line mb-2">
        <a href={mailTo('Opinión sobre Kiloplato')} className="row"><Icon name="mail" className="text-brand" />Dar mi opinión</a>
        <a href={mailTo('Problema con Kiloplato', problemBody())} className="row"><Icon name="alert" className="text-brand" />Avisar de un fallo</a>
      </div>
      <p className="text-[13px] text-muted px-4 mb-7">O escribe a <span className="selectable">{CONTACT_EMAIL}</span></p>
    </>
  )
}
