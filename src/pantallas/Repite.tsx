// «Te conviene repetir» y «Te falta de tu hoja»: arriba en la portada (unos pocos) y en el plan (todos).
// Cada uno abre ese ejercicio en blanco; cuando le sale sin fallos, deja de salir.
import { useState } from 'preact/hooks'
import { TextoFr } from '../componentes/DibujoFr'
import { TEMA_DE, faltanDeHoja, paraRepetir, type Recomendado } from '../lib/recomienda'
import { leeRegistro } from '../lib/registro'
import { repetir } from './MisHechos'

const rutaDe = (r: Recomendado) => `#/mates/repite/${r.modulo}/${encodeURIComponent(r.id)}`
const corto = (s: string) => (s.length > 95 ? s.slice(0, 95).replace(/\s+\S*$/, '') + '…' : s)

function Fila({ r }: { r: Recomendado }) {
  return (
    <a class="repite-fila" href={rutaDe(r)}>
      <span class="suave">{TEMA_DE[r.modulo]}</span>
      <span class="repite-titulo"><TextoFr s={corto(r.titulo)} /></span>
      {r.consejo && <span class="suave">Fíjate en esto: {r.consejo}.</span>}
    </a>
  )
}

export function Recomendados({ todos = false }: { todos?: boolean }) {
  const evs = leeRegistro()
  const rep = paraRepetir(evs), hoja = faltanDeHoja(evs)
  if (!rep.length && !hoja.length) return null
  const verRep = rep.slice(0, todos ? 12 : 3), verHoja = hoja.slice(0, todos ? hoja.length : 2)
  const mas = rep.length + hoja.length > verRep.length + verHoja.length
  return (
    <section class="tarjeta repite">
      {verRep.length > 0 && <><span class="nombre">Te conviene repetir</span>{verRep.map((r) => <Fila r={r} key={r.modulo + r.id} />)}</>}
      {verHoja.length > 0 && <><span class="nombre">Te falta de tu hoja</span>{verHoja.map((r) => <Fila r={r} key={r.modulo + r.id} />)}</>}
      {!todos && mas && <a class="repite-mas" href="#/mates/recuperacion">Ver todos</a>}
    </section>
  )
}

export function Repite({ modulo, id }: { modulo: string; id: string }) {
  const [fallos, setFallos] = useState<number | null>(null)
  const ejercicio = TEMA_DE[modulo] ? repetir({ t: 0, modulo, problema: id, tipo: 'hecho', datos: { modo: 'repaso' } }, (f) => { setFallos(f ?? 0); scrollTo(0, 0) }) : null
  if (!ejercicio) return <p>Este ejercicio ya no está. <a href="#/">Volver a la portada</a></p>
  if (fallos === null) return <><h2>{TEMA_DE[modulo]}</h2>{ejercicio}</>
  const evs = leeRegistro()
  const sig = [...paraRepetir(evs), ...faltanDeHoja(evs)].find((r) => r.modulo !== modulo || r.id !== id)
  return (
    <div class="tarea fin-tanda">
      <h2>Terminado</h2>
      <p>{fallos ? 'Lo has acabado. Otro día te saldrá otra vez para que lo afiances.' : '¡Bien! Sin ningún fallo: ya no te saldrá para repetir.'}</p>
      <div class="fila-campos">
        {sig && <button class="principal" onClick={() => { location.hash = rutaDe(sig) }}>Hacer otro</button>}
        <button onClick={() => { location.hash = '/' }}>Volver a la portada</button>
      </div>
    </div>
  )
}
