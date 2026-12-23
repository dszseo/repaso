// @ts-expect-error: el proyecto no trae los tipos de Node (solo hace falta aquí, en las pruebas)
import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import g1 from '../src/contenido/explicacion-ingles1.json'
import g2 from '../src/contenido/explicacion-ingles2.json'
import { CUPOS_ING, EJERCICIOS, IDS_APUNTES, MODULOS_ING, TEXTOS, delGrupo, nuevaTandaIng, porIdIng, porOrden, ultimos, vozDe } from '../src/contenido/ingles'
import { VOCABULARIO } from '../src/contenido/ingles-vocab'
import { PLAN_INGLES } from '../src/contenido/plan-ingles'
import { ETIQUETAS_INGLES, abre, conIng, corrige, tercera } from '../src/lib/ingles'

describe('inglés: reglas de escritura', () => {
  it('3.ª persona', () => {
    const casos = { play: 'plays', try: 'tries', study: 'studies', tidy: 'tidies', watch: 'watches', wash: 'washes', brush: 'brushes', cross: 'crosses', go: 'goes', do: 'does', have: 'has', read: 'reads', live: 'lives', surf: 'surfs', get: 'gets', chat: 'chats', listen: 'listens', ride: 'rides', wake: 'wakes', send: 'sends', walk: 'walks', sleep: 'sleeps', cook: 'cooks' }
    for (const [v, b] of Object.entries(casos)) expect(tercera(v), v).toBe(b)
  })
  it('forma -ing', () => {
    const casos = { live: 'living', run: 'running', sit: 'sitting', travel: 'travelling', lie: 'lying', die: 'dying', prefer: 'preferring', begin: 'beginning', play: 'playing', look: 'looking', make: 'making', ride: 'riding', study: 'studying', have: 'having', get: 'getting', chat: 'chatting', watch: 'watching', read: 'reading', surf: 'surfing', tidy: 'tidying', listen: 'listening', do: 'doing', eat: 'eating', sleep: 'sleeping' }
    for (const [v, b] of Object.entries(casos)) expect(conIng(v), v).toBe(b)
  })
})

describe('inglés: corregir lo que escribe', () => {
  it('da por buenas las contracciones, las mayúsculas y los puntos', () => {
    expect(corrige('she is not sleeping', ['She isn’t sleeping.'], 'ing_continuous').ok).toBe(true)
    expect(corrige("She's got curly hair", ['She has got curly hair.'], 'ing_havegot').ok).toBe(true)
    expect(corrige(' DOESN´T EAT ', ['doesn’t eat'], 'ing_dont_doesnt').ok).toBe(true)
    expect(abre("I'm not")).toBe('i am not')
  })
  it('reconoce sus fallos', () => {
    const e = (id: string, s: string) => { const p = porIdIng.get(id)!; if (p.clase !== 'escribe') throw new Error(id); return corrige(s, [p.bien, ...(p.vale ?? [])], p.tipo, p.errores).tipo }
    const id = (f: string) => EJERCICIOS.find((x) => x.clase === 'escribe' && x.texto?.[0] === f)!.id
    expect(e(id('We ___ (play) computer games at the weekend.'), 'plays')).toBe('ing_s_sobra')
    expect(e(id('He ___ (play) football after school.'), 'play')).toBe('ing_tercera')
    expect(e(id('She ___ (tidy) her room on Saturdays.'), 'tidys')).toBe('ing_es_ies')
    expect(e(id('He ___ (not eat) breakfast.'), "dosen't eat")).toBe('ing_dont_doesnt')
    expect(e(id('He ___ (not eat) breakfast.'), "don't eat")).toBe('ing_dont_doesnt')
    expect(e(id('He ___ (not eat) breakfast.'), "doesn't eats")).toBe('ing_verbo_base')
    expect(e(id('run → ___'), 'runing')).toBe('ing_forma_ing')
    expect(e(id('She ___ (listen) to music now.'), 'listening')).toBe('ing_continuous')
    expect(e('voc-es-armchair', 'armcharir')).toBe('ing_ortografia')
    expect(e('voc-es-listen-to-music', 'lisend to music')).toBe('ing_ortografia')
    expect(e('voc-es-kitchen', 'cooker')).toBe('ing_vocab')
    expect(corrige('They arent', ['They aren’t'], 'ing_tobe').tipo).toBe('ing_apostrofo')
  })
  it('la respuesta buena vale y ningún «error conocido» es a la vez una respuesta buena', () => {
    for (const p of EJERCICIOS) if (p.clase === 'escribe') {
      const v = [p.bien, ...(p.vale ?? [])]
      for (const b of v) expect(corrige(b, v, p.tipo, p.errores).ok, p.id + ': ' + b).toBe(true)
      for (const x of p.errores ?? []) expect(v.some((b) => abre(b) === abre(x.si)), `${p.id}: ${x.si}`).toBe(false)
    }
  })
})

