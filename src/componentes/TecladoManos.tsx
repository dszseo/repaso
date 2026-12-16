// Teclado en pantalla con dos manos encima. El dedo que toca se estira hasta su tecla
// (y la mano le acompaña un poco), para que vea con qué dedo va cada letra.
import { useEffect, useRef, useState } from 'preact/hooks'
import { NOMBRE_DEDO, POR_CODE, REPOSO, TECLAS, mano, type Dedo, type Pulsacion } from '../lib/teclado'

type P = [number, number]

const COLOR: Record<string, { claro: string; fuerte: string }> = {
  5: { claro: '#efe3f6', fuerte: '#a465c4' },
  4: { claro: '#e0edf9', fuerte: '#4a8bcb' },
  3: { claro: '#e2f2e5', fuerte: '#3f9a58' },
  2: { claro: '#fcefd6', fuerte: '#dd9425' },
  1: { claro: '#eceeef', fuerte: '#7d868b' },
}
const color = (d?: Dedo) => COLOR[d ? d[1] : 1]

const DEDOS: Dedo[] = ['L5', 'L4', 'L3', 'L2', 'L1', 'R1', 'R2', 'R3', 'R4', 'R5']
const NUDILLO: Record<Dedo, P> = {
  L5: [2.55, 4.3], L4: [3.35, 4.1], L3: [4.2, 4.0], L2: [5.05, 4.15], L1: [5.3, 5.45],
  R1: [8.2, 5.45], R2: [8.45, 4.15], R3: [9.3, 4.0], R4: [10.15, 4.1], R5: [10.95, 4.3],
}
const GROSOR: Record<string, number> = { 5: 0.5, 4: 0.56, 3: 0.6, 2: 0.58, 1: 0.64 }
const PALMA: Record<'L' | 'R', P[]> = {
  L: [[2.3, 4.35], [5.2, 4.1], [5.75, 5.3], [5.35, 6.7], [2.65, 6.95], [2.05, 5.5]],
  R: [[11.2, 4.35], [8.3, 4.1], [7.75, 5.3], [8.15, 6.7], [10.85, 6.95], [11.45, 5.5]],
}

/** Centro de la tecla donde apoya la yema. */
function punta(code: string, d: Dedo): P {
  const t = POR_CODE.get(code)!
  if (code === 'Space') return d === 'L1' ? [6.05, 4.55] : [7.45, 4.55]
  if (code === 'ShiftRight') return [12.85, 3.55]
  return [t.x + t.w / 2, t.y + (t.h || 1) / 2 + 0.08]
}

const REPOSO_P = Object.fromEntries(DEDOS.map((d) => [d, punta(REPOSO[d], d)])) as Record<Dedo, P>

interface Estado { puntas: Record<Dedo, P>; manos: Record<'L' | 'R', P> }

function objetivo(activos: { dedo: Dedo; code: string }[]): Estado {
  const puntas = { ...REPOSO_P }
  const manos: Estado['manos'] = { L: [0, 0], R: [0, 0] }
  for (const a of activos) {
    const t = punta(a.code, a.dedo)
    const r = REPOSO_P[a.dedo]
    const h = mano(a.dedo)
    if (a.dedo[1] !== '1') manos[h] = [(t[0] - r[0]) * 0.3, (t[1] - r[1]) * 0.3]
    puntas[a.dedo] = t
  }
  for (const d of DEDOS) {
    if (activos.some((a) => a.dedo === d)) continue
    const m = manos[mano(d)]
    puntas[d] = [REPOSO_P[d][0] + m[0], REPOSO_P[d][1] + m[1]]
  }
  return { puntas, manos }
}

const copia = (e: Estado): Estado => ({ puntas: { ...e.puntas }, manos: { L: [...e.manos.L], R: [...e.manos.R] } })

function useAnimado(meta: Estado) {
  const cur = useRef<Estado>(copia(meta))
  const [, repinta] = useState(0)
  useEffect(() => {
    let raf = 0
    const paso = () => {
      const c = cur.current
      let falta = false
      const acerca = (a: P, b: P) => {
        const dx = b[0] - a[0], dy = b[1] - a[1]
        if (Math.abs(dx) + Math.abs(dy) < 0.005) { a[0] = b[0]; a[1] = b[1]; return }
        a[0] += dx * 0.28; a[1] += dy * 0.28; falta = true
      }
      for (const d of DEDOS) { c.puntas[d] = [...c.puntas[d]] as P; acerca(c.puntas[d], meta.puntas[d]) }
      acerca(c.manos.L, meta.manos.L); acerca(c.manos.R, meta.manos.R)
      repinta((n) => n + 1)
      if (falta) raf = requestAnimationFrame(paso)
    }
    raf = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(raf)
  }, [JSON.stringify(meta)])
  return cur.current
}

const mas = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]]
const camino = (ps: P[]) => 'M' + ps.map((p) => p.join(' ')).join(' L') + ' Z'

export interface Destello { code: string; bien: boolean; n: number }

