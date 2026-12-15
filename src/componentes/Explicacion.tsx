// Explicación «como un vídeo»: la cuenta se va escribiendo mientras la voz lo cuenta.
// Se puede parar, volver atrás y repetir solo el paso que no se entienda.
import { useEffect, useRef, useState } from 'preact/hooks'
import guion from '../contenido/explicacion-division.json'
import { type Cuenta, acciones, divide, fmt, leeDec, quitaComa, vista } from '../lib/division'
import { Cuaderno } from './Cuaderno'

type VistaGuion = { tipo: 'titulo' } | { tipo: 'idea' } | { tipo: 'mover'; fase: number } | { tipo: 'cuenta'; n: number; final?: boolean }
interface Escena { id: string; texto: string; vista: VistaGuion }
interface Ejemplo { id: string; titulo: string; a: string; b: string; escenas: Escena[] }
const EJEMPLOS = guion.ejemplos as Ejemplo[]

const audio = (id: string) => `${import.meta.env.BASE_URL}audio/division/${id}.mp3`

function cuentaDe(e: Ejemplo): Cuenta {
  const mv = quitaComa(leeDec(e.a)!, leeDec(e.b)!)
  return divide(mv.D, mv.d)!
}

/** Lo que se dice debajo de la cuenta en cada paso (las operaciones a la vista) */
function nota(c: Cuenta, n: number): string {
  const a = acciones(c)[n - 1]
  if (!a) return ''
  if (a.k === 'grupo') return c.empiezaCero ? `Cogemos ${c.pasos[0].parcial}` : `Cogemos el ${c.pasos[0].parcial}: el ${c.d} cabe`
  if (a.k === 'q') { const p = c.pasos[a.i]; return `${p.q} × ${c.d} = ${p.q * c.d}` }
  if (a.k === 'r') { const p = c.pasos[a.i]; return `${p.parcial} − ${p.q * c.d} = ${p.r}` }
  if (a.k === 'baja') { const p = c.pasos[a.i]; return p.anadido ? `Añadimos un 0: ${p.parcial}` : `Bajamos el ${c.cifras[p.fin]}: ${p.parcial}` }
  if (a.k === 'coma') return 'Coma en el cociente'
  return '0 en el cociente y la coma'
}

function Mover({ e, fase }: { e: Ejemplo; fase: number }) {
  const a = leeDec(e.a)!, b = leeDec(e.b)!
  const mv = quitaComa(a, b)
  const marcaDecimales = (t: string) => {
    const [ent, dec] = t.split(',')
    return <>{ent}{dec != null && <><span class="coma-grande">,</span><span class="decimales">{dec}</span></>}</>
  }
  const nuevoD = fmt(mv.D)
  const sinCeros = nuevoD.length - mv.ceros
  return (
    <div class="pizarra mover">
      <div class="op">{marcaDecimales(e.a)} <span class="signo">:</span> {marcaDecimales(e.b)}</div>
      {fase >= 1 && (
        <div class="op nueva">
          <span class={fase >= 2 ? '' : 'pendiente'}>{fase >= 2 ? <>{nuevoD.slice(0, sinCeros)}<span class="ceros">{nuevoD.slice(sinCeros)}</span></> : '?'}</span>
          <span class="signo">:</span> {mv.d}
        </div>
      )}
      {fase >= 1 && <div class="flecha">La coma se mueve {mv.k === 1 ? 'un lugar' : `${mv.k} lugares`} a la derecha en los dos números (× {10 ** mv.k})</div>}
    </div>
  )
}

function Vista({ e, v, c }: { e: Ejemplo; v: VistaGuion; c: Cuenta }) {
  if (v.tipo === 'titulo') return <div class="pizarra"><div class="op grande">{e.a} <span class="signo">:</span> {e.b}</div></div>
  if (v.tipo === 'idea') return (
    <div class="pizarra">
      <div class="op">6 <span class="signo">:</span> 3 = 2</div>
      <div class="op">60 <span class="signo">:</span> 30 = 2</div>
      <div class="flecha">Los dos × 10: el resultado es el mismo</div>
    </div>
  )
  if (v.tipo === 'mover') return <Mover e={e} fase={v.fase} />
  return (
    <div class="pizarra">
      <Cuaderno c={c} v={vista(c, v.n)} />
      <div class="nota-cuenta">{v.final ? `${e.a} : ${e.b} = ${c.cociente}` : nota(c, v.n)}</div>
    </div>
  )
}

export function Explicacion() {
  const [ej, setEj] = useState(0)
  const [i, setI] = useState(0)
  const [sonando, setSonando] = useState(false)
  const [despacio, setDespacio] = useState(false)
  const ref = useRef<HTMLAudioElement>(null)
  const e = EJEMPLOS[ej]
  const esc = e.escenas[i]
  const c = cuentaDe(e)

  useEffect(() => {
    const au = ref.current
    if (!au) return
    au.src = audio(esc.id)
    au.playbackRate = despacio ? 0.85 : 1
    if (sonando) au.play().catch(() => setSonando(false))
  }, [ej, i])

  useEffect(() => { if (ref.current) ref.current.playbackRate = despacio ? 0.85 : 1 }, [despacio])

  const ir = (n: number) => {
    if (n < 0) return
    if (n >= e.escenas.length) {
      if (ej < EJEMPLOS.length - 1) { setEj(ej + 1); setI(0) } else setSonando(false)
      return
    }
    setI(n)
  }
  const alAcabar = () => { if (sonando) setTimeout(() => ir(i + 1), 700) }
  const play = () => {
    const au = ref.current!
    if (sonando) { au.pause(); setSonando(false) } else { setSonando(true); au.play().catch(() => setSonando(false)) }
  }
  const repetir = () => { const au = ref.current!; au.currentTime = 0; setSonando(true); au.play().catch(() => setSonando(false)) }

  useEffect(() => {
    const k = (ev: KeyboardEvent) => {
      if (ev.code === 'Space') { ev.preventDefault(); play() }
      if (ev.code === 'ArrowRight') ir(i + 1)
      if (ev.code === 'ArrowLeft') ir(i - 1)
    }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  })

  return (
    <div class="explicacion">
      <div class="capitulos">
        {EJEMPLOS.map((x, k) => (
          <button key={x.id} class={'chip' + (k === ej ? ' activo' : '')} onClick={() => { setEj(k); setI(0) }}>{k + 1}. {x.titulo}</button>
        ))}
      </div>
      <Vista e={e} v={esc.vista} c={c} />
      <p class="subtitulo">{esc.texto}</p>
      <audio ref={ref} onEnded={alAcabar} preload="auto" />
      <div class="mandos">
        <button onClick={() => ir(i - 1)} disabled={i === 0} title="Paso anterior (←)">◀ Anterior</button>
        <button class="principal" onClick={play} title="Espacio">{sonando ? '❚❚ Pausa' : '▶ Escuchar'}</button>
        <button onClick={repetir} title="Repetir este paso">↻ Repetir paso</button>
        <button onClick={() => ir(i + 1)} title="Paso siguiente (→)">Siguiente ▶</button>
      </div>
      <div class="pie-mandos">
        <span>Paso {i + 1} de {e.escenas.length}</span>
        <label><input type="checkbox" checked={despacio} onChange={(x) => setDespacio((x.target as HTMLInputElement).checked)} /> Más despacio</label>
      </div>
    </div>
  )
}
