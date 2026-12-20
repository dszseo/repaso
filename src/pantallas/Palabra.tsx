// Lengua 2 · La palabra (recuperación de Lengua de la 1.ª evaluación, libro Radix).
// Explicación con voz y prácticas: separar en lexema y morfemas y nombrar cada trozo, qué morfema
// es, simple / derivada / compuesta (con su forma de apuntarlo: LEX + MF…), familia léxica,
// compuestos cultos y las definiciones del tema. Lo que hay que mirar, en amarillo.
import { Fragment } from 'preact'
import { useMemo, useState } from 'preact/hooks'
import { Reproductor, type EscenaR } from '../componentes/Reproductor'
import { Tanda, useApuntaHecho } from '../componentes/Tanda'
import guion from '../contenido/explicacion-palabra.json'
import { ANALISIS, CLASES, CULTOS, DEFINICIONES, FAMILIAS, RAICES } from '../contenido/palabra'
import {
  type Analisis, type Clase, type Pieza, type TipoPalabra, FORMULA, NOMBRE_CLASE, NOMBRE_PIEZA, QUE_ES,
  claseDe, compruebaCortes, cortesDe, esDerivativo, falloEtiqueta,
} from '../lib/palabras'
import { apunta } from '../lib/registro'
import { LineaMarcada, mezcla } from './Naturales'

export const MODULO_PAL = 'lengua-palabra'
type Msg = { clase: 'mal' | 'bien' | 'nota'; texto: string } | null

// ======================= explicación =======================
type Vista =
  | { tipo: 'palabra'; trozos: [string, Pieza][]; marca?: number[]; nombres?: number[]; general?: boolean; sinColor?: boolean }
  | { tipo: 'lineas'; lineas: string[]; nota?: string }
  | { tipo: 'formas'; hasta: number; marca?: number }
  | { tipo: 'culto'; palabra: 'biologia' | 'apicultura' }
  | { tipo: 'raices' }
  | { tipo: 'familia' }

/** Los trozos de una palabra en cajas: el lexema de un color y los morfemas de otro, como en su libro. */
export function Trozos({ trozos, marca = [], nombres = [], general = false, sinColor = false }: {
  trozos: [string, Pieza][]; marca?: number[]; nombres?: number[]; general?: boolean; sinColor?: boolean
}) {
  return (
    <div class="trozos">
      {trozos.map(([t, p], i) => (
        <div class="trozo-col" key={i}>
          <span class={'trozo' + (sinColor ? '' : p === 'L' ? ' lex' : ' morf') + (marca.includes(i) ? ' amarillo' : '')}>{t}</span>
          <span class="trozo-nombre">{nombres.includes(i) ? (general ? (p === 'L' ? 'lexema' : 'morfema') : NOMBRE_PIEZA[p]) : ' '}</span>
        </div>
      ))}
    </div>
  )
}

const FORMAS: { titulo: string; formula: string; ejemplos: string }[] = [
  { titulo: 'Simples o primitivas', formula: 'LEX + MF', ejemplos: 'árbol · tronco · ramas · hojas · frutos' },
  { titulo: 'Derivadas', formula: 'LEX + MD + (MF)', ejemplos: 'arboleda · agilidad · ramaje · hojarasca · frutería' },
  { titulo: 'Compuestas', formula: 'LEX + LEX + (MF)', ejemplos: 'media + noche · boca + calle · col + i + flor · saca + corchos · bien + estar' },
]

