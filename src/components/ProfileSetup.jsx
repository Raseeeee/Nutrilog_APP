import { useState } from 'react'
import { useBackButton } from '../hooks/useBackButton'
import BackupPanel from './BackupPanel'
import Icon from './Icon'

export const GOALS = [
  { id: 'lose_fat',    label: 'Perder grasa',           desc: 'Déficit moderado y mucha proteína' },
  { id: 'lose_weight', label: 'Perder peso',            desc: 'Déficit de calorías general' },
  { id: 'maintain',    label: 'Mantenerme',             desc: 'Las calorías que gastas' },
  { id: 'gain_muscle', label: 'Ganar músculo',          desc: 'Más calorías y mucha proteína' },
  { id: 'recomp',      label: 'Recomposición corporal', desc: 'Perder grasa y ganar músculo' },
]

const FIELDS = [
  { key: 'age',    label: 'Edad',   unit: 'años', min: 14,  max: 110 },
  { key: 'weight', label: 'Peso',   unit: 'kg',   min: 30,  max: 300 },
  { key: 'height', label: 'Altura', unit: 'cm',   min: 120, max: 230 },
]

function BackHandler({ onBack }) { useBackButton(onBack); return null }

export default function ProfileSetup({ onSave, existing, log, onImport, onCancel }) {
  const [step, setStep] = useState(0)
  const [data, setData] = useState(existing || { name: '', age: '', weight: '', height: '', gender: 'male', goal: 'maintain' })
  const set   = (key, val) => setData(d => ({ ...d, [key]: val }))
  const wrong = FIELDS.find(f => data[f.key] !== '' && !(Number(data[f.key]) >= f.min && Number(data[f.key]) <= f.max))
  const ready = !wrong && FIELDS.every(f => data[f.key] !== '')

  function next(e) {
    e.preventDefault()
    if (step === 0) { document.activeElement?.blur?.(); setStep(1); return }
    onSave({ ...data, age: Number(data.age), weight: Number(data.weight), height: Number(data.height) })
  }

  return (
    <form onSubmit={next} className={`absolute inset-0 z-30 bg-bg flex flex-col ${existing ? 'push-in' : 'fade-in'}`}>
      {existing && <BackHandler onBack={onCancel} />}
      {step === 1 && <BackHandler onBack={() => setStep(0)} />}
      <div className="pt-[env(safe-area-inset-top)]">
        <div className="h-[52px] px-2 flex items-center">
          {(existing || step === 1) && (
            <button type="button" onClick={() => (step === 1 ? setStep(0) : onCancel())} aria-label="Atrás" className="w-11 h-11 flex items-center justify-center text-brand active:opacity-50"><Icon name="back" size={26} stroke={2.4} /></button>
          )}
          <div className="flex-1 flex gap-1.5 px-3">
            {[0, 1].map(i => <div key={i} className={`h-1 flex-1 rounded-full ${i <= step ? 'bg-brand' : 'bg-line'}`} />)}
          </div>
        </div>
      </div>

      <div key={step} className="scroller flex-1 px-5 pt-3 pb-6 fade-in">
        {step === 0 ? (
          <>
            <h1 className="text-[30px] leading-tight font-bold tracking-tight">{existing ? 'Tus datos' : 'Empecemos por ti'}</h1>
            <p className="text-[16px] text-muted mt-1 mb-6">Sirven para calcular tus calorías y macros.</p>
            <div className="card overflow-hidden divide-y divide-line mb-3">
              <label className="flex items-center min-h-[54px] px-4 text-[17px]">
                <span className="w-24">Nombre</span>
                <input value={data.name} onChange={e => set('name', e.target.value)} maxLength={40} autoComplete="given-name" placeholder="Opcional"
                  className="flex-1 min-w-0 h-[54px] bg-transparent text-right placeholder-muted outline-none" />
              </label>
              {FIELDS.map(({ key, label, unit }) => (
                <label key={key} className="flex items-center min-h-[54px] px-4 text-[17px]">
                  <span className="w-24">{label}</span>
                  <input type="number" inputMode="decimal" step="any" value={data[key]} onChange={e => set(key, e.target.value)} placeholder="–"
                    className="flex-1 min-w-0 h-[54px] bg-transparent text-right tabular-nums placeholder-muted outline-none" />
                  <span className="w-12 text-right text-muted">{unit}</span>
                </label>
              ))}
            </div>
            {wrong && <p role="alert" className="text-[14px] text-danger px-4 mb-3">{wrong.label}: pon un número entre {wrong.min} y {wrong.max}.</p>}
            <h2 className="section mt-5">Sexo biológico (para la fórmula)</h2>
            <div role="radiogroup" className="flex bg-fill rounded-2xl p-1 mb-8">
              {[['male', 'Hombre'], ['female', 'Mujer']].map(([id, label]) => (
                <button key={id} type="button" role="radio" aria-checked={data.gender === id} onClick={() => set('gender', id)}
                  className={`flex-1 h-11 rounded-xl text-[16px] font-medium transition ${data.gender === id ? 'bg-card shadow-sm' : 'text-muted'}`}>{label}</button>
              ))}
            </div>
            {!existing && <BackupPanel log={log} onImport={onImport} />}
          </>
        ) : (
          <>
            <h1 className="text-[30px] leading-tight font-bold tracking-tight">¿Cuál es tu objetivo?</h1>
            <p className="text-[16px] text-muted mt-1 mb-6">Puedes cambiarlo cuando quieras.</p>
            <div role="radiogroup" className="card overflow-hidden divide-y divide-line">
              {GOALS.map(g => (
                <button key={g.id} type="button" role="radio" aria-checked={data.goal === g.id} onClick={() => set('goal', g.id)} className="row min-h-[68px]">
                  <span className="flex-1"><span className="block font-medium">{g.label}</span><span className="block text-[14px] text-muted">{g.desc}</span></span>
                  {data.goal === g.id && <Icon name="check" className="text-brand" stroke={2.8} />}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+16px)]">
        <button disabled={!ready} className="btn-main">{step === 0 ? 'Siguiente' : existing ? 'Guardar' : 'Empezar'}</button>
      </div>
    </form>
  )
}
