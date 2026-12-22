export const MEALS = ['Desayuno', 'Almuerzo', 'Cena', 'Snacks']

// Comida que se propone según la hora del móvil
export function mealNow(hour = new Date().getHours()) {
  if (hour >= 4 && hour < 12) return 'Desayuno'
  if (hour >= 12 && hour < 17) return 'Almuerzo'
  if (hour >= 17 && hour < 20) return 'Snacks'
  return 'Cena'
}
