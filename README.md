# Kiloplato 🥗

Diario de alimentación gratuito. Funciona sin cuenta; con cuenta, el diario se guarda en la nube.

## Stack

| Pieza | Solución | Coste |
|---|---|---|
| Frontend | React + Vite + Tailwind CSS | Gratis |
| Datos de alimentos | OpenFoodFacts (productos) y USDA FoodData Central (básicos) | Gratis |
| Reconocimiento de imágenes | Google Gemini Flash | Gratis (15 rpm) |
| Persistencia | LocalStorage + Supabase (con cuenta) | Gratis |
| Hosting | Vercel Hobby (o Cloudflare Workers) | Gratis |

## Instalación local

```bash
npm install
npm run dev
```

## Obtener API key de Gemini (gratis)

1. Ve a https://aistudio.google.com/app/apikey
2. Crea una API key.
3. Guárdala solo en Vercel → Settings → Environment Variables como `GEMINI_API_KEY`.
   Nunca con el prefijo `VITE_`: eso la publicaría en la web. La usa `api/analyze.js`.
4. El plan gratuito incluye **15 peticiones/minuto** y **1M tokens/día** — más que suficiente para uso personal.

## Deploy en Vercel (gratis)

```bash
# Opción A: desde CLI
npx vercel

# Opción B: desde GitHub
# 1. Sube el proyecto a un repo de GitHub
# 2. Ve a vercel.com → New Project → importa el repo
# 3. En "Environment Variables", añade GEMINI_API_KEY
# 4. Haz clic en Deploy
```

Vercel detecta Vite automáticamente. No necesitas configuración adicional.

## Deploy en Cloudflare Workers

`wrangler.jsonc` y `worker/index.js` ya están preparados. En Cloudflare → Workers & Pages → Create → importar el repo:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Después, en Settings → Variables and Secrets, añade `GEMINI_API_KEY` como *Secret*.

Por último, añade la dirección nueva en Supabase → Authentication → URL Configuration.

## Supabase

Las tablas y reglas de acceso están en `supabase/schema.sql`. La URL y la clave pública, en `src/config.js`.

## Estructura del proyecto

```
api/analyze.js     ← análisis de fotos (servidor)
worker/            ← la misma función para Cloudflare
public/            ← iconos, instalación, uso sin conexión y privacidad
src/App.jsx        ← pestañas y navegación
src/components/    ← pantallas (*Screen, *Tab) y paneles (*Sheet)
src/hooks/         ← diario, perfil, día elegido y sincronización
src/services/      ← productos, códigos de barras, IA y nube
src/index.css      ← colores (claro y oscuro) y estilos comunes
```

Las comidas del día se cambian en `src/utils/meals.js`.