function VistaPal({ v }: { v: Vista }) {
  if (v.tipo === 'palabra') return <div class="pizarra"><Trozos trozos={v.trozos} marca={v.marca} nombres={v.nombres} general={v.general} sinColor={v.sinColor} /></div>
  if (v.tipo === 'lineas') return (
    <div class="pizarra">
      <div class="lineas-nat">{v.lineas.map((l, i) => <div key={i + l} class="op linea-pal"><LineaMarcada s={l} /></div>)}</div>
      {v.nota && <div class="nota-ojo">{v.nota}</div>}
    </div>
  )
  if (v.tipo === 'formas') return (
    <div class="pizarra">
      <div class="formas">
        {FORMAS.slice(0, v.hasta).map((f, i) => (
          <div key={f.titulo} class={'forma' + (v.marca === i ? ' marcada' : '')}>
            <div class="forma-titulo">{f.titulo}</div>
            <div class={'forma-formula' + (v.marca === i ? ' amarillo' : '')}>{f.formula}</div>
            <div class="forma-ej">{f.ejemplos}</div>
          </div>
        ))}
      </div>
    </div>
  )
  if (v.tipo === 'culto') {
    const b = v.palabra === 'biologia'
    const [p1, p2] = b ? ['bio', 'logía'] : ['apicula', 'cultura']
    const [s1, s2] = b ? ['vida', 'ciencia'] : ['abeja', 'cuidado, cría']
    const o = b ? 'del griego' : 'del latín'
    return (
      <div class="pizarra">
        <div class="culto">
          <div class="op">{b ? 'biología' : 'apicultura'}</div>
          <div class="culto-partes">
            <div><span class="trozo lex amarillo">{p1}</span><span class="suave">{o}</span><span>‘{s1}’</span></div>
            <span class="op">+</span>
            <div><span class="trozo lex amarillo">{p2}</span><span class="suave">{o}</span><span>‘{s2}’</span></div>
          </div>
          <div class="nota-ojo">{b ? 'biología: ciencia que trata de los seres vivos.' : 'apicultura: arte de criar abejas para aprovechar sus productos.'}</div>
        </div>
      </div>
    )
  }
  if (v.tipo === 'raices') return (
    <div class="pizarra">
      <div class="raices">
        {(['griego', 'latín'] as const).map((o) => (
          <table key={o} class="tabla raices-tabla">
            <thead><tr><th colSpan={2}>Raíces de origen {o === 'griego' ? 'griego' : 'latino'}</th></tr></thead>
            <tbody>{RAICES.filter((r) => r.origen === o).map((r) => <tr key={r.raiz}><td><strong>{r.raiz}</strong></td><td>{r.significa}</td></tr>)}</tbody>
          </table>
        ))}
      </div>
    </div>
  )
  return (
    <div class="pizarra">
      <div class="familia">
        <span class="trozo lex amarillo">flor</span>
        <div class="familia-lista">{['flor-ero', 'flor-ista', 'flor-al', 'flor-ecer', 'flor-ido'].map((x) => {
          const [a, b] = x.split('-')
          return <span key={x} class="op"><span class="amarillo">{a}</span>{b}</span>
        })}</div>
        <div class="nota-ojo">pan → panadero, panadería… pero «pantalón» NO es de la familia.</div>
      </div>
    </div>
  )
}

export function ExplicacionPal() {
  type E = EscenaR & { vista: Vista }
  return <Reproductor ejemplos={(guion as unknown as { ejemplos: { id: string; titulo: string; escenas: E[] }[] }).ejemplos} carpeta="palabra" vista={(e) => <VistaPal v={e.vista} />} />
}

// ======================= utilidades =======================
/** Primer fallo: aviso. Segundo: se le da la respuesta y sigue. */
function useFallosPal(id: string) {
  const [fallos, setFallos] = useState(0)
  const [intentos, setIntentos] = useState(0)
  const [msg, setMsg] = useState<Msg>(null)
  const falla = (tipo: TipoPalabra, texto: string, revela: () => void, revelado: string) => {
    apunta({ modulo: MODULO_PAL, problema: id, tipo })
    setFallos((k) => k + 1)
    if (intentos >= 1) { setMsg({ clase: 'mal', texto: `${texto} ${revelado}`.trim() }); setIntentos(0); revela() }
    else { setIntentos(1); setMsg({ clase: 'mal', texto }) }
  }
  return { fallos, msg, setMsg, falla, reinicia: () => setIntentos(0) }
}

