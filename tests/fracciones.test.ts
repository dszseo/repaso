// @ts-expect-error: el proyecto no trae los tipos de Node (solo hace falta aquí, en las pruebas)
import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { COMBINADAS_FR, PRODUCTOS_FR, PROBLEMAS_FR, SUMAS_FR } from '../src/contenido/fracciones'
import { texto } from '../src/lib/combinadas'
import {
  aplicaFr, cadena, compruebaFraccion, compruebaNumero, igual, leeFr, operacion, pasosSuma, resuelveFr, simp, valorFr,
} from '../src/lib/fracciones'
import { esSignos, aplicaSignos, posibles } from '../src/lib/combinadas'

// Soluciones de su hoja calculadas aparte (fractions de Python, 21/12)
const HOJA: Record<string, [number, number]> = {
  'hoja-10': [76, 1575], 'hoja-11': [233, 210], 'hoja-12': [22, 35], 'hoja-13': [295, 168], 'hoja-14': [1, 15],
  'hoja-15': [38, 175], 'hoja-16': [-1305, 1274], 'hoja-17': [2313, 644], 'hoja-18': [-29, 140], 'hoja-19': [-31, 63],
  'hoja-20': [7840, 621], 'hoja-21': [19, 15], 'hoja-22': [69, 110], 'hoja-23': [27, 7], 'hoja-24': [-3, 2],
  'cuaderno-f': [-1, 12], 'cuaderno-57a': [5, 8],
  // las 15 parecidas (28/12)
  'm-10': [1, 10], 'm-11': [17, 24], 'm-12': [2, 3], 'm-13': [3, 2], 'm-14': [-1, 6], 'm-15': [11, 24], 'm-16': [-3, 2], 'm-17': [17, 5], 'm-18': [1, 3], 'm-19': [-3, 5], 'm-20': [19, 2], 'm-21': [8, 5], 'm-22': [6, 7], 'm-23': [1, 1], 'm-24': [-23, 24],
}

describe('fracciones: lectura y valores', () => {
  it('las de su hoja dan lo calculado aparte', () => {
    for (const [id, [n, d]] of Object.entries(HOJA)) {
      const c = COMBINADAS_FR.find((x) => x.id === id)!
      expect(valorFr(leeFr(c.expr)), id).toEqual({ n, d })
      expect(resuelveFr(c.expr).valor, id).toEqual({ n, d })
    }
  })
  it('se escriben como en la hoja', () => {
    expect(texto(leeFr('(−2/3)·(8/−5)+(−3/4·4/3)'))).toBe('−2/3 · (8/−5) + (−3/4 · 4/3)')
    expect(texto(leeFr('3/4(2/5+1/7)'))).toBe('3/4 · (2/5 + 1/7)')
    expect(texto(leeFr('[(3+5/9):(3/7−5)]+2/7'))).toBe('[(3 + 5/9) : (3/7 − 5)] + 2/7')
  })
  it('ids únicos y todas se resuelven', () => {
    const ids = COMBINADAS_FR.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const c of COMBINADAS_FR) expect(() => resuelveFr(c.expr), c.id).not.toThrow()
  })
  it('las nuevas dan resultados manejables (denominador final ≤ 30)', () => {
    for (const c of COMBINADAS_FR.filter((x) => x.origen === 'nuevo' || x.origen === 'como-hoja')) expect(resuelveFr(c.expr).valor.d, c.id + ' ' + resuelveFr(c.expr).lineas.join(' → ')).toBeLessThanOrEqual(30)
  })
})

/** Hace la expresión paso a paso como en la app y devuelve el número más grande que tiene que escribir. */
function recorre(expr: string) {
  let a = leeFr(expr)
  let mayor = 0
  for (let g = 0; a.k !== 'num' && g < 60; g++) {
    const ps = posibles(a)
    const sg = ps.find(esSignos)
    if (sg) { a = aplicaSignos(a, sg.id).arbol; continue }
    const op = operacion(a, ps[0].id)!
    for (const p of op.pasos) {
      const b = (p as { bien: number | { n: number; d: number } }).bien
      mayor = Math.max(mayor, typeof b === 'number' ? Math.abs(b) : Math.max(Math.abs(b.n), b.d))
    }
    a = aplicaFr(a, op.top, simp(op.resultado)).arbol
  }
  return { mayor, valor: valorFr(a) }
}

describe('fracciones: paso a paso', () => {
  it('el recorrido de la app llega al mismo resultado', () => {
    for (const c of COMBINADAS_FR) expect(igual(recorre(c.expr).valor, valorFr(leeFr(c.expr))), c.id).toBe(true)
  })
  it('las nuevas no pasan de números de cuatro cifras', () => {
    for (const c of COMBINADAS_FR.filter((x) => x.origen === 'nuevo' || x.origen === 'como-hoja')) expect(recorre(c.expr).mayor, c.id).toBeLessThan(1000)
  })
  it('una suma de tres se hace de una vez, con el mcm de todos', () => {
    const a = leeFr('7/4+2/7−1/5')
    const c = cadena(a, posibles(a)[0].id)!
    expect(c.terminos.length).toBe(3)
    const ps = pasosSuma(c.terminos)
    expect(ps[0]).toMatchObject({ k: 'mcm', bien: 140 })
    expect(ps.filter((p) => p.k === 'equiv').map((p) => (p as { bien: number }).bien)).toEqual([245, 40, 28])
    expect(ps[ps.length - 1]).toMatchObject({ k: 'numeradores', bien: 257, m: 140 })
  })
  it('un entero se pasa a fracción sin pedir el mcm', () => {
    const a = leeFr('3+5/9')
    const ps = pasosSuma(cadena(a, a.id)!.terminos)
    expect(ps.map((p) => p.k)).toEqual(['equiv', 'numeradores'])
    expect(ps[0]).toMatchObject({ bien: 27 })
  })
  it('sumas y productos sueltos: una sola operación', () => {
    for (const s of SUMAS_FR) { const a = leeFr(s.expr); expect(a.k === 'op' && (a.op === '+' || a.op === '−'), s.expr).toBe(true); expect(cadena(a, a.id), s.expr).not.toBeNull() }
    for (const s of PRODUCTOS_FR) { const a = leeFr(s.expr); expect(a.k === 'op' && (a.op === '·' || a.op === ':'), s.expr).toBe(true) }
  })
})

