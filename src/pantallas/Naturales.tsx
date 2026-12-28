// Números naturales (recuperación de la 1.ª evaluación): explicación con voz y prácticas.
// Como en su clase: se reescribe la expresión entera en cada línea y el resultado va en un recuadro.
// Lo que hay que mirar en cada momento va resaltado en amarillo (lo pidió el usuario).
import { Fragment } from 'preact'
import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { TarjetaHechos } from '../componentes/HojaGuardada'
import { Tanda, useApuntaHecho } from '../componentes/Tanda'
import { Reproductor, type EscenaR } from '../componentes/Reproductor'
import guion from '../contenido/explicacion-naturales.json'
import { COMBINADAS, MISMA_BASE, POTENCIAS, PROBLEMAS_NAT, RAICES, type ItemPot, type ProblemaNat } from '../contenido/naturales'
import {
  type Fallo, type Nodo, type TipoNat, aplica, aplicaSignos, busca, esSignos, signoQueQueda, compruebaCuenta, idsDe, lee, posibles, resuelve, resultadoDe, sePuede, sup, texto, trozos,
} from '../lib/combinadas'
import { idPot, tablaNat, textoPot } from '../lib/hechos'
import { type FalloHoja, type PasoHoja, datosHoja, lineaDe, nuevaHoja } from '../lib/hoja'
import { type Evento, apunta, leeRegistro } from '../lib/registro'

export const MODULO_NAT = 'naturales'
type Msg = { clase: 'mal' | 'bien' | 'nota'; texto: string } | null
/** Número escrito por ella: admite «−» o «-» delante y el punto de los miles. */
export const num = (s: string) => {
  const t = s.trim().replace(/^[−-]\s*/, '-')
  return /^-?\d[\d.]*$/.test(t) ? Number(t.replace(/\./g, '')) : NaN
}
/** 1.200 / −5 (con el signo menos de verdad) */
export const fmt = (n: number) => n.toLocaleString('es-ES').replace('-', '−')
export const mezcla = <T,>(xs: T[]) => [...xs].sort(() => Math.random() - 0.5)
/** «3·40−120:3» como se escribe a mano, con espacios alrededor de + y − */
export const bonita = (s: string) => texto(lee(s))

// ======================= explicación =======================
const ORDEN = [
  'Paréntesis y corchetes, de dentro afuera',
  'Potencias y raíces',
  'Multiplicaciones y divisiones, de izquierda a derecha',
  'Sumas y restas, de izquierda a derecha',
]

export type Vista =
  | { tipo: 'lineas'; lineas: string[]; nota?: string; orden?: number }
  | { tipo: 'orden' }
  | { tipo: 'problema'; p: string; pasos: number; datos?: boolean; solucion?: boolean }
type Escena = EscenaR & { vista: Vista }

/** Dibuja una línea escrita con ⟦…⟧ (resaltado en amarillo), ^n o ^(…) (exponente) y □ (recuadro hasta el final). */
export function LineaMarcada({ s }: { s: string }) {
  const piezas: { t: string; sup: boolean; marca: boolean; caja: boolean }[] = []
  let marca = false, caja = false, supPend = false
  const pon = (t: string, esSup: boolean) => piezas.push({ t, sup: esSup, marca, caja })
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (c === '⟦') { marca = true; continue }
    if (c === '⟧') { marca = false; continue }
    if (c === '□') { caja = true; continue }
    if (c === '^') { supPend = true; continue }
    if (supPend) {
      if (c === '(') { const j = s.indexOf(')', i); pon(s.slice(i + 1, j), true); i = j }
      else { let j = i; while (j < s.length && /\d/.test(s[j])) j++; pon(s.slice(i, j), true); i = j - 1 }
      supPend = false
      continue
    }
    pon(c, false)
  }
  // agrupa lo que va dentro de la caja
  const fuera = piezas.filter((p) => !p.caja)
  const dentro = piezas.filter((p) => p.caja)
  const dibuja = (ps: typeof piezas) => ps.map((p, k) => p.sup
    ? <sup key={k} class={p.marca ? 'amarillo' : ''}>{p.t}</sup>
    : <span key={k} class={p.marca ? 'amarillo' : ''}>{p.t}</span>)
  return <>{dibuja(fuera)}{dentro.length > 0 && <span class="recuadro">{dibuja(dentro)}</span>}</>
}

export function PanelOrden({ marca }: { marca?: number }) {
  return (
    <ol class="orden-ops">
      {ORDEN.map((o, i) => <li key={o} class={marca === i ? 'amarillo' : marca !== undefined ? 'apagado-f' : ''}>{o}</li>)}
    </ol>
  )
}