const buscaAnalisis = (palabra: string) => ANALISIS.find((a) => a.palabra === palabra)!
/** Los trozos como en su libro: sin los cortes opcionales («flor-ero-s»). */
const trozosLibro = (a: Analisis) => (compruebaCortes(a, cortesDe(a).filter((c) => !(a.opcional ?? []).includes(c))) as { trozos: [string, Pieza][] }).trozos

/** Una pregunta de elegir una respuesta. */
function Elige({ id, modo, enunciado, opciones, bien, tipo, explica, alAcabar }: {
  id: string; modo: string; enunciado: preact.ComponentChildren; opciones: string[]; bien: string; tipo: TipoPalabra
  explica: (eleccion: string) => string; alAcabar: (f: number) => void
}) {
  const F = useFallosPal(id)
  const apuntaHecho = useApuntaHecho()
  const [descartadas, setDescartadas] = useState<string[]>([])
  const [fin, setFin] = useState(false)
  const elige = (o: string) => {
    if (fin) return
    if (o === bien) { F.setMsg({ clase: 'bien', texto: explica(o) }); setFin(true); return }
    setDescartadas((d) => [...d, o])
    F.falla(tipo, explica(o), () => setFin(true), `La respuesta es: ${bien}.`)
  }
  return (
    <div class="ejercicio-pal">
      <div class="enunciado-pal">{enunciado}</div>
      <div class="opciones">
        {opciones.map((o) => (
          <button key={o} class={'opcion' + (fin && o === bien ? ' acierto' : '') + (descartadas.includes(o) ? ' descartada' : '')}
            disabled={fin || descartadas.includes(o)} onClick={() => elige(o)}>{o}</button>
        ))}
      </div>
      {F.msg && <p class={'mensaje ' + F.msg.clase} role="status">{F.msg.texto}</p>}
      {fin && <button class="principal" autoFocus onClick={() => { apuntaHecho({ modulo: MODULO_PAL, problema: id, tipo: 'hecho', fallos: F.fallos, datos: { modo } }); alAcabar(F.fallos) }}>Siguiente</button>}
    </div>
  )
}

// ======================= 1. separar y nombrar =======================
const ORDEN_PIEZAS: Pieza[] = ['L', 'F', 'P', 'S', 'A', 'D', 'E']

