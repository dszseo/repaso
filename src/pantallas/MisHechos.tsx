// «Mis ejercicios hechos» de cada tema de Mates: los de los dos portátiles, del más reciente al más antiguo,
// con sus pasos y el botón para hacerlos otra vez (el anterior no se borra).
import { useState } from 'preact/hooks'
import { TextoFr } from '../componentes/DibujoFr'
import { HojaGuardada } from '../componentes/HojaGuardada'
import { PasoMcm } from '../componentes/PasoMcm'
import { MODULO_DIV, UnaDivision } from '../componentes/Practica'
import { leeDec } from '../lib/division'
import { hechoDe, potDe, terminados } from '../lib/hechos'
import { type Evento, idDe, leeRegistro } from '../lib/registro'
import { idBase } from '../lib/repaso-final'
import { MODULO_ENT } from './Enteros'
import { MODULO_FR } from './Fracciones'
import { MODULO_NAT, UnaPotencia } from './Naturales'
import { MODULO_MCM } from '../componentes/PasoMcm'
import { Pinta, itemDe, sinAyudas } from './RepasoFinal'

export const MODULOS_DE: Record<string, string[]> = {
  mcm: [MODULO_MCM], naturales: [MODULO_NAT], enteros: [MODULO_ENT], fracciones: [MODULO_FR], division: [MODULO_DIV, MODULO_DIV + '-coma'],
}

/** El mismo ejercicio, en blanco; null si no se puede rehacer desde su id. */
export function repetir(e: Evento, alAcabar: (fallos?: number) => void) {
  const id = idBase(e.problema)
  if (MODULOS_DE.division.includes(e.modulo)) {
    const [a, b] = e.problema.split(':').map(leeDec)
    return a && b ? <UnaDivision p={{ a, b, nivel: 0, id: e.problema }} soloComa={e.modulo !== MODULO_DIV} alAcabar={alAcabar} /> : null
  }
  const d = e.modulo === MODULO_MCM && /^d-(\d+)$/.exec(id)
  if (d) return <PasoMcm nums={[Number(d[1])]} id={id} soloDescomponer alAcabar={alAcabar} />
  const p = e.modulo === MODULO_NAT ? potDe(id) : null
  if (p) return <UnaPotencia it={p} alAcabar={alAcabar} />
  const it = itemDe(e.modulo, id)
  const modo = String(e.datos?.modo ?? '')
  return it ? <Pinta it={modo === 'sin-ayuda' ? sinAyudas(it, e.problema) : it} sigue={alAcabar} modo={modo} /> : null
}
const sePuedeRepetir = (e: Evento) => repetir(e, () => {}) !== null
function OtraVez({ e, alAcabar }: { e: Evento; alAcabar: () => void }) { return <>{repetir(e, alAcabar)}</> }

const dia = (t: number) => new Date(t).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })
const hora = (t: number) => new Date(t).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
const CADA = 40

function Fila({ e }: { e: Evento }) {
  const [repite, setRepite] = useState(false)
  const [hecho, setHecho] = useState(false)
  const [abierto, setAbierto] = useState(false)
  const h = hechoDe(e)
  const n = e.fallos ?? 0
  return (
    <details class="hecho" onToggle={(x) => setAbierto((x.target as HTMLDetailsElement).open)}>
      <summary>
        <span class="hecho-titulo">{h.enun ? h.enun.slice(0, 90) + (h.enun.length > 90 ? '…' : '') : <TextoFr s={h.titulo} />}</span>
        <span class={'hecho-nota' + (n ? ' con' : '')}>{n ? `${n} ${n === 1 ? 'fallo' : 'fallos'}` : 'sin fallos'}</span>
        <span class="suave">{hora(e.t)}{e.datos?.modo === 'sin-ayuda' ? ' · sin ayudas' : ''}</span>
      </summary>
      {abierto && (
        <div class="hecho-dentro">
          {repite ? <OtraVez e={e} alAcabar={() => { setRepite(false); setHecho(true); dispatchEvent(new Event('repaso:progreso')) }} /> : (
            <>
              <HojaGuardada e={e} />
              {hecho && <p class="mensaje bien">Hecho otra vez. El nuevo está arriba, en el día de hoy.</p>}
              {sePuedeRepetir(e) && <button onClick={() => { setHecho(false); setRepite(true) }}>Hacerlo otra vez</button>}
            </>
          )}
        </div>
      )}
    </details>
  )
}

export function MisHechos({ tema }: { tema: string }) {
  const modulos = MODULOS_DE[tema]
  const [cuantos, setCuantos] = useState(CADA)
  const todos = terminados(leeRegistro(), modulos)
  const dias = new Map<string, Evento[]>()
  for (const e of todos.slice(0, cuantos)) dias.set(dia(e.t), [...(dias.get(dia(e.t)) ?? []), e])
  return (
    <div>
      <h2>Mis ejercicios hechos</h2>
      <p class="suave">{todos.length ? 'Toca uno para ver los pasos y el resultado.' : 'Aquí irán saliendo los ejercicios que termines.'}</p>
      {[...dias].map(([d, es]) => (
        <section key={d}>
          <h3 class="dia-hechos">{d}</h3>
          {es.map((e) => <Fila key={idDe(e)} e={e} />)}
        </section>
      ))}
      {todos.length > cuantos && <button onClick={() => setCuantos(cuantos + CADA)}>Ver más</button>}
    </div>
  )
}
