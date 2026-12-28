import { describe, expect, it } from 'vitest'
import { COMBINADAS_ENT, PRODUCTOS_ENT, PROBLEMAS_ENT, SUMAS_ENT } from '../src/contenido/enteros'
import guion from '../src/contenido/explicacion-enteros.json'
import { aplica, aplicaSignos, compruebaCuenta, esSignos, lee, posibles, resuelve, resultadoDe, sePuede, texto, valorDe, type Nodo } from '../src/lib/combinadas'
import { COMBINADAS } from '../src/contenido/naturales'

const js = (s: string): number => {
  const e = s.replace(/[⟦⟧□\s]/g, '').replace(/·/g, '*').replace(/:/g, '/').replace(/−/g, '-')
    .replace(/\[/g, '(').replace(/\]/g, ')').replace(/\^/g, '**').replace(/(\d|\))\(/g, '$1*(').replace(/√(\d+)/g, 'Math.sqrt($1)')
  return Function(`return (${e})`)()
}

/** Todas las formas permitidas de resolverla: siempre enteros, divisiones exactas y el mismo resultado. */
function rutas(a: Nodo, visto = new Set<string>()): number[] {
  if (a.k === 'num') return [a.v]
  const k = texto(a)
  if (visto.has(k)) return []
  visto.add(k)
  const out: number[] = []
  for (const p of posibles(a)) {
    if (esSignos(p)) { out.push(...rutas(aplicaSignos(a, p.id).arbol, visto)); continue }
    const v = resultadoDe(p)
    expect(Number.isInteger(v), `${texto(p)} en ${k}`).toBe(true)
    out.push(...rutas(aplica(a, p.id, v).arbol, visto))
  }
  return out
}

describe('su hoja de enteros', () => {
  it('resultados comprobados el 16/12 y el 28/12 (la última, con 3²)', () => {
    const esperado = [10, 1, -23, 2, -4, -4, -44, -21, 27, 124, -21, 157]
    esperado.forEach((v, i) => {
      const c = COMBINADAS_ENT.find((x) => x.id === `hoja-e${i + 1}`)!
      expect(js(c.expr), c.id).toBe(v)
      expect(resuelve(c.expr).valor, c.id).toBe(v)
      expect(resuelve(c.expr, true).valor, c.id).toBe(v)
    })
  })
  it('las 24 parecidas: resultados sacados a mano', () => {
    const esperado = [14, 4, 2, -3, -3, 4, 4, -3, -13, 15, 4, -11, -20, -6, -17, 4, -8, 16, 33, 27, -18, 11, 109, 88]
    const mas = COMBINADAS_ENT.filter((c) => c.origen === 'como-hoja')
    expect(mas.map((c) => resuelve(c.expr).valor)).toEqual(esperado)
    expect(mas.map((c) => js(c.expr))).toEqual(esperado)
    expect(new Set(COMBINADAS_ENT.map((c) => c.expr)).size).toBe(COMBINADAS_ENT.length)
  })
  it('su ficha «más, menos» da lo que tiene en el cuaderno', () => {
    const r = (id: string) => resuelve(COMBINADAS_ENT.find((x) => x.id === id)!.expr).valor
    expect([r('ficha-1'), r('ficha-2'), r('ficha-3'), r('ficha-4'), r('ficha-5')]).toEqual([10, 16, 10, 17, -10])
  })
  it('todas: cualquier orden permitido da el mismo resultado', () => {
    for (const c of COMBINADAS_ENT) {
      const v = js(c.expr)
      expect(valorDe(lee(c.expr)), c.id).toBe(v)
      const rs = rutas(lee(c.expr))
      expect(rs.length, c.id).toBeGreaterThan(0)
      for (const x of rs) expect(x, c.id).toBe(v)
    }
  })
})

describe('signos', () => {
  it('se escriben como en clase', () => {
    expect(texto(lee('−4−3·5+12:3−2(5−2)'))).toBe('−4 − 3 · 5 + 12 : 3 − 2 · (5 − 2)')
    expect(texto(lee('(−2)^3+3'))).toBe('(−2)³ + 3')
    expect(texto(lee('19−(−3)·[5−(+8)]'))).toBe('19 − (−3) · [5 − (+8)]')
  })
  it('los dobles signos se juntan primero y no cambian el valor', () => {
    const a = lee('14−(−6)+(−6)')
    const p = posibles(a).filter(esSignos)
    expect(p.length).toBe(2)
    for (const x of p) expect(sePuede(a, x.id).ok).toBe(true)
    const b = aplicaSignos(a, p.find((x) => texto(x) === '14 − (−6)')!.id).arbol
    expect(texto(b)).toBe('14 + 6 + (−6)')
    const c = aplicaSignos(b, posibles(b).find(esSignos)!.id).arbol
    expect(texto(c)).toBe('14 + 6 − 6')
  })
  it('un negativo que sale de un paréntesis queda entre paréntesis', () => {
    const a = lee('12−5·[8−9]')
    const p = posibles(a)[0]
    expect(texto(aplica(a, p.id, -1).arbol)).toBe('12 − 5 · (−1)')
  })
  it('fallos de signo', () => {
    const t = (s: string, x: number) => { const r = compruebaCuenta(lee(s), x); return r.ok ? 'ok' : r.fallo.tipo }
    expect(t('(−3)·(−4)', -12)).toBe('signo_producto')
    expect(t('(−2)^3', 8)).toBe('signo_potencia')
    expect(t('−7+3', 4)).toBe('signo_suma')
    expect(t('(−3)^2', 9)).toBe('ok')
  })
  it('naturales no cambia', () => {
    for (const c of COMBINADAS) expect(resuelve(c.expr).valor).toBe(js(c.expr))
  })
})

describe('contenido', () => {
  it('cuentas sueltas', () => {
    for (const e of [...SUMAS_ENT, ...PRODUCTOS_ENT]) expect(valorDe(lee(e)), e).toBe(js(e))
  })
  it('problemas: cada cuenta da su resultado y las soluciones salen de los pasos', () => {
    for (const pb of PROBLEMAS_ENT) {
      for (const p of pb.pasos) {
        expect(js(p.cuenta), `${pb.id}: ${p.cuenta}`).toBe(p.resultado)
        expect(valorDe(lee(p.cuenta)), `${pb.id}: ${p.cuenta}`).toBe(p.resultado)
        expect(p.otras).not.toContain(p.cuenta)
      }
      for (const s of pb.soluciones) expect(pb.pasos.map((p) => Math.abs(p.resultado)), pb.id).toContain(Math.abs(s.respuesta))
    }
    const r = (id: string) => PROBLEMAS_ENT.find((p) => p.id === id)!.soluciones.map((s) => s.respuesta)
    expect([r('hoja-p1'), r('hoja-p2'), r('hoja-p3'), r('hoja-p4'), r('hoja-p5')]).toEqual([[8], [5], [-9], [37], [10]])
  })
  it('explicación: cada línea cuadra y las líneas de un ejemplo valen lo mismo', () => {
    for (const ej of guion.ejemplos) for (const esc of ej.escenas) {
      const v = esc.vista as { tipo: string; lineas?: string[] }
      if (v.tipo !== 'lineas') continue
      const vals = v.lineas!.map((l) => { const ps = l.split('=').map(js); for (const x of ps) expect(x, `${esc.id}: ${l}`).toBe(ps[0]); return ps[0] })
      if (!v.lineas![0].includes('=')) for (const x of vals) expect(x, esc.id).toBe(vals[0])
    }
  })
})
