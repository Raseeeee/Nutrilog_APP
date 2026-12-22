import { useRef, useState } from 'react'
import { createBackup, parseBackup } from '../utils/backup'
import { todayInSpain } from '../utils/dates'

const BUTTON = 'flex-1 py-2.5 rounded-xl border border-[#E0DED6] bg-white text-sm text-[#1C1C1A] hover:border-[#639922] hover:bg-[#EAF3DE] transition-all'

export default function BackupPanel({ log, profile, onImport }) {
  const fileRef = useRef()
  const [message, setMessage] = useState(null)

  function handleExport() {
    const url  = URL.createObjectURL(new Blob([createBackup(log, profile)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `nutrilog-copia-${todayInSpain()}.json`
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
    <div className="mt-8 pt-5 border-t border-[#E0DED6]">
      <h3 className="text-sm font-medium text-[#1C1C1A]">Copia de seguridad</h3>
      <p className="text-xs text-[#888780] mt-0.5 mb-3">
        {profile
          ? 'Importar añade lo que falte; no borra nada ni cambia tu perfil.'
          : '¿Ya usabas NutriLog? Importa tu copia para recuperar tu diario y tu perfil.'}
      </p>
      <div className="flex gap-2">
        {profile && <button onClick={handleExport} className={BUTTON}>Exportar</button>}
        <button onClick={() => fileRef.current?.click()} className={BUTTON}>Importar</button>
      </div>
      <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={handleImport} />
      {message && (
        <p role="status" className={`text-xs mt-2 ${message.error ? 'text-[#A32D2D]' : 'text-[#3B6D11]'}`}>{message.text}</p>
      )}
    </div>
  )
}
