// Literatura 1 · Qué es la literatura (recuperación de Lengua de la 1.ª evaluación, libro Radix, pág. 206).
// Explicación con voz y prácticas: medir versos paso a paso (sinalefas, última palabra, sílabas, nombre
// y arte), rima, estrofas, géneros, figuras literarias y las definiciones del mapa. Lo que hay que mirar, en amarillo.
import { Fragment } from 'preact'
import { useMemo, useState } from 'preact/hooks'
import { Reproductor, type EscenaR } from '../componentes/Reproductor'
import { Tanda, useApuntaHecho } from '../componentes/Tanda'
import guion from '../contenido/explicacion-literatura.json'
import {
  CONCEPTOS, EJEMPLOS_FIGURA, ESTROFAS, FIGURAS, FORMA_ESTROFA, GENEROS, NOMBRES_ESTROFA, OBRAS, PARES_RIMA, QUE_ES_GENERO,
  QUE_ES_SUBGENERO, SUBGENEROS, VERSOS, type Genero, type NombreEstrofa,
} from '../contenido/literatura'
import { apunta } from '../lib/registro'
import { type Acento, type Medida, type TipoLit, NOMBRE_VERSO, SUMA, arte, esquema, finalDeRima, mide, rimaEntre, silabas } from '../lib/versos'
import { LineaMarcada, mezcla } from './Naturales'

export const MODULO_LIT = 'lengua-literatura'
type Msg = { clase: 'mal' | 'bien' | 'nota'; texto: string } | null

// ======================= vistas de la explicación =======================
type Vista =
  | { tipo: 'lineas'; lineas: string[]; nota?: string }
  | { tipo: 'tabla'; filas: [string, string][]; marca?: number[]; titulo?: string }
  | { tipo: 'verso'; texto: string; muestra: 'silabas' | 'sinalefa' | 'regla'; autor?: string }
  | { tipo: 'estrofa'; id: string; letras?: boolean }

const ACENTO_TXT: Record<Acento, string> = { aguda: '+ 1 (aguda)', llana: '(llana: igual)', 'esdrújula': '− 1 (esdrújula)' }

/** Las sílabas del verso en cajas. Con sinalefas, las que se juntan van en amarillo. */
export function Silabas({ m, juntas, marcaUltima = false }: { m: Medida; juntas: boolean; marcaUltima?: boolean }) {
  if (!juntas) return (
    <div class="silabas">
      {m.porPalabra.map((s, i) => (
        <span class="sil-palabra" key={i}>{s.map((x, k) => <span key={k} class="sil">{x}</span>)}</span>
      ))}
    </div>
  )
  return (
    <div class="silabas">
      {m.fonicas.map((x, i) => (
        <span key={i} class={'sil' + (x.includes('‿') ? ' amarillo' : '') + (marcaUltima && i === m.fonicas.length - 1 ? ' ultima' : '')}>{x}</span>
      ))}
    </div>
  )
}

export function Cuenta({ m }: { m: Medida }) {
  const n = m.fonicas.length
  return (
    <div class="cuenta-verso">
      {n} sílabas {m.acento === 'llana' ? '' : m.acento === 'aguda' ? '+ 1' : '− 1'} <span class="suave">({m.ultima}: {m.acento})</span> = <strong>{m.metricas}</strong> → {NOMBRE_VERSO[m.metricas]?.toLowerCase() ?? '—'}
    </div>
  )
}

export function EstrofaVista({ versos, letras, autor }: { versos: string[]; letras: boolean; autor?: string }) {
  const es = useMemo(() => esquema(versos), [versos.join('|')])
  return (
    <div class="estrofa">
      {versos.map((v, i) => (
        <div class="estrofa-verso" key={i}>
          <span>{v}</span>
          <span class={'estrofa-medida' + (letras ? ' amarillo' : '')}>{letras ? es[i] : es[i].replace(/\D/g, '')}</span>
        </div>
      ))}
      {autor && <div class="suave estrofa-autor">{autor}</div>}
    </div>
  )
}

