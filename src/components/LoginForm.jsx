import { useState } from 'react'
import { supabase, linkFailed } from '../services/supabase'
import { GOOGLE_CLIENT_ID } from '../config'
import GoogleButton from './GoogleButton'
import Icon from './Icon'

function errorText(error) {
  if (error.status === 429) return 'Demasiados correos seguidos. Espera un rato y prueba otra vez.'
  if (error.code === 'signup_disabled' || error.code === 'otp_disabled') return 'Ahora mismo no se admiten cuentas nuevas.'
  if (error.code === 'email_address_not_authorized') return 'Todavía no podemos enviar correos a esa dirección. Usa otra forma de entrar.'
  return 'No se ha podido completar. Comprueba internet y prueba otra vez.'
}

/** Formas de entrar: Google o un enlace al correo. Sin contraseñas. */
export default function LoginForm() {
  const [email, setEmail] = useState('')
  const [sent, setSent]   = useState(false)
  const [busy, setBusy]   = useState(false)
  const [error, setError] = useState(linkFailed ? 'El enlace ha caducado o ya se usó. Pide otro.' : null)

  async function sendEmail(e) {
    e.preventDefault()
    setBusy(true); setError(null)
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(), options: { emailRedirectTo: window.location.origin },
      })
      if (error) setError(errorText(error))
      else setSent(true)
    } catch {
      setError(errorText({}))
    } finally { setBusy(false) }
  }

  return (
    <div>
      {sent ? (
        <div role="status" className="bg-brandsoft text-brandink rounded-3xl p-5 text-center">
          <Icon name="mail" size={34} className="mx-auto mb-2" />
          <p className="text-[18px] font-bold">Mira tu correo</p>
          <p className="text-[15px] mt-1 break-words">Hemos enviado un enlace a {email}. Ábrelo en este mismo navegador para entrar.</p>
          <button type="button" onClick={() => setSent(false)} className="min-h-[44px] text-[15px] font-semibold active:opacity-50">Usar otro correo</button>
        </div>
      ) : (
        <>
          {GOOGLE_CLIENT_ID && <div className="mb-3"><GoogleButton onError={setError} /></div>}
          <form onSubmit={sendEmail} className="space-y-3">
            <input type="email" required autoComplete="email" inputMode="email" aria-label="Correo electrónico" placeholder="tu@correo.com"
              value={email} onChange={e => setEmail(e.target.value)} className="field" />
            <button disabled={busy} className="btn-main">{busy ? 'Enviando…' : 'Continuar con el correo'}</button>
          </form>
        </>
      )}
      {error && <p role="alert" className="text-[14px] text-danger mt-3 text-center">{error}</p>}
    </div>
  )
}
