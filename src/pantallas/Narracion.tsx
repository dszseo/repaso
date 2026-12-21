// Literatura 2 · La narración (recuperación de Lengua de la 1.ª evaluación, libro Radix, mapa de la pág. 232).
// Explicación con voz y cinco prácticas de elegir: el narrador, la acción (motivos y estructura),
// los personajes, el espacio y el tiempo, y las definiciones.
import { Reproductor, type EscenaR } from '../componentes/Reproductor'
import { Marcado, PreguntaElige } from '../componentes/Pregunta'
import { Tanda } from '../componentes/Tanda'
import guion from '../contenido/explicacion-narracion.json'
import { CUPOS_NAR, type ModoNar, PREGUNTAS_NAR } from '../contenido/narracion'
import { mezcla } from './Naturales'

export const MODULO_NAR = 'lengua-narracion'

type Vista = { tipo: 'lineas'; lineas: string[]; nota?: string }

function VistaNar({ v }: { v: Vista }) {
  return (
    <div class="pizarra">
      <div class="lineas-nat">{v.lineas.map((l, i) => <div key={i + l} class="linea-com"><Marcado s={l} /></div>)}</div>
      {v.nota && <div class="nota-ojo">{v.nota}</div>}
    </div>
  )
}

export function ExplicacionNar() {
  type E = EscenaR & { vista: Vista }
  return <Reproductor ejemplos={(guion as unknown as { ejemplos: { id: string; titulo: string; escenas: E[] }[] }).ejemplos} carpeta="narracion" vista={(e) => <VistaNar v={e.vista} />} />
}

const porId = new Map(PREGUNTAS_NAR.map((p) => [p.id, p]))

export const MODOS_NAR: { id: ModoNar; titulo: string; texto: string }[] = [
  { id: 'narrador', titulo: '1. El narrador', texto: 'Interno (protagonista, secundario, testigo) o externo (observador, omnisciente). Ocho fragmentos.' },
  { id: 'accion', titulo: '2. La acción', texto: 'Motivos dinámicos o estáticos, y planteamiento, nudo y desenlace. Ocho.' },
  { id: 'personajes', titulo: '3. Los personajes', texto: 'Realistas o fantásticos, principales o secundarios, planos o redondos, su retrato y cómo hablan. Diez.' },
  { id: 'espacio', titulo: '4. El espacio y el tiempo', texto: 'Tipos de espacio, in media res, flashback, flashforward y tiempo interno o externo. Diez.' },
  { id: 'definiciones', titulo: '5. Las definiciones', texto: 'Lo que dice tu libro de cada cosa. Nueve.' },
]

/** Una tanda: tantas de cada grupo como diga CUPOS_NAR. */
export function nuevaTandaNar(modo: ModoNar): string[] {
  const ids: string[] = []
  for (const [grupo, n] of CUPOS_NAR[modo]) ids.push(...mezcla(PREGUNTAS_NAR.filter((p) => p.modo === modo && p.grupo === grupo)).slice(0, n).map((p) => p.id))
  return mezcla(ids)
}

function TandaNar({ modo, volver }: { modo: ModoNar; volver: () => void }) {
  return (
    <Tanda clave={'narracion/' + modo} nueva={() => nuevaTandaNar(modo)} idDe={(id) => id} volver={volver}
      pinta={(id, sigue) => { const p = porId.get(id); return p ? <PreguntaElige p={p} modulo={MODULO_NAR} alAcabar={sigue} /> : <button class="principal" onClick={() => sigue(0)}>Siguiente</button> }} />
  )
}

export function Narracion({ sub }: { sub?: string }) {
  const ir = (r: string) => { location.hash = '/' + r }
  if (sub === 'explicacion') return <><h2>La narración, paso a paso</h2><ExplicacionNar /></>
  const m = MODOS_NAR.find((x) => x.id === sub)
  if (m) return <><h2>{m.titulo.replace(/^\d\. /, '')}</h2><TandaNar key={m.id} modo={m.id} volver={() => ir('lengua/narracion')} /></>
  return (
    <div>
      <h2>La narración</h2>
      <p class="suave">Literatura 2 de tu libro: lo que entra en la recuperación.</p>
      <a class="tarjeta modulo" href="#/lengua/narracion/explicacion">
        <span class="nombre">▶ Ver la explicación</span>
        <span class="suave">El narrador, la acción, los personajes, el espacio y el tiempo. Con voz.</span>
      </a>
      <h3>Practicar</h3>
      {MODOS_NAR.map((x) => (
        <a class="tarjeta modulo" href={`#/lengua/narracion/${x.id}`} key={x.id}>
          <span class="nombre">{x.titulo}</span>
          <span class="suave">{x.texto}</span>
        </a>
      ))}
    </div>
  )
}