function VistaLit({ v }: { v: Vista }) {
  if (v.tipo === 'lineas') return (
    <div class="pizarra">
      <div class="lineas-nat">{v.lineas.map((l, i) => <div key={i + l} class="op linea-pal"><LineaMarcada s={l} /></div>)}</div>
      {v.nota && <div class="nota-ojo">{v.nota}</div>}
    </div>
  )
  if (v.tipo === 'tabla') return (
    <div class="pizarra izquierda">
      {v.titulo && <div class="tabla-titulo">{v.titulo}</div>}
      <table class="tabla tabla-lit"><tbody>
        {v.filas.map(([a, b], i) => <tr key={i}><th class={(v.marca ?? []).includes(i) ? 'amarillo' : ''}>{a}</th><td>{b}</td></tr>)}
      </tbody></table>
    </div>
  )
  if (v.tipo === 'verso') {
    const m = mide(v.texto)
    return (
      <div class="pizarra">
        <div class="verso-grande">{v.texto}</div>
        {v.autor && <div class="suave">{v.autor}</div>}
        <Silabas m={m} juntas={v.muestra !== 'silabas'} marcaUltima={v.muestra === 'regla'} />
        {v.muestra !== 'silabas' && <Cuenta m={m} />}
      </div>
    )
  }
  const e = ESTROFAS.find((x) => x.id === v.id)!
  return <div class="pizarra"><EstrofaVista versos={e.versos} letras={v.letras ?? true} autor={e.autor} /></div>
}

export function ExplicacionLit() {
  type E = EscenaR & { vista: Vista }
  return <Reproductor ejemplos={(guion as unknown as { ejemplos: { id: string; titulo: string; escenas: E[] }[] }).ejemplos} carpeta="literatura" vista={(e) => <VistaLit v={e.vista} />} />
}

// ======================= utilidades =======================
/** Primer fallo: aviso. Segundo: se le da la respuesta y sigue. */
function useFallos(id: string) {
  const [fallos, setFallos] = useState(0)
  const [intentos, setIntentos] = useState(0)
  const [msg, setMsg] = useState<Msg>(null)
  const falla = (tipo: TipoLit, texto: string, revela: () => void, revelado: string) => {
    apunta({ modulo: MODULO_LIT, problema: id, tipo })
    setFallos((k) => k + 1)
    if (intentos >= 1) { setMsg({ clase: 'mal', texto: `${texto} ${revelado}`.trim() }); setIntentos(0); revela() }
    else { setIntentos(1); setMsg({ clase: 'mal', texto }) }
  }
  return { fallos, msg, setMsg, falla, reinicia: () => setIntentos(0) }
}

interface Paso {
  enunciado: preact.ComponentChildren
  opciones: string[]
  bien: string
  tipo: TipoLit
  explica: (eleccion: string) => string
}

/** Una o varias preguntas de elegir, una detrás de otra; las ya contestadas se quedan a la vista. */
function Pasos({ id, modo, cabecera, pasos, alAcabar }: { id: string; modo: string; cabecera?: preact.ComponentChildren; pasos: Paso[]; alAcabar: (f: number) => void }) {
  const F = useFallos(id)
  const apuntaHecho = useApuntaHecho()
  const [k, setK] = useState(0)
  const [descartadas, setDescartadas] = useState<string[]>([])
  const fin = k >= pasos.length
  const avanza = () => { setK((x) => x + 1); setDescartadas([]); F.reinicia() }
  const elige = (o: string) => {
    if (fin) return
    const p = pasos[k]
    if (o === p.bien) { F.setMsg({ clase: 'bien', texto: p.explica(o) }); avanza(); return }
    setDescartadas((d) => [...d, o])
    F.falla(p.tipo, p.explica(o), avanza, `La respuesta es: ${p.bien}.`)
  }
  return (
    <div class="ejercicio-pal">
      {cabecera}
      {pasos.slice(0, k).map((p, i) => (
        <div class="paso-hecho" key={i}><div class="enunciado-pal">{p.enunciado}</div><span class="opcion acierto">{p.bien}</span></div>
      ))}
      {!fin && (
        <>
          <div class="enunciado-pal">{pasos[k].enunciado}</div>
          <div class="opciones">
            {pasos[k].opciones.map((o) => (
              <button key={o} class={'opcion' + (descartadas.includes(o) ? ' descartada' : '')} disabled={descartadas.includes(o)} onClick={() => elige(o)}>{o}</button>
            ))}
          </div>
        </>
      )}
      {F.msg && <p class={'mensaje ' + F.msg.clase} role="status">{F.msg.texto}</p>}
      {fin && <button class="principal" autoFocus onClick={() => { apuntaHecho({ modulo: MODULO_LIT, problema: id, tipo: 'hecho', fallos: F.fallos, datos: { modo } }); alAcabar(F.fallos) }}>Siguiente</button>}
    </div>
  )
}

