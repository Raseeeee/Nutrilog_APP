import { useEffect, useRef } from 'react'
import { supabase } from '../services/supabase'
import { GOOGLE_CLIENT_ID } from '../config'

let scriptPromise = null
function loadGoogle() {
  scriptPromise ||= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.onload = () => resolve(window.google)
    script.onerror = () => { scriptPromise = null; script.remove(); reject(new Error('Google no disponible')) }
    document.head.appendChild(script)
  })
  return scriptPromise
}

async function sha256(text) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, '0')).join('')
}

/** Botón oficial de Google. Google recibe el nonce cifrado y Supabase comprueba el original. */
export default function GoogleButton({ onError }) {
  const boxRef   = useRef()
  const errorRef = useRef(onError)
  errorRef.current = onError

  useEffect(() => {
    let active = true
    async function start() {
      try {
        const nonce  = crypto.randomUUID()
        const hashed = await sha256(nonce)
        const google = await loadGoogle()
        if (!active || !boxRef.current) return
        google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          nonce: hashed,
          callback: async ({ credential }) => {
            const { error } = await supabase.auth.signInWithIdToken({ provider: 'google', token: credential, nonce })
            if (error) errorRef.current('No se ha podido entrar con Google. Prueba otra vez.')
          },
        })
        google.accounts.id.renderButton(boxRef.current, {
          theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', locale: 'es',
          width: Math.min(400, boxRef.current.offsetWidth),
        })
      } catch {
        if (active) errorRef.current('No se ha podido cargar Google. Usa tu correo.')
      }
    }
    start()
    return () => { active = false }
  }, [])

  return <div ref={boxRef} className="flex justify-center min-h-[44px]" />
}