describe('fracciones: fallos que se le ven', () => {
  it('no multiplica el numerador (3/5 → 3/10)', () => {
    const r = compruebaNumero({ k: 'equiv', f: { n: 3, d: 5 }, m: 10, bien: 6, i: 0 }, 3)
    expect(r.ok ? '' : r.fallo.tipo).toBe('fr_no_multiplica')
  })
  it('divide el mcm entre el numerador', () => {
    const r = compruebaNumero({ k: 'equiv', f: { n: 3, d: 4 }, m: 12, bien: 9, i: 0 }, 4)
    expect(r.ok ? '' : r.fallo.tipo).toBe('fr_divide_numerador')
  })
  it('2 : 8/5 le sale 4/5 (dada la vuelta)', () => {
    const a = leeFr('2:8/5')
    const op = operacion(a, a.id)!
    expect(op.resultado).toEqual({ n: 10, d: 8 })
    const r = compruebaFraccion(op.pasos[0], { n: 4, d: 5 })
    expect(r.ok ? '' : r.fallo.tipo).toBe('fr_div_al_reves')
    expect(compruebaFraccion(op.pasos[0], { n: 5, d: 4 }).ok).toBe(true)
  })
  it('dividir multiplicando en línea', () => {
    const a = leeFr('2/3:4/5')
    const r = compruebaFraccion(operacion(a, a.id)!.pasos[0], { n: 8, d: 15 })
    expect(r.ok ? '' : r.fallo.tipo).toBe('fr_div_recta')
  })
  it('regla de los signos', () => {
    const a = leeFr('(−2/3)·(8/−5)')
    const op = operacion(a, a.id)!
    expect(igual(op.resultado, { n: 16, d: 15 })).toBe(true)
    const r = compruebaFraccion(op.pasos[0], { n: -16, d: 15 })
    expect(r.ok ? '' : r.fallo.tipo).toBe('fr_signo')
  })
  it('mcm: multiplicar los denominadores no vale si no es el mcm', () => {
    const r = compruebaNumero({ k: 'mcm', ds: [4, 6], bien: 12 }, 24)
    expect(r.ok ? '' : r.fallo.tipo).toBe('fr_mcm_producto')
  })
})

describe('fracciones: problemas', () => {
  it('ids únicos; cada cuenta se lee y las otras no dan lo mismo', () => {
    const ids = PROBLEMAS_FR.map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const pb of PROBLEMAS_FR) for (const p of pb.pasos) {
      const v = valorFr(leeFr(p.cuenta))
      for (const o of p.otras) {
        expect(o, pb.id).not.toBe(p.cuenta)
        let vo: { n: number; d: number } | null = null
        try { vo = valorFr(leeFr(o)) } catch { vo = null }
        if (vo) expect(igual(vo, v), `${pb.id}: ${o}`).toBe(false)
      }
    }
  })
  it('cada solución sale de algún paso', () => {
    for (const pb of PROBLEMAS_FR) {
      const vs = pb.pasos.map((p) => valorFr(leeFr(p.cuenta)))
      for (const s of pb.soluciones) expect(vs.some((v) => igual(v, s.respuesta)), `${pb.id}: ${s.texto}`).toBe(true)
    }
  })
  it('los resultados de un paso que se usan en el siguiente están bien', () => {
    // hoja-pf2: 360 y 135; hoja-pf3: 20, 35, 56; pf-04: 11/15; pf-05: 5/8 …
    const usa: Record<string, [number, string][]> = { 'hoja-pf2': [[0, '360'], [1, '135']], 'pf-02': [[0, '12']], 'pf-03': [[0, '240']], 'pf-06': [[0, '60']], 'pf-04': [[0, '11/15']], 'pf-05': [[0, '5/8']] }
    for (const [id, xs] of Object.entries(usa)) {
      const pb = PROBLEMAS_FR.find((p) => p.id === id)!
      for (const [i, txt] of xs) expect(igual(valorFr(leeFr(pb.pasos[i].cuenta)), valorFr(leeFr(txt))), id).toBe(true)
    }
  })
})

import guion from '../src/contenido/explicacion-fracciones.json'
describe('fracciones: explicación', () => {
  it('cada escena tiene su audio', () => {
    for (const e of guion.ejemplos) for (const s of e.escenas) expect(existsSync(`public/audio/fracciones/${s.id}.mp3`), s.id).toBe(true)
  })
  it('las líneas de las escenas se leen como operaciones (las que lo son)', () => {
    for (const e of guion.ejemplos) for (const s of e.escenas) {
      const v = s.vista as { tipo: string; p?: string }
      if (v.tipo === 'problema') expect(PROBLEMAS_FR.some((p) => p.id === v.p), s.id).toBe(true)
    }
  })
})
