// Un ejercicio ya terminado, como quedó: los pasos, en qué se equivocó en cada uno y el resultado.
import { acciones, divide, quitaComa, vista } from '../lib/division'
import { hechoDe, terminados } from '../lib/hechos'
import type { PasoHoja } from '../lib/hoja'
import { type Evento, idDe, leeRegistro } from '../lib/registro'
import { Cuaderno } from './Cuaderno'
import { LineaTrabajo, TextoFr } from './DibujoFr'
import { TablaRaya } from './TablaRaya'

function Paso({ p }: { p: PasoHoja }) {
  if (p.k === 'r') return <div class="bloque-raya"><TablaRaya filas={p.f.map(([n, q]) => ({ n, p: q }))} /><div class="potencia">{p.t}</div></div>
  if (p.k === 'w') return <div class="cuentas-fr"><LineaTrabajo p={p.p} x={p.v} /></div>
  if (p.k === 'd') {
    const mv = quitaComa(p.a, p.b), c = divide(mv.D, mv.d)
    return c ? <Cuaderno c={c} v={vista(c, acciones(c).length)} /> : null
  }
  if (p.k === 't') return (
    <table class="dos-tres">
      <thead><tr><th>Datos</th><th>Operación</th><th>Solución</th></tr></thead>
      <tbody><tr>{[p.d, p.o, p.s].map((xs, i) => <td key={i}>{xs.map((x) => <div key={x} class={i === 1 ? 'op-problema' : i === 2 ? 'amarillo' : ''}><TextoFr s={x} /></div>)}</td>)}</tr></tbody>
    </table>
  )
  return <div class="op linea-nat">{p.k === 'f' ? <span class="recuadro amarillo"><TextoFr s={p.t} /></span> : <TextoFr s={p.t} />}</div>
}

export function HojaGuardada({ e }: { e: Evento }) {
  const h = hechoDe(e)
  return (
    <div class="hoja-guardada">
      {h.enun && <p class="enunciado-problema">{h.enun}</p>}
      {h.solucion && <p class="mensaje nota">Este lo hiciste antes de que se guardaran los pasos. Esta es la solución bien hecha, no lo que escribiste tú.</p>}
      {h.corta && <p class="suave">Era muy largo: faltan algunas cuentas de en medio.</p>}
      {!h.pasos && <p class="mensaje nota">De este ejercicio no están guardados los pasos.</p>}
      {h.pasos && (
        <div class="cuaderno-nat pasos-guardados">
          {h.pasos.map((p, i) => (
            <div key={i} class={'paso-g ' + p.k + (p.x ? ' con-fallo' : '')}>
              <Paso p={p} />
              {p.x && (
                <ul class="fallos-g">
                  {p.x.map(([puso, porque], j) => <li key={j}><strong>Pusiste: <TextoFr s={puso} /></strong>{porque && <span>{porque}</span>}</li>)}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/** El último «hecho» de un ejercicio (el de la tanda, si se sabe cuál es). */
export function buscaHecho([modulo, id]: [string, string], evento?: string): Evento | undefined {
  const xs = terminados(leeRegistro(), [modulo]).filter((e) => e.problema === id)
  return xs.find((e) => idDe(e) === evento) ?? xs[0]
}

/** La tarjeta para entrar, en el menú de cada tema. */
export function TarjetaHechos({ tema, modulos }: { tema: string; modulos: string[] }) {
  const n = terminados(leeRegistro(), modulos).length
  return (
    <a class="tarjeta modulo" href={`#/mates/${tema}/hechos`}>
      <span class="nombre">Mis ejercicios hechos</span>
      <span class="suave">{n ? `${n === 1 ? 'Uno' : n}, con sus pasos y el resultado, para repasarlos.` : 'Los que termines se quedan aquí, con sus pasos y el resultado.'}</span>
    </a>
  )
}