export function Separar({ a, alAcabar }: { a: Analisis; alAcabar: (f: number) => void }) {
  const id = 'sep-' + a.palabra
  const F = useFallosPal(id)
  const apuntaHecho = useApuntaHecho()
  const letras = [...a.palabra]
  const [cortes, setCortes] = useState<number[]>([])
  const [trozos, setTrozos] = useState<[string, Pieza][] | null>(null)
  const [elegidas, setElegidas] = useState<(Pieza | '')[]>([])
  const [malas, setMalas] = useState<number[]>([])
  const [fin, setFin] = useState(false)

  const toca = (n: number) => { if (trozos) return; setCortes((c) => (c.includes(n) ? c.filter((x) => x !== n) : [...c, n])) }
  const pasaANombrar = (t: [string, Pieza][]) => { setTrozos(t); setElegidas(t.map(() => '')); F.reinicia() }
  const compruebaCorte = () => {
    const r = compruebaCortes(a, cortes)
    if (r.ok) { F.setMsg({ clase: 'bien', texto: 'Bien partida. Ahora pon nombre a cada trozo.' }); pasaANombrar(r.trozos); return }
    const libro = trozosLibro(a)
    const conGuiones = libro.map(([t]) => t).join('-')
    if (r.sobra !== undefined) {
      const izq = letras.slice(0, r.sobra).join(''), der = letras.slice(r.sobra).join('')
      F.falla('corte_sobra', `Entre «${izq}» y «${der}» no se corta: ahí no empieza ningún morfema. Piensa cuál es la raíz que buscarías en el diccionario.`,
        () => { setCortes(cortesDe(a).filter((c) => !(a.opcional ?? []).includes(c))); pasaANombrar(libro) }, `Se parte así: ${conGuiones}.`)
    } else {
      F.falla('corte_falta', 'Te falta algún corte. Busca la raíz y mira qué se le ha añadido delante o detrás (género, número, prefijos, sufijos…).',
        () => { setCortes(cortesDe(a).filter((c) => !(a.opcional ?? []).includes(c))); pasaANombrar(libro) }, `Se parte así: ${conGuiones}.`)
    }
  }
  const compruebaNombres = () => {
    if (!trozos) return
    if (elegidas.some((e) => !e)) { F.setMsg({ clase: 'nota', texto: 'Elige un nombre para cada trozo.' }); return }
    const mal = trozos.map(([, p], i) => (elegidas[i] === p ? -1 : i)).filter((i) => i >= 0)
    if (!mal.length) { setMalas([]); F.setMsg({ clase: 'bien', texto: `¡Bien! ${a.palabra} = ${trozos.map(([t, p]) => `${t} (${NOMBRE_PIEZA[p]})`).join(' + ')}.` }); setFin(true); return }
    setMalas(mal)
    const [t, p] = trozos[mal[0]]
    F.falla(falloEtiqueta(p), `Revisa «${t}»: ${elegidas[mal[0]] ? `no es ${NOMBRE_PIEZA[elegidas[mal[0]] as Pieza]}` : ''}. Piensa si da el significado, si cambia el género o el número, o si forma otra palabra.`,
      () => { setElegidas(trozos.map(([, q]) => q)); setFin(true) }, `«${t}» es ${QUE_ES[p]}.`)
  }

  return (
    <div class="ejercicio-pal">
      <p class="enunciado-pal">{trozos ? <>¿Qué es cada trozo de <strong>{a.palabra}</strong>?</> : <>Parte <strong>{a.palabra}</strong> en lexema y morfemas: toca entre las letras para cortar.</>}</p>
      {!trozos ? (
        <div class="corta">
          {letras.map((l, i) => (
            <Fragment key={i}>
              {i > 0 && <button type="button" class={'hueco' + (cortes.includes(i) ? ' cortado' : '')} onClick={() => toca(i)} aria-label={`Cortar entre ${letras[i - 1]} y ${l}`} />}
              <span class="letra">{l}</span>
            </Fragment>
          ))}
        </div>
      ) : (
        <div class="nombrar">
          {trozos.map(([t, p], i) => (
            <div class="trozo-col" key={i}>
              <span class={'trozo ' + (fin ? (p === 'L' ? 'lex' : 'morf') : '') + (malas.includes(i) && !fin ? ' mal-trozo' : '')}>{t}</span>
              <select aria-label={`Qué es «${t}»`} value={elegidas[i]} disabled={fin}
                onChange={(e) => { const c = [...elegidas]; c[i] = (e.target as HTMLSelectElement).value as Pieza; setElegidas(c) }}>
                <option value="">¿Qué es?</option>
                {ORDEN_PIEZAS.map((q) => <option key={q} value={q}>{q === 'L' ? 'Lexema' : q === 'F' ? 'Morfema flexivo' : `Derivativo: ${NOMBRE_PIEZA[q]}`}</option>)}
              </select>
            </div>
          ))}
        </div>
      )}
      {!trozos && <div class="fila-campos"><button class="principal" onClick={compruebaCorte}>Comprobar</button><span class="suave">{cortes.length ? `${cortes.length + 1} trozos` : 'Sin cortes todavía'}</span></div>}
      {trozos && !fin && <button class="principal" onClick={compruebaNombres}>Comprobar</button>}
      {F.msg && <p class={'mensaje ' + F.msg.clase} role="status">{F.msg.texto}</p>}
      {fin && (
        <div class="tarea">
          <p class="suave">Es una palabra {NOMBRE_CLASE[claseDe(a)].toLowerCase()}: {FORMULA[claseDe(a)]}.</p>
          <button class="principal" autoFocus onClick={() => { apuntaHecho({ modulo: MODULO_PAL, problema: id, tipo: 'hecho', fallos: F.fallos, datos: { modo: 'separar' } }); alAcabar(F.fallos) }}>Siguiente</button>
        </div>
      )}
    </div>
  )
}

