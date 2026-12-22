import { useEffect, useRef } from 'react'

// Pantallas abiertas encima de la app. El botón o gesto "atrás" cierra la última.
const open = []
let ignored = 0

window.addEventListener('popstate', () => {
  if (ignored > 0) { ignored--; return }
  open.pop()?.close()
})

export function useBackButton(onBack) {
  const latest = useRef(onBack)
  latest.current = onBack

  useEffect(() => {
    const entry = { close: () => latest.current() }
    const timer = setTimeout(() => {
      open.push(entry)
      history.pushState({ overlay: true }, '')
    }, 0)
    return () => {
      clearTimeout(timer)
      const at = open.indexOf(entry)
      if (at < 0) return
      open.splice(at, 1)
      ignored++
      history.back()
    }
  }, [])
}
