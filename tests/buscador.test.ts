import { describe, expect, it } from 'vitest'
import { INDICE, busca } from '../src/contenido/indice'
import { TEMARIO, trimestreAbierto, type Asignatura } from '../src/contenido/temario'

describe('buscador', () => {
  it('encuentra sin tildes y el tema sale primero', () => {
    const r = busca('fraccion')
    expect(r[0]).toMatchObject({ tipo: 'tema', ruta: 'mates/fracciones', trimestre: '1.er trimestre' })
    expect(r.some((e) => e.ruta === 'mates/fracciones/explicacion')).toBe(true)
  })
  it('busca ejercicios por su nombre', () => {
    expect(busca('narrador').some((e) => e.ruta.startsWith('lengua/narracion/'))).toBe(true)
    expect(busca('simulacro').slice(0, 2).map((e) => e.ruta)).toEqual(['mates/final', 'mates/final/simulacro'])
    expect(busca('mcm').some((e) => e.ruta === 'mates/mcm')).toBe(true)
    expect(busca('medir versos').some((e) => e.ruta.startsWith('lengua/literatura/'))).toBe(true)
  })
  it('varias palabras: tienen que estar todas', () => {
    expect(busca('sumar fracciones').every((e) => e.tema === 'Fracciones' || /fracc/i.test(e.texto + e.titulo))).toBe(true)
    expect(busca('zzz')).toEqual([])
    expect(busca('   ')).toEqual([])
  })
  it('en una asignatura busca solo en ella', () => {
    expect(busca('definiciones', 'Lengua').every((e) => e.asignatura === 'Lengua')).toBe(true)
    expect(busca('fracciones', 'Lengua')).toEqual([])
  })
  it('cada tema con prácticas está en el índice, sin rutas repetidas', () => {
    const rutas = INDICE.map((e) => e.ruta)
    expect(new Set(rutas).size).toBe(rutas.length)
    for (const a of TEMARIO) for (const m of a.modulos.filter((x) => x.listo)) expect(rutas, m.id).toContain(`${a.id}/${m.id}`)
  })
})

describe('trimestre abierto', () => {
  const a: Asignatura = { id: 'x', nombre: 'X', modulos: [
    { id: 'a', titulo: '', texto: '', listo: true, trimestre: 1 },
    { id: 'b', titulo: '', texto: '', listo: false, trimestre: 2 },
  ] }
  it('si el de ahora aún no tiene temas, se abre el anterior', () => {
    expect(trimestreAbierto(a, new Date('2027-01-20'))).toBe(1)
    expect(trimestreAbierto(a, new Date('2026-12-20'))).toBe(1)
  })
  it('cuando el de ahora tiene temas, se abre ese', () => {
    expect(trimestreAbierto({ ...a, modulos: [...a.modulos, { id: 'c', titulo: '', texto: '', listo: true, trimestre: 2 }] }, new Date('2027-02-01'))).toBe(2)
  })
})
