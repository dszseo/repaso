// Una tanda de ejercicios en la que se puede saltar de uno a otro (lo pidió el usuario el 20/12:
// si tiene dudas con el 3, que pueda dejarlo para verlo con él y seguir con los demás).
// Arriba, un botón por ejercicio: el que está haciendo, los que ya ha hecho (✓) y los que faltan.
// Los que ya ha abierto siguen montados (ocultos), así al volver los encuentra como los dejó.
// La tanda se guarda en el navegador: si sale y vuelve más tarde, le salen los mismos ejercicios.
import type { ComponentChildren } from 'preact'
import { useRef, useState } from 'preact/hooks'
import { hechoDe } from '../lib/hechos'
import { apunta, idDe as idDeEvento, type Evento } from '../lib/registro'
import { TextoFr } from './DibujoFr'
import { HojaGuardada, buscaHecho } from './HojaGuardada'

/** «ev»: el evento «hecho» de cada ejercicio, para enseñar luego sus pasos. */
interface Guardada<T> { lista: T[]; hechos: Record<number, number>; ev?: Record<number, string>; t: number }
const PREFIJO = 'repaso.tanda.'
const CADUCA = 14 * 24 * 3600 * 1000

function lee<T>(clave: string, conPasos: boolean): Guardada<T> | null {
  try {
    const g = JSON.parse(localStorage.getItem(PREFIJO + clave) ?? 'null') as Guardada<T> | null
    if (!g || !Array.isArray(g.lista) || !g.lista.length || Date.now() - g.t > CADUCA) return null
    // ya terminada: si se pueden ver los pasos, sigue ahí hasta que pida otra; si no, una nueva
    if (!conPasos && Object.keys(g.hechos ?? {}).length >= g.lista.length) return null
    return g
  } catch { return null }
}
const guarda = <T,>(clave: string, g: Guardada<T>) => { try { localStorage.setItem(PREFIJO + clave, JSON.stringify(g)) } catch { /* sin sitio: sigue sin guardar */ } }

/** Para el «hecho» del final de cada ejercicio: si vuelve a él y pulsa otra vez «Siguiente», no se apunta dos veces. */
export function useApuntaHecho() {
  const ya = useRef(false)
  return (e: Omit<Evento, 't'>) => { if (!ya.current) { ya.current = true; apunta(e) } }
}

