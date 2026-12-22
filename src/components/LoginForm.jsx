import { useState } from 'react'
import { supabase, linkFailed } from '../services/supabase'
import { GOOGLE_CLIENT_ID } from '../config'
import GoogleButton from './GoogleButton'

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
        <div className="bg-[#EAF3DE] rounded-xl p-4 text-center">
          <div className="text-2xl mb-1">📬</div>
          <p className="text-sm font-medium text-[#1C1C1A]">Mira tu correo</p>
          <p className="text-xs text-[#3B6D11] mt-1 break-words">
            Hemos enviado un enlace a {email}. Ábrelo en este mismo navegador para entrar.
          </p>
          <button type="button" onClick={() => setSent(false)} className="text-xs text-[#888780] underline mt-3">Usar otro correo</button>
        </div>
      ) : (
        <>
          {GOOGLE_CLIENT_ID && (
            <>
              <GoogleButton onError={setError} />
              <div className="flex items-center gap-3 my-4 text-xs text-[#888780]">
                <span className="h-px flex-1 bg-[#E0DED6]" />o con tu correo<span className="h-px flex-1 bg-[#E0DED6]" />
              </div>
            </>
          )}
          <form onSubmit={sendEmail}>
            <input type="email" required autoComplete="email" aria-label="Correo electrónico" placeholder="tu@correo.com"
              value={email} onChange={e => setEmail(e.target.value)}
              className="w-full border border-[#E0DED6] rounded-xl px-3.5 py-3 text-base text-[#1C1C1A] bg-white outline-none focus:border-[#639922]" />
            <button disabled={busy}
              className="w-full mt-2 bg-[#639922] text-white py-3 rounded-xl text-sm font-medium hover:bg-[#3B6D11] disabled:opacity-40 transition-all">
              {busy ? 'Enviando…' : 'Continuar con el correo'}
            </button>
          </form>
        </>
      )}
      {error && <p role="alert" className="text-xs text-[#A32D2D] mt-2 text-center">{error}</p>}
    </div>
  )
}
