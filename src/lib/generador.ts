// Divisiones de práctica por niveles. Todas exactas (el cociente acaba) y comprobadas con divide().
import { type Dec, normaliza, quitaComa, divide, fmt } from './division'

export interface Problema { a: Dec; b: Dec; nivel: number; id: string }

export const NIVELES = [
  { n: 1, titulo: 'Nivel 1', texto: 'Dividendo con decimales, divisor sin coma. Ej.: 7,5 : 3' },
  { n: 2, titulo: 'Nivel 2', texto: 'Divisor con un decimal. Ej.: 7,56 : 0,4' },
  { n: 3, titulo: 'Nivel 3', texto: 'Divisor con dos decimales, a veces hay que añadir ceros. Ej.: 2,1 : 0,05' },
  { n: 4, titulo: 'Nivel 4', texto: 'Hay que sacar decimales en el cociente. Ej.: 3 : 4' },
]

const azar = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1))
const elige = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)]

function candidato(nivel: number): Problema | null {
  let d: number, k: number, Q: Dec
  if (nivel === 1) {
    d = azar(2, 9); k = 0; Q = { m: azar(11, 400), s: elige([1, 1, 2]) }
  } else if (nivel === 2) {
    d = elige([2, 3, 4, 5, 6, 7, 8, 9, 12, 15, 25]); k = 1; Q = { m: azar(2, 300), s: elige([0, 1, 1, 2]) }
  } else if (nivel === 3) {
    d = elige([2, 3, 4, 5, 6, 8, 12, 15, 25, 35, 45]); k = 2; Q = { m: azar(2, 300), s: elige([0, 0, 1]) }
  } else {
    d = elige([2, 4, 5, 8, 20, 25]); k = 0
    Q = Math.random() < 0.35 ? { m: azar(1, 99), s: 2 } : { m: azar(1, 400), s: elige([1, 2]) } // a veces empieza por «0,»
  }
  if (k > 0 && d % 10 === 0) return null
  Q = normaliza(Q)
  const D = normaliza({ m: Q.m * d, s: Q.s })
  const a = normaliza({ m: D.m, s: D.s + k })
  const b = normaliza({ m: d, s: k })
  if (a.s > 3) return null
  if (nivel === 1 && a.s === 0) return null
  if (nivel === 4 && (a.s !== 0 || Q.s === 0)) return null
  if (nivel === 3 && b.s !== 2) return null
  if (nivel === 2 && b.s !== 1) return null
  const mv = quitaComa(a, b)
  const c = divide(mv.D, mv.d)
  if (!c || c.pasos.length < 2 || c.pasos.length > 6) return null
  if (fmt(Q) !== c.cociente) return null // comprobación cruzada
  if (nivel < 4 && c.empiezaCero) return null
  if (nivel === 4 && !c.pasos.some((p) => p.anadido)) return null
  return { a, b, nivel, id: `${fmt(a)}:${fmt(b)}` }
}

export function problema(nivel: number): Problema {
  for (let i = 0; i < 5000; i++) {
    const p = candidato(nivel)
    if (p) return p
  }
  throw new Error('No sale ningún problema del nivel ' + nivel)
}

export function tanda(nivel: number, cuantos = 5): Problema[] {
  const out: Problema[] = []
  const vistos = new Set<string>()
  while (out.length < cuantos) {
    const p = problema(nivel)
    if (!vistos.has(p.id)) { vistos.add(p.id); out.push(p) }
  }
  return out
}

/** Solo el primer paso (mover la coma): divisores con decimales, a veces con ceros que añadir. */
export function tandaComa(cuantos = 10): Problema[] {
  const out: Problema[] = []
  const vistos = new Set<string>()
  while (out.length < cuantos) {
    const p = problema(out.length % 3 === 2 ? 3 : 2)
    if (!vistos.has(p.id)) { vistos.add(p.id); out.push(p) }
  }
  return out
}
