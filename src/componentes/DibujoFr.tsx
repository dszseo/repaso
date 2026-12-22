// Cómo se dibujan las fracciones (apiladas) y sus cuentas: en la práctica, en las explicaciones y en lo guardado.
import type { ComponentChildren } from 'preact'
import { type Fr, type PasoFr, explicaMcm, fmtFr } from '../lib/fracciones'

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

export const verFr = (f: Fr) => fmtFr(f)
/** Una fracción como se escribe a mano: «−5/4» apilada, o un entero. */
export const FrV = ({ f, cls }: { f: Fr; cls?: string }) => (f.d === 1
  ? <span class={cls}>{f.n < 0 ? '−' + -f.n : f.n}</span>
  : <span class={cls}>{f.n < 0 && '−'}<Frac n={Math.abs(f.n)} d={f.d} /></span>)

/** Las cuentas de una operación (lo que en el cuaderno se hace a un lado). */
export function LineaTrabajo({ p, x }: { p: PasoFr; x: number | Fr }) {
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