// ======================= 2. ¿qué morfema es? =======================
const NOMBRES_MORF = ['Lexema', 'Morfema flexivo', 'Prefijo', 'Sufijo', 'Aumentativo', 'Diminutivo', 'Despectivo']
const nombreBoton = (p: Pieza) => NOMBRES_MORF[ORDEN_PIEZAS.indexOf(p)]

function QueMorfema({ palabra, i, alAcabar }: { palabra: string; i: number; alAcabar: (f: number) => void }) {
  const a = buscaAnalisis(palabra)
  const tz = trozosLibro(a)
  const [t, p] = tz[i]
  return (
    <Elige id={`morf-${palabra}-${t}`} modo="morfemas" tipo={falloEtiqueta(p)} opciones={NOMBRES_MORF} bien={nombreBoton(p)} alAcabar={alAcabar}
      enunciado={<><p>¿Qué es el trozo en amarillo?</p><Trozos trozos={tz} marca={[i]} sinColor /></>}
      explica={(o) => (o === nombreBoton(p) ? `Sí: «${t}» es ${QUE_ES[p]}.` : `«${t}» no es ${o.toLowerCase()}. ${esDerivativo(p) && o !== 'Lexema' && o !== 'Morfema flexivo' ? 'Es derivativo, pero de otra clase.' : 'Piensa qué aporta a la palabra.'}`)} />
  )
}

// ======================= 3. simple, derivada o compuesta =======================
function ClasePalabra({ palabra, alAcabar }: { palabra: string; alAcabar: (f: number) => void }) {
  const it = CLASES.find((x) => x.palabra === palabra)!
  const bien = NOMBRE_CLASE[it.clase]
  const tipo: TipoPalabra = it.clase === 'simple' ? 'clase_simple' : it.clase === 'derivada' ? 'clase_derivada' : 'clase_compuesta'
  return (
    <Elige id={'clase-' + palabra} modo="clases" tipo={tipo} opciones={Object.values(NOMBRE_CLASE)} bien={bien} alAcabar={alAcabar}
      enunciado={<><p>¿Qué clase de palabra es según su forma?</p><div class="op palabra-grande">{palabra}</div></>}
      explica={(o) => (o === bien
        ? `Sí: ${it.partes} → ${FORMULA[it.clase]}.${it.culto ? ' Es un compuesto culto: lexemas del griego o del latín.' : ''}`
        : (o === NOMBRE_CLASE.compuesta ? '¿Tiene dos lexemas, dos palabras con significado propio? Mira bien.' : o === NOMBRE_CLASE.derivada ? '¿Lleva algún prefijo o sufijo que forme otra palabra?' : '¿Es solo un lexema con género o número? Mira si le han añadido algo más.'))} />
  )
}

// ======================= 4. familia léxica =======================
function FamiliaItem({ raiz, alAcabar }: { raiz: string; alAcabar: (f: number) => void }) {
  const f = FAMILIAS.find((x) => x.raiz === raiz)!
  const opciones = useMemo(() => mezcla([...f.de, f.intrusa]), [raiz])
  return (
    <Elige id={'fam-' + raiz} modo="familia" tipo="familia" opciones={opciones} bien={f.intrusa} alAcabar={alAcabar}
      enunciado={<p>¿Cuál <strong>no</strong> es de la familia léxica de <span class="amarillo">{f.raiz}</span>?</p>}
      explica={(o) => (o === f.intrusa ? `Eso es. ${f.porque} Las otras comparten el lexema «${f.lexema}».` : `«${o}» sí lleva el lexema «${f.lexema}»: es de la familia.`)} />
  )
}