// ======================= 1. medir versos =======================
const ACENTOS: Acento[] = ['aguda', 'llana', 'esdrújula']
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const NOMBRES = Object.entries(NOMBRE_VERSO).map(([n, x]) => [Number(n), x] as [number, string])

export function Medir({ texto, alAcabar }: { texto: string; alAcabar: (f: number) => void }) {
  const v = VERSOS.find((x) => x.texto === texto)!
  const m = useMemo(() => mide(texto), [texto])
  const id = 'medir-' + texto
  const F = useFallos(id)
  const apuntaHecho = useApuntaHecho()
  const [paso, setPaso] = useState<'sinalefas' | 'acento' | 'cuenta' | 'nombre' | 'arte' | 'fin'>('sinalefas')
  const [marcas, setMarcas] = useState<number[]>([])
  const [descartadas, setDescartadas] = useState<string[]>([])
  const [num, setNum] = useState('')
  const [ayuda, setAyuda] = useState(false)
  const nombres = useMemo(() => {
    const cerca = NOMBRES.filter(([n]) => n !== v.medida).sort((a, b) => Math.abs(a[0] - v.medida) - Math.abs(b[0] - v.medida)).slice(0, 3)
    return mezcla([NOMBRE_VERSO[v.medida], ...cerca.map(([, x]) => x)])
  }, [texto])
  const ve = (p: typeof paso) => { setPaso(p); setDescartadas([]); F.reinicia() }

  const toca = (i: number) => { if (paso !== 'sinalefas') return; setMarcas((c) => (c.includes(i) ? c.filter((x) => x !== i) : [...c, i])) }
  const compruebaSinalefas = () => {
    const falta = m.sinalefas.filter((i) => !marcas.includes(i))
    const sobra = marcas.filter((i) => !m.sinalefas.includes(i))
    const revela = () => { setMarcas(m.sinalefas); ve('acento') }
    const cuales = m.sinalefas.length ? `Las sinalefas son: ${m.sinalefas.map((i) => `${m.palabras[i]}‿${m.palabras[i + 1]}`).join(', ')}.` : 'Este verso no tiene ninguna.'
    if (!falta.length && !sobra.length) {
      F.setMsg({ clase: 'bien', texto: m.sinalefas.length ? `Bien: ${m.sinalefas.length === 1 ? 'hay una sinalefa' : `hay ${m.sinalefas.length} sinalefas`}.` : 'Bien: no hay ninguna sinalefa.' })
      ve('acento'); return
    }
    if (sobra.length) {
      const i = sobra[0]
      F.falla('sinalefa_sobra', `Entre «${m.palabras[i]}» y «${m.palabras[i + 1]}» no hay sinalefa: hace falta que una acabe en vocal y la siguiente empiece por vocal (o por hache).`, revela, cuales)
    } else {
      F.falla('sinalefa_falta', 'Te falta alguna. Busca palabras que acaben en vocal seguidas de otra que empiece por vocal o por hache.', revela, cuales)
    }
  }
  const eligeAcento = (o: string) => {
    const ultimaSil = silabas(m.ultima)
    const explic = `«${m.ultima}»: ${ultimaSil.join('-')}, es ${m.acento}.`
    if (o === m.acento) { F.setMsg({ clase: 'bien', texto: `Sí. ${explic} ${m.acento === 'llana' ? 'Se queda igual.' : m.acento === 'aguda' ? 'Se suma una sílaba.' : 'Se resta una sílaba.'}` }); ve('cuenta'); return }
    setDescartadas((d) => [...d, o])
    F.falla('acento', `No es ${o}. Sepárala en sílabas y mira cuál suena más fuerte.`, () => ve('cuenta'), explic)
  }
  const compruebaCuenta = () => {
    const n = Number(num.replace(',', '.'))
    if (!num.trim() || !Number.isInteger(n)) { F.setMsg({ clase: 'nota', texto: 'Escribe un número.' }); return }
    if (n === m.metricas) { F.setMsg({ clase: 'bien', texto: `¡Bien! ${m.fonicas.length} sílabas ${ACENTO_TXT[m.acento]} = ${m.metricas}.` }); ve('nombre'); return }
    const sinRegla = n === m.fonicas.length && m.acento !== 'llana'
    const sinSinalefa = n === m.gramaticales + SUMA[m.acento] && m.sinalefas.length > 0
    setAyuda(true)
    F.falla('cuenta', sinRegla ? `Has contado bien las sílabas, pero falta la regla: la última palabra es ${m.acento}.` : sinSinalefa ? 'Las sílabas de la sinalefa se cuentan como una sola.' : 'No es eso. Cuenta las cajas de abajo (las amarillas son sinalefas y cuentan como una) y aplica la regla de la última palabra.',
      () => { setNum(String(m.metricas)); ve('nombre') }, `Son ${m.fonicas.length} ${ACENTO_TXT[m.acento]} = ${m.metricas}.`)
  }
  const eligeNombre = (o: string) => {
    const bien = NOMBRE_VERSO[v.medida]
    if (o === bien) { F.setMsg({ clase: 'bien', texto: `Sí: ${v.medida} sílabas, ${bien.toLowerCase()}.` }); ve('arte'); return }
    setDescartadas((d) => [...d, o])
    const n = NOMBRES.find(([, x]) => x === o)![0]
    F.falla('nombre_verso', `El ${o.toLowerCase()} tiene ${n} sílabas.`, () => ve('arte'), `El de ${v.medida} es el ${bien.toLowerCase()}.`)
  }
  const eligeArte = (o: string) => {
    const bien = arte(v.medida)
    if (o === bien) { F.setMsg({ clase: 'bien', texto: `Sí: ${v.medida <= 8 ? 'hasta ocho sílabas es arte menor (minúscula)' : 'de nueve sílabas o más es arte mayor (mayúscula)'}.` }); ve('fin'); return }
    F.falla('arte', 'Arte menor: hasta ocho sílabas. Arte mayor: nueve o más.', () => ve('fin'), '')
    setDescartadas((d) => [...d, o])
  }

  return (
    <div class="ejercicio-pal">
      <p class="enunciado-pal">Mide este verso{v.autor ? <span class="suave"> ({v.autor})</span> : null}.</p>
      <div class="verso-cortes">
        {m.palabras.map((p, i) => (
          <Fragment key={i}>
            <span class={'pal-verso' + (paso !== 'sinalefas' && i === m.palabras.length - 1 ? ' amarillo' : '')}>{p}</span>
            {i < m.palabras.length - 1 && (
              <button type="button" class={'junta' + (marcas.includes(i) ? ' marcada' : '')} disabled={paso !== 'sinalefas'} onClick={() => toca(i)}
                aria-label={`Sinalefa entre ${p} y ${m.palabras[i + 1]}`}>{marcas.includes(i) ? '‿' : ''}</button>
            )}
          </Fragment>
        ))}
      </div>
      {paso === 'sinalefas' && (
        <>
          <p class="suave">1. Toca entre dos palabras donde haya <strong>sinalefa</strong>. Si no hay ninguna, pulsa Comprobar sin marcar nada.</p>
          <button class="principal" onClick={compruebaSinalefas}>Comprobar</button>
        </>
      )}
      {paso === 'cuenta' && ayuda && <Silabas m={m} juntas marcaUltima />}
      {paso === 'acento' && (
        <>
          <p class="enunciado-pal">2. La última palabra, «{m.ultima}», ¿es aguda, llana o esdrújula?</p>
          <div class="opciones">{ACENTOS.map((o) => <button key={o} class={'opcion' + (descartadas.includes(o) ? ' descartada' : '')} disabled={descartadas.includes(o)} onClick={() => eligeAcento(o)}>{capital(o)}</button>)}</div>
        </>
      )}
      {paso === 'cuenta' && (
        <>
          <p class="enunciado-pal">3. ¿Cuántas sílabas métricas tiene? (Sinalefas juntas y la regla: {ACENTO_TXT[m.acento]}.)</p>
          <div class="fila-campos">
            <input class="campo-num" inputMode="numeric" value={num} onInput={(e) => setNum((e.target as HTMLInputElement).value)} onKeyDown={(e) => e.key === 'Enter' && compruebaCuenta()} aria-label="Sílabas métricas" />
            <button class="principal" onClick={compruebaCuenta}>Comprobar</button>
          </div>
        </>
      )}
      {paso === 'nombre' && (
        <>
          <p class="enunciado-pal">4. Un verso de {v.medida} sílabas se llama…</p>
          <div class="opciones">{nombres.map((o) => <button key={o} class={'opcion' + (descartadas.includes(o) ? ' descartada' : '')} disabled={descartadas.includes(o)} onClick={() => eligeNombre(o)}>{o}</button>)}</div>
        </>
      )}
      {paso === 'arte' && (
        <>
          <p class="enunciado-pal">5. ¿Es de arte menor o de arte mayor?</p>
          <div class="opciones">{['Arte menor', 'Arte mayor'].map((o) => <button key={o} class={'opcion' + (descartadas.includes(o) ? ' descartada' : '')} disabled={descartadas.includes(o)} onClick={() => eligeArte(o)}>{o}</button>)}</div>
        </>
      )}
      {F.msg && <p class={'mensaje ' + F.msg.clase} role="status">{F.msg.texto}</p>}
      {paso === 'fin' && (
        <div class="tarea">
          <Silabas m={m} juntas marcaUltima />
          <Cuenta m={m} />
          <p class="suave">{arte(v.medida)}: se marca con letra {v.medida <= 8 ? 'minúscula' : 'mayúscula'}.</p>
          <button class="principal" autoFocus onClick={() => { apuntaHecho({ modulo: MODULO_LIT, problema: id, tipo: 'hecho', fallos: F.fallos, datos: { modo: 'medir' } }); alAcabar(F.fallos) }}>Siguiente</button>
        </div>
      )}
    </div>
  )
}

