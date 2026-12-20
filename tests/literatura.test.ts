// @ts-expect-error: el proyecto no trae los tipos de Node (solo hace falta aquí, en las pruebas)
import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ESTROFAS, EJEMPLOS_FIGURA, FIGURAS, OBRAS, PARES_RIMA, SUBGENEROS, VERSOS, CONCEPTOS, FORMA_ESTROFA } from '../src/contenido/literatura'
import { acentoDe, esquema, mide, NOMBRE_VERSO, rimaEntre, silabas } from '../src/lib/versos'

describe('sílabas y acento', () => {
  const casos: [string, string][] = [
    ['caminante', 'ca-mi-nan-te'], ['golondrinas', 'go-lon-dri-nas'], ['poesía', 'po-e-sí-a'], ['ruido', 'rui-do'], ['traen', 'tra-en'],
    ['quiero', 'quie-ro'], ['guerra', 'gue-rra'], ['pingüino', 'pin-güi-no'], ['instante', 'ins-tan-te'], ['hombres', 'hom-bres'],
    ['bergantín', 'ber-gan-tín'], ['relámpagos', 're-lám-pa-gos'], ['río', 'rí-o'], ['hay', 'hay'], ['muy', 'muy'], ['construir', 'cons-truir'],
    ['desmoronados', 'des-mo-ro-na-dos'], ['ahora', 'a-ho-ra'], ['valentía', 'va-len-tí-a'], ['gorrión', 'go-rrión'], ['cielo', 'cie-lo'], ['agua', 'a-gua'],
  ]
  it('parte bien las palabras', () => { for (const [p, s] of casos) expect(silabas(p).join('-'), p).toBe(s) })
  it('acento', () => {
    expect(acentoDe('bergantín')).toBe('aguda'); expect(acentoDe('andar')).toBe('aguda'); expect(acentoDe('mar')).toBe('aguda'); expect(acentoDe('estoy')).toBe('aguda')
    expect(acentoDe('verde')).toBe('llana'); expect(acentoDe('árbol')).toBe('llana'); expect(acentoDe('golondrinas')).toBe('llana'); expect(acentoDe('mía')).toBe('llana')
    expect(acentoDe('pájaro')).toBe('esdrújula'); expect(acentoDe('luciérnagas')).toBe('esdrújula')
  })
})

describe('versos', () => {
  it('la medida puesta a mano coincide con la del motor', () => {
    for (const v of VERSOS) expect(mide(v.texto).metricas, v.texto + ' → ' + mide(v.texto).fonicas.join('-')).toBe(v.medida)
  })
  it('todas las medidas tienen nombre y hay de varias clases', () => {
    for (const v of VERSOS) expect(NOMBRE_VERSO[v.medida], v.texto).toBeTruthy()
    expect(new Set(VERSOS.map((v) => mide(v.texto).acento)).size).toBe(3)
    expect(VERSOS.filter((v) => mide(v.texto).sinalefas.length).length).toBeGreaterThan(8)
  })
  it('sinalefas: con hache sí, con «hue» no', () => {
    expect(mide('se hace camino al andar').sinalefas).toEqual([0, 2])
    expect(mide('y un huerto claro').sinalefas).toEqual([0])
  })
})

describe('rima y estrofas', () => {
  it('pares de rima', () => { for (const r of PARES_RIMA) expect(rimaEntre(r.a, r.b), `${r.a}/${r.b}`).toBe(r.rima) })
  it('esquema de cada estrofa', () => { for (const e of ESTROFAS) expect(esquema(e.versos).join(' '), e.id).toBe(e.esquema) })
  it('cada estrofa encaja con la forma de su libro', () => {
    for (const e of ESTROFAS) {
      if (e.nombre === 'Romance') { expect(e.esquema.split(' ').every((x) => x.startsWith('8'))).toBe(true); continue }
      const letras = e.esquema.split(' ').map((x) => x.replace(/\d+/, '')).join('')
      const forma = FORMA_ESTROFA[e.nombre].esquema.replace(/–/g, '-').split(' / ')
      expect(forma, e.id).toContain(letras)
    }
  })
})

describe('géneros, figuras y conceptos', () => {
  it('cada obra tiene un subgénero de su género', () => {
    for (const o of OBRAS) if (o.sub) expect(SUBGENEROS[o.genero], o.texto).toContain(o.sub)
  })
  it('cada ejemplo es de una figura del libro y lo que se evita también', () => {
    const nombres = FIGURAS.map((f) => f.nombre)
    for (const e of EJEMPLOS_FIGURA) { expect(nombres).toContain(e.figura); for (const x of e.evita ?? []) expect(nombres).toContain(x); expect(e.evita ?? []).not.toContain(e.figura) }
    for (const f of FIGURAS) expect(EJEMPLOS_FIGURA.filter((e) => e.figura === f.nombre).length, f.nombre).toBeGreaterThanOrEqual(2)
  })
  it('conceptos sin repetir', () => { expect(new Set(CONCEPTOS.map((c) => c.que)).size).toBe(CONCEPTOS.length) })
})

describe('explicación de literatura', () => {
  it('los versos y estrofas de la pizarra existen y miden lo que dice la voz', async () => {
    const g = (await import('../src/contenido/explicacion-literatura.json')).default as unknown as { ejemplos: { escenas: { id: string; vista: { tipo: string; texto?: string; id?: string } }[] }[] }
    const esc = g.ejemplos.flatMap((e) => e.escenas)
    expect(new Set(esc.map((e) => e.id)).size).toBe(esc.length)
    for (const e of esc) expect(existsSync(`public/audio/literatura/${e.id}.mp3`), e.id).toBe(true)
    for (const e of esc) {
      if (e.vista.tipo === 'estrofa') expect(ESTROFAS.map((x) => x.id), e.id).toContain(e.vista.id)
      if (e.vista.tipo === 'verso') expect(mide(e.vista.texto!).metricas, e.id).toBe(e.vista.texto === 'la luz de los relámpagos' ? 7 : 8)
    }
  })
})