export function TablaProblema({ pb, pasos, datos, solucion, ultimoMarcado = true }: { pb: ProblemaNat; pasos: number; datos?: boolean; solucion?: boolean; ultimoMarcado?: boolean }) {
  return (
    <table class="dos-tres">
      <thead><tr><th>Datos</th><th>Operación</th><th>Solución</th></tr></thead>
      <tbody><tr>
        <td>{datos && pb.datos.map((d) => <div key={d}>{d}</div>)}</td>
        <td>{pb.pasos.slice(0, pasos).map((p, i) => (
          <div key={i} class={'op-problema' + (ultimoMarcado && i === pasos - 1 && !solucion ? ' amarillo' : '')}>{bonita(p.cuenta)} = {fmt(p.resultado)} {p.unidad}</div>
        ))}</td>
        <td>{solucion && pb.soluciones.map((x) => <div key={x.texto} class="amarillo">{fmt(x.respuesta)} {x.unidad}</div>)}</td>
      </tr></tbody>
    </table>
  )
}

export function VistaNat({ v, problemas = PROBLEMAS_NAT }: { v: Vista; problemas?: ProblemaNat[] }) {
  if (v.tipo === 'orden') return <div class="pizarra"><PanelOrden /></div>
  if (v.tipo === 'problema') {
    const pb = problemas.find((x) => x.id === v.p)!
    return (
      <div class="pizarra izquierda">
        <p class="enunciado-problema">{pb.texto}</p>
        <TablaProblema pb={pb} pasos={v.pasos} datos={v.datos} solucion={v.solucion} />
      </div>
    )
  }
  return (
    <div class="pizarra">
      <div class="lineas-nat">
        {v.lineas.map((l, i) => (
          <div key={i + l} class={'op linea-nat' + (i === v.lineas.length - 1 ? ' actual' : ' pasada')}><LineaMarcada s={l} /></div>
        ))}
      </div>
      {v.nota && <div class="nota-ojo">{v.nota}</div>}
      {v.orden !== undefined && <PanelOrden marca={v.orden} />}
    </div>
  )
}

export function ExplicacionNat() {
  return <Reproductor ejemplos={(guion as { ejemplos: { id: string; titulo: string; escenas: Escena[] }[] }).ejemplos} carpeta="naturales" vista={(e) => <VistaNat v={e.vista} />} />
}

// ======================= utilidades de práctica =======================
/** Con «negativos», un botón ± al lado (en el móvil el teclado de números no trae el menos). */
export function Campo({ valor, set, alEnviar, etiqueta, ancho = 5, foco = true, desactivado = false, negativos = false }: {
  valor: string; set: (s: string) => void; alEnviar: () => void; etiqueta: string; ancho?: number; foco?: boolean; desactivado?: boolean; negativos?: boolean
}) {
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => { if (foco) ref.current?.focus() }, [foco])
  const cambia = () => { set(/^\s*[−-]/.test(valor) ? valor.replace(/^\s*[−-]\s*/, '') : '−' + valor); ref.current?.focus() }
  return (
    <>
      {negativos && !desactivado && <button type="button" class="mas-menos" onClick={cambia} title="Cambiar el signo">±</button>}
      <input ref={ref} class="campo" inputMode={negativos ? 'text' : 'numeric'} autoComplete="off" aria-label={etiqueta} size={ancho} value={valor} disabled={desactivado}
        onInput={(e) => set((e.target as HTMLInputElement).value)} onKeyDown={(e) => { if (e.key === 'Enter') alEnviar() }} />
    </>
  )
}

/** Primer fallo: aviso. Segundo en el mismo paso: se le da la respuesta (revela) y sigue. */
export function useFallos(id: string, modulo = MODULO_NAT) {
  const [fallos, setFallos] = useState(0)
  const [intentos, setIntentos] = useState(0)
  const [msg, setMsg] = useState<Msg>(null)
  const [H] = useState(nuevaHoja) // sus pasos, para guardarlos al terminar
  const falla = (f: { tipo: Evento['tipo']; texto: string }, revela: () => void, revelado: string, puso: string) => {
    apunta({ modulo, problema: id, tipo: f.tipo })
    H.falla(puso, f.texto)
    setFallos((k) => k + 1)
    if (intentos >= 1) { setMsg({ clase: 'mal', texto: `${f.texto} ${revelado}`.trim() }); setIntentos(0); revela() }
    else { setIntentos(1); setMsg({ clase: 'mal', texto: f.texto }) }
  }
  const acierta = (m: Msg = null) => { setIntentos(0); setMsg(m) }
  return { fallos, intentos, msg, setMsg, falla, acierta, H }
}

// ======================= operaciones combinadas paso a paso =======================
interface Linea { arbol: Nodo; nuevo?: number }
const QUE_OP: Record<string, string> = { '+': 'la suma', '−': 'la resta', '·': 'la multiplicación', ':': 'la división' }
/** Cómo se llama la operación que ha tocado (para apuntar un fallo de orden). */
export const opDe = (n: Nodo) => (n.k === 'op' ? QUE_OP[n.op] : n.k === 'pot' ? 'la potencia' : 'la raíz')

