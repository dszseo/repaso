import { describe, expect, it } from 'vitest'
import { PROBLEMAS_MCM } from '../src/contenido/mcm-problemas'
import {
  DE_CLASE, compruebaEleccion, compruebaFila, compruebaPotencias, compruebaValor, escribe, factores,
  grupoAzar, mcd, mcm, numerosSueltos, tabla, valor,
} from '../src/lib/mcm'

const F = (n: number) => factores(n)
const g = (a: number, b: number): number => (b ? g(b, a % b) : a)
const l = (a: number, b: number) => (a * b) / g(a, b)

describe('como en sus apuntes', () => {
  it('tabla con la raya', () => {
    expect(tabla(40)).toEqual([{ n: 40, p: 2 }, { n: 20, p: 2 }, { n: 10, p: 2 }, { n: 5, p: 5 }, { n: 1 }])
    expect(escribe(F(40))).toBe('2³·5')
    expect(escribe(F(84))).toBe('2²·3·7')
    expect(escribe(F(200))).toBe('2³·5²')
    expect(escribe(F(121))).toBe('11²')
    expect(escribe(F(18))).toBe('2·3²')
  })
  it('MCD y mcm de sus ejemplos y de la hoja', () => {
    const r = (ns: number[]) => [valor(mcd(ns.map(F))), valor(mcm(ns.map(F)))]
    expect(r([26, 18, 40])).toEqual([2, 4680])
    expect(escribe(mcm([26, 18, 40].map(F)))).toBe('2³·3²·5·13')
    expect(r([25, 50, 12])).toEqual([1, 300])
    expect(r([84, 200, 121])).toEqual([1, 508200])
    expect(r([160, 120, 40])).toEqual([40, 480])
    expect(r([24, 72, 48])).toEqual([24, 144])
    expect(r([54, 162, 30])).toEqual([6, 810])
    expect(r([8, 17, 12])).toEqual([1, 408])
    expect(r([140, 35, 270])).toEqual([5, 3780])
  })
  it('coincide con el cálculo directo (DE_CLASE y al azar)', () => {
    const grupos = [...DE_CLASE, ...Array.from({ length: 200 }, () => grupoAzar(Math.random() < 0.5 ? 2 : 3))]
    for (const x of grupos) {
      expect(valor(mcd(x.nums.map(F)))).toBe(x.nums.reduce(g))
      expect(valor(mcm(x.nums.map(F)))).toBe(x.nums.reduce(l))
    }
    for (const n of numerosSueltos(50)) expect(valor(F(n))).toBe(n)
  })
})

describe('corrección paso a paso', () => {
  it('filas de la tabla', () => {
    expect(compruebaFila(40, 2, 20).ok).toBe(true)
    expect(compruebaFila(40, 4, 10)).toMatchObject({ ok: false, fallo: { tipo: 'no_primo' } })
    expect(compruebaFila(40, 3, 13)).toMatchObject({ ok: false, fallo: { tipo: 'no_divide' } })
    expect(compruebaFila(40, 1, 40)).toMatchObject({ ok: false, fallo: { tipo: 'uno' } })
    expect(compruebaFila(40, 2, 21)).toMatchObject({ ok: false, fallo: { tipo: 'cociente' } })
    const r = compruebaFila(40, 5, 8)
    expect(r.ok && r.nota).toBeTruthy() // válido, pero se le recuerda el orden
  })
  it('potencias: su fallo con 18 y con 121', () => {
    expect(compruebaPotencias(18, new Map([[2, 1], [3, 3]]))).toMatchObject({ ok: false, fallo: { tipo: 'exponente' } })
    expect(compruebaPotencias(121, new Map([[11, 1]]))).toMatchObject({ ok: false, fallo: { tipo: 'exponente' } })
    expect(compruebaPotencias(18, new Map([[2, 1], [3, 2]])).ok).toBe(true)
  })
  it('elegir factores', () => {
    const ns = [26, 18, 40], fs = ns.map(F)
    expect(compruebaEleccion('mcd', fs, new Map([[2, 1]]), ns).ok).toBe(true)
    expect(compruebaEleccion('mcd', fs, new Map([[2, 3]]), ns)).toMatchObject({ ok: false, fallo: { tipo: 'mcd_exponente' } })
    expect(compruebaEleccion('mcd', fs, new Map([[2, 1], [5, 1]]), ns)).toMatchObject({ ok: false, fallo: { tipo: 'mcd_no_comun' } })
    expect(compruebaEleccion('mcd', fs, new Map(), ns)).toMatchObject({ ok: false, fallo: { tipo: 'mcd_falta_comun' } })
    expect(compruebaEleccion('mcm', fs, new Map([[2, 3], [3, 2], [5, 1], [13, 1]]), ns).ok).toBe(true)
    expect(compruebaEleccion('mcm', fs, new Map([[2, 3], [3, 3], [5, 1], [13, 1]]), ns)).toMatchObject({ ok: false, fallo: { tipo: 'mcm_exponente' } })
    expect(compruebaEleccion('mcm', fs, new Map([[2, 3], [3, 2], [5, 1]]), ns)).toMatchObject({ ok: false, fallo: { tipo: 'mcm_falta' } })
    // MCD = 1 cuando no hay comunes: no elegir nada está bien
    expect(compruebaEleccion('mcd', [25, 50, 12].map(F), new Map(), [25, 50, 12]).ok).toBe(true)
  })
  it('cuenta final', () => {
    expect(compruebaValor(F(40), 40).ok).toBe(true)
    expect(compruebaValor(F(40), 30)).toMatchObject({ ok: false, fallo: { tipo: 'multiplicar' } })
  })
})

describe('problemas', () => {
  it('respuestas comprobadas', () => {
    const resultado = (nums: number[], tipo: 'mcm' | 'mcd') => tipo === 'mcm' ? nums.reduce(l) : nums.reduce(g)
    const esperado: Record<string, (r: number, n: number[]) => number[]> = {
      'hoja-11': (r) => [r, r * r],
      'hoja-12': (r, n) => [r, ...n.map((x) => x / r)],
      'hoja-14': (r, n) => [r, n.reduce((s, x) => s + x / r, 0)],
      'n-cuerdas': (r, n) => [r, n.reduce((s, x) => s + x / r, 0)],
      'n-fruta': (r, n) => [r, n.reduce((s, x) => s + x / r, 0)],
      'n-suelo': (r, n) => [r, (n[0] / r) * (n[1] / r)],
    }
    for (const p of PROBLEMAS_MCM) {
      const r = resultado(p.nums, p.tipo)
      const quiero = (esperado[p.id] ?? ((x: number) => [x]))(r, p.nums)
      expect(p.preguntas.map((q) => q.respuesta), p.id).toEqual(quiero)
      for (const n of p.nums) expect(p.texto.replace(/\./g, ''), p.id).toContain(String(n))
    }
    expect(PROBLEMAS_MCM.filter((p) => p.tipo === 'mcm').length).toBeGreaterThanOrEqual(5)
  })
})
