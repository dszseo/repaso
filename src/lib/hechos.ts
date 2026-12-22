// Los ejercicios de Mates que ya ha hecho, con sus pasos. De los que hizo antes del 22/12 no se guardaron:
// ahí se enseña el procedimiento bien hecho (y se le dice), sacado del mismo ejercicio.
import { COMBINADAS_ENT, PROBLEMAS_ENT } from '../contenido/enteros'
import { COMBINADAS_FR, PROBLEMAS_FR, type ProblemaFr } from '../contenido/fracciones'
import { COMBINADAS, MISMA_BASE, PROBLEMAS_NAT, type ItemPot, type ProblemaNat } from '../contenido/naturales'
import { PROBLEMAS_MCM, type ProblemaMcm } from '../contenido/mcm-problemas'
import { lee, resuelve, sup, texto, valorDe } from './combinadas'
import { fmtFr, leeFr, resuelveFr, valorFr } from './fracciones'
import { type PasoHoja, pasoRaya, pasosMcm } from './hoja'
import { escribe, factores, mcd, mcm, valor } from './mcm'
import type { Evento } from './registro'
import { idBase } from './repaso-final'

const fmt = (n: number) => n.toLocaleString('es-ES').replace('-', '−')

export const idPot = (x: ItemPot) => x.tipo === 'pot' ? `p-${x.base}-${x.exp}` : x.tipo === 'raiz' ? `r-${x.n}` : x.tipo === 'producto' ? `mb-${x.base}-${x.exps.join('-')}` : `mb-${x.base}-${x.a}-${x.b}`
const pot = (b: number, e: number) => b + (e === 1 ? '' : sup(e))
export const textoPot = (x: ItemPot) => x.tipo === 'pot' ? pot(x.base, x.exp) : x.tipo === 'raiz' ? `√${x.n}`
  : x.tipo === 'producto' ? x.exps.map((e) => pot(x.base, e)).join('·') : `${pot(x.base, x.a)} : ${pot(x.base, x.b)}`

/** La potencia, raíz o producto de un id; null si hay duda («mb-2-8-2» puede ser un producto o un cociente). */
export function potDe(id: string): ItemPot | null {
  const p = /^p-(\d+)-(\d+)$/.exec(id), r = /^r-(\d+)$/.exec(id)
  if (p) return { tipo: 'pot', base: +p[1], exp: +p[2] }
  if (r) return { tipo: 'raiz', n: +r[1] }
  const mb = MISMA_BASE.filter((x) => idPot(x) === id)
  return mb.length === 1 ? mb[0] : null
}

export const tablaNat = (pb: ProblemaNat): PasoHoja => ({
  k: 't', d: pb.datos, o: pb.pasos.map((p) => `${texto(lee(p.cuenta))} = ${fmt(p.resultado)} ${p.unidad}`), s: pb.soluciones.map((s) => `${fmt(s.respuesta)} ${s.unidad}`),
})
export const tablaMcm = (pb: ProblemaMcm): PasoHoja => {
  const f = (pb.tipo === 'mcd' ? mcd : mcm)(pb.nums.map(factores))
  return { k: 't', d: [pb.nums.join(', ')], o: [`${pb.tipo === 'mcd' ? 'MCD' : 'mcm'} (${pb.nums.join(', ')}) = ${escribe(f)} = ${valor(f)}`], s: pb.preguntas.map((q) => `${fmt(q.respuesta)} ${q.unidad}`) }
}

export const valorPaso = (cuenta: string) => valorFr(leeFr(cuenta))
export const tablaFr = (pb: ProblemaFr): PasoHoja => ({
  k: 't', d: pb.datos, o: pb.pasos.map((p) => `${texto(leeFr(p.cuenta))} = ${fmtFr(valorPaso(p.cuenta))} ${p.unidad}`), s: pb.soluciones.map((x) => `${x.texto}: ${fmtFr(x.respuesta)} ${x.unidad}`),
})

export interface Hecho {
  titulo: string
  enun?: string
  pasos: PasoHoja[] | null
  /** de antes de que se guardaran los pasos: es la solución, no lo que puso ella */
  solucion?: boolean
  corta?: boolean
}

