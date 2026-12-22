# Kiloplato 🥗

Diario de alimentación gratuito. Funciona sin cuenta; con cuenta, el diario se guarda en la nube.

## Stack

| Pieza | Solución | Coste |
|---|---|---|
| Frontend | React + Vite + Tailwind CSS | Gratis |
| Datos de alimentos | OpenFoodFacts (productos) y USDA FoodData Central (básicos) | Gratis |
| Reconocimiento de imágenes | Gemma 4 en Cloudflare Workers AI | Gratis (10.000 neuronas/día, unas 700 fotos) |
| Persistencia | LocalStorage + Supabase (con cuenta) | Gratis |
| Hosting | Vercel (web) y Cloudflare Workers (fotos) | Gratis |

## Instalación local

```bash
npm install
npm run dev
```

## Publicar

- **Web:** Vercel publica sola cada cambio que llega a `main`. Dirección: https://kiloplato.vercel.app
- **Análisis de fotos:** es un Worker de Cloudflare (`worker/`). Después de cambiarlo hay que publicarlo:

```bash
npx wrangler deploy
```

No hay claves que guardar: el Worker usa la IA de la cuenta de Cloudflare. `vercel.json` le reenvía `/api/analyze`.
Al agotar la cuota gratuita del día, el análisis se para hasta el siguiente; no se cobra nada.

Si cambia la dirección de la web, añádela en Supabase → Authentication → URL Configuration.

## Supabase

Las tablas y reglas de acceso están en `supabase/schema.sql`. La URL y la clave pública, en `src/config.js`.

## Estructura del proyecto

```
worker/            ← análisis de fotos (Cloudflare)
public/            ← iconos, instalación, uso sin conexión y privacidad
src/App.jsx        ← pestañas y navegación
src/components/    ← pantallas (*Screen, *Tab) y paneles (*Sheet)
src/hooks/         ← diario, perfil, día elegido y sincronización
src/services/      ← productos, códigos de barras, IA y nube
src/index.css      ← colores (claro y oscuro) y estilos comunes
```

Las comidas del día se cambian en `src/utils/meals.js`.
