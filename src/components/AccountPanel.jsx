import { useEffect, useState } from 'react'
import Icon from './Icon'
import LoginForm from './LoginForm'
import Sheet from './Sheet'

const STATUS = {
  idle: '', syncing: 'Guardando en la nube…', ok: 'Todo guardado en la nube',
  error: 'Sin guardar en la nube todavía. Se reintentará solo.',
  'other-account': 'Este dispositivo tiene cambios sin subir de otra cuenta. Sal y entra con esa cuenta primero.',
}

export default function AccountPanel({ cloud }) {
  const [busy, setBusy]   = useState(false)
  const [error, setError] = useState(null)
  const [login, setLogin] = useState(false)
  useEffect(() => { if (cloud.user) setLogin(false) }, [cloud.user])

  async function signOut() {
    setBusy(true); setError(null)
    try { await cloud.signOut() } catch (e) { setError(e.message) } finally { setBusy(false) }
  }

  return (
    <>
      <h2 className="section">Cuenta</h2>
      <div className="card overflow-hidden divide-y divide-line mb-2">
        {cloud.user ? (
          <>
            <div className="px-4 py-3">
              <div className="text-[17px] break-all selectable">{cloud.user.email}</div>
              <div role="status" className={`text-[14px] mt-0.5 ${/^(error|other)/.test(cloud.status) ? 'text-danger' : 'text-brandink'}`}>{STATUS[cloud.status]}</div>
            </div>
            <button onClick={signOut} disabled={busy} className="row"><Icon name="logout" className="text-brand" />{busy ? 'Saliendo…' : 'Cerrar sesión'}</button>
          </>
        ) : (
          <button onClick={() => setLogin(true)} className="row"><Icon name="user" className="text-brand" /><span className="flex-1">Entrar o crear cuenta</span><Icon name="next" size={18} className="text-muted" /></button>
        )}
      </div>
      <p role={error ? 'alert' : undefined} className={`text-[13px] px-4 mb-7 ${error ? 'text-danger' : 'text-muted'}`}>
        {error || (cloud.user ? 'Tu diario se guarda en tu cuenta y lo tienes en todos tus dispositivos.' : 'Estás como invitado: tus datos solo están en este dispositivo.')}
      </p>
      {login && (
        <Sheet title="Entrar" onClose={() => setLogin(false)}>
          <p className="text-[16px] text-muted mb-4">Lo que ya tienes apuntado se añadirá a tu cuenta.</p>
          <LoginForm />
        </Sheet>
      )}
    </>
  )
}