// ======================= 2. rima =======================
const RIMAS = ['Consonante', 'Asonante', 'No riman']
function RimaItem({ a, b, alAcabar }: { a: string; b: string; alAcabar: (f: number) => void }) {
  const r = rimaEntre(a, b)
  const bien = r === 'consonante' ? 'Consonante' : r === 'asonante' ? 'Asonante' : 'No riman'
  const fa = finalDeRima(a), fb = finalDeRima(b)
  const porque = r === 'consonante' ? `desde la última vocal acentuada quedan «-${fa.todo}» y «-${fb.todo}»: coinciden vocales y consonantes.`
    : r === 'asonante' ? `desde la última vocal acentuada quedan «-${fa.todo}» y «-${fb.todo}»: coinciden solo las vocales (${fa.vocales.split('').join('-')}).`
      : `desde la última vocal acentuada quedan «-${fa.todo}» y «-${fb.todo}»: no coinciden ni las vocales.`
  return (
    <Pasos id={`rima-${a}-${b}`} modo="rima" alAcabar={alAcabar} pasos={[{
      enunciado: <><p>¿Qué rima hay entre estas dos palabras?</p><div class="op palabra-grande">{a} · {b}</div></>,
      opciones: RIMAS, bien, tipo: 'rima',
      explica: (o) => (o === bien ? `Sí: ${porque}` : `No: ${porque}`),
    }]} />
  )
}

