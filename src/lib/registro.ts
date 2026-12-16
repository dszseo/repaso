// Registro de lo que hace (en este dispositivo). Más adelante se sube al servidor.
import type { Tipo } from './diagnostico'

export interface Evento {
  t: number
  modulo: string
  problema: string
  /** fallo (tipo) o «bien» al acabar un problema */
  tipo: Tipo | 'bien' | 'hecho' | 'dejado'
  /** fallos en ese problema (solo en «hecho») */
  fallos?: number
  /** detalle propio de cada módulo (mecanografía: tiempo, pulsaciones, letras falladas…) */
  datos?: Record<string, unknown>
}

const CLAVE = 'repaso.registro'

export function leeRegistro(): Evento[] {
  try { return JSON.parse(localStorage.getItem(CLAVE) || '[]') } catch { return [] }
}

export function apunta(e: Omit<Evento, 't'>) {
  const todo = leeRegistro()
  todo.push({ ...e, t: Date.now() })
  localStorage.setItem(CLAVE, JSON.stringify(todo.slice(-5000)))
  if (e.tipo === 'hecho' || e.tipo === 'dejado') dispatchEvent(new Event('repaso:apuntado'))
}
