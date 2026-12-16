import { describe, expect, it } from 'vitest'
import { LECCIONES, PALABRAS, CON_TILDE } from '../src/contenido/mecanografia'
import { TODOS, letrasHasta, maxFallos, ppm, textoDe } from '../src/lib/mecanografia'
import { POR_CODE, pulsaciones } from '../src/lib/teclado'

/** Caracteres permitidos en una lección. */
function permitidos(i: number) {
  const l = LECCIONES[i]
  const s = new Set([...letrasHasta(l), ' '])
  const desde = (id: string) => i >= LECCIONES.findIndex((x) => x.id === id)
  if (desde('mayus')) for (const c of [...s]) s.add(c.toUpperCase())
  if (desde('puntuacion')) { s.add(','); s.add('.') }
  if (desde('tildes')) for (const c of 'áéíóúüÁÉÍÓÚÜ') s.add(c)
  return s
}

describe('teclado', () => {
  it('cada carácter tiene sus pulsaciones', () => {
    expect(pulsaciones('a')).toEqual([{ code: 'KeyA', dedo: 'L5' }])
    expect(pulsaciones('A')).toEqual([{ code: 'KeyA', dedo: 'L5', shift: 'ShiftRight' }])
    expect(pulsaciones('Ñ')).toEqual([{ code: 'Semicolon', dedo: 'R5', shift: 'ShiftLeft' }])
    expect(pulsaciones('é')!.map((p) => p.code)).toEqual(['Quote', 'KeyE'])
    expect(pulsaciones('ü')![0]).toEqual({ code: 'Quote', dedo: 'R5', shift: 'ShiftLeft' })
    expect(pulsaciones('Ó')![1]).toEqual({ code: 'KeyO', dedo: 'R4', shift: 'ShiftLeft' })
    expect(pulsaciones('?')).toBeNull()
    expect(pulsaciones('7')).toBeNull()
  })
  it('las teclas de letras tienen dedo', () => {
    for (const c of 'abcdefghijklmnñopqrstuvwxyz,. ') expect(POR_CODE.get(pulsaciones(c)![0].code)!.dedo).toBeTruthy()
  })
})

describe('lecciones', () => {
  it('cada texto usa solo lo aprendido y se puede escribir', () => {
    LECCIONES.forEach((l, i) => {
      const ok = permitidos(i)
      const textos = l.textos ? l.textos.map((t) => t.texto) : [l.texto!]
      for (const t of textos) {
        const malos = [...t].filter((c) => !ok.has(c))
        expect(malos, `${l.id}: «${t}»`).toEqual([])
        expect(t).not.toMatch(/ {2}|^ | $/)
      }
    })
  })
  it('los ejercicios generados usan solo lo aprendido', () => {
    for (const e of TODOS) {
      const ok = permitidos(LECCIONES.indexOf(e.leccion))
      for (let k = 0; k < 30; k++) {
        const t = textoDe(e)
        expect([...t].filter((c) => !ok.has(c)), `${e.id}: «${t}»`).toEqual([])
        expect(t.length).toBeGreaterThan(30)
        if (e.tipo !== 'texto' && e.leccion.nuevas.length && !e.leccion.modo)
          expect(e.leccion.nuevas.some((c) => t.includes(c)), e.id).toBe(true)
      }
    }
  })
  it('hay palabras para cada lección', () => {
    for (const l of LECCIONES.slice(0, 8)) {
      const k = letrasHasta(l)
      const n = PALABRAS.filter((w) => [...w].every((c) => k.has(c))).length
      expect(n, l.id).toBeGreaterThanOrEqual(10)
    }
    expect(PALABRAS.every((w) => /^[a-zñ]+$/.test(w))).toBe(true)
    expect(CON_TILDE.every((w) => /[áéíóú]/.test(w))).toBe(true)
  })
  it('ids únicos, fallos y ppm', () => {
    expect(new Set(TODOS.map((e) => e.id)).size).toBe(TODOS.length)
    expect(maxFallos(20)).toBe(2)
    expect(maxFallos(300)).toBe(15)
    expect(ppm(100, 60000)).toBe(100)
  })
})