function DibujaLinea({ arbol, marcados, tocar, pista }: { arbol: Nodo; marcados?: Set<number>; tocar?: (id: number) => void; pista?: number }) {
  const ts = trozos(arbol)
  // los paréntesis no llevan id: se resaltan si lo de dentro está resaltado y es la operación elegida
  return (
    <>
      {ts.map((x, k) => {
        const marcado = x.id !== undefined && marcados?.has(x.id)
        const cls = (marcado ? 'amarillo' : '') + (pista !== undefined && x.id === pista ? ' amarillo pista' : '')
        const t = x.sup ? sup(Number(x.t)) : x.t
        if (x.op && tocar) {
          return <button key={k} class={'toca-op' + (x.sup ? ' exp' : '') + (cls ? ' ' + cls : '')} onClick={() => tocar(x.id!)} aria-label={`Hacer ${t.trim()}`}>{x.sup ? <sup>{x.t}</sup> : t.trim()}</button>
        }
        return x.sup ? <sup key={k} class={cls}>{x.t}</sup> : <span key={k} class={cls}>{t}</span>
      })}
    </>
  )
}

export function PasoCombinada({ c, alAcabar, modo, modulo = MODULO_NAT }: { c: { id: string; expr: string }; alAcabar: (f: number) => void; modo: string; modulo?: string }) {
  const apuntaHecho = useApuntaHecho()
  const inicial = useMemo(() => lee(c.expr), [c.expr])
  const [lineas, setLineas] = useState<Linea[]>([{ arbol: inicial }])
  const [elegido, setElegido] = useState<number | null>(null)
  const [v, setV] = useState('')
  const [pista, setPista] = useState<number | undefined>()
  const [fallosOrden, setFallosOrden] = useState(0)
  const F = useFallos(c.id, modulo)
  useState(() => F.H.pon({ k: 'l', t: texto(inicial) }))
  const guardaLinea = (arbol: Nodo, nuevo: number) => F.H.pon(arbol.k === 'num' ? { k: 'f', t: fmt(arbol.v) } : { k: 'l', t: lineaDe(arbol, nuevo) })
  const negativos = modulo !== MODULO_NAT
  const actual = lineas[lineas.length - 1].arbol
  const terminado = actual.k === 'num'

  const toca = (id: number) => {
    if (elegido !== null) { setElegido(null); setV('') }
    const r = sePuede(actual, id)
    if (r.ok) { setElegido(id); setPista(undefined); setFallosOrden(0); F.acierta(null); return }
    apunta({ modulo, problema: c.id, tipo: r.fallo.tipo })
    F.H.falla(`Hacer primero ${opDe(busca(actual, id)!)}`, r.fallo.texto)
    F.setMsg({ clase: 'mal', texto: r.fallo.texto + (fallosOrden >= 1 ? ' Toca la que está en amarillo.' : '') })
    if (fallosOrden >= 1) setPista((posibles(actual).find(esSignos) ?? posibles(actual)[0])?.id)
    setFallosOrden((k) => k + 1)
  }
  const sigueSignos = () => {
    const { arbol, nuevoId } = aplicaSignos(actual, elegido!)
    guardaLinea(arbol, nuevoId)
    setLineas([...lineas, { arbol, nuevo: nuevoId }])
    setElegido(null); setV('')
  }
  const eligeSigno = (sg: '+' | '−') => {
    const n = busca(actual, elegido!)!
    const bien = signoQueQueda(n)
    if (sg === bien) { F.acierta(null); sigueSignos(); return }
    const fuera = (n as { op: string }).op, dentro = (n as { b: { v: number } }).b.v < 0 ? '−' : '+'
    F.falla({ tipo: 'dobles_signos', texto: `${fuera} y ${dentro}: ${fuera === dentro ? 'signos iguales dan +' : 'signos distintos dan −'}.` }, sigueSignos, '', sg)
  }
  const sigue = (valor: number) => {
    const { arbol, nuevoId } = aplica(actual, elegido!, valor)
    guardaLinea(arbol, nuevoId)
    setLineas([...lineas, { arbol, nuevo: nuevoId }])
    setElegido(null); setV('')
  }
  const comprueba = () => {
    const n = busca(actual, elegido!)!
    const x = num(v)
    if (isNaN(x)) { F.setMsg({ clase: 'nota', texto: 'Escribe el resultado con un número.' }); return }
    const r = compruebaCuenta(n, x)
    if (r.ok) { F.acierta(null); sigue(x) }
    else F.falla(r.fallo, () => sigue(resultadoDe(n)), `Es ${fmt(resultadoDe(n))}.`, `${texto(n)} = ${fmt(x)}`)
  }
  const fallosTotal = F.fallos + 0
  const termina = () => { apuntaHecho({ modulo, problema: c.id, tipo: 'hecho', fallos: fallosTotal, datos: { modo, ...datosHoja(texto(inicial), F.H.pasos) } }); alAcabar(fallosTotal) }
  const nElegido = elegido !== null ? busca(actual, elegido) : null

  return (
    <div class="paso-nat">
      <div class="cuaderno-nat">
        {lineas.slice(0, -1).map((l, i) => (
          <div key={i} class="op linea-nat pasada"><DibujaLinea arbol={l.arbol} marcados={l.nuevo !== undefined ? new Set([l.nuevo]) : undefined} /></div>
        ))}
        <div class="op linea-nat actual">
          {terminado
            ? <span class="recuadro amarillo">{fmt((actual as { v: number }).v)}</span>
            : <DibujaLinea arbol={actual} tocar={toca} pista={pista}
              marcados={new Set([...(nElegido ? (esSignos(nElegido) ? [nElegido.id, (nElegido as { b: Nodo }).b.id] : idsDe(nElegido)) : []), ...(lineas[lineas.length - 1].nuevo !== undefined && !nElegido ? [lineas[lineas.length - 1].nuevo!] : [])])} />}
        </div>
      </div>
      {!terminado && elegido === null && (
        <div class="tarea">
          <p>¿Qué operación va primero? <strong>Tócala</strong> (el signo, el exponente o la raíz).{negativos && ' Si hay dos signos seguidos, como − (−7), toca el de fuera para juntarlos.'}</p>
          <PanelOrden />
        </div>
      )}
      {nElegido && esSignos(nElegido) && (
        <div class="tarea">
          <p>Junta los dos signos en uno:</p>
          <div class="fila-campos">
            <span class="op"><span class="amarillo">{(nElegido as { op: string }).op} {trozos((nElegido as { b: Nodo }).b, false)[0].t}</span> →</span>
            {(['+', '−'] as const).map((sg) => <button key={sg} class="op-boton" onClick={() => eligeSigno(sg)}>{sg} {Math.abs((nElegido as { b: { v: number } }).b.v)}</button>)}
            <button onClick={() => { setElegido(null); setV('') }}>Elegir otra</button>
          </div>
        </div>
      )}
      {nElegido && !esSignos(nElegido) && (
        <div class="tarea">
          <div class="fila-campos">
            <span class="op"><span class="amarillo">{texto(nElegido)}</span> =</span>
            <Campo valor={v} set={setV} alEnviar={comprueba} etiqueta="Resultado" ancho={6} negativos={negativos} />
            <button class="principal" onClick={comprueba}>Comprobar</button>
            <button onClick={() => { setElegido(null); setV('') }}>Elegir otra</button>
          </div>
        </div>
      )}
      {F.msg && <p class={'mensaje ' + F.msg.clase} role="status">{F.msg.texto}</p>}
      {terminado && (
        <div class="tarea">
          <p class="mensaje bien">Resultado: {fmt((actual as { v: number }).v)}</p>
          <button class="principal" autoFocus onClick={termina}>Siguiente</button>
        </div>
      )}
    </div>
  )
}

