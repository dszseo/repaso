// Fracciones (recuperación de la 1.ª evaluación). Como en su clase: común denominador con el mcm
// (mcm : denominador · numerador), multiplicar en línea, dividir en cruz y simplificar.
// El orden de las operaciones, como en naturales y enteros: toca la que va primero.
// Lo que hay que mirar, en amarillo.
import type { ComponentChildren } from 'preact'
import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { Tanda, useApuntaHecho } from '../componentes/Tanda'
import { Reproductor, type EscenaR } from '../componentes/Reproductor'
import { TablaRaya } from '../componentes/TablaRaya'
import guion from '../contenido/explicacion-fracciones.json'
import { COMBINADAS_FR, PRODUCTOS_FR, PROBLEMAS_FR, SUMAS_FR, type CombinadaFr, type ProblemaFr } from '../contenido/fracciones'
import { type Nodo, aplicaSignos, busca, esSignos, idsDe, posibles, sePuede, signoQueQueda, trozos } from '../lib/combinadas'
import {
  type Fr, type PasoFr, aplicaFr, cadena, compruebaFraccion, compruebaNumero, explicaMcm, fmtFr, frDe, igual, irreducible, leeFr, operacion,
  pasoSimplifica, resuelveFr, simp, valorFr,
} from '../lib/fracciones'
import { escribe, factores, mcm as mcmF, tabla } from '../lib/mcm'
import { apunta, leeRegistro } from '../lib/registro'
import { Campo, PanelOrden, mezcla, num, useFallos } from './Naturales'

export const MODULO_FR = 'fracciones'

// ======================= dibujar fracciones =======================
export function Frac({ n, d, cls = '' }: { n: ComponentChildren; d: ComponentChildren; cls?: string }) {
  return <span class={'frac ' + cls}><span class="frac-n">{n}</span><span class="frac-d">{d}</span></span>
}

type Pieza = { c: string; marca: boolean; caja: boolean }
/** Texto con fracciones «a/b» apiladas, ⟦…⟧ en amarillo (también dentro de una fracción) y □ (recuadro hasta el final). */
export function TextoFr({ s }: { s: string }) {
  const ps: Pieza[] = []
  let marca = false, caja = false
  for (const c of s) {
    if (c === '⟦') { marca = true; continue }
    if (c === '⟧') { marca = false; continue }
    if (c === '□') { caja = true; continue }
    ps.push({ c, marca, caja })
  }
  const limpio = ps.map((p) => p.c).join('')
  type Item = { k: 'c'; p: Pieza } | { k: 'f'; n: Pieza[]; d: Pieza[]; caja: boolean }
  const items: Item[] = []
  const re = /([\d·:]+)\/(−?[\d·:]+)/g
  let ult = 0
  for (let m; (m = re.exec(limpio));) {
    for (let i = ult; i < m.index; i++) items.push({ k: 'c', p: ps[i] })
    const nEnd = m.index + m[1].length
    items.push({ k: 'f', n: ps.slice(m.index, nEnd), d: ps.slice(nEnd + 1, m.index + m[0].length), caja: ps[m.index].caja })
    ult = m.index + m[0].length
  }
  for (let i = ult; i < ps.length; i++) items.push({ k: 'c', p: ps[i] })
  const letras = (xs: Pieza[]) => {
    // junta las letras seguidas con la misma marca
    const out: { t: string; marca: boolean }[] = []
    for (const x of xs) { const u = out[out.length - 1]; if (u && u.marca === x.marca) u.t += x.c; else out.push({ t: x.c, marca: x.marca }) }
    return out.map((o, k) => <span key={k} class={o.marca ? 'amarillo' : ''}>{o.t}</span>)
  }
  const dibuja = (xs: Item[]) => {
    const out: ComponentChildren[] = []
    let suelto: Pieza[] = []
    const vacia = () => { if (suelto.length) { out.push(<span key={out.length}>{letras(suelto)}</span>); suelto = [] } }
    for (const it of xs) {
      if (it.k === 'c') { suelto.push(it.p); continue }
      vacia()
      const entera = it.n.every((p) => p.marca) && it.d.every((p) => p.marca)
      out.push(entera ? <Frac key={out.length} cls="amarillo" n={it.n.map((p) => p.c).join('')} d={it.d.map((p) => p.c).join('')} /> : <Frac key={out.length} n={letras(it.n)} d={letras(it.d)} />)
    }
    vacia()
    return out
  }
  const enCaja = (it: Item) => (it.k === 'c' ? it.p.caja : it.caja)
  const fuera = items.filter((it) => !enCaja(it)), dentro = items.filter(enCaja)
  return <>{dibuja(fuera)}{dentro.length > 0 && <span class="recuadro">{dibuja(dentro)}</span>}</>
}

const verFr = (f: Fr) => fmtFr(f)
/** Una fracción como se escribe a mano: «−5/4» apilada, o un entero. */
export const FrV = ({ f, cls }: { f: Fr; cls?: string }) => (f.d === 1
  ? <span class={cls}>{f.n < 0 ? '−' + -f.n : f.n}</span>
  : <span class={cls}>{f.n < 0 && '−'}<Frac n={Math.abs(f.n)} d={f.d} /></span>)