const lineas = (expr: string): Hecho => {
  const r = resuelve(expr, true)
  return { titulo: r.lineas[0], pasos: [...r.lineas.slice(0, -1).map((t): PasoHoja => ({ k: 'l', t })), { k: 'f', t: fmt(r.valor) }] }
}

function solucionDe(modulo: string, id: string): Hecho | null {
  if (modulo === 'mcm') {
    const pb = PROBLEMAS_MCM.find((x) => x.id === id)
    if (pb) return { titulo: 'Problema', enun: pb.texto, pasos: [...pb.nums.map(pasoRaya), tablaMcm(pb)] }
    const d = /^d-(\d+)$/.exec(id)
    if (d) return { titulo: `Descomponer ${d[1]}`, pasos: [pasoRaya(Number(d[1]))] }
    const g = /^[hna]-(\d+(?:-\d+)+)$/.exec(id)
    if (!g) return null
    const nums = g[1].split('-').map(Number)
    return { titulo: `MCD y mcm de ${nums.join(', ')}`, pasos: pasosMcm(nums) }
  }
  if (modulo === 'fracciones') {
    const pb = PROBLEMAS_FR.find((x) => x.id === id)
    if (pb) return { titulo: 'Problema', enun: pb.texto, pasos: [tablaFr(pb)] }
    const expr = COMBINADAS_FR.find((x) => x.id === id)?.expr ?? (id.startsWith('c-') ? id.slice(2) : null)
    if (!expr) return null
    const r = resuelveFr(expr)
    return { titulo: r.lineas[0], pasos: [...r.lineas.slice(0, -1).map((t): PasoHoja => ({ k: 'l', t })), { k: 'f', t: fmtFr(r.valor) }] }
  }
  if (modulo !== 'naturales' && modulo !== 'enteros') return null
  const c = [...(modulo === 'naturales' ? COMBINADAS : COMBINADAS_ENT)].find((x) => x.id === id)
  if (c) return lineas(c.expr)
  const pb = (modulo === 'naturales' ? PROBLEMAS_NAT : PROBLEMAS_ENT).find((x) => x.id === id)
  if (pb) return { titulo: 'Problema', enun: pb.texto, pasos: [tablaNat(pb)] }
  if (id.startsWith('c-')) { const n = lee(id.slice(2)); return { titulo: texto(n), pasos: [{ k: 'l', t: `${texto(n)} = ⟦${fmt(valorDe(n))}⟧` }] } }
  const m = potDe(id)
  if (!m) return null
  const res = m.tipo === 'pot' ? fmt(m.base ** m.exp) : m.tipo === 'raiz' ? fmt(Math.sqrt(m.n)) : m.base + sup(m.tipo === 'producto' ? m.exps.reduce((a, b) => a + b, 0) : m.a - m.b)
  return { titulo: textoPot(m), pasos: [{ k: 'l', t: `${textoPot(m)} = ⟦${res}⟧` }] }
}

/** Lo que se enseña de un ejercicio terminado. */
export function hechoDe(e: Evento): Hecho {
  const d = e.datos as { titulo?: unknown; enun?: unknown; hoja?: unknown; corta?: unknown } | undefined
  if (typeof d?.titulo === 'string' && Array.isArray(d.hoja)) {
    return { titulo: d.titulo, enun: typeof d.enun === 'string' ? d.enun : undefined, pasos: d.hoja as PasoHoja[], corta: !!d.corta }
  }
  const s = solucionDe(e.modulo, idBase(e.problema))
  return s ? { ...s, solucion: true } : { titulo: typeof d?.titulo === 'string' ? d.titulo : idBase(e.problema).replace(/^c-/, ''), pasos: null }
}

/** Los ejercicios terminados de un tema, del más reciente al más antiguo. La tabla que hace dentro de un problema ya sale en el problema. */
export const terminados = (evs: Evento[], modulos: string[]) => evs
  .filter((e) => e.tipo === 'hecho' && modulos.includes(e.modulo) && !e.problema.endsWith('-tabla')).sort((a, b) => b.t - a.t)