/** Sin ayudas: lo hace en el cuaderno y escribe el resultado. */
export function SinAyudaComb({ c, alAcabar, modulo = MODULO_NAT }: { c: { id: string; expr: string }; alAcabar: (f: number) => void; modulo?: string }) {
  const apuntaHecho = useApuntaHecho()
  const sol = useMemo(() => resuelve(c.expr, true), [c.expr])
  const [v, setV] = useState('')
  const [hecho, setHecho] = useState<null | boolean>(null)
  const comprueba = () => {
    const x = num(v)
    if (isNaN(x)) return
    const ok = x === sol.valor
    if (!ok) apunta({ modulo, problema: c.id, tipo: 'sin_ayuda', datos: { puso: x } })
    setHecho(ok)
  }
  const pasos = (): PasoHoja[] => [...sol.lineas.slice(0, -1).map((t): PasoHoja => ({ k: 'l', t })), { k: 'f', t: fmt(sol.valor), ...(hecho ? {} : { x: [[fmt(num(v)), '']] as FalloHoja[] }) }]
  return (
    <div class="paso-nat">
      <div class="op linea-nat actual">{bonita(c.expr)}</div>
      <p class="suave">Hazlo en tu cuaderno, línea a línea, y escribe aquí el resultado.</p>
      <div class="fila-campos">
        <span class="op">=</span>
        <Campo valor={v} set={setV} alEnviar={comprueba} etiqueta="Resultado" ancho={6} desactivado={hecho !== null} negativos={modulo !== MODULO_NAT} />
        {hecho === null && <button class="principal" onClick={comprueba}>Comprobar</button>}
      </div>
      {hecho !== null && (
        <div class="tarea">
          <p class={'mensaje ' + (hecho ? 'bien' : 'mal')}>{hecho ? '¡Bien!' : `El resultado es ${fmt(sol.valor)}. Compara con tu cuaderno para ver en qué línea cambia:`}</p>
          {!hecho && <div class="cuaderno-nat pequena">{sol.lineas.map((l, i) => <div key={i} class="op linea-nat pasada">{l}</div>)}</div>}
          <button class="principal" autoFocus onClick={() => { apuntaHecho({ modulo, problema: c.id, tipo: 'hecho', fallos: hecho ? 0 : 1, datos: { modo: 'sin-ayuda', ...datosHoja(bonita(c.expr), pasos()) } }); alAcabar(hecho ? 0 : 1) }}>Siguiente</button>
        </div>
      )}
    </div>
  )
}

