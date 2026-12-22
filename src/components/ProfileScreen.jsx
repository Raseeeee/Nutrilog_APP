import { useState } from 'react'
import { hasAiConsent, setAiConsent } from '../services/consent'
import AccountPanel from './AccountPanel'
import BackupPanel from './BackupPanel'
import HelpPanel from './HelpPanel'
import Icon from './Icon'
import InstallHint from './InstallHint'
import Screen from './Screen'
import Sheet from './Sheet'
import { GOALS } from './ProfileSetup'

export default function ProfileScreen({ active, topSignal, profile, goals, cloud, log, onImport, onEdit }) {
  const [consent, setConsent]   = useState(hasAiConsent)
  const [deleting, setDeleting] = useState(false)
  const [busy, setBusy]         = useState(false)
  const [error, setError]       = useState(null)
  const goal = GOALS.find(g => g.id === profile.goal)

  // El permiso también se puede dar desde Escanear
  if (active && consent !== hasAiConsent()) setConsent(hasAiConsent())

  async function remove() {
    setBusy(true); setError(null)
    try { await cloud.deleteAccount() } catch (e) { setError(e.message); setBusy(false) }
  }

  return (
    <Screen title={profile.name || 'Perfil'} active={active} topSignal={topSignal}>
      <button onClick={onEdit} className="card w-full p-4 text-left active:scale-[.99] transition mb-2">
        <span className="flex items-center gap-3 mb-3">
          <Icon name="target" className="text-brand" />
          <span className="flex-1 text-[17px] font-semibold">{goal?.label || 'Mi objetivo'}</span>
          <span className="text-[16px] text-brand font-medium">Editar</span>
        </span>
        {goals && (
          <span className="grid grid-cols-4 text-center">
            {[['kcal', goals.kcal.toLocaleString('es-ES', { useGrouping: 'always' })], ['Proteína', `${goals.protein} g`], ['Hidratos', `${goals.carbs} g`], ['Grasa', `${goals.fat} g`]].map(([label, value]) => (
              <span key={label}><span className="block text-[17px] font-bold tabular-nums">{value}</span><span className="block text-[12px] text-muted">{label}</span></span>
            ))}
          </span>
        )}
      </button>
      <p className="text-[13px] text-muted px-4 mb-7">
        Es una estimación con la <a href="https://pubmed.ncbi.nlm.nih.gov/2305711/" target="_blank" rel="noreferrer" className="underline">fórmula de Mifflin-St Jeor</a> y actividad moderada. Kiloplato no da consejo médico: consulta a un profesional antes de cambiar tu dieta, sobre todo si eres menor, estás embarazada o tienes alguna enfermedad.
      </p>

      <AccountPanel cloud={cloud} />
      <BackupPanel log={log} profile={profile} onImport={onImport} />
      <HelpPanel />

      <h2 className="section">Aplicación y privacidad</h2>
      <div className="card overflow-hidden divide-y divide-line mb-7">
        <InstallHint asRow />
        <button role="switch" aria-checked={consent} onClick={() => { setAiConsent(!consent); setConsent(!consent) }} className="row">
          <Icon name="camera" className="text-brand" />
          <span className="flex-1">Analizar fotos con Google Gemini</span>
          <span className={`w-[51px] h-[31px] rounded-full p-0.5 transition-colors ${consent ? 'bg-brand' : 'bg-line'}`}>
            <span className={`block w-[27px] h-[27px] rounded-full bg-white shadow transition-transform ${consent ? 'translate-x-5' : ''}`} />
          </span>
        </button>
        <a href="/privacidad.html" target="_blank" rel="noreferrer" className="row"><Icon name="shield" className="text-brand" /><span className="flex-1">Política de privacidad</span><Icon name="next" size={18} className="text-muted" /></a>
        <button onClick={() => { setError(null); setDeleting(true) }} className="row text-danger"><Icon name="trash" />{cloud.user ? 'Borrar mi cuenta y mis datos' : 'Borrar mis datos'}</button>
      </div>

      {deleting && (
        <Sheet title={cloud.user ? '¿Borrar tu cuenta?' : '¿Borrar tus datos?'} onClose={() => setDeleting(false)}>
          <p className="text-[16px] mb-5">
            {cloud.user
              ? 'Se borrarán tu cuenta, tu perfil y todo tu diario, en la nube y en este dispositivo.'
              : 'Se borrarán tu perfil y todo tu diario de este dispositivo.'}{' '}
            <b>No se puede deshacer.</b> Si quieres conservarlos, exporta antes una copia.
          </p>
          {error && <p role="alert" className="text-[15px] text-danger mb-3">{error}</p>}
          <button onClick={remove} disabled={busy} className="btn-danger mb-2">{busy ? 'Borrando…' : 'Borrar definitivamente'}</button>
          <button onClick={() => setDeleting(false)} disabled={busy} className="btn-soft">Cancelar</button>
        </Sheet>
      )}
    </Screen>
  )
}
