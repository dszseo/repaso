// @ts-expect-error: el proyecto no trae los tipos de Node (solo hace falta aquí, en las pruebas)
import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import guion from '../src/contenido/explicacion-narracion.json'
import { CUPOS_NAR, DEFINICIONES_NAR, PREGUNTAS_NAR } from '../src/contenido/narracion'
import { ETIQUETAS_NARRACION, NARRADORES, ORDENES } from '../src/lib/narracion'
import { PLAN_LENGUA } from '../src/contenido/plan-lengua'

describe('narración: preguntas', () => {
  it('ids únicos, la respuesta está entre las opciones y no hay opciones repetidas', () => {
    const ids = new Set<string>()
    for (const p of PREGUNTAS_NAR) {
      expect(ids.has(p.id), p.id + ' repetida').toBe(false); ids.add(p.id)
      expect(p.opciones, p.id).toContain(p.bien)
      expect(new Set(p.opciones).size, p.id).toBe(p.opciones.length)
      expect(ETIQUETAS_NARRACION[p.tipo], p.id).toBeTruthy()
      // si hay pistas, que haya una para cada opción equivocada
      if (p.pista) for (const o of p.opciones) if (o !== p.bien) expect(p.pista[o], `${p.id}: ${o}`).toBeTruthy()
    }
  })
  it('hay preguntas de sobra para cada cupo', () => {
    for (const [modo, cupos] of Object.entries(CUPOS_NAR)) for (const [grupo, n] of cupos) {
      expect(PREGUNTAS_NAR.filter((p) => p.modo === modo && p.grupo === grupo).length, `${modo}/${grupo}`).toBeGreaterThan(n)
    }
  })
  it('salen todos los narradores y todos los órdenes del tiempo', () => {
    for (const n of NARRADORES) expect(PREGUNTAS_NAR.filter((p) => p.bien === n).length, n).toBeGreaterThanOrEqual(2)
    for (const o of ORDENES) expect(PREGUNTAS_NAR.filter((p) => p.bien === o).length, o).toBeGreaterThanOrEqual(2)
  })
  it('narrador: los internos hablan en 1.ª persona y los externos no', () => {
    for (const p of PREGUNTAS_NAR.filter((x) => x.modo === 'narrador')) {
      const t = p.texto![0].toLowerCase()
      const primera = /\bme\b|\bmi\b|\byo\b|a mí|nunca olvidaré|veía|supe|estaba sentada/.test(t)
      expect(primera, p.id).toBe(p.bien.startsWith('Interno'))
    }
  })
  it('definiciones: nombres únicos y cuatro opciones', () => {
    expect(new Set(DEFINICIONES_NAR.map((d) => d.que)).size).toBe(DEFINICIONES_NAR.length)
    for (const p of PREGUNTAS_NAR.filter((x) => x.modo === 'definiciones')) expect(p.opciones.length, p.id).toBe(4)
  })
})

describe('plan de Lengua', () => {
  it('fechas en orden, sin repetir, y sin nada el día del examen de Mates', () => {
    const f = PLAN_LENGUA.map((d) => d.fecha)
    expect([...f].sort()).toEqual(f)
    expect(new Set(f).size).toBe(f.length)
    expect(f).not.toContain('2027-01-15')
  })
})

describe('narración: explicación', () => {
  it('cada escena tiene su audio', () => {
    for (const e of guion.ejemplos) for (const s of e.escenas) expect(existsSync(`public/audio/narracion/${s.id}.mp3`), s.id).toBe(true)
  })
})