// ======================= potencias y raíces =======================
function ExpPot({ base, exp }: { base: number; exp: number }) { return <>{base}{exp !== 1 && <sup>{exp}</sup>}</> }

export function UnaPotencia({ it, alAcabar }: { it: ItemPot; alAcabar: (f: number) => void }) {
  const apuntaHecho = useApuntaHecho()
  const id = idPot(it)
  const F = useFallos(id)
  const [v, setV] = useState('')
  const [fin, setFin] = useState(false)
  const nodo = it.tipo === 'pot' ? lee(`${it.base}^${it.exp}`) : it.tipo === 'raiz' ? lee(`√${it.n}`) : null
  const bien = nodo ? resultadoDe(nodo) : it.tipo === 'producto' ? it.exps.reduce((a, b) => a + b, 0) : it.tipo === 'cociente' ? it.a - it.b : 0
  const muestra = it.tipo === 'pot' ? <ExpPot base={it.base} exp={it.exp} /> : it.tipo === 'raiz' ? <>√{it.n}</>
    : it.tipo === 'producto' ? <>{it.exps.map((e, k) => <Fragment key={k}>{k > 0 && '·'}<ExpPot base={it.base} exp={e} /></Fragment>)}</>
      : <><ExpPot base={it.base} exp={it.a} /> : <ExpPot base={it.base} exp={it.b} /></>
  const comprueba = () => {
    const x = num(v)
    if (isNaN(x)) { F.setMsg({ clase: 'nota', texto: 'Escribe un número.' }); return }
    if (x === bien) {
      F.acierta({ clase: 'bien', texto: it.tipo === 'producto' ? `Se suman: ${it.exps.join(' + ')} = ${bien}` : it.tipo === 'cociente' ? `Se restan: ${it.a} − ${it.b} = ${bien}` : '¡Bien!' })
      setFin(true); return
    }
    let f: Fallo
    if (nodo) f = (compruebaCuenta(nodo, x) as { fallo: Fallo }).fallo
    else if (it.tipo === 'producto') {
      const prod = it.exps.reduce((a, b) => a * b, 1)
      f = { tipo: x === prod ? 'misma_base_producto' : 'misma_base_otro', texto: `Al multiplicar potencias de la misma base, la base se queda igual y los exponentes se SUMAN${it.exps.includes(1) ? ' (el que no lleva exponente tiene un 1)' : ''}.` }
    } else {
      const c = it as { a: number; b: number }
      const tipo: TipoNat = c.a / c.b === x ? 'misma_base_cociente_divide' : c.a + c.b === x ? 'misma_base_cociente_suma' : 'misma_base_otro'
      f = { tipo, texto: tipo === 'misma_base_cociente_divide' ? 'Los exponentes no se dividen: al dividir potencias de la misma base, se RESTAN.' : tipo === 'misma_base_cociente_suma' ? 'Al dividir no se suman: los exponentes se RESTAN.' : `Al dividir potencias de la misma base, los exponentes se restan${c.b === 1 ? ' (el que no lleva exponente tiene un 1)' : ''}.` }
    }
    F.falla(f, () => setFin(true), `Es ${bien}.`, conBase(x))
  }
  const conBase = (x: number) => (nodo ? fmt(x) : `${it.tipo === 'producto' || it.tipo === 'cociente' ? it.base : ''}${sup(x)}`)
  const siguiente = () => {
    F.H.pon({ k: 'l', t: `${textoPot(it)} = ⟦${conBase(bien)}⟧` })
    apuntaHecho({ modulo: MODULO_NAT, problema: id, tipo: 'hecho', fallos: F.fallos, datos: { modo: nodo ? 'potencias' : 'misma-base', ...datosHoja(textoPot(it), F.H.pasos) } })
    alAcabar(F.fallos)
  }
  return (
    <div class="paso-nat">
      <div class="fila-campos">
        <span class="op">{muestra} =</span>
        {it.tipo === 'producto' || it.tipo === 'cociente'
          ? <span class="op">{it.base}<span class="exp-campo"><Campo valor={v} set={setV} alEnviar={comprueba} etiqueta="Exponente" ancho={2} desactivado={fin} /></span></span>
          : <Campo valor={v} set={setV} alEnviar={comprueba} etiqueta="Resultado" ancho={5} desactivado={fin} />}
        {!fin && <button class="principal" onClick={comprueba}>Comprobar</button>}
      </div>
      {(it.tipo === 'producto' || it.tipo === 'cociente') && !fin && <p class="suave">Escribe el resultado como una sola potencia: solo falta el exponente.</p>}
      {F.msg && <p class={'mensaje ' + F.msg.clase} role="status">{F.msg.texto}</p>}
      {fin && <button class="principal" autoFocus onClick={siguiente}>Siguiente</button>}
    </div>
  )
}