export function TecladoManos({ pulsacion, pulgar = 'R1', destello }: {
  /** pulsación que toca ahora (o nada) */
  pulsacion?: Pulsacion | null
  /** pulgar para el espacio */
  pulgar?: 'L1' | 'R1'
  destello?: Destello | null
}) {
  const activos: { dedo: Dedo; code: string }[] = []
  if (pulsacion) {
    const dedo = pulsacion.code === 'Space' ? pulgar : pulsacion.dedo
    activos.push({ dedo, code: pulsacion.code })
    if (pulsacion.shift) activos.push({ dedo: POR_CODE.get(pulsacion.shift)!.dedo!, code: pulsacion.shift })
  }
  const e = useAnimado(objetivo(activos))
  const [flash, setFlash] = useState<Destello | null>(null)
  useEffect(() => {
    if (!destello) return
    setFlash(destello)
    const t = setTimeout(() => setFlash(null), 350)
    return () => clearTimeout(t)
  }, [destello?.n])

  const objetivoCodes = new Set(activos.map((a) => a.code))
  const dedosActivos = new Set(activos.map((a) => a.dedo))
  const piel = '#f2d2b6', borde = '#b98f70'

  const mano1 = (h: 'L' | 'R') => {
    const off = e.manos[h]
    const dedos = DEDOS.filter((d) => mano(d) === h)
    const palma = camino(PALMA[h].map((p) => mas(p, off)))
    const linea = (d: Dedo, w: number, stroke: string) => {
      const n = mas(NUDILLO[d], off), t = e.puntas[d]
      return <line key={d + stroke} x1={n[0]} y1={n[1]} x2={t[0]} y2={t[1]} stroke={stroke} stroke-width={w} stroke-linecap="round" />
    }
    return (
      <g class="mano" opacity={0.62}>
        <path d={palma} fill={borde} stroke={borde} stroke-width={0.62} stroke-linejoin="round" />
        {dedos.map((d) => linea(d, GROSOR[d[1]] + 0.12, borde))}
        <path d={palma} fill={piel} stroke={piel} stroke-width={0.5} stroke-linejoin="round" />
        {dedos.map((d) => linea(d, GROSOR[d[1]], dedosActivos.has(d) ? color(d).fuerte : piel))}
      </g>
    )
  }

  const guia = activos.length ? activos.map((a) => NOMBRE_DEDO[a.dedo] + (a.code.startsWith('Shift') ? ' (Mayús)' : '')).join(' y el ') : ''

  return (
    <div class="teclado-manos">
      <svg viewBox="-0.15 -0.15 15.3 7.25" role="img" aria-label="Teclado con la posición de las manos">
        {TECLAS.map((t) => {
          const c = color(t.dedo)
          const esObjetivo = objetivoCodes.has(t.code)
          const fl = flash && flash.code === t.code ? (flash.bien ? '#cfe9d7' : '#f6c9bc') : null
          const relleno = fl ?? (esObjetivo ? c.fuerte : t.dedo ? c.claro : '#eef0f0')
          const h = t.h || 1
          const forma = t.code === 'Enter'
            ? <path d={`M${t.x + 0.05} ${t.y + 0.05} H${t.x + t.w - 0.05} V${t.y + 1.95} H${t.x + 0.3} V${t.y + 0.95} H${t.x + 0.05} Z`} rx={0.12} />
            : <rect x={t.x + 0.05} y={t.y + 0.05} width={t.w - 0.1} height={h - 0.1} rx={0.12} />
          const texto = esObjetivo ? '#fff' : '#2c3a40'
          return (
            <g key={t.code} class={'tecla' + (esObjetivo ? ' objetivo' : '')} fill={relleno} stroke={esObjetivo ? c.fuerte : '#c3cbcc'} stroke-width={0.04}>
              {forma}
              {t.arriba && <text x={t.x + 0.18} y={t.y + 0.38} font-size={0.27} fill={texto} stroke="none">{t.arriba}</text>}
              <text x={t.arriba ? t.x + 0.18 : t.x + t.w / 2} y={t.arriba ? t.y + 0.82 : t.y + 0.62} text-anchor={t.arriba ? 'start' : 'middle'}
                font-size={t.rotulo.length > 2 ? 0.26 : 0.4} font-weight={/^Key|Semicolon/.test(t.code) ? 600 : 400} fill={texto} stroke="none">{t.rotulo}</text>
              {(t.code === 'KeyF' || t.code === 'KeyJ') && <line x1={t.x + 0.38} x2={t.x + 0.62} y1={t.y + 0.82} y2={t.y + 0.82} stroke={texto} stroke-width={0.04} />}
            </g>
          )
        })}
        {mano1('L')}
        {mano1('R')}
        {/* el rótulo de la tecla que toca, por encima de los dedos */}
        {activos.map((a) => {
          const t = POR_CODE.get(a.code)!
          const r = t.code === 'Space' ? 'espacio' : t.code.startsWith('Shift') ? 'Mayús' : t.rotulo
          return <text key={'r' + a.code} x={t.x + t.w / 2} y={t.y + 0.42} text-anchor="middle" font-size={r.length > 2 ? 0.3 : 0.42} font-weight={700}
            fill="#fff" stroke={color(a.dedo).fuerte} stroke-width={0.12} paint-order="stroke">{r}</text>
        })}
      </svg>
      <p class="guia-dedo">{guia ? <>Con el <strong>{guia}</strong></> : ' '}</p>
    </div>
  )
}
