import { useState } from 'react'
import LoginForm from './LoginForm'

const STATUS = {
  idle: '', syncing: 'Guardando en la nube…', ok: '✓ Todo guardado en la nube',
  error: 'Sin guardar en la nube todavía. Se reintentará solo.',
  'other-account': 'Este dispositivo tiene cambios sin subir de otra cuenta. Sal y entra con esa cuenta primero.',
}

export default function AccountPanel({ cloud, note }) {
  const [busy, setBusy]   = useState(false)
  const [error, setError] = useState(null)

  async function signOut() {
    setBusy(true); setError(null)
    try { await cloud.signOut() } catch (e) { setError(e.message) } finally { setBusy(false) }
  }

  return (
    <div className="mt-8 pt-5 border-t border-[#E0DED6]">
      <h3 className="text-sm font-medium text-[#1C1C1A]">Tu cuenta</h3>
      {cloud.user ? (
        <>
          <p className="text-xs text-[#888780] mt-0.5 break-all">{cloud.user.email}</p>
          <p className={`text-xs mt-1 mb-3 ${/^(error|other)/.test(cloud.status) ? 'text-[#A32D2D]' : 'text-[#3B6D11]'}`}>{STATUS[cloud.status]}</p>
          <button onClick={signOut} disabled={busy} className="text-xs text-[#888780] underline">
            {busy ? 'Saliendo…' : 'Cerrar sesión en este dispositivo'}
          </button>
          {error && <p role="alert" className="text-xs text-[#A32D2D] mt-2">{error}</p>}
        </>
      ) : (
        <>
          <p className="text-xs text-[#888780] mt-0.5 mb-3">
            {note || 'Estás como invitado: tus datos solo están en este dispositivo. Entra para guardarlos en la nube.'}
          </p>
          <LoginForm />
        </>
      )}
    </div>
  )
}