describe('inglés: ejercicios', () => {
  it('ids únicos, tipos con nombre y opciones bien puestas', () => {
    const ids = new Set<string>()
    for (const p of EJERCICIOS) {
      expect(ids.has(p.id), p.id + ' repetido').toBe(false); ids.add(p.id)
      expect(ETIQUETAS_INGLES[p.tipo], p.id).toBeTruthy()
      expect(p.porque.length, p.id).toBeGreaterThan(5)
      if (p.clase === 'elige') {
        expect(p.opciones, p.id).toContain(p.bien)
        expect(new Set(p.opciones).size, p.id).toBe(p.opciones.length)
        for (const o of Object.keys(p.pista ?? {})) if (!['modulo'].includes(o)) expect(typeof p.pista![o]).toBe('string')
      }
      if (p.clase === 'ordena') { expect(new Set(p.fichas).size, p.id).toBe(p.fichas.length); expect(p.fichas.length).toBeGreaterThanOrEqual(3) }
    }
  })
  it('hay de sobra para cada cupo', () => {
    for (const [k, c] of Object.entries(CUPOS_ING)) for (const [g, n] of c) expect(delGrupo(Number(k[0]), g).length, k + ' ' + g).toBeGreaterThan(n)
  })
  it('cada práctica saca ejercicios que existen, sin repetir', () => {
    for (const m of MODULOS_ING) for (const x of m.modos) {
      const t = nuevaTandaIng(m.n, x.id, new Map())
      expect(t.length, m.ruta + '/' + x.id).toBeGreaterThanOrEqual(5)
      expect(new Set(t).size).toBe(t.length)
      for (const id of t) expect(porIdIng.has(id), id).toBe(true)
    }
    expect(nuevaTandaIng(1, 'examen', new Map()).length).toBe(22)
    expect(nuevaTandaIng(2, 'examen', new Map()).length).toBe(22)
    expect(nuevaTandaIng(0, 'practicar', new Map()).length).toBe(12)
    for (const id of IDS_APUNTES) expect(porIdIng.has(id), id).toBe(true)
  })
  it('lo fallado sale primero y lo sabido, al final', () => {
    const ev = (problema: string, fallos: number, t: number) => ({ modulo: 'ingles-1', problema, tipo: 'hecho' as const, fallos, t })
    const u = ultimos([ev('a', 1, 1), ev('b', 0, 2), ev('c', 1, 1), ev('c', 0, 5)])
    expect(porOrden([{ id: 'c' }, { id: 'b' }, { id: 'x' }, { id: 'a' }], u).map((x) => x.id)).toEqual(['a', 'x', 'b', 'c'])
    expect(nuevaTandaIng(1, 'falla', ultimos([ev('voc-es-thin', 2, 1)]))).toContain('voc-es-thin')
  })
  it('las pistas de lo que oye o lee citan algo que está en el texto', () => {
    const plano = (s: string) => s.replace(/’/g, "'")
    for (const t of TEXTOS) {
      const todo = plano(t.lineas.map((l) => l[2]).join(' '))
      for (const [q, , , por] of t.preguntas) for (const c of por.match(/«([^»]+)»/g) ?? []) for (const trozo of plano(c.slice(1, -1)).split(' … ')) expect(todo.includes(trozo), `${t.id} · ${q}: ${trozo}`).toBe(true)
    }
  })
})

describe('inglés: audios y plan', () => {
  it('cada palabra, listening y escena tiene su audio', () => {
    for (const w of VOCABULARIO) expect(existsSync(`public/audio/ingles/${vozDe('voc-es-' + w.id)}.mp3`), w.id).toBe(true)
    for (const t of TEXTOS) if (t.clase === 'listening') expect(existsSync(`public/audio/ingles/${t.id}.mp3`), t.id).toBe(true)
    for (const [n, g] of [[1, g1], [2, g2]] as const) for (const e of g.ejemplos) for (const s of e.escenas) expect(existsSync(`public/audio/ingles${n}/${s.id}.mp3`), s.id).toBe(true)
  })
  it('el plan lleva a sitios que existen, sin fechas repetidas y sin nada el día del examen de Mates', () => {
    const rutas = new Set(['ingles/apuntes', 'ingles/apuntes/practicar', ...MODULOS_ING.flatMap((m) => [`ingles/${m.ruta}/explicacion`, ...m.modos.map((x) => `ingles/${m.ruta}/${x.id}`)])])
    for (const d of PLAN_INGLES) expect(rutas.has(d.ruta), d.ruta).toBe(true)
    const f = PLAN_INGLES.map((d) => d.fecha)
    expect(new Set(f).size).toBe(f.length); expect([...f].sort()).toEqual(f); expect(f).not.toContain('2027-01-15')
  })
})
