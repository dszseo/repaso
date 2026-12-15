// La división dibujada como en el cuaderno: dividendo | divisor, cociente debajo del divisor y restos debajo.
import type { Cuenta, Vista } from '../lib/division'

interface Props {
  c: Cuenta
  v: Vista
  /** en la práctica, para elegir el primer trozo tocando una cifra */
  alElegir?: (idx: number) => void
  /** cifra marcada al elegir (antes de comprobar) */
  marcada?: number | null
}

export function Cuaderno({ c, v, alElegir, marcada }: Props) {
  const ult = v.ultima
  // hasta qué cifra se ha llegado (para enseñar los ceros añadidos)
  let usado = -1
  if (v.grupo) usado = c.pasos[0].fin
  v.filas.forEach((f, i) => { if (f.bajada && c.pasos[i + 1]) usado = Math.max(usado, c.pasos[i + 1].fin) })
  const anadidosUsados = usado >= c.cifras.length
  const conComa = c.D.s > 0 || anadidosUsados
  const total = Math.max(c.cifras.length, usado + 1)
  const col = (idx: number) => idx + 1 + (conComa && idx >= c.enteras ? 1 : 0)
  const cifra = (idx: number) => (idx < c.cifras.length ? c.cifras[idx] : 0)
  const columnas = total + (conComa ? 1 : 0)
  const plantilla = Array.from({ length: columnas }, (_, i) => (conComa && i === c.enteras ? 'var(--coma)' : 'var(--celda)')).join(' ')
  const primerFin = c.pasos[0].fin

  const celdas: preact.JSX.Element[] = []
  // fila del dividendo
  for (let idx = 0; idx < total; idx++) {
    const anadido = idx >= c.cifras.length
    const enGrupo = v.grupo && idx <= primerFin
    const resaltada = (ult?.k === 'grupo' && enGrupo) || (ult?.k === 'baja' && c.pasos[ult.i].fin === idx)
    const clase = ['cifra', anadido ? 'anadida' : '', enGrupo ? 'grupo' : '', resaltada ? 'resalta' : '', marcada != null && idx <= marcada ? 'marcada' : ''].join(' ')
    const st = { gridRow: 1, gridColumn: col(idx) }
    if (alElegir && !anadido) {
      celdas.push(<button key={'d' + idx} type="button" class={clase + ' elegible'} style={st} onClick={() => alElegir(idx)} aria-label={`cifra ${cifra(idx)}`}>{cifra(idx)}</button>)
    } else {
      celdas.push(<span key={'d' + idx} class={clase} style={st}>{cifra(idx)}</span>)
    }
  }
  if (conComa) celdas.push(<span key="coma" class={'cifra coma' + (c.D.s === 0 ? ' anadida' : '')} style={{ gridRow: 1, gridColumn: c.enteras + 1 }}>,</span>)

  // filas de restos
  v.filas.forEach((f, i) => {
    if (f.r == null) return
    const fin = c.pasos[i].fin
    const txt = String(f.r)
    const fila = i + 2
    const resaltaR = ult?.k === 'r' && ult.i === i
    txt.split('').forEach((ch, j) => {
      const idx = fin - (txt.length - 1 - j)
      celdas.push(<span key={`r${i}-${j}`} class={'cifra resto' + (resaltaR ? ' resalta' : '')} style={{ gridRow: fila, gridColumn: col(idx) }}>{ch}</span>)
    })
    if (f.bajada && c.pasos[i + 1]) {
      const idx = c.pasos[i + 1].fin
      const resaltaB = ult?.k === 'baja' && ult.i === i + 1
      celdas.push(<span key={`b${i}`} class={'cifra bajada' + (resaltaB ? ' resalta' : '') + (idx >= c.cifras.length ? ' anadida' : '')} style={{ gridRow: fila, gridColumn: col(idx) }}>{cifra(idx)}</span>)
    }
  })

  const ultimaQ = ult?.k === 'q' || ult?.k === 'coma' || ult?.k === 'cero-coma'
  return (
    <div class="cuaderno" role="img" aria-label={`División ${v.cociente ? 'con cociente ' + v.cociente : ''}`}>
      <div class="dividendo" style={{ gridTemplateColumns: plantilla }}>{celdas}</div>
      <div class="caja">
        <div class="divisor">{c.d}</div>
        <div class="cociente">{v.cociente
          ? v.cociente.split('').map((ch, i, xs) => <span key={i} class={ultimaQ && i >= xs.length - (ult?.k === 'cero-coma' ? 2 : 1) ? 'resalta' : ''}>{ch}</span>)
          : '\u00a0'}</div>
      </div>
    </div>
  )
}