// ======================= 3. estrofas =======================
function EstrofaItem({ id, alAcabar }: { id: string; alAcabar: (f: number) => void }) {
  const e = ESTROFAS.find((x) => x.id === id)!
  const es = esquema(e.versos).join(' ')
  return (
    <Pasos id={'estrofa-' + id} modo="estrofas" alAcabar={alAcabar}
      cabecera={<><p class="enunciado-pal">Al lado de cada verso tienes sus sílabas. Busca qué versos riman y di qué estrofa es.</p><div class="pizarra-mini"><EstrofaVista versos={e.versos} letras={false} autor={e.autor} /></div></>}
      pasos={[{
        enunciado: <p>¿Qué es?</p>, opciones: NOMBRES_ESTROFA, bien: e.nombre, tipo: 'estrofa',
        explica: (o) => (o === e.nombre ? `Sí: ${es} → ${FORMA_ESTROFA[e.nombre].es}.` : `${o} es ${FORMA_ESTROFA[o as NombreEstrofa].esquema}: ${FORMA_ESTROFA[o as NombreEstrofa].es}. Mira cuántos versos hay, si son de arte mayor o menor y cuáles riman.`),
      }]} />
  )
}
function EsquemaItem({ nombre, alAcabar }: { nombre: NombreEstrofa; alAcabar: (f: number) => void }) {
  const f = FORMA_ESTROFA[nombre]
  const esq = f.esquema
  return (
    <Pasos id={'esquema-' + nombre} modo="estrofas" alAcabar={alAcabar} pasos={[{
      enunciado: <><p>¿Qué estrofa tiene este esquema?</p><div class="op palabra-grande">{esq}</div></>,
      opciones: NOMBRES_ESTROFA.filter((x) => x !== 'Romance'), bien: nombre, tipo: 'estrofa',
      explica: (o) => (o === nombre ? `Sí: ${f.es}.` : `${o} es ${FORMA_ESTROFA[o as NombreEstrofa].esquema}. Fíjate en las mayúsculas (arte mayor) y minúsculas (arte menor).`),
    }]} />
  )
}

