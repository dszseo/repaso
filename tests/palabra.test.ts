// @ts-expect-error: el proyecto no trae los tipos de Node (solo hace falta aquí, en las pruebas)
import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import guion from '../src/contenido/explicacion-palabra.json'
import { ANALISIS, CLASES, CULTOS, DEFINICIONES, FAMILIAS, RAICES } from '../src/contenido/palabra'
import { claseDe, compruebaCortes, cortesDe } from '../src/lib/palabras'

const sinTildes = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')

describe('palabras partidas', () => {
  it('los trozos forman la palabra, un solo lexema y cortes opcionales válidos', () => {
    const vistas = new Set<string>()
    for (const a of ANALISIS) {
      expect(vistas.has(a.palabra), a.palabra + ' repetida').toBe(false); vistas.add(a.palabra)
      expect(a.trozos.map(([t]) => t).join('')).toBe(a.palabra)
      expect(a.trozos.filter(([, p]) => p === 'L').length, a.palabra).toBe(1)
      for (const c of a.opcional ?? []) expect(cortesDe(a), a.palabra).toContain(c)
      expect(['simple', 'derivada']).toContain(claseDe(a))
    }
  })
  it('valen los cortes con y sin los opcionales; si falta o sobra uno, no', () => {
    for (const a of ANALISIS) {
      const todos = cortesDe(a)
      const obligados = todos.filter((c) => !(a.opcional ?? []).includes(c))
      expect(compruebaCortes(a, todos).ok, a.palabra).toBe(true)
      const r = compruebaCortes(a, obligados)
      expect(r.ok, a.palabra).toBe(true)
      if (r.ok) expect(r.trozos.map(([t]) => t).join('')).toBe(a.palabra)
      if (obligados.length) expect(compruebaCortes(a, obligados.slice(1)).ok, a.palabra).toBe(false)
      // un corte dentro del lexema (si mide más de una letra) no vale
      const lex = a.trozos.findIndex(([, p]) => p === 'L')
      const ini = a.trozos.slice(0, lex).reduce((n, [t]) => n + [...t].length, 0)
      if ([...a.trozos[lex][0]].length > 1) expect(compruebaCortes(a, [...todos, ini + 1]).ok, a.palabra).toBe(false)
    }
  })
  it('como en su libro: flor-ero y gat-it-o-s', () => {
    const florero = ANALISIS.find((a) => a.palabra === 'florero')!
    const r = compruebaCortes(florero, [4])
    expect(r.ok && r.trozos).toEqual([['flor', 'L'], ['ero', 'S']])
    const gatitos = ANALISIS.find((a) => a.palabra === 'gatitos')!
    const g = compruebaCortes(gatitos, [3, 5, 6])
    expect(g.ok && g.trozos).toEqual([['gat', 'L'], ['it', 'D'], ['o', 'F'], ['s', 'F']])
    const g2 = compruebaCortes(gatitos, [3, 6])
    expect(g2.ok && g2.trozos).toEqual([['gat', 'L'], ['ito', 'D'], ['s', 'F']])
  })
})

describe('simples, derivadas y compuestas', () => {
  // en estas la unión cambia letras (cien + pies → ciempiés…), como en su libro
  const cambian = new Set(['ciempiés', 'paraguas', 'apicultura'])
  it('las partes forman la palabra', () => {
    for (const c of CLASES) {
      if (cambian.has(c.palabra)) continue
      expect(c.partes.replace(/ \+ /g, '').replace(/-/g, ''), c.palabra).toBe(c.palabra)
    }
  })
  it('coinciden con las palabras partidas cuando están en las dos listas', () => {
    for (const c of CLASES) {
      const a = ANALISIS.find((x) => x.palabra === c.palabra)
      if (a) expect(claseDe(a), c.palabra).toBe(c.clase)
    }
  })
  it('hay de las tres clases y no se repiten', () => {
    expect(new Set(CLASES.map((c) => c.palabra)).size).toBe(CLASES.length)
    for (const k of ['simple', 'derivada', 'compuesta']) expect(CLASES.filter((c) => c.clase === k).length).toBeGreaterThanOrEqual(10)
  })
})

describe('familias, raíces y definiciones', () => {
  it('cada palabra de la familia lleva el lexema; la intrusa no es de la familia', () => {
    for (const f of FAMILIAS) {
      const lex = f.lexema.split(' / ').map(sinTildes)
      for (const p of f.de) expect(lex.some((l) => sinTildes(p).includes(l)), `${p} (${f.raiz})`).toBe(true)
      expect(f.de).not.toContain(f.intrusa)
    }
  })
  it('los compuestos cultos solo usan raíces de la lista de su libro', () => {
    const raices = RAICES.flatMap((r) => r.raiz.split(', ').map((x) => x.replace('(o)', '')))
    for (const c of CULTOS) {
      expect(raices.some((r) => c.partes.startsWith(r + ' ') || c.partes.includes('+ ' + r)), c.palabra).toBe(true)
      expect(c.otras).not.toContain(c.significa)
    }
  })
  it('definiciones sin repetir', () => {
    expect(new Set(DEFINICIONES.map((d) => d.que)).size).toBe(DEFINICIONES.length)
  })
})

describe('explicación', () => {
  type Esc = { id: string; vista: unknown }
  const escenas: Esc[] = (guion as unknown as { ejemplos: { escenas: Esc[] }[] }).ejemplos.flatMap((e) => e.escenas)
  it('ids únicos y audio grabado', () => {
    expect(new Set(escenas.map((e) => e.id)).size).toBe(escenas.length)
    for (const e of escenas) expect(existsSync(`public/audio/palabra/${e.id}.mp3`), e.id).toBe(true)
  })
  it('las palabras partidas de la pizarra están bien', () => {
    for (const e of escenas) {
      const v = e.vista as { tipo: string; trozos?: [string, string][] }
      if (v.tipo === 'palabra' && v.trozos!.length > 1) expect(v.trozos!.map(([t]) => t).join('')).toBe('gatitos')
    }
  })
})
