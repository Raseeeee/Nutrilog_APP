import { useState } from 'react'
import { supabase, linkFailed } from '../services/supabase'

const STATUS = {
  idle: '', syncing: 'Guardando en la nube…', ok: '✓ Todo guardado en la nube',
  error: 'Sin guardar en la nube todavía. Se reintentará solo.',
  'other-account': 'Este dispositivo tiene cambios sin subir de otra cuenta. Sal y entra con esa cuenta primero.',
}
const INPUT  = 'flex-1 min-w-0 border border-[#E0DED6] rounded-xl px-3.5 py-2.5 text-sm text-[#1C1C1A] bg-white outline-none focus:border-[#639922]'
const BUTTON = 'bg-[#639922] text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-[#3B6D11] disabled:opacity-40 transition-all shrink-0'

function errorText(error) {
  if (error.status === 429) return 'Demasiados correos seguidos. Espera un rato y prueba otra vez.'
  if (error.code === 'signup_disabled' || error.code === 'otp_disabled') return 'Ahora mismo no se admiten cuentas nuevas.'
  if (error.code === 'email_address_not_authorized') return 'Todavía no se pueden enviar correos a esa dirección.'
  return 'No se ha podido completar. Comprueba internet y prueba otra vez.'
}

export default function AccountPanel({ cloud, note }) {
  const [email, setEmail] = useState('')
  const [sent, setSent]   = useState(false)
  const [busy, setBusy]   = useState(false)
  const [error, setError] = useState(linkFailed ? 'El enlace ha caducado o ya se usó. Pide otro.' : null)

  async function run(action) {
    setBusy(true); setError(null)
    try { await action() } catch (e) { setError(e.message) } finally { setBusy(false) }
  }

  const sendEmail = e => {
    e.preventDefault()
    run(async () => {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(), options: { emailRedirectTo: window.location.origin },
      })
      if (error) throw new Error(errorText(error))
      setSent(true)
    })
  }

  return (
    <div className="mt-8 pt-5 border-t border-[#E0DED6]">
      <h3 className="text-sm font-medium text-[#1C1C1A]">Tu cuenta</h3>
      {cloud.user ? (
        <>
          <p className="text-xs text-[#888780] mt-0.5 break-all">{cloud.user.email}</p>
          <p className={`text-xs mt-1 mb-3 ${/^(error|other)/.test(cloud.status) ? 'text-[#A32D2D]' : 'text-[#3B6D11]'}`}>{STATUS[cloud.status]}</p>
          <button onClick={() => run(cloud.signOut)} disabled={busy} className="text-xs text-[#888780] underline">
            {busy ? 'Saliendo…' : 'Cerrar sesión en este dispositivo'}
          </button>
        </>
      ) : (
        <>
          <p className="text-xs text-[#888780] mt-0.5 mb-3">
            {note || 'Entra con tu correo para guardar tu diario en la nube y recuperarlo en cualquier móvil.'}
          </p>
          {!sent ? (
            <form onSubmit={sendEmail} className="flex gap-2">
              <input type="email" required autoComplete="email" aria-label="Correo" placeholder="tu@correo.com"
                value={email} onChange={e => setEmail(e.target.value)} className={INPUT} />
              <button disabled={busy} className={BUTTON}>{busy ? '…' : 'Entrar'}</button>
            </form>
          ) : (
            <div>
              <p className="text-xs text-[#1C1C1A]">Te hemos enviado un correo a {email}. Abre el enlace en este mismo navegador para entrar.</p>
              <button type="button" onClick={() => setSent(false)} className="text-xs text-[#888780] underline mt-2">Usar otro correo</button>
            </div>
          )}
        </>
      )}
      {error && <p role="alert" className="text-xs text-[#A32D2D] mt-2">{error}</p>}
    </div>
  )
}
