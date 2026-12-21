// @ts-expect-error: el proyecto no trae los tipos de Node (solo hace falta aquí, en las pruebas)
import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import guion from '../src/contenido/explicacion-comunicacion.json'
import { CUPOS, DEFINICIONES_COM, PREGUNTAS_COM } from '../src/contenido/comunicacion'
import { ELEMENTOS, ETIQUETAS_COMUNICACION, FUNCIONES } from '../src/lib/comunicacion'

describe('comunicación: preguntas', () => {
  it('ids únicos, la respuesta está entre las opciones y no hay opciones repetidas', () => {
    const ids = new Set<string>()
    for (const p of PREGUNTAS_COM) {
      expect(ids.has(p.id), p.id + ' repetida').toBe(false); ids.add(p.id)
      expect(p.opciones, p.id).toContain(p.bien)
      expect(new Set(p.opciones).size, p.id).toBe(p.opciones.length)
      expect(p.opciones.length, p.id).toBeGreaterThanOrEqual(2)
      expect(ETIQUETAS_COMUNICACION[p.tipo], p.id).toBeTruthy()
      expect(p.porque.length, p.id).toBeGreaterThan(10)
      // las pistas no pueden «confirmar» una opción equivocada como buena
      for (const o of p.opciones) if (o !== p.bien && p.pista?.[o]) expect(p.pista[o].startsWith('Sí'), p.id).toBe(false)
    }
  })
  it('hay preguntas de sobra para cada cupo de cada práctica', () => {
    for (const [modo, cupos] of Object.entries(CUPOS)) {
      for (const [grupo, n] of cupos) {
        const hay = PREGUNTAS_COM.filter((p) => p.modo === modo && p.grupo === grupo).length
        expect(hay, `${modo}/${grupo}`).toBeGreaterThan(n)
      }
    }
  })
  it('salen todos los elementos y todas las funciones', () => {
    for (const e of ELEMENTOS) expect(PREGUNTAS_COM.filter((p) => p.modo === 'elementos' && p.bien === e).length, e).toBeGreaterThanOrEqual(4)
    for (const f of FUNCIONES) expect(PREGUNTAS_COM.filter((p) => p.modo === 'funciones' && p.bien === f).length, f).toBeGreaterThanOrEqual(5)
  })
  it('definiciones: cuatro opciones distintas y la buena es la suya', () => {
    expect(new Set(DEFINICIONES_COM.map((d) => d.que)).size).toBe(DEFINICIONES_COM.length)
    for (const p of PREGUNTAS_COM.filter((x) => x.modo === 'definiciones')) expect(p.opciones.length, p.id).toBe(4)
  })
})

describe('comunicación: explicación', () => {
  it('cada escena tiene su audio', () => {
    for (const e of guion.ejemplos) for (const s of e.escenas) expect(existsSync(`public/audio/comunicacion/${s.id}.mp3`), s.id).toBe(true)
  })
})
