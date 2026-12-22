import { setAiConsent } from '../services/consent'
import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../services/supabase'
import { pull, syncOnce } from '../services/sync'
import { QUEUED_EVENT, clearOwner, diffOps, getOwner, isGuest, queue, readOutbox, setGuest, setOwner } from '../services/outbox'
import { mergeLogs } from '../utils/backup'

/**
 * Cuenta y copia en la nube. El móvil siempre guarda en local y funciona sin
 * conexión; esto sube los cambios y trae los de otros dispositivos.
 */
export function useCloud({ getLog, replaceLog, getProfile, replaceProfile }) {
  const [user, setUser]     = useState(null)
  const [ready, setReady]   = useState(false) // ya se sabe si hay sesión
  const [guest, setGuestState] = useState(isGuest)
  const [status, setStatus] = useState('idle') // idle | syncing | ok | error | other-account
  const local   = useRef()
  local.current = { getLog, replaceLog, getProfile, replaceProfile }
  const running = useRef(null)
  const again   = useRef(false)
  const userId  = user?.id

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null)
      setReady(true)
      if (session) { setGuest(false); setGuestState(false) }
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const runSync = useCallback(async () => {
    const { getLog, replaceLog, getProfile, replaceProfile } = local.current
    const owner = getOwner()

    if (owner && owner !== userId) {
      // Datos de otra cuenta: si tiene cambios sin subir, no se pisan
      if (Object.keys(readOutbox()).length) { setStatus('other-account'); return false }
      clearOwner(); replaceLog({}); replaceProfile(null)
    }

    if (getOwner() !== userId) {
      // Primera vez en este dispositivo: se une lo local con lo que haya en la nube
      const remote = await pull(supabase)
      const merged = mergeLogs(remote.log, asDays(getLog())).log
      setOwner(userId)
      queue({
        ...diffOps(remote.log, merged),
        ...(!remote.profile && getProfile() ? { p: getProfile() } : {}),
      })
      replaceLog(merged)
    }

    const result = await syncOnce(supabase)
    replaceLog(result.log)
    if (result.profile) replaceProfile(result.profile)
    return true
  }, [userId])

  const sync = useCallback(() => {
    if (!userId) return Promise.resolve(false)
    if (running.current) { again.current = true; return running.current }
    setStatus('syncing')
    running.current = (async () => {
      try {
        let ok
        do { again.current = false; ok = await runSync() } while (ok && again.current)
        if (ok) setStatus('ok')
        return ok
      } catch (err) {
        console.error('sync', err?.message)
        setStatus('error')
        return false
      } finally { running.current = null }
    })()
    return running.current
  }, [userId, runSync])

  useEffect(() => {
    if (!userId) { setStatus('idle'); return }
    let timer
    const soon    = () => { clearTimeout(timer); timer = setTimeout(sync, 1000) }
    const visible = () => { if (document.visibilityState === 'visible') soon() }
    const retry   = setInterval(() => { if (Object.keys(readOutbox()).length) soon() }, 60000)
    sync()
    window.addEventListener(QUEUED_EVENT, soon)
    window.addEventListener('online', soon)
    document.addEventListener('visibilitychange', visible)
    return () => {
      clearTimeout(timer); clearInterval(retry)
      window.removeEventListener(QUEUED_EVENT, soon)
      window.removeEventListener('online', soon)
      document.removeEventListener('visibilitychange', visible)
    }
  }, [userId, sync])

  // Al salir se vacía el dispositivo, pero solo si todo está ya en la nube
  async function signOut() {
    if (status !== 'other-account') {
      const ok = await sync()
      if (!ok || Object.keys(readOutbox()).length) {
        throw new Error('No se han podido subir los últimos cambios. Conéctate a internet antes de salir.')
      }
    }
    const { error } = await supabase.auth.signOut({ scope: 'local' })
    if (error) throw new Error('No se ha podido cerrar la sesión. Prueba otra vez.')
    if (status !== 'other-account') {
      clearOwner(); local.current.replaceLog({}); local.current.replaceProfile(null)
    }
  }

  function wipeDevice() {
    clearOwner(); setGuest(false); setGuestState(false); setAiConsent(false)
    local.current.replaceLog({}); local.current.replaceProfile(null)
  }

  // Borra la cuenta y todo lo guardado en la nube. No se puede deshacer.
  async function deleteAccount() {
    if (user) {
      const { error } = await supabase.rpc('delete_account')
      if (error) throw new Error('No se ha podido borrar la cuenta. Comprueba internet y prueba otra vez.')
      await supabase.auth.signOut({ scope: 'local' })
    }
    wipeDevice()
  }

  function continueAsGuest() {
    setGuest(true); setGuestState(true)
  }

  // Con datos de una cuenta se deja pasar aunque la sesión no se pueda renovar (sin conexión)
  const allowed = Boolean(user || guest || getOwner())

  return { user, status, ready, allowed, continueAsGuest, sync, signOut, deleteAccount }
}

// Formato antiguo (array plano) → formato actual
function asDays(log) {
  return Object.fromEntries(Object.entries(log).map(([day, d]) =>
    [day, Array.isArray(d) ? { entries: d, water: 0 } : { entries: d.entries || [], water: d.water || 0 }]))
}
