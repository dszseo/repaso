// Ejercicios de mecanografía: qué texto toca, cuántos fallos se permiten y qué tiene aprobado.
import { CON_DIERESIS, CON_TILDE, LECCIONES, NOMBRES, PALABRAS, type Leccion, type TipoEjercicio } from '../contenido/mecanografia'
import { POR_CODE, REPOSO, pulsaciones } from './teclado'

export interface Ejercicio {
  id: string
  leccion: Leccion
  tipo: TipoEjercicio
  titulo: string
  /** índice del texto (solo lección de textos) */
  n?: number
}

/** Fallos permitidos para pasar: el 5 % de los caracteres (como mínimo 2). */
export const PORCENTAJE_FALLOS = 0.05
export const maxFallos = (largo: number) => Math.max(2, Math.floor(largo * PORCENTAJE_FALLOS))

const NOMBRE_TIPO: Record<TipoEjercicio, string> = { teclas: 'Teclas', mezcla: 'Mezcla', palabras: 'Palabras', texto: 'Texto' }

export function ejerciciosDe(l: Leccion): Ejercicio[] {
  if (l.textos) return l.textos.map((t, n) => ({ id: `${l.id}-${n + 1}`, leccion: l, tipo: 'texto', titulo: t.titulo, n }))
  const tipos: TipoEjercicio[] = l.modo ? ['teclas', 'palabras', 'texto'] : ['teclas', 'mezcla', 'palabras', 'texto']
  return tipos.map((tipo) => ({ id: `${l.id}-${tipo}`, leccion: l, tipo, titulo: NOMBRE_TIPO[tipo] }))
}

export const TODOS: Ejercicio[] = LECCIONES.flatMap(ejerciciosDe)

/** Letras que ya conoce al empezar la lección (incluidas las nuevas). */
export function letrasHasta(l: Leccion): Set<string> {
  const i = LECCIONES.indexOf(l)
  return new Set(LECCIONES.slice(0, i + 1).flatMap((x) => x.nuevas).filter((c) => /^\p{L}$/u.test(c) && !/[áéíóúü]/.test(c)))
}

const azar = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)]

/** Junta trozos hasta llegar más o menos a `largo` caracteres. */
function junta(siguiente: () => string, largo: number, sep = ' ') {
  const trozos: string[] = []
  let total = 0
  let ultimo = ''
  while (total < largo) {
    let t = siguiente()
    for (let i = 0; i < 5 && t === ultimo; i++) t = siguiente()
    trozos.push(t); total += t.length + sep.length; ultimo = t
  }
  return trozos.join(sep)
}

/** Tecla de reposo del dedo que pulsa una letra (la «casa» desde la que sale). */
function casaDe(c: string) {
  const d = pulsaciones(c)![0].dedo
  return POR_CODE.get(REPOSO[d])!.rotulo.toLowerCase()
}

const grupo = (letras: string[], min: number, max: number, obligatorias: string[]) => {
  const n = min + Math.floor(Math.random() * (max - min + 1))
  const g = Array.from({ length: n }, () => azar(letras))
  if (obligatorias.length && !g.some((c) => obligatorias.includes(c))) g[Math.floor(Math.random() * n)] = azar(obligatorias)
  return g.join('')
}

const palabrasCon = (conocidas: Set<string>) =>
  PALABRAS.filter((w) => [...w].every((c) => conocidas.has(c)))

const capital = (w: string) => w[0].toUpperCase() + w.slice(1)

/** Texto de un ejercicio. Los de teclas, mezcla y palabras cambian cada vez. */
export function textoDe(e: Ejercicio): string {
  const l = e.leccion
  if (e.tipo === 'texto') return l.textos ? l.textos[e.n!].texto : l.texto!
  const conocidas = letrasHasta(l)
  const todas = [...conocidas]
  if (l.modo === 'mayus') {
    if (e.tipo === 'teclas') return junta(() => { const c = azar(todas); return c.toUpperCase() + c + c }, 70)
    return junta(() => Math.random() < 0.5 ? azar(NOMBRES) : capital(azar(palabrasCon(conocidas))), 100)
  }
  if (l.modo === 'puntuacion') {
    const pool = palabrasCon(conocidas)
    if (e.tipo === 'teclas') return junta(() => azar(['k,', 'l.', 'kk,', 'll.', 'la,', 'el.', 'sal,', 'sala.']), 70)
    // frases cortas: Palabra palabra, palabra.
    return junta(() => {
      const n = 2 + Math.floor(Math.random() * 3)
      const ws = Array.from({ length: n }, () => azar(pool))
      ws[0] = capital(ws[0])
      return ws.map((w, i) => i === n - 1 ? w + '.' : (i === 0 && n > 2 ? w + ',' : w)).join(' ')
    }, 100)
  }
  if (l.modo === 'tildes') {
    if (e.tipo === 'teclas') return junta(() => { const v = azar(['a', 'e', 'i', 'o', 'u']); const t = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' }[v]!; return azar([v + t + v, t + t, t + v + t]) }, 70)
    return junta(() => Math.random() < 0.15 ? azar(CON_DIERESIS) : azar(CON_TILDE), 100)
  }
  const nuevas = l.nuevas
  if (e.tipo === 'teclas') {
    const base = l.id === 'base' ? nuevas : [...new Set([...nuevas, ...nuevas.map(casaDe)])]
    return junta(() => grupo(base, 2, 4, nuevas), 70)
  }
  if (e.tipo === 'mezcla') return junta(() => grupo(todas, 3, 5, nuevas), 80)
  // palabras: dos de cada tres con alguna letra nueva
  const pool = palabrasCon(conocidas)
  const conNueva = pool.filter((w) => nuevas.some((c) => w.includes(c)))
  return junta(() => azar(conNueva.length && Math.random() < 0.67 ? conNueva : pool), 100)
}

// ---- progreso (en este dispositivo) ----
const CLAVE = 'repaso.meca'
interface Progreso { aprobados: string[] }

export function leeProgreso(): Progreso {
  try { return { aprobados: [], ...JSON.parse(localStorage.getItem(CLAVE) || '{}') } } catch { return { aprobados: [] } }
}

export function aprueba(id: string) {
  const p = leeProgreso()
  if (!p.aprobados.includes(id)) p.aprobados.push(id)
  localStorage.setItem(CLAVE, JSON.stringify(p))
}

/** Añade lo superado en otro portátil. Devuelve true si ha cambiado algo. */
export function juntaProgreso(aprobados: string[]) {
  const p = leeProgreso()
  const nuevos = aprobados.filter((id) => !p.aprobados.includes(id) && TODOS.some((e) => e.id === id))
  if (!nuevos.length) return false
  p.aprobados.push(...nuevos)
  localStorage.setItem(CLAVE, JSON.stringify(p))
  return true
}

/** Abierto si es el primero o si el anterior está aprobado. */
export function abierto(id: string, p = leeProgreso()) {
  const i = TODOS.findIndex((e) => e.id === id)
  return i === 0 || (i > 0 && p.aprobados.includes(TODOS[i - 1].id))
}

export const leccionAbierta = (l: Leccion, p = leeProgreso()) => abierto(ejerciciosDe(l)[0].id, p)
export const leccionHecha = (l: Leccion, p = leeProgreso()) => ejerciciosDe(l).every((e) => p.aprobados.includes(e.id))

/** Pulsaciones por minuto: caracteres escritos entre la primera y la última tecla. */
export const ppm = (caracteres: number, ms: number) => ms > 0 ? Math.round(caracteres / (ms / 60000)) : 0
