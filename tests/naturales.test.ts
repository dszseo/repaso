import { describe, expect, it } from 'vitest'
import guion from '../src/contenido/explicacion-naturales.json'
import { COMBINADAS, MISMA_BASE, POTENCIAS, PROBLEMAS_NAT, RAICES } from '../src/contenido/naturales'
import { aplica, busca, compruebaCuenta, lee, posibles, resuelve, resultadoDe, sePuede, texto, valorDe, type Nodo } from '../src/lib/combinadas'

/** Cálculo independiente (JavaScript) para no fiarnos solo del nuestro. */
const js = (s: string): number => {
  const e = s.replace(/[⟦⟧□\s]/g, '').replace(/·/g, '*').replace(/:/g, '/').replace(/−/g, '-')
    .replace(/\[/g, '(').replace(/\]/g, ')').replace(/\^/g, '**').replace(/√(\d+)/g, 'Math.sqrt($1)')
  return Function(`return (${e})`)()
}

/** Todas las formas de resolverla eligiendo cualquier operación permitida: siempre naturales y el mismo resultado. */
function todasLasRutas(a: Nodo, visto = new Set<string>()): number[] {
  if (a.k === 'num') return [a.v]
  const clave = texto(a)
  if (visto.has(clave)) return []
  visto.add(clave)
  const out: number[] = []
  for (const p of posibles(a)) {
    const v = resultadoDe(p)
    expect(Number.isInteger(v) && v >= 0, `${texto(p)} en ${clave}`).toBe(true)
    out.push(...todasLasRutas(aplica(a, p.id, v).arbol, visto))
  }
  return out
}

describe('su hoja', () => {
  it('resultados comprobados el 16/12', () => {
    const esperado: Record<string, number> = { 'hoja-18': 41, 'hoja-19': 12, 'hoja-20': 5, 'hoja-21': 157, 'hoja-43': 160, 'hoja-44': 1672, 'hoja-45': 9, 'hoja-46': 167 }
    for (const [id, v] of Object.entries(esperado)) {
      const c = COMBINADAS.find((x) => x.id === id)!
      expect(resuelve(c.expr).valor, id).toBe(v)
      expect(resuelve(c.expr, true).valor, id).toBe(v)
      expect(js(c.expr), id).toBe(v)
    }
  })
  it('las 16 parecidas: resultados sacados a mano', () => {
    const mas = COMBINADAS.filter((c) => c.origen === 'como-hoja')
    expect(mas.map((c) => resuelve(c.expr).valor)).toEqual([64, 59, 8, 7, 13, 7, 81, 72, 9, 52, 948, 396, 15, 20, 93, 51])
    expect(new Set(COMBINADAS.map((c) => c.expr)).size).toBe(COMBINADAS.length)
  })
  it('todas: cualquier orden permitido da naturales, divisiones exactas y el mismo resultado', () => {
    for (const c of COMBINADAS) {
      const v = js(c.expr)
      expect(Number.isInteger(v), c.id).toBe(true)
      expect(valorDe(lee(c.expr)), c.id).toBe(v)
      const rutas = todasLasRutas(lee(c.expr))
      expect(rutas.length, c.id).toBeGreaterThan(0)
      for (const r of rutas) expect(r, c.id).toBe(v)
    }
  })
})

describe('el orden de clase', () => {
  const primero = (s: string, signo: string, cual = 0) => {
    const a = lee(s)
    const ids: number[] = []
    const r = (n: Nodo) => { if (n.k === 'op') { r(n.a); if (n.op === signo) ids.push(n.id); r(n.b) } else if (n.k === 'pot' || n.k === 'grupo' || n.k === 'raiz') r(n.k === 'pot' ? n.base : n.a) }
    r(a)
    return sePuede(a, ids[cual])
  }
  it('no deja sumar antes de multiplicar, aunque se lea antes', () => {
    const r = primero('50−3·6+3', '−')
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.fallo.tipo).toBe('orden_suma_antes')
    expect(primero('12−3+2·4', '−').ok).toBe(false)
  })
  it('paréntesis primero', () => {
    const r = primero('5·(4+2)', '·')
    expect(!r.ok && r.fallo.tipo).toBe('orden_parentesis')
    expect(primero('5·(4+2)', '+').ok).toBe(true)
    expect(primero('2+3·4+(1+1)', '+', 0).ok).toBe(false)
  })
  it('de izquierda a derecha', () => {
    const r = primero('80:4:2', ':', 1)
    expect(!r.ok && r.fallo.tipo).toBe('orden_izquierda')
    expect(primero('80:4:2', ':', 0).ok).toBe(true)
    expect(primero('10−4+2', '+').ok).toBe(false)
  })
  it('potencia antes de multiplicar', () => {
    const r = primero('2·3^2', '·')
    expect(!r.ok && r.fallo.tipo).toBe('orden_potencia')
  })
  it('el paréntesis que queda con un número se quita', () => {
    const a = lee('(10−7)^2')
    const p = posibles(a)[0]
    expect(texto(aplica(a, p.id, 3).arbol)).toBe('3²')
  })
})

describe('fallos de cuenta', () => {
  it('3² → 6 es multiplicar por el exponente; √64 → 32 es dividir entre 2', () => {
    const p = lee('3^2'); const r = compruebaCuenta(p, 6)
    expect(!r.ok && r.fallo.tipo).toBe('potencia_por_exponente')
    const q = lee('√64'); const s = compruebaCuenta(q, 32)
    expect(!s.ok && s.fallo.tipo).toBe('raiz_entre_dos')
    expect(compruebaCuenta(q, 8).ok).toBe(true)
    const d = lee('120:3'); expect(compruebaCuenta(busca(d, d.id)!, 40).ok).toBe(true)
  })
})

describe('contenido', () => {
  it('raíces exactas y potencias', () => {
    for (const n of RAICES) expect(Number.isInteger(Math.sqrt(n))).toBe(true)
    for (const [b, e] of POTENCIAS) expect(resultadoDe(lee(`${b}^${e}`))).toBe(b ** e)
    for (const x of MISMA_BASE) if (x.tipo === 'cociente') expect(x.a).toBeGreaterThan(x.b)
  })
  it('problemas: cada cuenta da su resultado y las soluciones salen de los pasos', () => {
    for (const pb of PROBLEMAS_NAT) {
      for (const p of pb.pasos) {
        expect(js(p.cuenta), `${pb.id}: ${p.cuenta}`).toBe(p.resultado)
        expect(p.otras).not.toContain(p.cuenta)
        expect(new Set(p.otras).size).toBe(p.otras.length)
      }
      for (const s of pb.soluciones) expect(pb.pasos.map((p) => p.resultado), pb.id).toContain(s.respuesta)
    }
    const r = (id: string) => PROBLEMAS_NAT.find((p) => p.id === id)!.soluciones.map((s) => s.respuesta)
    expect(r('hoja-1')).toEqual([6]); expect(r('hoja-2')).toEqual([60, 80]); expect(r('hoja-3')).toEqual([18000])
  })
  it('explicación: cada línea cuadra y todas las líneas de un ejemplo valen lo mismo', () => {
    for (const ej of guion.ejemplos) for (const esc of ej.escenas) {
      const v = esc.vista as { tipo: string; lineas?: string[] }
      if (v.tipo !== 'lineas') continue
      const valores = v.lineas!.map((l) => {
        const partes = l.split('=').map(js)
        for (const x of partes) expect(x, `${esc.id}: ${l}`).toBe(partes[0])
        return partes[0]
      })
      if (!v.lineas![0].includes('=')) for (const x of valores) expect(x, esc.id).toBe(valores[0])
    }
  })
})