function DibujaLineaFr({ arbol, marcados, tocar, pista }: { arbol: Nodo; marcados?: Set<number>; tocar?: (id: number) => void; pista?: number }) {
  return (
    <>
      {trozos(arbol).map((x, k) => {
        const marcado = x.id !== undefined && marcados?.has(x.id)
        const cls = (marcado ? 'amarillo' : '') + (pista !== undefined && x.id === pista ? ' amarillo pista' : '')
        if (x.op && tocar) return <button key={k} class={'toca-op' + (cls ? ' ' + cls : '')} onClick={() => tocar(x.id!)} aria-label={`Hacer ${x.t.trim()}`}>{x.t.trim()}</button>
        return <span key={k} class={cls}>{/\//.test(x.t) ? <TextoFr s={x.t} /> : x.t}</span>
      })}
    </>
  )
}
export const ExprFr = ({ s }: { s: string }) => <DibujaLineaFr arbol={leeFr(s)} />

// ======================= campos =======================
/** Fracción para escribir: numerador (con ±) encima del denominador. */
function CampoFr({ v, set, alEnviar, soloNum, den, negativos = true }: {
  v: { n: string; d: string }; set: (x: { n: string; d: string }) => void; alEnviar: () => void
  /** solo se escribe el numerador; el denominador ya está puesto */
  soloNum?: boolean; den?: number; negativos?: boolean
}) {
  const rn = useRef<HTMLInputElement>(null), rd = useRef<HTMLInputElement>(null)
  useEffect(() => { rn.current?.focus() }, [])
  const cambia = () => { set({ ...v, n: /^\s*[−-]/.test(v.n) ? v.n.replace(/^\s*[−-]\s*/, '') : '−' + v.n }); rn.current?.focus() }
  return (
    <span class="campo-fr">
      {negativos && <button type="button" class="mas-menos" onClick={cambia} title="Cambiar el signo">±</button>}
      <span class="frac">
        <span class="frac-n"><input ref={rn} class="campo" size={4} inputMode={negativos ? 'text' : 'numeric'} autoComplete="off" aria-label="Numerador" value={v.n}
          onInput={(e) => set({ ...v, n: (e.target as HTMLInputElement).value })}
          onKeyDown={(e) => { if (e.key === 'Enter') { if (soloNum || v.d.trim()) alEnviar(); else rd.current?.focus() } }} /></span>
        <span class="frac-d">{soloNum ? den : <input ref={rd} class="campo" size={4} inputMode="numeric" autoComplete="off" aria-label="Denominador" value={v.d}
          onInput={(e) => set({ ...v, d: (e.target as HTMLInputElement).value })} onKeyDown={(e) => { if (e.key === 'Enter') alEnviar() }} />}</span>
      </span>
    </span>
  )
}
/** Lee lo escrito: si el denominador va vacío, es un entero. */
const leeCampo = (v: { n: string; d: string }): Fr | null => {
  const n = num(v.n), d = v.d.trim() === '' ? 1 : num(v.d)
  if (isNaN(n) || isNaN(d) || d === 0) return null
  return d < 0 ? { n: -n, d: -d } : { n, d }
}

// ======================= una operación, por pasos =======================
type Msg = { clase: 'mal' | 'bien' | 'nota'; texto: string } | null

/** Las cuentas de una operación (lo que en el cuaderno se hace a un lado). */
function LineaTrabajo({ p, x }: { p: PasoFr; x: number | Fr }) {
  const v = typeof x === 'number' ? x : null
  if (p.k === 'mcm') return <div>m.c.m. ({p.ds.join(', ')}) = <strong>{v}</strong> <span class="suave">({explicaMcm(p.ds)})</span></div>
  if (p.k === 'equiv') return <div><FrV f={p.f} /> = <Frac n={<strong>{v}</strong>} d={p.m} /> <span class="suave">{p.m} : {p.f.d} · {p.f.n} = {v}</span></div>
  if (p.k === 'numeradores') return <div>{p.nums.map((n, i) => <span key={i}>{i > 0 ? (p.signos[i] < 0 ? ' − ' : ' + ') : p.signos[0] < 0 ? '−' : ''}<Frac n={n} d={p.m} /></span>)} = <FrV f={{ n: v!, d: p.m }} /></div>
  const f = x as Fr
  if (p.k === 'mult') return <div><FrV f={p.a} /> · <FrV f={p.b} /> = <Frac n={`${fN(p.a.n)} · ${fN(p.b.n)}`} d={`${p.a.d} · ${p.b.d}`} /> = <FrV f={f} /></div>
  if (p.k === 'div') return <div><FrV f={p.a} /> : <FrV f={p.b} /> = <Frac n={`${fN(p.a.n)} · ${p.b.d}`} d={`${p.a.d} · ${fN(p.b.n)}`} /> = <FrV f={f} /> <span class="suave">(en cruz)</span></div>
  return <div><FrV f={p.f} /> = <FrV f={f} /> <span class="suave">(simplificada)</span></div>
}
const fN = (n: number) => (n < 0 ? `(−${-n})` : String(n))

/** Lo que se le pide en cada paso. */
function PreguntaPaso({ p, v, set, alEnviar }: { p: PasoFr; v: { n: string; d: string }; set: (x: { n: string; d: string }) => void; alEnviar: () => void }) {
  if (p.k === 'mcm') return (
    <>
      <p>Busca el <strong>mcm de los denominadores</strong> (descomponlos con la raya si hace falta).</p>
      <div class="fila-campos"><span class="op">m.c.m. ({p.ds.join(', ')}) =</span><Campo valor={v.n} set={(n) => set({ ...v, n })} alEnviar={alEnviar} etiqueta="mcm" ancho={5} /></div>
    </>
  )
  if (p.k === 'equiv') return (
    <>
      <p>Pásala a denominador {p.m}: <span class="amarillo">{p.m} : denominador · numerador</span>.{p.f.d === 1 && ` (Un entero es una fracción con denominador 1: ${p.f.n} = ${p.f.n}/1.)`}</p>
      <div class="fila-campos op"><FrV f={p.f.d === 1 ? { ...p.f } : p.f} /> = <CampoFr v={v} set={set} alEnviar={alEnviar} soloNum den={p.m} negativos={false} /></div>
    </>
  )
  if (p.k === 'numeradores') return (
    <>
      <p>Ya tienen el mismo denominador: {p.nums.length > 2 ? 'suma y resta' : p.signos[1] < 0 ? 'resta' : 'suma'} los numeradores. <span class="amarillo">El denominador se queda igual.</span></p>
      <div class="fila-campos op">
        {p.nums.map((n, i) => <span key={i}>{i > 0 ? (p.signos[i] < 0 ? ' − ' : ' + ') : p.signos[0] < 0 ? '−' : ''}<Frac n={n} d={p.m} /></span>)} = <CampoFr v={v} set={set} alEnviar={alEnviar} soloNum den={p.m} />
      </div>
    </>
  )
  if (p.k === 'mult') return (
    <>
      <p><span class="amarillo">Multiplicar: numerador por numerador y denominador por denominador.</span></p>
      <div class="fila-campos op"><FrV f={p.a} /> · <FrV f={p.b} /> = <CampoFr v={v} set={set} alEnviar={alEnviar} /></div>
    </>
  )
  if (p.k === 'div') return (
    <>
      <p><span class="amarillo">Dividir: en cruz.</span> Arriba, el numerador de la primera por el denominador de la segunda; abajo, el denominador de la primera por el numerador de la segunda.</p>
      <div class="fila-campos op"><FrV f={p.a} /> : <FrV f={p.b} /> = <CampoFr v={v} set={set} alEnviar={alEnviar} /></div>
    </>
  )
  return (
    <>
      <p>Se puede <strong>simplificar</strong>: divide el numerador y el denominador entre el mismo número.</p>
      <div class="fila-campos op"><FrV f={p.f} /> = <CampoFr v={v} set={set} alEnviar={alEnviar} /></div>
    </>
  )
}

/** Hace los pasos de una operación y, al final, simplifica. Devuelve la fracción que queda. */
function PasosOperacion({ pasos, F, alAcabar }: { pasos: PasoFr[]; F: ReturnType<typeof useFallos>; alAcabar: (f: Fr) => void }) {
  const [lista, setLista] = useState<PasoFr[]>(pasos)
  const [hechos, setHechos] = useState<(number | Fr)[]>([])
  const [v, setV] = useState({ n: '', d: '' })
  const i = hechos.length
  const p = lista[i]
  /** resultado de la operación según lo que lleva hecho */
  const avanza = (x: number | Fr) => {
    const nh = [...hechos, x]
    setHechos(nh); setV({ n: '', d: '' })
    if (nh.length < lista.length) return
    const ult = lista[lista.length - 1]
    const res: Fr = ult.k === 'numeradores' ? { n: x as number, d: ult.m } : (x as Fr)
    const s = pasoSimplifica(res)
    if (s) setLista([...lista, s])
    else alAcabar(res.d === 1 || res.n === 0 ? simp(res) : res)
  }
  const comprueba = () => {
    if (p.k === 'mcm' || p.k === 'equiv' || p.k === 'numeradores') {
      const x = num(v.n)
      if (isNaN(x)) { F.setMsg({ clase: 'nota', texto: 'Escribe un número.' }); return }
      const r = compruebaNumero(p, x)
      if (r.ok) { F.acierta(null); avanza(x) } else F.falla(r.fallo, () => avanza(p.bien), `Es ${p.bien < 0 ? '−' + -p.bien : p.bien}.`)
      return
    }
    const x = leeCampo(v)
    if (!x) { F.setMsg({ clase: 'nota', texto: 'Escribe el numerador y el denominador.' }); return }
    const r = compruebaFraccion(p, x)
    if (r.ok) { F.acierta(null); avanza(p.k === 'simplifica' ? x : x) }
    else F.falla(r.fallo, () => avanza(p.bien), `Es ${verFr(p.bien)}.`)
  }
  return (
    <div class="trabajo-fr">
      {hechos.length > 0 && <div class="cuentas-fr">{hechos.map((x, k) => <LineaTrabajo key={k} p={lista[k]} x={x} />)}</div>}
      {p && (
        <div class="tarea">
          <PreguntaPaso key={i} p={p} v={v} set={setV} alEnviar={comprueba} />
          <div class="fila-campos"><button class="principal" onClick={comprueba}>Comprobar</button></div>
        </div>
      )}
    </div>
  )
}

// ======================= una cuenta suelta =======================
export function UnaCuentaFr({ expr, modo, alAcabar }: { expr: string; modo: string; alAcabar: (f: number) => void }) {
  const id = 'c-' + expr
  const F = useFallos(id, MODULO_FR)
  const apuntaHecho = useApuntaHecho()
  const arbol = useMemo(() => leeFr(expr), [expr])
  const op = useMemo(() => operacion(arbol, arbol.id)!, [arbol])
  const [fin, setFin] = useState<Fr | null>(null)
  const siguiente = () => { apuntaHecho({ modulo: MODULO_FR, problema: id, tipo: 'hecho', fallos: F.fallos, datos: { modo } }); alAcabar(F.fallos) }
  return (
    <div class="paso-nat">
      <div class="cuaderno-nat"><div class="op linea-nat actual"><DibujaLineaFr arbol={arbol} />{fin && <> = <span class="recuadro amarillo"><FrV f={fin} /></span></>}</div></div>
      {!fin && <PasosOperacion pasos={op.pasos} F={F} alAcabar={setFin} />}
      {F.msg && <p class={'mensaje ' + F.msg.clase} role="status">{F.msg.texto}</p>}
      {fin && <div class="tarea"><p class="mensaje bien">¡Hecho!</p><button class="principal" autoFocus onClick={siguiente}>Siguiente</button></div>}
    </div>
  )
}

// ======================= operaciones combinadas paso a paso =======================
interface Linea { arbol: Nodo; nuevo?: number }

export function PasoCombinadaFr({ c, alAcabar, modo }: { c: CombinadaFr; alAcabar: (f: number) => void; modo: string }) {
  const apuntaHecho = useApuntaHecho()
  const inicial = useMemo(() => leeFr(c.expr), [c.expr])
  const [lineas, setLineas] = useState<Linea[]>([{ arbol: inicial }])
  const [elegido, setElegido] = useState<number | null>(null)
  const [pista, setPista] = useState<number | undefined>()
  const [fallosOrden, setFallosOrden] = useState(0)
  const F = useFallos(c.id, MODULO_FR)
  const actual = lineas[lineas.length - 1].arbol
  const terminado = actual.k === 'num'

  const op = useMemo(() => (elegido !== null && !esSignos(busca(actual, elegido)!) ? operacion(actual, elegido) : null), [elegido, actual])
  const toca = (id: number) => {
    let r = sePuede(actual, id)
    // una suma o resta de varias fracciones se hace de una vez: vale tocar cualquiera de sus signos
    const pc = primeraDeCadena(actual, id)
    if (!r.ok && pc !== id && pc !== null && sePuede(actual, pc).ok) { r = { ok: true }; id = pc }
    if (r.ok) {
      // en una suma o resta de varias, antes se quitan los dobles signos que haya en ella
      const n = busca(actual, id)!
      const cad = !esSignos(n) && n.k === 'op' && (n.op === '+' || n.op === '−') ? cadena(actual, id) : null
      const sg = cad && posibles(actual).find((x) => esSignos(x) && cad.terminos.some((t) => t.id === (x as { b: Nodo }).b.id))
      if (sg) {
        F.setMsg({ clase: 'nota', texto: 'Antes de sumar y restar, junta los dos signos seguidos: toca el de fuera del paréntesis.' })
        setPista(sg.id)
        return
      }
      setElegido(id); setPista(undefined); setFallosOrden(0); F.acierta(null)
      return
    }
    apunta({ modulo: MODULO_FR, problema: c.id, tipo: r.fallo.tipo })
    F.setMsg({ clase: 'mal', texto: r.fallo.texto + (fallosOrden >= 1 ? ' Toca la que está en amarillo.' : '') })
    if (fallosOrden >= 1) setPista((posibles(actual).find(esSignos) ?? posibles(actual)[0])?.id)
    setFallosOrden((k) => k + 1)
  }
  const sigue = (arbol: Nodo, nuevo: number) => { setLineas([...lineas, { arbol, nuevo }]); setElegido(null) }
  const eligeSigno = (sg: '+' | '−') => {
    const n = busca(actual, elegido!)!
    const hazlo = () => { const r = aplicaSignos(actual, elegido!); sigue(r.arbol, r.nuevoId) }
    if (sg === signoQueQueda(n)) { F.acierta(null); hazlo(); return }
    const fuera = (n as { op: string }).op
    F.falla({ tipo: 'dobles_signos', texto: `${fuera} y −: ${fuera === '−' ? 'signos iguales dan +' : 'signos distintos dan −'}.` }, hazlo, '')
  }
  const terminaOp = (f: Fr) => { const r = aplicaFr(actual, op!.top, f); sigue(r.arbol, r.nuevoId) }
  const termina = () => { apuntaHecho({ modulo: MODULO_FR, problema: c.id, tipo: 'hecho', fallos: F.fallos, datos: { modo } }); alAcabar(F.fallos) }
  const nElegido = elegido !== null ? busca(actual, elegido) : null
  const marcados = useMemo(() => {
    if (!nElegido) return lineas[lineas.length - 1].nuevo !== undefined ? new Set([lineas[lineas.length - 1].nuevo!]) : undefined
    if (esSignos(nElegido)) return new Set([nElegido.id, (nElegido as { b: Nodo }).b.id])
    return new Set(idsDe(busca(actual, op?.top ?? nElegido.id)!))
  }, [nElegido, op, lineas])
  const final = terminado ? frDe(actual) : null

  return (
    <div class="paso-nat">
      <div class="cuaderno-nat">
        {lineas.slice(0, -1).map((l, i) => (
          <div key={i} class="op linea-nat pasada"><DibujaLineaFr arbol={l.arbol} marcados={l.nuevo !== undefined ? new Set([l.nuevo]) : undefined} /></div>
        ))}
        <div class="op linea-nat actual">
          {final ? <span class="recuadro amarillo"><FrV f={final} /></span>
            : <DibujaLineaFr arbol={actual} tocar={elegido === null ? toca : undefined} pista={pista} marcados={marcados} />}
        </div>
      </div>
      {!terminado && elegido === null && (
        <div class="tarea">
          <p>¿Qué operación va primero? <strong>Tócala</strong>. Si hay dos signos seguidos, como + (−1), toca el de fuera para juntarlos.</p>
          <PanelOrden />
        </div>
      )}
      {nElegido && esSignos(nElegido) && (
        <div class="tarea">
          <p>Junta los dos signos en uno:</p>
          <div class="fila-campos">
            {(['+', '−'] as const).map((sg) => <button key={sg} class="op-boton" onClick={() => eligeSigno(sg)}>{sg}</button>)}
            <button onClick={() => setElegido(null)}>Elegir otra</button>
          </div>
        </div>
      )}
      {op && (
        <>
          <PasosOperacion key={elegido! + '-' + lineas.length} pasos={op.pasos} F={F} alAcabar={terminaOp} />
          <button onClick={() => setElegido(null)}>Elegir otra operación</button>
        </>
      )}
      {F.msg && <p class={'mensaje ' + F.msg.clase} role="status">{F.msg.texto}</p>}
      {final && (
        <div class="tarea">
          <p class="mensaje bien">Resultado: {verFr(final)}</p>
          <button class="principal" autoFocus onClick={termina}>Siguiente</button>
        </div>
      )}
    </div>
  )
}

// ======================= sin ayudas =======================
export function SinAyudaFr({ c, alAcabar }: { c: CombinadaFr; alAcabar: (f: number) => void }) {
  const apuntaHecho = useApuntaHecho()
  const sol = useMemo(() => resuelveFr(c.expr), [c.expr])
  const [v, setV] = useState({ n: '', d: '' })
  const [estado, setEstado] = useState<null | 'bien' | 'simplifica' | 'mal'>(null)
  const [msg, setMsg] = useState<Msg>(null)
  const comprueba = () => {
    const x = leeCampo(v)
    if (!x) { setMsg({ clase: 'nota', texto: 'Escribe el numerador y el denominador (si es un número entero, deja el denominador vacío).' }); return }
    if (igual(x, sol.valor) && irreducible(fr0(x))) { setEstado('bien'); setMsg(null); return }
    if (igual(x, sol.valor) && estado === null) {
      apunta({ modulo: MODULO_FR, problema: c.id, tipo: 'fr_sin_simplificar' })
      setEstado('simplifica'); setV({ n: '', d: '' })
      setMsg({ clase: 'nota', texto: 'Está bien, pero se puede simplificar. Simplifícala y escríbela otra vez.' })
      return
    }
    if (estado !== 'simplifica' || !igual(x, sol.valor)) apunta({ modulo: MODULO_FR, problema: c.id, tipo: 'fr_sin_ayuda', datos: { puso: fmtFr(x) } })
    setEstado('mal'); setMsg(null)
  }
  const fallos = estado === 'bien' ? 0 : 1
  return (
    <div class="paso-nat">
      <div class="op linea-nat actual"><ExprFr s={c.expr} /></div>
      <p class="suave">Hazlo en tu cuaderno, línea a línea, y escribe aquí el resultado <strong>simplificado</strong>.</p>
      {(estado === null || estado === 'simplifica') && (
        <div class="fila-campos op">= <CampoFr key={estado ?? 'a'} v={v} set={setV} alEnviar={comprueba} /> <button class="principal" onClick={comprueba}>Comprobar</button></div>
      )}
      {msg && <p class={'mensaje ' + msg.clase} role="status">{msg.texto}</p>}
      {(estado === 'bien' || estado === 'mal') && (
        <div class="tarea">
          <p class={'mensaje ' + (estado === 'bien' ? 'bien' : 'mal')}>{estado === 'bien' ? '¡Bien!' : `El resultado es ${verFr(sol.valor)}. Compara con tu cuaderno para ver en qué línea cambia:`}</p>
          {estado === 'mal' && <div class="cuaderno-nat pequena">{sol.lineas.map((l, i) => <div key={i} class="op linea-nat pasada"><TextoFr s={l} /></div>)}</div>}
          <button class="principal" autoFocus onClick={() => { apuntaHecho({ modulo: MODULO_FR, problema: c.id, tipo: 'hecho', fallos, datos: { modo: 'sin-ayuda' } }); alAcabar(fallos) }}>Siguiente</button>
        </div>
      )}
    </div>
  )
}
/** La primera operación (la de más a la izquierda) de la suma o resta encadenada a la que pertenece. */
function primeraDeCadena(raiz: Nodo, id: number): number | null {
  const c = cadena(raiz, id)
  if (!c) return null
  let x = c.top
  while (x.k === 'op' && x.a.k === 'op' && (x.a.op === '+' || x.a.op === '−')) x = x.a
  return x.id
}
const fr0 = (x: Fr) => (x.n === 0 ? { n: 0, d: 1 } : x)

// ======================= problemas =======================
const valorPaso = (cuenta: string) => valorFr(leeFr(cuenta))

function TablaProblemaFr({ pb, pasos, solucion }: { pb: ProblemaFr; pasos: number; solucion?: boolean }) {
  return (
    <table class="dos-tres">
      <thead><tr><th>Datos</th><th>Operación</th><th>Solución</th></tr></thead>
      <tbody><tr>
        <td>{pb.datos.map((d) => <div key={d}><TextoFr s={d} /></div>)}</td>
        <td>{pb.pasos.slice(0, pasos).map((p, i) => (
          <div key={i} class={'op-problema' + (i === pasos - 1 && !solucion ? ' amarillo' : '')}><ExprFr s={p.cuenta} /> = <FrV f={valorPaso(p.cuenta)} /> {p.unidad}</div>
        ))}</td>
        <td>{solucion && pb.soluciones.map((x) => <div key={x.texto} class="amarillo">{x.texto}: <FrV f={x.respuesta} /> {x.unidad}</div>)}</td>
      </tr></tbody>
    </table>
  )
}

export function UnProblemaFr({ pb, alAcabar }: { pb: ProblemaFr; alAcabar: (f: number) => void }) {
  const apuntaHecho = useApuntaHecho()
  const F = useFallos(pb.id, MODULO_FR)
  const [paso, setPaso] = useState(0)
  const [fase, setFase] = useState<'cuenta' | 'resultado' | 'fin'>('cuenta')
  const [v, setV] = useState({ n: '', d: '' })
  const opciones = useMemo(() => pb.pasos.map((p) => mezcla([p.cuenta, ...p.otras])), [pb.id])
  const p = pb.pasos[paso]
  const avanza = () => {
    setV({ n: '', d: '' })
    if (paso + 1 < pb.pasos.length) { setPaso(paso + 1); setFase('cuenta') } else { setPaso(pb.pasos.length); setFase('fin') }
  }
  const elige = (o: string) => {
    if (o === p.cuenta) { F.acierta(null); setFase('resultado'); return }
    F.falla({ tipo: 'problema_operacion', texto: `Esa cuenta no sirve para esto. Piensa: ${p.pregunta.charAt(0).toLowerCase() + p.pregunta.slice(1)}` }, () => setFase('resultado'), `La cuenta es ${p.cuenta}.`)
  }
  const comprueba = () => {
    const x = leeCampo(v)
    if (!x) { F.setMsg({ clase: 'nota', texto: 'Escribe el resultado (si es un número entero, deja el denominador vacío).' }); return }
    const bien = valorPaso(p.cuenta)
    if (igual(x, bien)) { F.acierta({ clase: 'bien', texto: `${p.cuenta} = ${verFr(bien)} ${p.unidad}` }); avanza(); return }
    const deCantidad = /^\d+:\d+·\d+$/.test(p.cuenta.replace(/\s/g, ''))
    const texto = deCantidad
      ? (() => { const [t, d, n] = p.cuenta.split(/[:·]/).map(Number); return `Para la fracción de una cantidad: se divide entre el denominador y se multiplica por el numerador. ${t} : ${d} = ${t / d}; ${t / d} · ${n} = ?` })()
      : `Hazlo con calma: ${resuelveFr(p.cuenta).lineas.length > 2 ? 'paso a paso, ' : ''}como en las operaciones.`
    F.falla({ tipo: deCantidad ? 'fr_de_cantidad' : 'problema_cuenta', texto }, avanza, `Es ${verFr(bien)}.`)
  }
  const terminar = () => { apuntaHecho({ modulo: MODULO_FR, problema: pb.id, tipo: 'hecho', fallos: F.fallos, datos: { modo: 'problema' } }); alAcabar(F.fallos) }
  return (
    <div class="problema">
      <p class="enunciado-problema">{pb.texto}</p>
      <TablaProblemaFr pb={pb} pasos={paso} solucion={fase === 'fin'} />
      {fase === 'cuenta' && (
        <div class="tarea">
          <p><span class="amarillo">{p.pregunta}</span> ¿Qué cuenta hay que hacer?</p>
          <div class="fila-campos">{opciones[paso].map((o) => <button key={o} class="op-boton op-fr" onClick={() => elige(o)}><ExprFr s={o} /></button>)}</div>
        </div>
      )}
      {fase === 'resultado' && (
        <div class="tarea">
          <p>{p.pregunta}</p>
          <div class="fila-campos op">
            <span class="amarillo"><ExprFr s={p.cuenta} /></span> = <CampoFr key={paso} v={v} set={setV} alEnviar={comprueba} /> <span class="unidad">{p.unidad}</span>
            <button class="principal" onClick={comprueba}>Comprobar</button>
          </div>
          <p class="suave">Si el resultado es un número entero, deja vacío el de abajo.</p>
        </div>
      )}
      {F.msg && <p class={'mensaje ' + F.msg.clase} role="status">{F.msg.texto}</p>}
      {fase === 'fin' && (
        <div class="tarea">
          <p class="mensaje bien">Vuelve a leer la pregunta: ¿la solución contesta a lo que pide?</p>
          <button class="principal" autoFocus onClick={terminar}>Siguiente</button>
        </div>
      )}
    </div>
  )
}

export function ProblemaFrSinAyuda({ pb, alAcabar }: { pb: ProblemaFr; alAcabar: (f: number) => void }) {
  const apuntaHecho = useApuntaHecho()
  const [vs, setVs] = useState(pb.soluciones.map(() => ({ n: '', d: '' })))
  const [hecho, setHecho] = useState<boolean[] | null>(null)
  const comprueba = () => {
    const r = pb.soluciones.map((s, i) => { const x = leeCampo(vs[i]); return !!x && igual(x, s.respuesta) })
    r.forEach((ok) => { if (!ok) apunta({ modulo: MODULO_FR, problema: pb.id, tipo: 'problema_solucion' }) })
    setHecho(r)
  }
  const fallos = hecho ? hecho.filter((x) => !x).length : 0
  return (
    <div class="problema">
      <p class="enunciado-problema">{pb.texto}</p>
      <p class="suave">Hazlo en tu cuaderno con la tabla Datos | Operación | Solución y escribe aquí la solución (si es un número entero, deja vacío el de abajo).</p>
      {pb.soluciones.map((s, i) => (
        <div class="fila-campos" key={s.texto} style={{ marginBottom: '8px' }}>
          <span>{s.texto}</span>
          {hecho ? <span class={'op ' + (hecho[i] ? '' : 'tachado')}>{vs[i].n}{vs[i].d && '/' + vs[i].d}</span>
            : <span class="op"><CampoFrSimple v={vs[i]} set={(x) => { const c = [...vs]; c[i] = x; setVs(c) }} alEnviar={comprueba} /></span>}
          <span>{s.unidad}</span>
        </div>
      ))}
      {!hecho && <button class="principal" onClick={comprueba}>Comprobar</button>}
      {hecho && (
        <div class="tarea">
          <p class={'mensaje ' + (fallos ? 'mal' : 'bien')}>{fallos ? 'No todo está bien. Así se hace:' : '¡Bien!'}</p>
          {fallos > 0 && <TablaProblemaFr pb={pb} pasos={pb.pasos.length} solucion />}
          <button class="principal" autoFocus onClick={() => { apuntaHecho({ modulo: MODULO_FR, problema: pb.id, tipo: 'hecho', fallos, datos: { modo: 'sin-ayuda' } }); alAcabar(fallos) }}>Siguiente</button>
        </div>
      )}
    </div>
  )
}
/** Como CampoFr pero sin coger el foco (hay varios en la misma pantalla). */
function CampoFrSimple({ v, set, alEnviar }: { v: { n: string; d: string }; set: (x: { n: string; d: string }) => void; alEnviar: () => void }) {
  return (
    <span class="frac">
      <span class="frac-n"><input class="campo" size={4} inputMode="text" autoComplete="off" aria-label="Numerador" value={v.n} onInput={(e) => set({ ...v, n: (e.target as HTMLInputElement).value })} onKeyDown={(e) => { if (e.key === 'Enter') alEnviar() }} /></span>
      <span class="frac-d"><input class="campo" size={4} inputMode="numeric" autoComplete="off" aria-label="Denominador" value={v.d} onInput={(e) => set({ ...v, d: (e.target as HTMLInputElement).value })} onKeyDown={(e) => { if (e.key === 'Enter') alEnviar() }} /></span>
    </span>
  )
}

// ======================= explicación =======================
export type VistaFr =
  | { tipo: 'lineas'; lineas: string[]; nota?: string; cuentas?: string[]; orden?: number }
  | { tipo: 'mcm'; nums: number[]; lineas?: string[]; resultado?: boolean }
  | { tipo: 'problema'; p: string; pasos: number; solucion?: boolean }
type Escena = EscenaR & { vista: VistaFr }

export function VistaFrac({ v }: { v: VistaFr }) {
  if (v.tipo === 'problema') {
    const pb = PROBLEMAS_FR.find((x) => x.id === v.p)!
    return <div class="pizarra izquierda"><p class="enunciado-problema">{pb.texto}</p><TablaProblemaFr pb={pb} pasos={v.pasos} solucion={v.solucion} /></div>
  }
  if (v.tipo === 'mcm') {
    const fs = v.nums.map(factores)
    return (
      <div class="pizarra">
        {v.lineas && <div class="lineas-nat">{v.lineas.map((l, i) => <div key={i} class="op linea-nat pasada"><TextoFr s={l} /></div>)}</div>}
        <div class="rayas-fr">{v.nums.map((n) => <TablaRaya key={n} filas={tabla(n)} pequena />)}</div>
        <div class="op linea-com fila-factores">{v.nums.map((n, i) => <span key={n}>{n} = {escribe(fs[i])}</span>)}</div>
        {v.resultado && <div class="op linea-com"><span class="amarillo">mcm = {escribe(mcmF(fs))} = {v.nums.reduce((a, b) => a / mcd(a, b) * b)}</span></div>}
      </div>
    )
  }
  return (
    <div class="pizarra">
      <div class="lineas-nat">
        {v.lineas.map((l, i) => <div key={i + l} class={'op linea-nat' + (i === v.lineas.length - 1 ? ' actual' : ' pasada')}><TextoFr s={l} /></div>)}
      </div>
      {v.cuentas && <div class="cuentas-fr grande">{v.cuentas.map((l) => <div key={l}><TextoFr s={l} /></div>)}</div>}
      {v.nota && <div class="nota-ojo">{v.nota}</div>}
      {v.orden !== undefined && <PanelOrden marca={v.orden} />}
    </div>
  )
}
const mcd = (a: number, b: number): number => (b ? mcd(b, a % b) : a)

export function ExplicacionFr() {
  return <Reproductor ejemplos={(guion as { ejemplos: { id: string; titulo: string; escenas: Escena[] }[] }).ejemplos} carpeta="fracciones" vista={(e) => <VistaFrac v={e.vista} />} />
}

// ======================= tandas y menú =======================
type Modo = 'sumas' | 'productos' | 'paso-a-paso' | 'hoja' | 'problemas' | 'sin-ayuda'
export const MODOS_FR: { id: Modo; titulo: string; texto: string }[] = [
  { id: 'sumas', titulo: '1. Sumar y restar', texto: 'Común denominador con el mcm, como en clase: mcm : denominador · numerador. Seis cada vez.' },
  { id: 'productos', titulo: '2. Multiplicar y dividir', texto: 'Multiplicar en línea, dividir en cruz y simplificar. Ocho cada vez.' },
  { id: 'paso-a-paso', titulo: '3. Operaciones combinadas, paso a paso', texto: 'Tú eliges qué va primero y haces cada cuenta. Las dos de tu cuaderno y otras nuevas. Dos cada vez.' },
  { id: 'hoja', titulo: '4. Las de tu hoja', texto: 'Las quince de tu hoja de recuperación (de la 10 a la 24), paso a paso. Son largas: dos cada vez.' },
  { id: 'problemas', titulo: '5. Problemas', texto: 'Los tres de tu hoja y otros parecidos: la fracción de una cantidad, lo que queda…' },
  { id: 'sin-ayuda', titulo: '6. Sin ayudas, como en el examen', texto: 'Lo haces en el cuaderno y escribes el resultado simplificado.' },
]

type Item = { k: 'cuenta'; expr: string } | { k: 'comb'; c: CombinadaFr } | { k: 'prob'; pb: ProblemaFr }

const bienHechos = () => new Set(leeRegistro().filter((e) => e.modulo === MODULO_FR && e.tipo === 'hecho' && !e.fallos).map((e) => e.problema))
const primeroPendientes = <T extends { id: string }>(xs: T[]) => { const b = bienHechos(); return mezcla(xs).sort((a, c) => Number(b.has(a.id)) - Number(b.has(c.id))) }

function nuevaTanda(modo: Modo): Item[] {
  const hoja = COMBINADAS_FR.filter((c) => c.origen === 'hoja')
  const otras = COMBINADAS_FR.filter((c) => c.origen !== 'hoja')
  const cuentas = (xs: { expr: string }[], k: number) => primeroPendientes(xs.map((x) => ({ ...x, id: 'c-' + x.expr }))).slice(0, k).map((x): Item => ({ k: 'cuenta', expr: x.expr }))
  if (modo === 'sumas') return cuentas(SUMAS_FR, 6)
  if (modo === 'productos') return cuentas(PRODUCTOS_FR, 8)
  if (modo === 'paso-a-paso') {
    // las de su cuaderno primero hasta que las haga bien
    const b = bienHechos()
    return mezcla(otras).sort((a, c) => Number(b.has(a.id)) - Number(b.has(c.id)) || Number(a.origen !== 'apuntes') - Number(c.origen !== 'apuntes')).slice(0, 2).map((c) => ({ k: 'comb', c }))
  }
  if (modo === 'hoja') return primeroPendientes(hoja).slice(0, 2).map((c) => ({ k: 'comb', c }))
  if (modo === 'problemas') {
    const b = bienHechos()
    return mezcla(PROBLEMAS_FR).sort((a, c) => Number(b.has(a.id)) - Number(b.has(c.id)) || Number(a.origen !== 'hoja') - Number(c.origen !== 'hoja'))
      .slice(0, 3).map((pb) => ({ k: 'prob', pb }))
  }
  return [
    ...mezcla(hoja).slice(0, 1).map((c): Item => ({ k: 'comb', c: { ...c, id: 's-' + c.id } })),
    ...mezcla(otras).slice(0, 2).map((c): Item => ({ k: 'comb', c: { ...c, id: 's-' + c.id } })),
    { k: 'prob', pb: { ...mezcla(PROBLEMAS_FR)[0] } },
  ]
}

function TandaFr({ modo, volver }: { modo: Modo; volver: () => void }) {
  return (
    <Tanda clave={'fracciones/' + modo} nueva={() => nuevaTanda(modo)} volver={volver}
      idDe={(it) => it.k === 'comb' ? it.c.id : it.k === 'prob' ? it.pb.id : it.expr}
      pinta={(it, sigue) => it.k === 'cuenta' ? <UnaCuentaFr expr={it.expr} modo={modo === 'sumas' ? 'fr-sumas' : 'fr-productos'} alAcabar={sigue} />
        : it.k === 'prob' ? (modo === 'sin-ayuda' ? <ProblemaFrSinAyuda pb={it.pb} alAcabar={sigue} /> : <UnProblemaFr pb={it.pb} alAcabar={sigue} />)
          : modo === 'sin-ayuda' ? <SinAyudaFr c={it.c} alAcabar={sigue} />
            : <PasoCombinadaFr c={it.c} alAcabar={sigue} modo={modo === 'paso-a-paso' ? 'combinadas' : modo} />} />
  )
}

export function Fracciones({ sub }: { sub?: string }) {
  const ir = (r: string) => { location.hash = '/' + r }
  if (sub === 'explicacion') return <><h2>Fracciones, paso a paso</h2><ExplicacionFr /></>
  const m = MODOS_FR.find((x) => x.id === sub)
  if (m) return <><h2>{m.titulo.replace(/^\d\. /, '')}</h2><TandaFr key={m.id} modo={m.id} volver={() => ir('mates/fracciones')} /></>
  return (
    <div>
      <h2>Fracciones</h2>
      <p class="suave">Para la recuperación del 15 de enero.</p>
      <a class="tarjeta modulo" href="#/mates/fracciones/explicacion">
        <span class="nombre">▶ Ver la explicación</span>
        <span class="suave">Simplificar, común denominador con el mcm, multiplicar, dividir en cruz, operaciones combinadas y un problema de tu hoja. Con voz.</span>
      </a>
      <h3>Practicar</h3>
      {MODOS_FR.map((x) => (
        <a class="tarjeta modulo" href={`#/mates/fracciones/${x.id}`} key={x.id}>
          <span class="nombre">{x.titulo}</span>
          <span class="suave">{x.texto}</span>
        </a>
      ))}
    </div>
  )
}
