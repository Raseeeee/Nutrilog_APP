export function hasValidCheckDigit(digits) {
  if (![8, 12, 13, 14].includes(digits.length)) return false
  const sum = [...digits.slice(0, -1)].reverse()
    .reduce((total, d, i) => total + Number(d) * (i % 2 === 0 ? 3 : 1), 0)
  return (10 - (sum % 10)) % 10 === Number(digits.at(-1))
}

// Devuelve el código listo para buscar, o null si está incompleto o mal leído
export function normalizeBarcode(code) {
  const digits = String(code).replace(/\D/g, '')
  if (!hasValidCheckDigit(digits)) return null
  if (digits.length === 12) return '0' + digits
  if (digits.length === 14 && digits[0] === '0') return digits.slice(1)
  return digits
}

// Los códigos de 13 cifras que empiezan por 2 los crea cada tienda (carne, fruta o queso al peso)
export const isStoreCode = (code) => code.length === 13 && code[0] === '2'
