// Lengua 1 · La comunicación y las lenguas de España (recuperación de Lengua de la 1.ª evaluación, libro Radix).
// Explicación con voz y seis prácticas de elegir: elementos de la comunicación, funciones del lenguaje,
// tipos de comunicación y la conversación, lenguas de España, variedades de la lengua y definiciones.
import { Reproductor, type EscenaR } from '../componentes/Reproductor'
import { Marcado, PreguntaElige } from '../componentes/Pregunta'
import { Tanda } from '../componentes/Tanda'
import guion from '../contenido/explicacion-comunicacion.json'
import { CUPOS, DIALOGOS, type ModoCom, type Pregunta, PREGUNTAS_COM } from '../contenido/comunicacion'
import { ELEMENTOS, FUNCION, FUNCIONES, QUE_ES_ELEMENTO } from '../lib/comunicacion'
import { mezcla } from './Naturales'

export const MODULO_COM = 'lengua-comunicacion'

// ======================= explicación =======================
type Vista =
  | { tipo: 'lineas'; lineas: string[]; nota?: string }
  | { tipo: 'elementos'; hasta: number; marca: number[] }
  | { tipo: 'funciones'; hasta: number; marca: number[] }
  | { tipo: 'dialogo'; parte: string }

/** El ejemplo de su libro (pág. 8) para cada elemento. */
const EJ_RECETA = ['la cocinera', 'su compañero', 'ganarán una estrella con la receta', 'el aire (su voz)', 'la lengua castellana', 'una cocina, preparando una receta']
const EJ_FUNCION = ['¡Qué miedo he pasado!', 'Cierra la puerta, por favor.', 'Madrid es la capital de España.', '¿Hola? ¿Me oyes?', '«Casa» es un sustantivo.', 'En abril, aguas mil.']

