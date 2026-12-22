// BrowserMultiFormatReader viene de @zxing/browser
// DecodeHintType y BarcodeFormat vienen de @zxing/library — paquetes separados
import { BrowserMultiFormatReader } from '@zxing/browser'
import { DecodeHintType, BarcodeFormat } from '@zxing/library'

// Solo formatos de productos: con menos formatos lee antes y se equivoca menos
const HINTS = new Map([
  [DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13, BarcodeFormat.EAN_8, BarcodeFormat.UPC_A]],
  [DecodeHintType.TRY_HARDER, true],
])

export function createBarcodeReader() {
  return new BrowserMultiFormatReader(HINTS, { delayBetweenScanAttempts: 150, delayBetweenScanSuccess: 150 })
}

// Cámara trasera sin depender del nombre que le ponga cada móvil o idioma
export const CAMERA = {
  audio: false,
  video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
}
