const token = name => `rgb(var(--${name}) / <alpha-value>)`

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        // La letra del propio móvil: San Francisco en iPhone, Roboto en Android
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Roboto', "'Segoe UI'", 'system-ui', 'sans-serif'],
      },
      // Los valores claros y oscuros están en src/index.css
      colors: Object.fromEntries([
        'bg', 'card', 'fill', 'line', 'ink', 'muted', 'brand', 'onbrand', 'brandsoft', 'brandink',
        'danger', 'dangersoft', 'warn', 'warnsoft', 'protein', 'carbs', 'fat', 'water',
      ].map(name => [name, token(name)])),
    },
  },
  plugins: [],
}