// ======================= problemas =======================
export function UnProblemaNat({ pb, alAcabar, modulo = MODULO_NAT }: { pb: ProblemaNat; alAcabar: (f: number) => void; modulo?: string }) {
  const apuntaHecho = useApuntaHecho()
  const F = useFallos(pb.id, modulo)
  const [paso, setPaso] = useState(0)
  const [fase, setFase] = useState<'cuenta' | 'resultado' | 'fin'>('cuenta')
  const [v, setV] = useState('')
  const opciones = useMemo(() => pb.pasos.map((p) => mezcla([p.cuenta, ...p.otras])), [pb.id])
  const p = pb.pasos[paso]
  const avanza = () => {
    setV('')
    if (paso + 1 < pb.pasos.length) { setPaso(paso + 1); setFase('cuenta') } else { setPaso(pb.pasos.length); setFase('fin') }
  }
  const elige = (o: string) => {
    if (o === p.cuenta) { F.acierta(null); setFase('resultado'); return }
    F.falla({ tipo: 'problema_operacion', texto: `${bonita(o)} no sirve para esto. Piensa: ${p.pregunta.charAt(0).toLowerCase() + p.pregunta.slice(1)}` }, () => setFase('resultado'), `La cuenta es ${bonita(p.cuenta)}.`, bonita(o))
  }
  const comprueba = () => {
    const x = num(v)
    if (isNaN(x)) { F.setMsg({ clase: 'nota', texto: 'Escribe el resultado con un número.' }); return }
    if (x === p.resultado) { F.acierta({ clase: 'bien', texto: `${bonita(p.cuenta)} = ${fmt(p.resultado)} ${p.unidad}` }); avanza(); return }
    const n = lee(p.cuenta)
    const r = n.k === 'op' && n.a.k === 'num' && n.b.k === 'num' ? compruebaCuenta(n, x) : null
    F.falla({ tipo: 'problema_cuenta', texto: r && !r.ok ? r.fallo.texto : `${bonita(p.cuenta)} no da ${x}.` }, avanza, `Es ${fmt(p.resultado)}.`, `${bonita(p.cuenta)} = ${fmt(x)}`)
  }
  const terminar = () => {
    F.H.pon(tablaNat(pb))
    apuntaHecho({ modulo, problema: pb.id, tipo: 'hecho', fallos: F.fallos, datos: { modo: 'problema', ...datosHoja('Problema', F.H.pasos, pb.texto) } })
    alAcabar(F.fallos)
  }
  return (
    <div class="problema">
      <p class="enunciado-problema">{pb.texto}</p>
      <TablaProblema pb={pb} pasos={paso} datos solucion={fase === 'fin'} />
      {fase === 'cuenta' && (
        <div class="tarea">
          <p><span class="amarillo">{p.pregunta}</span> ¿Qué cuenta hay que hacer?</p>
          <div class="fila-campos">{opciones[paso].map((o) => <button key={o} class="op-boton" onClick={() => elige(o)}>{bonita(o)}</button>)}</div>
        </div>
      )}
      {fase === 'resultado' && (
        <div class="tarea">
          <p>{p.pregunta}</p>
          <div class="fila-campos">
            <span class="op"><span class="amarillo">{bonita(p.cuenta)}</span> =</span>
            <Campo valor={v} set={setV} alEnviar={comprueba} etiqueta="Resultado" ancho={7} negativos={modulo !== MODULO_NAT} />
            <span>{p.unidad}</span>
            <button class="principal" onClick={comprueba}>Comprobar</button>
          </div>
        </div>
      )}
      {F.msg && <p class={'mensaje ' + F.msg.clase} role="status">{F.msg.texto}</p>}
      {fase === 'fin' && (
        <div class="tarea">
          <p class="mensaje bien">Solución: {pb.soluciones.map((s) => `${fmt(s.respuesta)} ${s.unidad}`).join(' · ')}. Vuelve a leer la pregunta: ¿contesta a lo que pide?</p>
          <button class="principal" autoFocus onClick={terminar}>Siguiente</button>
        </div>
      )}
    </div>
  )
}

