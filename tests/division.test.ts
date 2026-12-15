import { describe, expect, it } from 'vitest'
import { acciones, divide, fmt, leeDec, quitaComa } from '../src/lib/division'
import { diagCociente, diagGrupo, diagMover, diagProducto, diagSiguiente, diagSaltar } from '../src/lib/diagnostico'
import { NIVELES, tanda } from '../src/lib/generador'
import guion from '../src/contenido/explicacion-division.json'

const cuenta = (a: string, b: string) => {
  const mv = quitaComa(leeDec(a)!, leeDec(b)!)
  return divide(mv.D, mv.d)!
}

describe('división', () => {
  it('ejemplos de la explicación', () => {
    expect(cuenta('7,56', '0,4').cociente).toBe('18,9')
    expect(cuenta('2,1', '0,05').cociente).toBe('42')
    expect(cuenta('3', '4').cociente).toBe('0,75')
    expect(fmt(quitaComa(leeDec('2,1')!, leeDec('0,05')!).D)).toBe('210')
  })
  it('las escenas no se pasan del número de acciones', () => {
    for (const e of guion.ejemplos) {
      const n = acciones(cuenta(e.a, e.b)).length
      for (const s of e.escenas) if (s.vista.tipo === 'cuenta') expect((s.vista as { n: number }).n).toBeLessThanOrEqual(n)
    }
  })
  it('todos los problemas generados son exactos', () => {
    for (const { n } of NIVELES) for (let i = 0; i < 40; i++) for (const p of tanda(n, 5)) {
      const c = cuenta(fmt(p.a), fmt(p.b))
      const q = leeDec(c.cociente)!
      // q × b = a
      const prod = { m: q.m * p.b.m, s: q.s + p.b.s }
      expect(fmt(prod)).toBe(fmt(p.a))
    }
  })
})

describe('diagnóstico', () => {
  const a = leeDec('7,56')!, b = leeDec('0,4')!
  it('mover la coma', () => {
    expect(diagMover(a, b, '75,6', '4').ok).toBe(true)
    expect(diagMover(a, b, '756', '40')).toMatchObject({ ok: true })
    expect(diagMover(a, b, '7,56', '4')).toMatchObject({ ok: false, fallo: { tipo: 'mover_solo_divisor' } })
    expect(diagMover(a, b, '756', '4')).toMatchObject({ ok: false, fallo: { tipo: 'mover_distinto' } })
    expect(diagMover(leeDec('2,1')!, leeDec('0,05')!, '21', '5')).toMatchObject({ ok: false, fallo: { tipo: 'mover_ceros' } })
  })
  const c = cuenta('7,56', '0,4')
  it('grupo, cociente y coma', () => {
    expect(diagGrupo(c, 0)).toBeNull()
    expect(diagGrupo(c, 1)?.tipo).toBe('grupo_largo')
    expect(diagCociente(c, 0, 1, false, false)).toEqual([])
    expect(diagCociente(c, 1, 9, false, false)[0].tipo).toBe('cociente_grande')
    expect(diagCociente(c, 1, 7, false, false)[0].tipo).toBe('cociente_pequeno')
    expect(diagCociente(c, 2, 9, false, false)[0].tipo).toBe('coma_falta')
    expect(diagCociente(c, 1, 8, true, false)[0].tipo).toBe('coma_pronto')
    expect(diagProducto(c, 1, 32).tipo).toBe('resta')
    expect(diagProducto(c, 1, 28).tipo).toBe('multiplicacion')
    expect(diagSaltar(c, 1).tipo).toBe('bajar_sin_dividir')
  })
  it('siguiente paso', () => {
    expect(diagSiguiente(c, 0, 'bajar')).toBeNull()
    expect(diagSiguiente(c, 0, 'fin')?.tipo).toBe('terminar_pronto')
    expect(diagSiguiente(c, 2, 'fin')).toBeNull()
    const c2 = cuenta('3', '4')
    expect(c2.empiezaCero).toBe(true)
    expect(diagGrupo(c2, 0)?.tipo).toBe('grupo_caso_cero')
    expect(diagSiguiente(c2, 0, 'fin')?.tipo).toBe('falta_cero')
    expect(diagSiguiente(c2, 0, 'cero')).toBeNull()
  })
  it('cero en el cociente', () => {
    const c3 = cuenta('6,24', '3') // 2,08
    expect(c3.cociente).toBe('2,08')
    expect(diagSaltar(c3, 1).tipo).toBe('cero_olvidado')
  })
})

describe('nivel 4', () => {
  it('a veces sale un cociente que empieza por 0,', () => {
    const ps = Array.from({ length: 300 }, () => tanda(4, 1)[0])
    const ceros = ps.filter((p) => cuenta(fmt(p.a), fmt(p.b)).empiezaCero)
    expect(ceros.length).toBeGreaterThan(15)
    const divisores = new Set(ps.map((p) => fmt(p.b)))
    expect(divisores.size).toBeGreaterThan(3)
  })
})