// ======================= 4. géneros =======================
function GeneroItem({ i, alAcabar }: { i: number; alAcabar: (f: number) => void }) {
  const o = OBRAS[i]
  const pasos: Paso[] = [{
    enunciado: <><p>¿A qué género pertenece?</p><blockquote class="definicion">{o.texto}</blockquote></>,
    opciones: GENEROS, bien: o.genero, tipo: 'genero',
    explica: (x) => (x === o.genero ? `Sí: ${QUE_ES_GENERO[o.genero]}.` : `${x}: ${QUE_ES_GENERO[x as Genero]}.`),
  }]
  if (o.sub) pasos.push({
    enunciado: <p>¿Y qué subgénero?</p>,
    opciones: SUBGENEROS[o.genero], bien: o.sub, tipo: 'subgenero',
    explica: (x) => (x === o.sub ? `Sí: ${QUE_ES_SUBGENERO[o.sub!]}.` : `${x}: ${QUE_ES_SUBGENERO[x]}.`),
  })
  return <Pasos id={'genero-' + i} modo="generos" pasos={pasos} alAcabar={alAcabar} />
}

// ======================= 5. figuras =======================
function FiguraItem({ i, alAcabar }: { i: number; alAcabar: (f: number) => void }) {
  const e = EJEMPLOS_FIGURA[i]
  const f = FIGURAS.find((x) => x.nombre === e.figura)!
  const opciones = useMemo(() => mezcla([e.figura, ...mezcla(FIGURAS.filter((x) => x.nombre !== e.figura && !(e.evita ?? []).includes(x.nombre))).slice(0, 3).map((x) => x.nombre)]), [i])
  return (
    <Pasos id={'figura-' + i} modo="figuras" alAcabar={alAcabar} pasos={[{
      enunciado: <><p>¿Qué figura literaria hay aquí?</p><blockquote class="definicion">{e.texto.split(' / ').map((l, k) => <div key={k}>{l}</div>)}{e.autor && <div class="suave">{e.autor}</div>}</blockquote></>,
      opciones, bien: e.figura, tipo: 'figura',
      explica: (o) => (o === e.figura ? `Sí: ${f.es}.` : `${o}: ${FIGURAS.find((x) => x.nombre === o)!.es}. Aquí no es eso.`),
    }]} />
  )
}

