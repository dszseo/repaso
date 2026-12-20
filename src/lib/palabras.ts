// Lengua 2 · La palabra (libro Radix): lexema y morfemas, clases de morfemas y clases de palabras
// según su forma. Los nombres y la forma de escribirlo son los de su libro y sus apuntes:
// LEX + MF (simple) · LEX + MD + (MF) (derivada) · LEX + LEX + (MF) (compuesta).

/** L lexema · F morfema flexivo · P prefijo · S sufijo · A/D/E apreciativos (aumentativo, diminutivo, despectivo) */
export type Pieza = 'L' | 'F' | 'P' | 'S' | 'A' | 'D' | 'E'

export const NOMBRE_PIEZA: Record<Pieza, string> = {
  L: 'lexema', F: 'morfema flexivo', P: 'prefijo', S: 'sufijo', A: 'aumentativo', D: 'diminutivo', E: 'despectivo',
}
/** Lo que es cada pieza, con las palabras del libro. */
export const QUE_ES: Record<Pieza, string> = {
  L: 'el lexema (la raíz): aporta el significado léxico, el que buscamos en el diccionario',
  F: 'un morfema flexivo: aporta información gramatical (género, número, grado o, en los verbos, tiempo, persona…)',
  P: 'un prefijo: morfema derivativo que va delante del lexema y forma otra palabra',
  S: 'un sufijo: morfema derivativo que va detrás del lexema y forma otra palabra',
  A: 'un aumentativo: morfema apreciativo que potencia el significado (tamaño, intensidad, importancia)',
  D: 'un diminutivo: morfema apreciativo que limita el significado (tamaño, intensidad, importancia)',
  E: 'un despectivo: morfema apreciativo que muestra desdén y falta de estima',
}
export const esDerivativo = (p: Pieza) => p !== 'L' && p !== 'F'

/** Una palabra analizada. `opcional`: cortes (por posición en letras) que se pueden hacer o no,
 *  como «flor-ero» o «flor-er-o»: en su libro salen de las dos formas. */
export interface Analisis { palabra: string; trozos: [string, Pieza][]; opcional?: number[] }

/** Posiciones (en letras) donde se corta: después de cada trozo menos el último. */
export function cortesDe(a: Analisis): number[] {
  const r: number[] = []
  let n = 0
  for (const [t] of a.trozos.slice(0, -1)) { n += [...t].length; r.push(n) }
  return r
}

export type ResultadoCortes =
  | { ok: true; trozos: [string, Pieza][] }
  | { ok: false; falta?: number; sobra?: number }

/** Comprueba los cortes que ha hecho. Si están bien, devuelve los trozos que le quedan (juntando
 *  los opcionales que no haya cortado: el trozo juntado es del tipo del que no es flexivo). */
export function compruebaCortes(a: Analisis, suyos: number[]): ResultadoCortes {
  const todos = cortesDe(a)
  const opc = new Set(a.opcional ?? [])
  const obligados = todos.filter((c) => !opc.has(c))
  const s = new Set(suyos)
  const falta = obligados.find((c) => !s.has(c))
  const sobra = [...s].sort((x, y) => x - y).find((c) => !todos.includes(c))
  if (falta !== undefined || sobra !== undefined) return { ok: false, falta, sobra }
  const letras = [...a.palabra]
  const limites = [0, ...[...s].sort((x, y) => x - y), letras.length]
  const trozos: [string, Pieza][] = []
  for (let i = 0; i < limites.length - 1; i++) {
    const de = limites[i], a2 = limites[i + 1]
    // tipos de los trozos originales que caen dentro
    let n = 0
    const tipos: Pieza[] = []
    for (const [t, p] of a.trozos) { const fin = n + [...t].length; if (n >= de && fin <= a2) tipos.push(p); n = fin }
    trozos.push([letras.slice(de, a2).join(''), tipos.find((p) => p !== 'F') ?? 'F'])
  }
  return { ok: true, trozos }
}

/** Clase de palabra según su forma (pág. 40). Los compuestos cultos son compuestas. */
export type Clase = 'simple' | 'derivada' | 'compuesta'
export function claseDe(a: Analisis): Clase {
  const lex = a.trozos.filter(([, p]) => p === 'L').length
  if (lex >= 2) return 'compuesta'
  return a.trozos.some(([, p]) => esDerivativo(p)) ? 'derivada' : 'simple'
}
export const FORMULA: Record<Clase, string> = {
  simple: 'LEX + MF',
  derivada: 'LEX + MD + (MF)',
  compuesta: 'LEX + LEX + (MF)',
}
export const NOMBRE_CLASE: Record<Clase, string> = { simple: 'Simple o primitiva', derivada: 'Derivada', compuesta: 'Compuesta' }

export type TipoPalabra =
  | 'corte_falta' | 'corte_sobra' | 'etiqueta_lexema' | 'etiqueta_flexivo' | 'etiqueta_derivativo' | 'etiqueta_apreciativo'
  | 'clase_simple' | 'clase_derivada' | 'clase_compuesta' | 'familia' | 'culto_raiz' | 'culto_palabra' | 'definicion'

export const ETIQUETAS_PALABRA: Record<TipoPalabra, string> = {
  corte_falta: 'Al separar en lexema y morfemas, se deja un corte',
  corte_sobra: 'Al separar, corta donde no hay morfema (parte el lexema)',
  etiqueta_lexema: 'No reconoce el lexema',
  etiqueta_flexivo: 'Confunde un morfema flexivo (género, número, verbo)',
  etiqueta_derivativo: 'Confunde un prefijo o sufijo (morfema derivativo)',
  etiqueta_apreciativo: 'Confunde aumentativo, diminutivo y despectivo',
  clase_simple: 'Cree que una palabra simple es derivada o compuesta',
  clase_derivada: 'No ve que la palabra es derivada',
  clase_compuesta: 'No ve que la palabra es compuesta (dos lexemas)',
  familia: 'Familia léxica: mete una palabra que no comparte el lexema',
  culto_raiz: 'No recuerda lo que significa una raíz griega o latina',
  culto_palabra: 'No deduce el significado de un compuesto culto',
  definicion: 'No recuerda una definición del tema',
}

/** Tipo de fallo al poner nombre a un trozo. */
export function falloEtiqueta(bien: Pieza): TipoPalabra {
  if (bien === 'L') return 'etiqueta_lexema'
  if (bien === 'F') return 'etiqueta_flexivo'
  if (bien === 'A' || bien === 'D' || bien === 'E') return 'etiqueta_apreciativo'
  return 'etiqueta_derivativo'
}
