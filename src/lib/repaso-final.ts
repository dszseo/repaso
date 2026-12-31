// Lo que más le falla, sacado del registro (de los dos portátiles): para el repaso final antes del examen.
// Un ejercicio está pendiente si tiene fallos apuntados después de la última vez que lo hizo sin ninguno.
// Los ids de «sin ayudas» (s-…) y del simulacro (sim-…) cuentan como el mismo ejercicio.
import type { Evento } from './registro'

export interface Pendiente { modulo: string; id: string; fallos: number; ultimo: number; /** el fallo que más repite (si empatan, el último) */ tipo: string; /** la última vez que lo tocó */ visto: number }

const NO_ES_FALLO = new Set(['hecho', 'bien', 'dejado', 'nota'])
export const idBase = (id: string) => id.replace(/^(sim-|s-)/, '')

export function loQueMasFalla(evs: Evento[], modulos: string[], hoy = Date.now(), dias = 45): Pendiente[] {
  const desde = hoy - dias * 24 * 3600 * 1000
  const grupos = new Map<string, Pendiente>()
  const tipos = new Map<string, Map<string, number>>()
  for (const e of [...evs].sort((a, b) => a.t - b.t)) {
    if (!modulos.includes(e.modulo) || e.t < desde) continue
    // la tabla que hace dentro de un problema de mcm cuenta como el problema
    if (e.tipo === 'hecho' && e.problema.endsWith('-tabla')) continue
    const id = idBase(e.problema).replace(/-tabla$/, '')
    const k = e.modulo + '|' + id
    const g = grupos.get(k) ?? { modulo: e.modulo, id, fallos: 0, ultimo: 0, tipo: '', visto: 0 }
    g.visto = e.t
    if (e.tipo === 'hecho' && !e.fallos) { g.fallos = 0; tipos.delete(k) } // le ha salido bien: deja de estar pendiente
    else if (!NO_ES_FALLO.has(e.tipo)) {
      g.fallos++; g.ultimo = e.t
      const c = tipos.get(k) ?? new Map<string, number>()
      c.set(e.tipo, (c.get(e.tipo) ?? 0) + 1); tipos.set(k, c)
      if (c.get(e.tipo)! >= Math.max(...c.values())) g.tipo = e.tipo
    }
    grupos.set(k, g)
  }
  return [...grupos.values()].filter((g) => g.fallos > 0).sort((a, b) => b.fallos - a.fallos || b.ultimo - a.ultimo)
}
