// Índice para el buscador (lo pidió el usuario el 21/12): cada tema, su explicación y cada práctica,
// con su asignatura y su trimestre. Al añadir un tema nuevo con prácticas, poner sus MODOS aquí.
import { NIVELES } from '../lib/generador'
import { MODOS as MODOS_MCM } from '../pantallas/Mcm'
import { MODOS_NAT } from '../pantallas/Naturales'
import { MODOS_ENT } from '../pantallas/Enteros'
import { MODOS_FR } from '../pantallas/Fracciones'
import { MODOS_FINAL } from '../pantallas/RepasoFinal'
import { MODOS_PAL } from '../pantallas/Palabra'
import { MODOS_LIT } from '../pantallas/Literatura'
import { MODOS_COM } from '../pantallas/Comunicacion'
import { MODOS_NAR } from '../pantallas/Narracion'
import { MODOS_APUNTES, MODULOS_ING } from './ingles'
import { NOMBRE_TRIMESTRE, TEMARIO } from './temario'

export interface Entrada {
  titulo: string
  texto: string
  asignatura: string
  tema: string
  trimestre: string
  ruta: string
  tipo: 'tema' | 'explicacion' | 'practica'
}

type ModoI = { id: string; titulo: string; texto: string }
const MODOS_DE: Record<string, ModoI[]> = {
  'mates/mcm': MODOS_MCM, 'mates/naturales': MODOS_NAT, 'mates/enteros': MODOS_ENT, 'mates/fracciones': MODOS_FR, 'mates/final': MODOS_FINAL,
  'lengua/palabra': MODOS_PAL, 'lengua/literatura': MODOS_LIT, 'lengua/comunicacion': MODOS_COM, 'lengua/narracion': MODOS_NAR,
  'ingles/apuntes': MODOS_APUNTES,
  ...Object.fromEntries(MODULOS_ING.map((m) => ['ingles/' + m.ruta, [{ id: 'palabras', titulo: 'Las palabras', texto: `Vocabulario con pronunciación: ${m.intro}` }, ...m.modos]])),
  'mates/division': [
    ...NIVELES.map((l) => ({ id: 'practica/' + l.n, titulo: l.titulo, texto: l.texto })),
    { id: 'coma', titulo: 'Solo mover la coma', texto: 'Diez seguidas, solo el primer paso.' },
  ],
}
const CON_EXPLICACION = new Set(['mates/mcm', 'mates/naturales', 'mates/enteros', 'mates/fracciones', 'mates/division', 'lengua/palabra', 'lengua/literatura', 'lengua/comunicacion', 'lengua/narracion', 'ingles/modulo1', 'ingles/modulo2'])
const sinNumero = (t: string) => t.replace(/^\d+\.\s*/, '')

export const INDICE: Entrada[] = [
  ...TEMARIO.flatMap((a) => a.modulos.filter((m) => m.listo).flatMap((m): Entrada[] => {
    const ruta = `${a.id}/${m.id}`
    const base = { asignatura: a.nombre, tema: m.titulo, trimestre: NOMBRE_TRIMESTRE[m.trimestre] }
    return [
      { ...base, titulo: m.titulo, texto: m.texto, ruta, tipo: 'tema' },
      ...(CON_EXPLICACION.has(ruta) ? [{ ...base, titulo: 'Ver la explicación', texto: `${m.titulo}, paso a paso y con voz.`, ruta: ruta + '/explicacion', tipo: 'explicacion' as const }] : []),
      ...(MODOS_DE[ruta] ?? []).map((x): Entrada => ({ ...base, titulo: sinNumero(x.titulo), texto: x.texto, ruta: `${ruta}/${x.id}`, tipo: 'practica' })),
    ]
  })),
  { titulo: 'Mecanografía', texto: 'Escribir con los diez dedos: lecciones y textos.', asignatura: 'Mecanografía', tema: 'Mecanografía', trimestre: '', ruta: 'meca', tipo: 'tema' },
]

/** Minúsculas y sin tildes, para que «fraccion» encuentre «fracción». */
export const normaliza = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

/** Lo que tiene todas las palabras buscadas (en el título, el texto, el tema o la asignatura). Primero los temas. */
export function busca(q: string, asignatura?: string): Entrada[] {
  const palabras = normaliza(q).split(/\s+/).filter((w) => w.length > 0)
  if (!palabras.length) return []
  const orden = { tema: 0, explicacion: 1, practica: 2 }
  return INDICE
    .filter((e) => !asignatura || e.asignatura === asignatura)
    .map((e) => ({ e, enTitulo: palabras.every((w) => normaliza(e.titulo).includes(w)), todo: normaliza([e.titulo, e.texto, e.tema, e.asignatura].join(' ')) }))
    .filter((x) => palabras.every((w) => x.todo.includes(w)))
    .sort((a, b) => Number(b.enTitulo) - Number(a.enTitulo) || orden[a.e.tipo] - orden[b.e.tipo])
    .map((x) => x.e)
}
