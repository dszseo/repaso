// Lo que queda guardado de cada ejercicio de Mates (lo pidió ella el 22/12): sus pasos, como en el
// cuaderno, en qué se equivocó en cada uno y el resultado. Va dentro del evento «hecho» del registro,
// así que se ve en los dos portátiles.
import type { Dec } from './division'
import type { Fr, PasoFr } from './fracciones'
import { escribe, factores, mcd, mcm, tabla, valor, type Factores } from './mcm'
import { trozos, sup, type Nodo } from './combinadas'

/** [lo que puso, por qué no era] */
export type FalloHoja = [string, string]
type Contenido =
  | { k: 'l'; t: string } // una línea del cuaderno (⟦…⟧ en amarillo, a/b como fracción)
  | { k: 'f'; t: string } // el resultado, en su recuadro
  | { k: 'r'; f: [number, number?][]; t: string } // la raya de un número y sus potencias
  | { k: 'w'; p: PasoFr; v: number | Fr } // una cuenta de fracciones, al lado
  | { k: 't'; d: string[]; o: string[]; s: string[] } // Datos | Operación | Solución
  | { k: 'd'; a: Dec; b: Dec } // la división dibujada
export type PasoHoja = Contenido & { x?: FalloHoja[] }

export interface DatosHoja { titulo: string; enun?: string; hoja: PasoHoja[]; corta?: 1 }

/** Apunta los pasos según los va haciendo. Un fallo se queda junto al paso que lo corrige. */
export function nuevaHoja() {
  const pasos: PasoHoja[] = []
  let pend: FalloHoja[] = []
  return {
    pasos,
    falla(puso: string, porque: string) { pend.push([puso, porque]) },
    pon(p: PasoHoja) {
      if (pend.length) { p = { ...p, x: [...pend, ...(p.x ?? [])] }; pend = [] }
      pasos.push(p)
    },
    /** Deja a medias una operación y elige otra: se quitan sus cuentas, pero no los fallos. */
    vuelveA(n: number) { for (const p of pasos.splice(n)) pend.unshift(...(p.x ?? [])) },
  }
}
export type Hoja = ReturnType<typeof nuevaHoja>

/** El servidor no admite eventos de más de 8.000 letras (y uno rechazado pararía la subida de todos). */
export const MAX_HOJA = 6500
const largo = (x: unknown) => JSON.stringify(x).length * 1.12 // el servidor cuenta también los espacios que añade
export function datosHoja(titulo: string, pasos: PasoHoja[], enun?: string): DatosHoja {
  const d: DatosHoja = { titulo, ...(enun ? { enun } : {}), hoja: pasos }
  if (largo(d) <= MAX_HOJA) return d
  // no cabe: primero se acortan las explicaciones de los fallos y luego se quitan las cuentas de al lado
  d.corta = 1
  d.hoja = pasos.map((p) => (p.x ? { ...p, x: p.x.slice(0, 3).map(([a, b]): FalloHoja => [a.slice(0, 40), b.slice(0, 80)]) } : p))
  while (largo(d) > MAX_HOJA) {
    const i = d.hoja.findIndex((p) => p.k === 'w')
    const j = i >= 0 ? i : 1 // sin cuentas que quitar: las primeras líneas, nunca el enunciado ni el resultado
    if (d.hoja.length <= 2) break
    d.hoja = d.hoja.filter((_, n) => n !== j)
  }
  return d
}

/** La línea escrita, con lo nuevo entre ⟦ ⟧. */
export const lineaDe = (n: Nodo, nuevo?: number) => trozos(n).map((x) => {
  const t = x.sup ? sup(Number(x.t)) : x.t
  return nuevo !== undefined && x.id === nuevo ? `⟦${t}⟧` : t
}).join('')

/** «MCD = 2³·5 = 40» (si no hay factores comunes, «MCD = 1»). */
export const lineaMcm = (que: 'MCD' | 'mcm', f: Factores) => (f.size ? `${que} = ⟦${escribe(f)}⟧ = ${valor(f)}` : `${que} = 1`)

export const pasoRaya = (n: number): PasoHoja => ({ k: 'r', f: tabla(n).map((x): [number, number?] => (x.p ? [x.n, x.p] : [x.n])), t: `${n} = ${escribe(factores(n))}` })
/** El procedimiento entero del MCD y el mcm, bien hecho. */
export function pasosMcm(nums: number[]): PasoHoja[] {
  const fs = nums.map(factores)
  return [...nums.map(pasoRaya), { k: 'l', t: lineaMcm('MCD', mcd(fs)) }, { k: 'l', t: lineaMcm('mcm', mcm(fs)) }]
}