export function ProblemaSinAyuda({ pb, alAcabar, modulo = MODULO_NAT }: { pb: ProblemaNat; alAcabar: (f: number) => void; modulo?: string }) {
  const apuntaHecho = useApuntaHecho()
  const [vs, setVs] = useState(pb.soluciones.map(() => ''))
  const [hecho, setHecho] = useState<boolean[] | null>(null)
  const comprueba = () => {
    const r = pb.soluciones.map((s, i) => num(vs[i]) === s.respuesta)
    r.forEach((ok) => { if (!ok) apunta({ modulo, problema: pb.id, tipo: 'problema_solucion' }) })
    setHecho(r)
  }
  const fallos = hecho ? hecho.filter((x) => !x).length : 0
  const malas = (): FalloHoja[] => pb.soluciones.flatMap((s, i): FalloHoja[] => (hecho![i] ? [] : [[`${vs[i].trim() || 'nada'} ${s.unidad}`, s.texto]]))
  return (
    <div class="problema">
      <p class="enunciado-problema">{pb.texto}</p>
      <p class="suave">Hazlo en tu cuaderno con la tabla Datos | Operación | Solución y escribe aquí la solución.</p>
      {pb.soluciones.map((s, i) => (
        <div class="fila-campos" key={s.texto} style={{ marginBottom: '8px' }}>
          <span>{s.texto}</span>
          <Campo valor={vs[i]} set={(x) => { const c = [...vs]; c[i] = x; setVs(c) }} alEnviar={comprueba} etiqueta={s.texto} ancho={7} foco={i === 0} desactivado={!!hecho} negativos={modulo !== MODULO_NAT} />
          <span>{s.unidad}</span>
        </div>
      ))}
      {!hecho && <button class="principal" onClick={comprueba}>Comprobar</button>}
      {hecho && (
        <div class="tarea">
          <p class={'mensaje ' + (fallos ? 'mal' : 'bien')}>{fallos ? 'No todo está bien. Así se hace:' : '¡Bien!'}</p>
          {fallos > 0 && <TablaProblema pb={pb} pasos={pb.pasos.length} datos solucion ultimoMarcado={false} />}
          <button class="principal" autoFocus onClick={() => { apuntaHecho({ modulo, problema: pb.id, tipo: 'hecho', fallos, datos: { modo: 'sin-ayuda', ...datosHoja('Problema', [{ ...tablaNat(pb), ...(fallos ? { x: malas() } : {}) }], pb.texto) } }); alAcabar(fallos) }}>Siguiente</button>
        </div>
      )}
    </div>
  )
}

// ======================= tandas y menú =======================
type Modo = 'potencias' | 'misma-base' | 'paso-a-paso' | 'hoja' | 'mas' | 'problemas' | 'sin-ayuda'
export const MODOS_NAT: { id: Modo; titulo: string; texto: string }[] = [
  { id: 'potencias', titulo: '1. Potencias y raíces', texto: 'Diez para calcular: cuadrados, cubos y raíces cuadradas.' },
  { id: 'misma-base', titulo: '2. Potencias de la misma base', texto: 'Multiplicar (se suman los exponentes) y dividir (se restan).' },
  { id: 'paso-a-paso', titulo: '3. Operaciones combinadas, paso a paso', texto: 'Tú eliges qué va primero y haces la cuenta. Tres cada vez.' },
  { id: 'hoja', titulo: '4. Las de tu hoja', texto: 'Las 18, 19, 20, 21, 43, 44, 45 y 46, todas juntas y paso a paso.' },
  { id: 'mas', titulo: '5. Más como las de tu hoja', texto: 'Dieciséis nuevas del mismo estilo, paso a paso. Cuatro cada vez; primero, las que aún no tienes bien.' },
  { id: 'problemas', titulo: '6. Problemas', texto: 'Los tres de tu hoja y otros parecidos, con Datos | Operación | Solución.' },
  { id: 'sin-ayuda', titulo: '7. Sin ayudas, como en el examen', texto: 'Lo haces en el cuaderno y escribes el resultado.' },
]

type Item = { k: 'comb'; c: { id: string; expr: string } } | { k: 'pot'; it: ItemPot } | { k: 'prob'; pb: ProblemaNat }

/** Ids que ya ha hecho sin fallos (para que salgan antes los que no). */
const bienHechos = () => new Set(leeRegistro().filter((e) => e.modulo === MODULO_NAT && e.tipo === 'hecho' && !e.fallos).map((e) => e.problema))
const primeroPendientes = <T extends { id: string }>(xs: T[]) => { const b = bienHechos(); return mezcla(xs).sort((a, c) => Number(b.has(a.id)) - Number(b.has(c.id))) }