// ======================= 6. conceptos =======================
function ConceptoItem({ que, alAcabar }: { que: string; alAcabar: (f: number) => void }) {
  const d = CONCEPTOS.find((x) => x.que === que)!
  const opciones = useMemo(() => mezcla([d.que, ...mezcla(CONCEPTOS.filter((x) => x.que !== que)).slice(0, 3).map((x) => x.que)]), [que])
  return (
    <Pasos id={'concepto-' + que} modo="conceptos" alAcabar={alAcabar} pasos={[{
      enunciado: <><p>¿De qué habla esta definición?</p><blockquote class="definicion">{d.es}</blockquote></>,
      opciones, bien: d.que, tipo: 'concepto',
      explica: (o) => (o === d.que ? 'Eso es.' : `No. ${o}: ${CONCEPTOS.find((x) => x.que === o)!.es}`),
    }]} />
  )
}

// ======================= tandas y menú =======================
type Modo = 'medir' | 'rima' | 'estrofas' | 'generos' | 'figuras' | 'conceptos'
export const MODOS_LIT: { id: Modo; titulo: string; texto: string }[] = [
  { id: 'medir', titulo: '1. Medir versos', texto: 'Paso a paso: sinalefas, última palabra, sílabas, nombre del verso y arte. Seis versos.' },
  { id: 'rima', titulo: '2. Rima', texto: 'Consonante, asonante o no riman. Diez parejas.' },
  { id: 'estrofas', titulo: '3. Estrofas', texto: 'Reconoce la estrofa por sus versos y por su esquema. Ocho.' },
  { id: 'generos', titulo: '4. Géneros y subgéneros', texto: 'Lírica, épica o dramática, y cuál de sus subgéneros. Ocho.' },
  { id: 'figuras', titulo: '5. Figuras literarias', texto: '¿Qué figura hay en cada ejemplo? Diez.' },
  { id: 'conceptos', titulo: '6. Las definiciones', texto: 'Prosa, verso, licencias, rima, soneto, romance… Ocho.' },
]

type Item =
  | { k: 'medir'; t: string } | { k: 'rima'; a: string; b: string } | { k: 'estrofa'; id: string } | { k: 'esquema'; n: NombreEstrofa }
  | { k: 'genero'; i: number } | { k: 'figura'; i: number } | { k: 'concepto'; q: string }