// ======================= 5. compuestos cultos =======================
function RaizItem({ raiz, alAcabar }: { raiz: string; alAcabar: (f: number) => void }) {
  const r = RAICES.find((x) => x.raiz === raiz)!
  const opciones = useMemo(() => mezcla([r.significa, ...mezcla(RAICES.filter((x) => x.raiz !== raiz)).slice(0, 3).map((x) => x.significa)]), [raiz])
  return (
    <Elige id={'raiz-' + raiz} modo="cultos" tipo="culto_raiz" opciones={opciones} bien={r.significa} alAcabar={alAcabar}
      enunciado={<p>¿Qué significa la raíz <span class="amarillo">{r.raiz}</span>?</p>}
      explica={(o) => (o === r.significa ? `Sí: ${r.raiz}, del ${r.origen}, significa ‘${r.significa}’.` : `‘${o}’ es otra raíz de la lista.`)} />
  )
}
function CultoItem({ palabra, alAcabar }: { palabra: string; alAcabar: (f: number) => void }) {
  const c = CULTOS.find((x) => x.palabra === palabra)!
  const opciones = useMemo(() => mezcla([c.significa, ...c.otras]), [palabra])
  return (
    <Elige id={'culto-' + palabra} modo="cultos" tipo="culto_palabra" opciones={opciones} bien={c.significa} alAcabar={alAcabar}
      enunciado={<><p>Piensa en sus raíces. ¿Qué significa?</p><div class="op palabra-grande">{c.palabra}</div></>}
      explica={(o) => (o === c.significa ? `Sí: ${c.partes}.` : 'Mira qué significa cada raíz y júntalas.')} />
  )
}

// ======================= 6. definiciones =======================
function DefinicionItem({ que, alAcabar }: { que: string; alAcabar: (f: number) => void }) {
  const d = DEFINICIONES.find((x) => x.que === que)!
  const opciones = useMemo(() => mezcla([d.que, ...mezcla(DEFINICIONES.filter((x) => x.que !== que)).slice(0, 3).map((x) => x.que)]), [que])
  return (
    <Elige id={'def-' + que} modo="definiciones" tipo="definicion" opciones={opciones} bien={d.que} alAcabar={alAcabar}
      enunciado={<><p>¿De qué habla esta definición?</p><blockquote class="definicion">{d.es}</blockquote></>}
      explica={(o) => (o === d.que ? 'Eso es.' : `No. ${o}: ${DEFINICIONES.find((x) => x.que === o)!.es}`)} />
  )
}

// ======================= tandas y menú =======================
type Modo = 'separar' | 'morfemas' | 'clases' | 'familia' | 'cultos' | 'definiciones'
export const MODOS_PAL: { id: Modo; titulo: string; texto: string }[] = [
  { id: 'separar', titulo: '1. Lexema y morfemas', texto: 'Parte cada palabra con cortes y di qué es cada trozo. Seis palabras.' },
  { id: 'morfemas', titulo: '2. ¿Qué morfema es?', texto: 'Flexivo, prefijo, sufijo, aumentativo, diminutivo o despectivo. Diez.' },
  { id: 'clases', titulo: '3. Simple, derivada o compuesta', texto: 'Con tu forma de apuntarlo: LEX + MF, LEX + MD + (MF), LEX + LEX + (MF). Diez.' },
  { id: 'familia', titulo: '4. Familia léxica', texto: '¿Cuál no comparte el lexema? Seis.' },
  { id: 'cultos', titulo: '5. Compuestos cultos', texto: 'Las raíces griegas y latinas de tu libro y lo que significan. Ocho.' },
  { id: 'definiciones', titulo: '6. Las definiciones', texto: 'Lo que dice tu libro de cada cosa. Ocho.' },
]

type Item =
  | { k: 'separar'; p: string } | { k: 'morfema'; p: string; i: number } | { k: 'clase'; p: string }
  | { k: 'familia'; r: string } | { k: 'raiz'; r: string } | { k: 'culto'; p: string } | { k: 'def'; q: string }

const grupo = (a: Analisis) => (a.trozos.some(([, p]) => p === 'A' || p === 'D' || p === 'E') ? 'aprec' : a.trozos.some(([, p]) => esDerivativo(p)) ? 'lexic' : 'simple')