function nuevaTanda(modo: Modo): Item[] {
  const hoja = COMBINADAS.filter((c) => c.origen === 'hoja')
  const mas = COMBINADAS.filter((c) => c.origen === 'como-hoja')
  const nuevas = COMBINADAS.filter((c) => c.origen === 'nuevo')
  if (modo === 'potencias') {
    const ps = mezcla(POTENCIAS).slice(0, 6).map(([base, exp]): ItemPot => ({ tipo: 'pot', base, exp }))
    const rs = mezcla(RAICES).slice(0, 4).map((n): ItemPot => ({ tipo: 'raiz', n }))
    return mezcla([...ps, ...rs]).map((it) => ({ k: 'pot', it }))
  }
  if (modo === 'misma-base') return mezcla(MISMA_BASE).slice(0, 8).map((it) => ({ k: 'pot', it }))
  if (modo === 'paso-a-paso') return primeroPendientes(nuevas).slice(0, 3).map((c) => ({ k: 'comb', c }))
  if (modo === 'hoja') return hoja.map((c) => ({ k: 'comb', c }))
  if (modo === 'mas') return primeroPendientes(mas).slice(0, 4).map((c) => ({ k: 'comb', c }))
  if (modo === 'problemas') {
    const b = bienHechos()
    const orden = mezcla(PROBLEMAS_NAT).sort((a, c) => Number(b.has(a.id)) - Number(b.has(c.id)) || Number(a.origen !== 'hoja') - Number(c.origen !== 'hoja'))
    return orden.slice(0, 4).map((pb) => ({ k: 'prob', pb }))
  }
  return [
    ...mezcla(hoja).slice(0, 2).map((c): Item => ({ k: 'comb', c: { ...c, id: 's-' + c.id } })),
    ...mezcla([...nuevas, ...mas]).slice(0, 2).map((c): Item => ({ k: 'comb', c: { ...c, id: 's-' + c.id } })),
    { k: 'prob', pb: mezcla(PROBLEMAS_NAT)[0] },
  ]
}

export function TandaNat({ modo, volver }: { modo: Modo; volver: () => void }) {
  return (
    <Tanda clave={modo === 'hoja' ? 'naturales/hoja-entera' : 'naturales/' + modo} fija={modo === 'hoja'} nueva={() => nuevaTanda(modo)} volver={volver}
      guardado={(it) => [MODULO_NAT, it.k === 'comb' ? it.c.id : it.k === 'prob' ? it.pb.id : idPot(it.it)]}
      idDe={(it) => it.k === 'comb' ? it.c.id : it.k === 'prob' ? it.pb.id : idPot(it.it)}
      pinta={(it, sigue) => it.k === 'pot' ? <UnaPotencia it={it.it} alAcabar={sigue} />
        : it.k === 'prob' ? (modo === 'sin-ayuda' ? <ProblemaSinAyuda pb={it.pb} alAcabar={sigue} /> : <UnProblemaNat pb={it.pb} alAcabar={sigue} />)
          : modo === 'sin-ayuda' ? <SinAyudaComb c={it.c} alAcabar={sigue} />
            : <PasoCombinada c={it.c} alAcabar={sigue} modo={modo === 'paso-a-paso' ? 'combinadas' : modo} />} />
  )
}

export function Naturales({ sub }: { sub?: string }) {
  const ir = (r: string) => { location.hash = '/' + r }
  if (sub === 'explicacion') return <><h2>Números naturales, paso a paso</h2><ExplicacionNat /></>
  const m = MODOS_NAT.find((x) => x.id === sub)
  if (m) return <><h2>{m.titulo.replace(/^\d\. /, '')}</h2><TandaNat key={m.id} modo={m.id} volver={() => ir('mates/naturales')} /></>
  return (
    <div>
      <h2>Números naturales</h2>
      <p class="suave">Para la recuperación del 15 de enero.</p>
      <a class="tarjeta modulo" href="#/mates/naturales/explicacion">
        <span class="nombre">▶ Ver la explicación</span>
        <span class="suave">El orden de las operaciones, corchetes, potencias, raíces y un problema de tu hoja. Con voz.</span>
      </a>
      <TarjetaHechos tema="naturales" modulos={[MODULO_NAT]} />
      <h3>Practicar</h3>
      {MODOS_NAT.map((x) => (
        <a class="tarjeta modulo" href={`#/mates/naturales/${x.id}`} key={x.id}>
          <span class="nombre">{x.titulo}</span>
          <span class="suave">{x.texto}</span>
        </a>
      ))}
    </div>
  )
}
