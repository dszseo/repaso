import { describe, expect, it } from 'vitest'
import { COMBINADAS_FR, PROBLEMAS_FR, PRODUCTOS_FR, SUMAS_FR } from '../src/contenido/fracciones'
import { COMBINADAS, POTENCIAS, PROBLEMAS_NAT } from '../src/contenido/naturales'
import { COMBINADAS_ENT, PROBLEMAS_ENT } from '../src/contenido/enteros'
import { PROBLEMAS_MCM } from '../src/contenido/mcm-problemas'
import { aplica, esSignos, posibles, aplicaSignos } from '../src/lib/combinadas'
import { aplicaFr, leeFr, operacion, pasoSimplifica, type Fr } from '../src/lib/fracciones'
import { hechoDe, terminados } from '../src/lib/hechos'
import { MAX_HOJA, datosHoja, lineaDe, nuevaHoja, pasosMcm, type PasoHoja } from '../src/lib/hoja'
import { DE_CLASE } from '../src/lib/mcm'
import type { Evento } from '../src/lib/registro'

const ev = (modulo: string, problema: string, datos?: Record<string, unknown>): Evento => ({ t: 1, modulo, problema, tipo: 'hecho', fallos: 0, datos })

describe('la hoja', () => {
  it('deja cada fallo junto al paso que lo corrige', () => {
    const h = nuevaHoja()
    h.pon({ k: 'l', t: 'a' }); h.falla('1', 'no'); h.falla('2', 'tampoco'); h.pon({ k: 'l', t: 'b' }); h.pon({ k: 'l', t: 'c' })
    expect(h.pasos.map((p) => p.x?.length ?? 0)).toEqual([0, 2, 0])
  })
  it('al dejar una operación a medias se quitan sus cuentas y no los fallos', () => {
    const h = nuevaHoja()
    h.pon({ k: 'l', t: 'a' }); h.falla('1', 'no'); h.pon({ k: 'l', t: 'medias' }); h.vuelveA(1); h.pon({ k: 'l', t: 'b' })
    expect(h.pasos).toEqual([{ k: 'l', t: 'a' }, { k: 'l', t: 'b', x: [['1', 'no']] }])
  })
  it('el MCD y el mcm llevan las potencias y el resultado', () => {
    expect(pasosMcm([160, 120, 40]).slice(3)).toEqual([{ k: 'l', t: 'MCD = ⟦2³·5⟧ = 40' }, { k: 'l', t: 'mcm = ⟦2⁵·3·5⟧ = 480' }])
    expect(pasosMcm([8, 17, 12])[3]).toEqual({ k: 'l', t: 'MCD = 1' })
  })
  it('nunca pasa de lo que admite el servidor (8.000 letras), ni fallando en todo, y conserva el final', () => {
    // tal como lo cuenta el servidor: json.dumps pone un espacio tras «,» y «:»
    const enServidor = (x: unknown): number => Array.isArray(x) ? 2 + x.reduce((a: number, y) => a + enServidor(y) + 2, 0)
      : x && typeof x === 'object' ? 2 + Object.entries(x).reduce((a, [k, y]) => a + k.length + 6 + enServidor(y), 0) : JSON.stringify(x).length
    let mayor = 0
    for (const { expr } of [...COMBINADAS_FR, ...SUMAS_FR, ...PRODUCTOS_FR]) for (const fallos of [0, 1, 4]) {
      const h = nuevaHoja()
      const mal = () => { for (let i = 0; i < fallos; i++) h.falla('−1234/5678', 'x'.repeat(200)) }
      let a = leeFr(expr)
      h.pon({ k: 'l', t: lineaDe(a) })
      for (let g = 0; a.k !== 'num' && g < 60; g++) {
        const p = posibles(a).find(esSignos) ?? posibles(a)[0]
        mal()
        if (esSignos(p)) { const r = aplicaSignos(a, p.id); a = r.arbol; h.pon({ k: 'l', t: lineaDe(a, r.nuevoId) }); continue }
        const op = operacion(a, p.id)
        if (!op) { a = aplica(a, p.id, 0).arbol; continue }
        for (const w of op.pasos) { mal(); h.pon({ k: 'w', p: w, v: w.bien } as PasoHoja) }
        const s = pasoSimplifica(op.resultado)
        const f: Fr = s ? (s.bien as Fr) : op.resultado
        const r = aplicaFr(a, op.top, f); a = r.arbol; h.pon({ k: 'l', t: lineaDe(a, r.nuevoId) })
      }
      const d = datosHoja('t', h.pasos)
      mayor = Math.max(mayor, enServidor(d))
      expect(enServidor(d), expr).toBeLessThan(7500)
      expect(d.hoja.at(-1)!.k).toBe('l')
      if (!fallos) expect(d.corta, expr).toBeUndefined() // sin fallos cabe siempre entera
    }
    expect(MAX_HOJA).toBeLessThan(8000)
    console.log('la mayor ocupa', mayor)
  })
})

describe('los de antes de guardar los pasos', () => {
  it('enseñan la solución y lo dicen', () => {
    for (const g of DE_CLASE) { const h = hechoDe(ev('mcm', g.id, { modo: 'paso-a-paso' })); expect(h.solucion).toBe(true); expect(h.pasos).toEqual(pasosMcm(g.nums)) }
    for (const p of PROBLEMAS_MCM) expect(hechoDe(ev('mcm', p.id)).pasos!.at(-1)!.k).toBe('t')
    for (const c of [...COMBINADAS]) expect(hechoDe(ev('naturales', c.id)).pasos!.at(-1)!.k).toBe('f')
    for (const c of COMBINADAS_ENT) expect(hechoDe(ev('enteros', 's-' + c.id)).pasos!.at(-1)!.k).toBe('f')
    for (const c of COMBINADAS_FR) expect(hechoDe(ev('fracciones', c.id)).pasos!.at(-1)!.k).toBe('f')
    for (const { expr } of [...SUMAS_FR, ...PRODUCTOS_FR]) expect(hechoDe(ev('fracciones', 'c-' + expr)).pasos!.length).toBeGreaterThan(1)
    for (const p of PROBLEMAS_FR) expect(hechoDe(ev('fracciones', p.id)).enun).toBe(p.texto)
    for (const p of PROBLEMAS_NAT) expect(hechoDe(ev('naturales', p.id)).enun).toBe(p.texto)
    for (const p of PROBLEMAS_ENT) expect(hechoDe(ev('enteros', 'sim-' + p.id)).enun).toBe(p.texto)
    for (const [b, e] of POTENCIAS) expect(hechoDe(ev('naturales', `p-${b}-${e}`)).pasos![0]).toMatchObject({ k: 'l' })
    expect(hechoDe(ev('mcm', 'd-126')).pasos).toEqual([{ k: 'r', f: [[126, 2], [63, 3], [21, 3], [7, 7], [1]], t: '126 = 2·3²·7' }])
  })
  it('si no se sabe el ejercicio, lo dice en vez de inventar', () => expect(hechoDe(ev('fracciones', 'xx')).pasos).toBeNull())
  it('lo guardado manda sobre la solución', () => {
    const h = hechoDe(ev('mcm', 'd-30', { titulo: 'T', hoja: [{ k: 'l', t: 'mío' }] }))
    expect(h.solucion).toBeUndefined(); expect(h.pasos).toEqual([{ k: 'l', t: 'mío' }])
  })
  it('la tabla hecha dentro de un problema no sale suelta', () => expect(terminados([ev('mcm', 'hoja-10-tabla'), ev('mcm', 'hoja-10')], ['mcm']).length).toBe(1))
})
