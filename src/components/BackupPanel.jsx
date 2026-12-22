import { useRef, useState } from 'react'
import { createBackup, parseBackup } from '../utils/backup'
import { todayInSpain } from '../utils/dates'
import Icon from './Icon'

export default function BackupPanel({ log, profile, onImport }) {
  const fileRef = useRef()
  const [message, setMessage] = useState(null)

  function handleExport() {
    const url  = URL.createObjectURL(new Blob([createBackup(log, profile)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `kiloplato-copia-${todayInSpain()}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 10000)
    setMessage({ text: 'Copia creada. Guárdala fuera de este móvil (Drive, correo…).' })
  }

  async function handleImport(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const added = onImport(parseBackup(await file.text()))
      setMessage({ text: `Copia importada: ${added} ${added === 1 ? 'comida nueva' : 'comidas nuevas'}.` })
    } catch (err) {
      setMessage({ text: err.message, error: true })
    }
  }

  return (
    <>
      <h2 className="section">Copia de seguridad</h2>
      <div className="card overflow-hidden divide-y divide-line mb-2">
        {profile && <button onClick={handleExport} className="row"><Icon name="export" className="text-brand" />Exportar mis datos</button>}
        <button onClick={() => fileRef.current?.click()} className="row"><Icon name="import" className="text-brand" />Importar una copia</button>
      </div>
      <p role="status" className={`text-[13px] px-4 mb-7 ${message ? (message.error ? 'text-danger' : 'text-brandink') : 'text-muted'}`}>
        {message?.text || (profile ? 'Importar añade lo que falte; no borra nada.' : '¿Ya usabas Kiloplato? Recupera tu diario y tu perfil.')}
      </p>
      <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={handleImport} />
    </>
  )
}