function nuevaTanda(modo: Modo): Item[] {
  if (modo === 'separar') {
    const de = (g: string, n: number) => mezcla(ANALISIS.filter((a) => grupo(a) === g)).slice(0, n)
    return mezcla([...de('simple', 2), ...de('lexic', 2), ...de('aprec', 2)]).map((a) => ({ k: 'separar', p: a.palabra }))
  }
  if (modo === 'morfemas') {
    // un trozo de cada palabra, procurando que salgan todas las clases
    const porTipo = new Map<Pieza, Item[]>()
    for (const a of ANALISIS) trozosLibro(a).forEach(([, p], i) => { if (!porTipo.has(p)) porTipo.set(p, []); porTipo.get(p)!.push({ k: 'morfema', p: a.palabra, i }) })
    const cupo: [Pieza, number][] = [['L', 1], ['F', 2], ['P', 2], ['S', 2], ['A', 1], ['D', 1], ['E', 1]]
    return mezcla(cupo.flatMap(([p, n]) => mezcla(porTipo.get(p) ?? []).slice(0, n)))
  }
  if (modo === 'clases') {
    const de = (c: Clase, n: number) => mezcla(CLASES.filter((x) => x.clase === c)).slice(0, n)
    return mezcla([...de('simple', 3), ...de('derivada', 4), ...de('compuesta', 3)]).map((x) => ({ k: 'clase', p: x.palabra }))
  }
  if (modo === 'familia') return mezcla(FAMILIAS).slice(0, 6).map((f) => ({ k: 'familia', r: f.raiz }))
  if (modo === 'cultos') return [...mezcla(RAICES).slice(0, 4).map((r): Item => ({ k: 'raiz', r: r.raiz })), ...mezcla(CULTOS).slice(0, 4).map((c): Item => ({ k: 'culto', p: c.palabra }))]
  return mezcla(DEFINICIONES).slice(0, 8).map((d) => ({ k: 'def', q: d.que }))
}

const idItem = (it: Item) => it.k + '-' + ('p' in it ? it.p : 'r' in it ? it.r : it.q) + ('i' in it ? '-' + it.i : '')

function TandaPal({ modo, volver }: { modo: Modo; volver: () => void }) {
  return (
    <Tanda clave={'palabra/' + modo} nueva={() => nuevaTanda(modo)} idDe={idItem} volver={volver}
      pinta={(it, sigue) => it.k === 'separar' ? <Separar a={buscaAnalisis(it.p)} alAcabar={sigue} />
        : it.k === 'morfema' ? <QueMorfema palabra={it.p} i={it.i} alAcabar={sigue} />
          : it.k === 'clase' ? <ClasePalabra palabra={it.p} alAcabar={sigue} />
            : it.k === 'familia' ? <FamiliaItem raiz={it.r} alAcabar={sigue} />
              : it.k === 'raiz' ? <RaizItem raiz={it.r} alAcabar={sigue} />
                : it.k === 'culto' ? <CultoItem palabra={it.p} alAcabar={sigue} />
                  : <DefinicionItem que={it.q} alAcabar={sigue} />} />
  )
}

export function Palabra({ sub }: { sub?: string }) {
  const ir = (r: string) => { location.hash = '/' + r }
  if (sub === 'explicacion') return <><h2>La palabra, paso a paso</h2><ExplicacionPal /></>
  const m = MODOS_PAL.find((x) => x.id === sub)
  if (m) return <><h2>{m.titulo.replace(/^\d\. /, '')}</h2><TandaPal key={m.id} modo={m.id} volver={() => ir('lengua/palabra')} /></>
  return (
    <div>
      <h2>La palabra</h2>
      <p class="suave">Lengua 2 de tu libro: lo que entra en la recuperación.</p>
      <a class="tarjeta modulo" href="#/lengua/palabra/explicacion">
        <span class="nombre">▶ Ver la explicación</span>
        <span class="suave">Lexema y morfemas, flexivos y derivativos, simples, derivadas y compuestas, compuestos cultos y familia léxica. Con voz.</span>
      </a>
      <h3>Practicar</h3>
      {MODOS_PAL.map((x) => (
        <a class="tarjeta modulo" href={`#/lengua/palabra/${x.id}`} key={x.id}>
          <span class="nombre">{x.titulo}</span>
          <span class="suave">{x.texto}</span>
        </a>
      ))}
    </div>
  )
}
