import { useEffect, useRef, useState } from 'react'
import { useNutriLog } from './hooks/useNutriLog'
import { useProfile } from './hooks/useProfile'
import { useSelectedDay } from './hooks/useSelectedDay'
import { useCloud } from './hooks/useCloud'
import CalendarTab from './components/CalendarTab'
import DiaryScreen from './components/DiaryScreen'
import Icon from './components/Icon'
import LoginScreen from './components/LoginScreen'
import ProfileScreen from './components/ProfileScreen'
import ProfileSetup from './components/ProfileSetup'
import ScanTab from './components/ScanTab'
import SearchTab from './components/SearchTab'
import TabBar from './components/TabBar'

const Frame = ({ children }) => <div className="relative h-full max-w-md mx-auto overflow-hidden bg-bg">{children}</div>

export default function App() {
  const [tab, setTab]         = useState('today')
  const [topSignal, setTop]   = useState(0)
  const [meal, setMeal]       = useState(null) // comida elegida con el "+" del diario
  const [toast, setToast]     = useState(null)
  const [editingProfile, setEditingProfile] = useState(false)
  const { day, setDay, today, lateNight } = useSelectedDay()
  const { entries, totals, water, addFood, removeFood, addWater, importLog, log, getLog, replaceLog } = useNutriLog(day)
  const { profile, goals, saveProfile, getProfile, replaceProfile } = useProfile()
  const cloud = useCloud({ getLog, replaceLog, getProfile, replaceProfile })
  const toastTimer = useRef()
  useEffect(() => () => clearTimeout(toastTimer.current), [])

  function handleImport(backup) {
    const added = importLog(backup.log)
    if (!profile && backup.profile) saveProfile(backup.profile)
    return added
  }

  // Una cuenta recién abierta en este dispositivo puede tener ya perfil en la nube
  const loadingAccount = cloud.user && !profile && (cloud.status === 'idle' || cloud.status === 'syncing')
  if (!cloud.ready || loadingAccount) {
    return (
      <Frame>
        <div role="status" aria-label="Cargando tu diario" className="h-full flex items-center justify-center">
          <img src="/icon.svg" alt="" width="96" height="96" className="rounded-[22px] animate-pulse" />
        </div>
      </Frame>
    )
  }

  if (!cloud.allowed) {
    return <Frame><LoginScreen hasLocalData={Object.keys(log).length > 0} onGuest={cloud.continueAsGuest} /></Frame>
  }

  if (!profile) {
    return <Frame><ProfileSetup log={log} onImport={handleImport} onSave={saveProfile} /></Frame>
  }

  function selectTab(id) {
    if (id === tab) setTop(n => n + 1)
    setMeal(null)
    setTab(id)
  }

  function handleAdd(product, qty, chosenMeal) {
    addFood(product, qty, chosenMeal)
    navigator.vibrate?.(10)
    setMeal(null)
    setTab('today')
    setToast(`Añadido a ${chosenMeal.toLowerCase()}`)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 2200)
  }

  const common = id => ({ active: tab === id, topSignal: tab === id ? topSignal : 0 })

  return (
    <Frame>
      <main>
        <DiaryScreen {...common('today')} day={day} setDay={setDay} today={today} lateNight={lateNight} log={log}
          entries={entries} totals={totals} goals={goals} water={water} onAddWater={addWater} onRemove={removeFood}
          onAddTo={m => { setMeal(m); setTab('search') }} />
        <SearchTab {...common('search')} meal={meal} onAdd={handleAdd} />
        <ScanTab {...common('scan')} meal={meal} onAdd={handleAdd} cloud={cloud} />
        <CalendarTab {...common('calendar')} log={log} goals={goals} onOpenDay={d => { setDay(d); setTab('today') }} />
        <ProfileScreen {...common('profile')} profile={profile} goals={goals} cloud={cloud} log={log}
          onImport={handleImport} onEdit={() => setEditingProfile(true)} />
      </main>
      <TabBar active={tab} onSelect={selectTab} />

      {editingProfile && (
        <ProfileSetup existing={profile} log={log} onCancel={() => setEditingProfile(false)}
          onSave={data => { saveProfile(data); setEditingProfile(false) }} />
      )}
      {toast && (
        <div className="absolute inset-x-0 top-[calc(env(safe-area-inset-top)+10px)] z-30 flex justify-center pointer-events-none">
          <div role="status" className="toast-in flex items-center gap-2 bg-ink text-bg rounded-full pl-3 pr-4 h-11 text-[15px] font-semibold shadow-lg">
            <Icon name="check" size={20} stroke={2.8} />{toast}
          </div>
        </div>
      )}
    </Frame>
  )
}
