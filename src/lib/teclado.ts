// Teclado español (ISO) de un portátil con Windows: posición de cada tecla, dedo que la pulsa
// y qué pulsaciones hacen falta para cada carácter (mayúsculas con el Mayús de la otra mano,
// tildes con la tecla de la tilde antes de la vocal).

export type Dedo = 'L5' | 'L4' | 'L3' | 'L2' | 'L1' | 'R1' | 'R2' | 'R3' | 'R4' | 'R5'

export interface Tecla {
  code: string
  /** lo que se ve impreso en la tecla */
  rotulo: string
  /** rótulo de arriba (con Mayús), si lo hay */
  arriba?: string
  x: number
  y: number
  w: number
  h?: number
  dedo?: Dedo
}

const fila = (y: number, x0: number, teclas: [string, string, Dedo?, string?][], w = 1): Tecla[] =>
  teclas.map(([code, rotulo, dedo, arriba], i) => ({ code, rotulo, arriba, dedo, x: x0 + i * w, y, w }))

export const TECLAS: Tecla[] = [
  ...fila(0, 0, [
    ['Backquote', 'º', 'L5', 'ª'], ['Digit1', '1', 'L5', '!'], ['Digit2', '2', 'L4', '"'], ['Digit3', '3', 'L3', '·'],
    ['Digit4', '4', 'L2', '$'], ['Digit5', '5', 'L2', '%'], ['Digit6', '6', 'R2', '&'], ['Digit7', '7', 'R2', '/'],
    ['Digit8', '8', 'R3', '('], ['Digit9', '9', 'R4', ')'], ['Digit0', '0', 'R5', '='], ['Minus', "'", 'R5', '?'],
    ['Equal', '¡', 'R5', '¿'],
  ]),
  { code: 'Backspace', rotulo: '⟵', x: 13, y: 0, w: 2, dedo: 'R5' },
  { code: 'Tab', rotulo: 'Tab', x: 0, y: 1, w: 1.5, dedo: 'L5' },
  ...fila(1, 1.5, [
    ['KeyQ', 'Q', 'L5'], ['KeyW', 'W', 'L4'], ['KeyE', 'E', 'L3'], ['KeyR', 'R', 'L2'], ['KeyT', 'T', 'L2'],
    ['KeyY', 'Y', 'R2'], ['KeyU', 'U', 'R2'], ['KeyI', 'I', 'R3'], ['KeyO', 'O', 'R4'], ['KeyP', 'P', 'R5'],
    ['BracketLeft', '`', 'R5', '^'], ['BracketRight', '+', 'R5', '*'],
  ]),
  { code: 'Enter', rotulo: 'Intro', x: 13.5, y: 1, w: 1.5, h: 2, dedo: 'R5' },
  { code: 'CapsLock', rotulo: 'Bloq', x: 0, y: 2, w: 1.75, dedo: 'L5' },
  ...fila(2, 1.75, [
    ['KeyA', 'A', 'L5'], ['KeyS', 'S', 'L4'], ['KeyD', 'D', 'L3'], ['KeyF', 'F', 'L2'], ['KeyG', 'G', 'L2'],
    ['KeyH', 'H', 'R2'], ['KeyJ', 'J', 'R2'], ['KeyK', 'K', 'R3'], ['KeyL', 'L', 'R4'], ['Semicolon', 'Ñ', 'R5'],
    ['Quote', '´', 'R5', '¨'], ['Backslash', 'Ç', 'R5'],
  ]),
  { code: 'ShiftLeft', rotulo: '⇧', x: 0, y: 3, w: 1.25, dedo: 'L5' },
  ...fila(3, 1.25, [
    ['IntlBackslash', '<', 'L5', '>'], ['KeyZ', 'Z', 'L5'], ['KeyX', 'X', 'L4'], ['KeyC', 'C', 'L3'], ['KeyV', 'V', 'L2'],
    ['KeyB', 'B', 'L2'], ['KeyN', 'N', 'R2'], ['KeyM', 'M', 'R2'], ['Comma', ',', 'R3', ';'], ['Period', '.', 'R4', ':'],
    ['Slash', '-', 'R5', '_'],
  ]),
  { code: 'ShiftRight', rotulo: '⇧', x: 12.25, y: 3, w: 2.75, dedo: 'R5' },
  { code: 'ControlLeft', rotulo: 'Ctrl', x: 0, y: 4, w: 1.25 },
  { code: 'MetaLeft', rotulo: '⊞', x: 1.25, y: 4, w: 1.25 },
  { code: 'AltLeft', rotulo: 'Alt', x: 2.5, y: 4, w: 1.25 },
  { code: 'Space', rotulo: '', x: 3.75, y: 4, w: 6.25, dedo: 'R1' },
  { code: 'AltRight', rotulo: 'Alt Gr', x: 10, y: 4, w: 1.25 },
  { code: 'MetaRight', rotulo: '⊞', x: 11.25, y: 4, w: 1.25 },
  { code: 'ContextMenu', rotulo: '☰', x: 12.5, y: 4, w: 1.25 },
  { code: 'ControlRight', rotulo: 'Ctrl', x: 13.75, y: 4, w: 1.25 },
]

