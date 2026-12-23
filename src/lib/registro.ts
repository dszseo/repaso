// Registro de lo que hace: cada ejercicio de cada módulo, con su resultado.
// Usa la app en dos portátiles: cada uno sube lo suyo y se trae lo del otro (servidor.ts),
// así los resultados se ven en los dos y el resumen semanal sale de todo.
import type { Tipo } from './diagnostico'
import type { TipoMcm } from './mcm'
import type { TipoNat } from './combinadas'
import type { TipoPalabra } from './palabras'
import type { TipoLit } from './versos'
import type { TipoCom } from './comunicacion'
import type { TipoNar } from './narracion'
import type { TipoFr } from './fracciones'
import type { TipoIng } from './ingles'

export interface Evento {
  /** único entre los dos portátiles: dispositivo-hora-módulo-problema-tipo */
  id?: string
  t: number
  modulo: string
  problema: string
  /** fallo (tipo) o «bien» al acabar un problema */
  tipo: Tipo | TipoMcm | TipoNat | TipoPalabra | TipoLit | TipoCom | TipoNar | TipoFr | TipoIng | 'bien' | 'hecho' | 'dejado' | 'nota'
  /** fallos en ese problema (solo en «hecho») */
  fallos?: number
  /** detalle propio de cada módulo (mecanografía: tiempo, pulsaciones, letras falladas…) */
  datos?: Record<string, unknown>
}

const CLAVE = 'repaso.registro'
const DISPOSITIVO = 'repaso.dispositivo'
const MAX = 20000

/** Código al azar de este portátil (sin datos personales). */
export function dispositivo() {
  let d = localStorage.getItem(DISPOSITIVO)
  if (!d || !/^[a-z0-9]{4,24}$/.test(d)) {
    d = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => (b % 36).toString(36)).join('') + Date.now().toString(36).slice(-4)
    localStorage.setItem(DISPOSITIVO, d)
  }
  return d
}

const limpia = (s: string) => s.replace(/[^A-Za-z0-9_.:~/-]/g, '_').slice(0, 160)
/** Id de un evento; los antiguos (sin id) eran todos de este portátil. */
export const idDe = (e: Evento) => e.id ?? limpia(`${dispositivo()}-${e.t}-${e.modulo}-${e.problema}-${e.tipo}`)

export function leeRegistro(): Evento[] {
  try { return JSON.parse(localStorage.getItem(CLAVE) || '[]') } catch { return [] }
}

/** Si el navegador se queda sin sitio, se quitan de aquí los pasos de los ejercicios más antiguos (en el servidor siguen). */
function guarda(evs: Evento[]) {
  evs = evs.slice(-MAX)
  for (;;) {
    try { localStorage.setItem(CLAVE, JSON.stringify(evs)); return } catch (e) {
      const conHoja = evs.filter((x) => x.datos?.hoja)
      if (!conHoja.length) throw e
      const quita = new Set(conHoja.slice(0, Math.ceil(conHoja.length / 2)))
      evs = evs.map((x) => { if (!quita.has(x)) return x; const { hoja: _, ...datos } = x.datos!; return { ...x, datos } })
    }
  }
}

export function apunta(e: Omit<Evento, 't' | 'id'>) {
  const todo = leeRegistro()
  const ev: Evento = { ...e, t: Date.now() }
  ev.id = idDe(ev)
  todo.push(ev)
  guarda(todo)
  if (e.tipo === 'hecho' || e.tipo === 'dejado' || e.tipo === 'nota') dispatchEvent(new Event('repaso:apuntado'))
}

/** Añade los eventos del otro portátil que aún no estén. Devuelve cuántos ha añadido. */
export function juntaRegistro(nuevos: Evento[]) {
  const todo = leeRegistro()
  const ya = new Set(todo.map(idDe))
  const faltan = nuevos.filter((e) => e && typeof e.id === 'string' && typeof e.t === 'number' && !ya.has(e.id))
  if (!faltan.length) return 0
  guarda([...todo, ...faltan].sort((a, b) => a.t - b.t))
  return faltan.length
}

/** ¿Es de este portátil? (lo traído del otro no se vuelve a subir) */
export const esMio = (e: Evento) => !e.id || e.id.startsWith(dispositivo() + '-')
