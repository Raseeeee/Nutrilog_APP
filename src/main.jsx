import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  // Los ficheros de esta visita se cargaron antes que el service worker: se guardan ahora
  navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready).then(async () => {
    const cache = await caches.open('kiloplato-v1')
    const files = [...document.querySelectorAll('script[src], link[rel="stylesheet"]')].map(el => el.src || el.href)
    await cache.addAll(files.filter(url => new URL(url).origin === location.origin))
    await import('./components/BarcodeScannerModal') // deja listo el lector
  }).catch(() => {})
}