function nuevaTanda(modo: Modo): Item[] {
  if (modo === 'medir') {
    // de cada clase: con sinalefa, acabado en aguda, en esdrújula, y de arte mayor
    const ms = VERSOS.map((v) => ({ v, m: mide(v.texto) }))
    const elegidos: string[] = []
    const toma = (f: (x: (typeof ms)[number]) => boolean, n: number) => {
      for (const x of mezcla(ms.filter((y) => f(y) && !elegidos.includes(y.v.texto))).slice(0, n)) elegidos.push(x.v.texto)
    }
    toma((x) => x.m.acento === 'aguda', 2); toma((x) => x.m.acento === 'esdrújula', 1); toma((x) => x.m.sinalefas.length > 0, 1)
    toma((x) => x.v.medida > 8, 1); toma(() => true, 6 - elegidos.length)
    return mezcla(elegidos).map((t) => ({ k: 'medir', t }))
  }
  if (modo === 'rima') {
    const de = (r: string, n: number) => mezcla(PARES_RIMA.filter((p) => p.rima === r)).slice(0, n)
    return mezcla([...de('consonante', 4), ...de('asonante', 4), ...de('ninguna', 2)]).map((p) => ({ k: 'rima', a: p.a, b: p.b }))
  }
  if (modo === 'estrofas') {
    const est = mezcla(ESTROFAS).slice(0, 5).map((e): Item => ({ k: 'estrofa', id: e.id }))
    const esq = mezcla(NOMBRES_ESTROFA.filter((n) => n !== 'Romance' && n !== 'Pareado')).slice(0, 3).map((n): Item => ({ k: 'esquema', n }))
    return [...est, ...esq]
  }
  if (modo === 'generos') {
    const conSub = mezcla(OBRAS.map((o, i) => ({ o, i })).filter((x) => x.o.sub))
    const sin = mezcla(OBRAS.map((o, i) => ({ o, i })).filter((x) => !x.o.sub))
    return mezcla([...sin.slice(0, 1), ...conSub.slice(0, 7)]).map((x) => ({ k: 'genero', i: x.i }))
  }
  if (modo === 'figuras') {
    // una de cada figura distinta
    const porFig = mezcla(FIGURAS).slice(0, 10).map((f) => mezcla(EJEMPLOS_FIGURA.map((e, i) => ({ e, i })).filter((x) => x.e.figura === f.nombre))[0].i)
    return porFig.map((i) => ({ k: 'figura', i }))
  }
  return mezcla(CONCEPTOS).slice(0, 8).map((c) => ({ k: 'concepto', q: c.que }))
}

const idItem = (it: Item) => it.k + '-' + ('t' in it ? it.t : 'a' in it ? it.a + '-' + it.b : 'id' in it ? it.id : 'n' in it ? it.n : 'i' in it ? it.i : it.q)

function TandaLit({ modo, volver }: { modo: Modo; volver: () => void }) {
  return (
    <Tanda clave={'literatura/' + modo} nueva={() => nuevaTanda(modo)} idDe={idItem} volver={volver}
      pinta={(it, sigue) => it.k === 'medir' ? <Medir texto={it.t} alAcabar={sigue} />
        : it.k === 'rima' ? <RimaItem a={it.a} b={it.b} alAcabar={sigue} />
          : it.k === 'estrofa' ? <EstrofaItem id={it.id} alAcabar={sigue} />
            : it.k === 'esquema' ? <EsquemaItem nombre={it.n} alAcabar={sigue} />
              : it.k === 'genero' ? <GeneroItem i={it.i} alAcabar={sigue} />
                : it.k === 'figura' ? <FiguraItem i={it.i} alAcabar={sigue} />
                  : <ConceptoItem que={it.q} alAcabar={sigue} />} />
  )
}

export function Literatura({ sub }: { sub?: string }) {
  const ir = (r: string) => { location.hash = '/' + r }
  if (sub === 'explicacion') return <><h2>La literatura, paso a paso</h2><ExplicacionLit /></>
  const m = MODOS_LIT.find((x) => x.id === sub)
  if (m) return <><h2>{m.titulo.replace(/^\d\. /, '')}</h2><TandaLit key={m.id} modo={m.id} volver={() => ir('lengua/literatura')} /></>
  return (
    <div>
      <h2>Qué es la literatura</h2>
      <p class="suave">Literatura 1 de tu libro: lo que entra en la recuperación.</p>
      <a class="tarjeta modulo" href="#/lengua/literatura/explicacion">
        <span class="nombre">▶ Ver la explicación</span>
        <span class="suave">Qué es la literatura, cómo se miden los versos, la rima y las estrofas, los géneros y las figuras literarias. Con voz.</span>
      </a>
      <h3>Practicar</h3>
      {MODOS_LIT.map((x) => (
        <a class="tarjeta modulo" href={`#/lengua/literatura/${x.id}`} key={x.id}>
          <span class="nombre">{x.titulo}</span>
          <span class="suave">{x.texto}</span>
        </a>
      ))}
    </div>
  )
}