export const POR_CODE = new Map(TECLAS.map((t) => [t.code, t]))

/** Tecla en la que descansa cada dedo. */
export const REPOSO: Record<Dedo, string> = {
  L5: 'KeyA', L4: 'KeyS', L3: 'KeyD', L2: 'KeyF', L1: 'Space',
  R1: 'Space', R2: 'KeyJ', R3: 'KeyK', R4: 'KeyL', R5: 'Semicolon',
}

export const NOMBRE_DEDO: Record<Dedo, string> = {
  L5: 'meñique izquierdo', L4: 'anular izquierdo', L3: 'corazón izquierdo', L2: 'índice izquierdo', L1: 'pulgar izquierdo',
  R1: 'pulgar derecho', R2: 'índice derecho', R3: 'corazón derecho', R4: 'anular derecho', R5: 'meñique derecho',
}

export const mano = (d: Dedo) => d[0] as 'L' | 'R'

/** Una pulsación: la tecla y, si hace falta, el Mayús que se mantiene a la vez. */
export interface Pulsacion { code: string; dedo: Dedo; shift?: 'ShiftLeft' | 'ShiftRight' }

const LETRA: Record<string, string> = {}
for (const t of TECLAS) if (/^Key[A-Z]$/.test(t.code)) LETRA[t.rotulo.toLowerCase()] = t.code
LETRA['ñ'] = 'Semicolon'
LETRA['ç'] = 'Backslash'

const VOCAL_TILDE: Record<string, string> = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' }
const VOCAL_DIERESIS: Record<string, string> = { ü: 'u' }

const shiftPara = (code: string): 'ShiftLeft' | 'ShiftRight' =>
  mano(POR_CODE.get(code)!.dedo!) === 'L' ? 'ShiftRight' : 'ShiftLeft'

const p = (code: string, conShift = false): Pulsacion => ({
  code, dedo: POR_CODE.get(code)!.dedo!, ...(conShift ? { shift: shiftPara(code) } : {}),
})

/** Pulsaciones para escribir un carácter, o null si no se practica. */
export function pulsaciones(c: string): Pulsacion[] | null {
  if (c === ' ') return [p('Space')]
  if (c === ',') return [p('Comma')]
  if (c === '.') return [p('Period')]
  const min = c.toLowerCase()
  const mayus = c !== min
  if (LETRA[min]) return [p(LETRA[min], mayus)]
  if (VOCAL_TILDE[min]) return [p('Quote'), p(LETRA[VOCAL_TILDE[min]], mayus)]
  if (VOCAL_DIERESIS[min]) return [p('Quote', true), p(LETRA[VOCAL_DIERESIS[min]], mayus)]
  return null
}