export function Tanda<T>({ clave, nueva, idDe, pinta, guardado, fija = false, volver, textoOtra = 'Otra vez', tituloFin = 'Terminado' }: {
  /** módulo y modo: con ella se guarda la tanda */
  clave: string
  nueva: () => T[]
  idDe: (x: T) => string
  pinta: (x: T, alAcabar: (fallos: number) => void) => ComponentChildren
  /** [módulo, id] con que se apunta en el registro: un ejercicio hecho se enseña con sus pasos (Mates, 22/12) */
  guardado?: (x: T) => [string, string]
  /** siempre los mismos ejercicios (una hoja entera): los que ya hizo antes salen marcados la primera vez */
  fija?: boolean
  volver: () => void
  textoOtra?: string
  tituloFin?: string
}) {
  const [g, setG] = useState<Guardada<T>>(() => {
    const vieja = lee<T>(clave, !!guardado)
    if (vieja) {
      // de una hoja entera, lo que haya hecho después en otro sitio (portada, otro portátil) sale también hecho
      if (fija && guardado) {
        const hechos = { ...vieja.hechos }
        vieja.lista.forEach((x, i) => { const e = hechos[i] === undefined ? buscaHecho(guardado(x)) : undefined; if (e && e.t > vieja.t) hechos[i] = e.fallos ?? 0 })
        if (Object.keys(hechos).length > Object.keys(vieja.hechos).length) { const n = { ...vieja, hechos }; guarda(clave, n); return n }
      }
      return vieja
    }
    const lista = nueva()
    const hechos: Record<number, number> = {}
    if (fija && guardado) lista.forEach((x, i) => { const e = buscaHecho(guardado(x)); if (e) hechos[i] = e.fallos ?? 0 })
    const n = { lista, hechos, t: Date.now() }
    guarda(clave, n)
    return n
  })
  const primeroSinHacer = (h: Record<number, number>, desde = 0) => {
    for (let j = 0; j < g.lista.length; j++) { const i = (desde + j) % g.lista.length; if (h[i] === undefined) return i }
    return -1
  }
  /** índice a la vista; −1 = la pantalla de «Terminado» */
  const [k, setK] = useState(() => primeroSinHacer(g.hechos))
  const [abiertos, setAbiertos] = useState<Set<number>>(() => new Set(k >= 0 ? [k] : []))
  // cambia cada vez que empieza una tanda nueva, para que no se reutilicen los ejercicios de la anterior
  const [ronda, setRonda] = useState(0)
  // los hechos que está repitiendo: empiezan en blanco, sin borrar el anterior
  const [repite, setRepite] = useState<Record<number, number>>({})
  const veces = useRef(0)

  const ir = (i: number) => {
    setK(i)
    if (i >= 0) setAbiertos((a) => (a.has(i) ? a : new Set([...a, i])))
    scrollTo(0, 0)
  }
  const acaba = (i: number) => (fallos: number) => {
    const hechos = g.hechos[i] === undefined ? { ...g.hechos, [i]: fallos } : g.hechos
    const e = guardado && buscaHecho(guardado(g.lista[i]))
    const n = { ...g, hechos, ev: e ? { ...g.ev, [i]: idDeEvento(e) } : g.ev, t: Date.now() }
    setG(n); guarda(clave, n)
    if (guardado) { setRepite(({ [i]: _, ...r }) => r); setAbiertos((a) => new Set([...a].filter((x) => x !== i))) }
    ir(primeroSinHacer(hechos, i + 1))
  }
  const otra = () => {
    const n = { lista: nueva(), hechos: {}, t: Date.now() }
    setG(n); guarda(clave, n); setRonda((r) => r + 1); setRepite({}); setAbiertos(new Set([0])); setK(0); scrollTo(0, 0)
  }

  /** se enseña como quedó, con sus pasos */
  const visto = (i: number) => !!guardado && g.hechos[i] !== undefined && !repite[i]
  const eVisto = k >= 0 && visto(k) ? buscaHecho(guardado!(g.lista[k]), g.ev?.[k]) : undefined
  const sig = k >= 0 ? primeroSinHacer(g.hechos, k + 1) : -1

  const total = g.lista.length
  const hechos = Object.keys(g.hechos).length
  const sinFallos = Object.values(g.hechos).filter((f) => f === 0).length
  const quedan = total - hechos

  return (
    <div>
      <nav class="saltos" aria-label="Ejercicios de esta tanda">
        {g.lista.map((x, i) => {
          const hecho = g.hechos[i] !== undefined
          return (
            <button key={ronda + '-' + i} type="button" onClick={() => ir(i)} aria-current={i === k ? 'step' : undefined}
              class={'salto' + (i === k ? ' actual' : '') + (hecho ? ' hecho' : '')} title={hecho ? 'Hecho: puedes volver a verlo' : 'Sin hacer'}
              aria-label={`Ejercicio ${i + 1}${hecho ? ', hecho' : ''}`} data-id={idDe(x)}>
              {i + 1}{hecho && <span class="marca-hecho" aria-hidden="true">✓</span>}
            </button>
          )
        })}
      </nav>
      {k >= 0 && <p class="progreso">Ejercicio {k + 1} de {total}{quedan > 0 && hechos > 0 ? ` · te quedan ${quedan}` : ''}. Puedes saltar a otro tocando su número.</p>}

      {k < 0 && (
        <div class="tarea fin-tanda">
          <h2>{tituloFin}</h2>
          <p>{sinFallos} de {total} sin ningún fallo. Toca un número de arriba para volver a ver un ejercicio.</p>
          <div class="fila-campos">
            <button class="principal" onClick={otra}>{textoOtra}</button>
            <button onClick={volver}>Volver</button>
          </div>
        </div>
      )}

      {k >= 0 && visto(k) && (
        <div class="ya-hecho" key={'v' + k}>
          {eVisto ? <><h3>{hechoDe(eVisto).titulo !== 'Problema' && <TextoFr s={hechoDe(eVisto).titulo} />}</h3><HojaGuardada e={eVisto} /></> : <p class="mensaje nota">Este ya lo has hecho, pero no están guardados los pasos.</p>}
          <div class="fila-campos">
            <button class="principal" onClick={() => ir(sig)}>{sig >= 0 ? 'Ir al siguiente sin hacer' : 'Terminar'}</button>
            <button onClick={() => { setRepite({ ...repite, [k]: ++veces.current }); setAbiertos((a) => new Set([...a, k])) }}>Hacerlo otra vez</button>
          </div>
        </div>
      )}

      {g.lista.map((x, i) => abiertos.has(i) && !visto(i) && (
        <div key={ronda + '-' + i + '-' + idDe(x) + '-' + (repite[i] ?? 0)} hidden={i !== k}>
          {pinta(x, acaba(i))}
        </div>
      ))}

      {k >= 0 && (
        <p class="pie-tanda">
          <button type="button" class="enlace" onClick={() => { if (confirm(fija ? '¿Empezar todos desde el principio? Los que ya has hecho siguen en «Mis ejercicios hechos».' : '¿Empezar una tanda nueva? Los ejercicios de esta que no has hecho se cambian por otros.')) otra() }}>{fija ? 'Empezar todos desde el principio' : 'Empezar otra tanda'}</button>
        </p>
      )}
    </div>
  )
}