function VistaCom({ v }: { v: Vista }) {
  if (v.tipo === 'lineas') return (
    <div class="pizarra">
      <div class="lineas-nat">{v.lineas.map((l, i) => <div key={i + l} class="linea-com"><Marcado s={l} /></div>)}</div>
      {v.nota && <div class="nota-ojo">{v.nota}</div>}
    </div>
  )
  if (v.tipo === 'elementos') return (
    <div class="pizarra">
      <div class="formas">
        {ELEMENTOS.slice(0, v.hasta).map((e, i) => (
          <div key={e} class={'forma aparece' + (v.marca.includes(i) ? ' marcada' : '')}>
            <div class={'forma-titulo' + (v.marca.includes(i) ? ' amarillo' : '')}>{e}</div>
            <div class="forma-ej">{QUE_ES_ELEMENTO[e].replace(/ \(.*\)$/, '')}</div>
            <div class="forma-caso">→ {EJ_RECETA[i]}</div>
          </div>
        ))}
      </div>
    </div>
  )
  if (v.tipo === 'funciones') return (
    <div class="pizarra">
      <div class="formas">
        {FUNCIONES.slice(0, v.hasta).map((f, i) => (
          <div key={f} class={'forma aparece' + (v.marca.includes(i) && v.marca.length < 6 ? ' marcada' : '')}>
            <div class="forma-titulo">{f} <span class="suave">{FUNCION[f].otroNombre}</span></div>
            <div class={'forma-formula' + (v.marca.includes(i) ? ' amarillo' : '')}>{FUNCION[f].elemento}</div>
            <div class="forma-caso">{EJ_FUNCION[i]}</div>
          </div>
        ))}
      </div>
    </div>
  )
  const d = DIALOGOS[0]
  return (
    <div class="pizarra">
      <div class="dialogo">
        {d.lineas.map(([l, p], i) => (
          <div key={i} class={'dialogo-linea' + (p === v.parte ? ' amarillo' : '')}>
            <span class="dialogo-parte">{p === v.parte ? p : ''}</span><span>{l}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function ExplicacionCom() {
  type E = EscenaR & { vista: Vista }
  return <Reproductor ejemplos={(guion as unknown as { ejemplos: { id: string; titulo: string; escenas: E[] }[] }).ejemplos} carpeta="comunicacion" vista={(e) => <VistaCom v={e.vista} />} />
}

const porId = new Map(PREGUNTAS_COM.map((p) => [p.id, p]))

// ======================= tandas y menú =======================
export const MODOS_COM: { id: ModoCom; titulo: string; texto: string }[] = [
  { id: 'elementos', titulo: '1. Los elementos de la comunicación', texto: 'Emisor, receptor, mensaje, canal, código y situación en cada caso. Diez.' },
  { id: 'funciones', titulo: '2. Las funciones del lenguaje', texto: 'Expresiva, apelativa, representativa, fática, metalingüística o poética. Diez frases.' },
  { id: 'tipos', titulo: '3. Tipos de comunicación y la conversación', texto: 'Verbal o no verbal, espontánea o planificada, y las partes de una conversación. Diez.' },
  { id: 'lenguas', titulo: '4. Las lenguas de España', texto: 'Oficial, cooficiales e históricas, dónde se hablan, bilingüismo y diglosia. Nueve.' },
  { id: 'variedades', titulo: '5. Las variedades de la lengua', texto: 'Dialectos, seseo y ceceo, niveles de uso, jergas y registro. Diez.' },
  { id: 'definiciones', titulo: '6. Las definiciones', texto: 'Lenguaje, lengua, habla, dialecto, elementos, funciones… Ocho.' },
]

/** Una tanda: tantas de cada grupo como diga CUPOS, sin repetir situación ni frase si se puede. */
export function nuevaTandaCom(modo: ModoCom): string[] {
  const usadas = new Set<string>()
  const ids: string[] = []
  for (const [grupo, n] of CUPOS[modo]) {
    const pool = mezcla(PREGUNTAS_COM.filter((p) => p.modo === modo && p.grupo === grupo && !ids.includes(p.id)))
    // en los elementos, de situaciones distintas (el id lleva la situación en medio)
    const clave = (p: Pregunta) => (modo === 'elementos' ? p.id.split('-')[1] : p.id)
    const libres = [...pool.filter((p) => !usadas.has(clave(p))), ...pool.filter((p) => usadas.has(clave(p)))]
    for (const p of libres.slice(0, n)) { ids.push(p.id); usadas.add(clave(p)) }
  }
  return mezcla(ids)
}

function TandaCom({ modo, volver }: { modo: ModoCom; volver: () => void }) {
  return (
    <Tanda clave={'comunicacion/' + modo} nueva={() => nuevaTandaCom(modo).filter((id) => porId.has(id))} idDe={(id) => id} volver={volver}
      pinta={(id, sigue) => { const p = porId.get(id); return p ? <PreguntaElige p={p} modulo={MODULO_COM} alAcabar={sigue} /> : <button class="principal" onClick={() => sigue(0)}>Siguiente</button> }} />
  )
}

export function Comunicacion({ sub }: { sub?: string }) {
  const ir = (r: string) => { location.hash = '/' + r }
  if (sub === 'explicacion') return <><h2>La comunicación, paso a paso</h2><ExplicacionCom /></>
  const m = MODOS_COM.find((x) => x.id === sub)
  if (m) return <><h2>{m.titulo.replace(/^\d\. /, '')}</h2><TandaCom key={m.id} modo={m.id} volver={() => ir('lengua/comunicacion')} /></>
  return (
    <div>
      <h2>La comunicación y las lenguas de España</h2>
      <p class="suave">Lengua 1 de tu libro: lo que entra en la recuperación.</p>
      <a class="tarjeta modulo" href="#/lengua/comunicacion/explicacion">
        <span class="nombre">▶ Ver la explicación</span>
        <span class="suave">Los elementos de la comunicación, las funciones del lenguaje, la conversación, las lenguas de España y las variedades de la lengua. Con voz.</span>
      </a>
      <h3>Practicar</h3>
      {MODOS_COM.map((x) => (
        <a class="tarjeta modulo" href={`#/lengua/comunicacion/${x.id}`} key={x.id}>
          <span class="nombre">{x.titulo}</span>
          <span class="suave">{x.texto}</span>
        </a>
      ))}
    </div>
  )
}
