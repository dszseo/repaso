// Ejercicios de Inglés: elegir, escribir, ordenar una frase y escuchar. Primer fallo: una pista. Segundo: se le enseña
// la respuesta y, si era de escribir, la copia una vez bien. En el examen de prueba («examen») hay un solo intento.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { abre, corrige, limpiaIng } from '../lib/ingles'
import { apunta, type Evento } from '../lib/registro'
import type { Elige, Escribe, Ordena } from '../contenido/ingles-gramatica'
import { mezcla } from '../pantallas/Naturales'
import { useApuntaHecho } from './Tanda'

// ---------- sonido: solo uno a la vez ----------
const BASE = `${import.meta.env.BASE_URL}audio/ingles/`
let sonando: HTMLAudioElement | null = null
export const calla = () => { sonando?.pause(); sonando = null }
export function suena(id: string, despacio = false) {
  calla()
  const a = new Audio(`${BASE}${id}.mp3`)
  a.playbackRate = despacio ? 0.8 : 1
  sonando = a
  a.play().catch(() => { /* sin sonido en este navegador */ })
  return a
}
export const Altavoz = ({ id, texto = '' }: { id: string; texto?: string }) => (
  <button type="button" class="altavoz" title="Escuchar" aria-label={'Escuchar ' + texto} onClick={() => suena(id)}>🔊</button>
)
/** Un audio largo: escuchar, pausa, desde el principio y más despacio. */
export function Audio2({ id }: { id: string }) {
  const [va, setVa] = useState(false)
  const [despacio, setDespacio] = useState(false)
  const ref = useRef<HTMLAudioElement>(null)
  useEffect(() => { if (ref.current) ref.current.playbackRate = despacio ? 0.8 : 1 }, [despacio])
  const toca = (desdeCero = false) => {
    const a = ref.current!
    if (va && !desdeCero) { a.pause(); return }
    if (sonando !== a) calla()
    if (desdeCero) a.currentTime = 0
    sonando = a; a.playbackRate = despacio ? 0.8 : 1
    a.play().catch(() => setVa(false))
  }
  return (
    <div class="audio-ing">
      <audio ref={ref} src={`${BASE}${id}.mp3`} preload="auto" onPlay={() => setVa(true)} onPause={() => setVa(false)} onEnded={() => setVa(false)} />
      <button type="button" class="principal" onClick={() => toca()}>{va ? '❚❚ Pausa' : '▶ Escuchar'}</button>
      <button type="button" onClick={() => toca(true)}>↻ Desde el principio</button>
      <label><input type="checkbox" checked={despacio} onChange={(e) => setDespacio((e.target as HTMLInputElement).checked)} /> Más despacio</label>
    </div>
  )
}

type Msg = { clase: 'mal' | 'bien'; texto: string } | null
interface Comun { modulo: string; alAcabar: (f: number) => void; examen?: boolean; /** audio que suena al terminar (la palabra bien dicha) */ voz?: string }

function useFin({ modulo, id, modo, alAcabar }: { modulo: string; id: string; modo: string; alAcabar: (f: number) => void }) {
  const apuntaHecho = useApuntaHecho()
  return (fallos: number, datos: Record<string, unknown> = {}) => { calla(); apuntaHecho({ modulo, problema: id, tipo: 'hecho', fallos, datos: { modo, ...datos } }); alAcabar(fallos) }
}
const Frase = ({ s }: { s: string }) => <>{s.split('___').map((t, i) => <span key={i}>{i > 0 && <span class="hueco-ing" aria-label="hueco" />}{t}</span>)}</>
/** El texto del ejercicio; sin él, nada. */
const Texto = ({ t }: { t?: string[] }) => (t ? <blockquote class="definicion frase-ing">{t.map((l, i) => <div key={i}><Frase s={l} /></div>)}</blockquote> : null)

export function EligeIng({ p, modulo, alAcabar, examen, voz }: { p: Elige } & Comun) {
  const fin = useFin({ modulo, id: p.id, modo: p.modo, alAcabar })
  const opciones = useMemo(() => (p.mezclar ? mezcla([...p.opciones]) : [...p.opciones]), [p.id])
  const [fuera, setFuera] = useState<string[]>([])
  const [hecho, setHecho] = useState(false)
  const [msg, setMsg] = useState<Msg>(null)
  const elige = (o: string) => {
    if (hecho) return
    if (o === p.bien) { setMsg({ clase: 'bien', texto: (fuera.length ? '' : '¡Bien! ') + p.porque }); setHecho(true); if (voz) suena(voz); return }
    apunta({ modulo, problema: p.id, tipo: p.tipo as Evento['tipo'] })
    const pista = p.pista?.[o] ?? `«${o}» no es.`
    if (examen || fuera.length) { setMsg({ clase: 'mal', texto: `${pista} La respuesta es: ${p.bien}. ${p.porque}` }); setHecho(true); if (voz) suena(voz) }
    else setMsg({ clase: 'mal', texto: pista + ' Prueba otra vez.' })
    setFuera((x) => [...x, o])
  }
  return (
    <div class="ejercicio-pal">
      <p class="enunciado-pal">{p.enunciado}</p>
      <Texto t={p.texto} />
      <div class="opciones">
        {opciones.map((o) => (
          <button key={o} class={'opcion' + (hecho && o === p.bien ? ' acierto' : '') + (fuera.includes(o) ? ' descartada' : '')} disabled={hecho || fuera.includes(o)} onClick={() => elige(o)}>{o}</button>
        ))}
      </div>
      {msg && <p class={'mensaje ' + msg.clase} role="status">{msg.texto}</p>}
      {hecho && <button class="principal" autoFocus onClick={() => fin(fuera.length)}>Siguiente</button>}
    </div>
  )
}

export function EscribeIng({ p, modulo, alAcabar, examen, voz, oye }: { p: Escribe; /** se escucha antes de escribir */ oye?: string } & Comun) {
  const fin = useFin({ modulo, id: p.id, modo: p.modo, alAcabar })
  const [v, setV] = useState('')
  const [fallos, setFallos] = useState(0)
  const [msg, setMsg] = useState<Msg>(null)
  const [fase, setFase] = useState<'escribe' | 'copia' | 'fin'>('escribe')
  const primera = useRef('')
  const campo = useRef<HTMLInputElement>(null)
  const validas = [p.bien, ...(p.vale ?? [])]
  const largo = Math.max(...validas.map((x) => x.length))
  const comprueba = (e: Event) => {
    e.preventDefault()
    if (!limpiaIng(v)) { campo.current?.focus(); return }
    if (fase === 'copia') {
      if (validas.some((x) => limpiaIng(x) === limpiaIng(v) || abre(x) === abre(v))) { setMsg({ clase: 'bien', texto: 'Eso es. ' + p.porque }); setFase('fin'); if (voz) suena(voz) }
      else setMsg({ clase: 'mal', texto: `Cópiala letra a letra: ${p.bien}` })
      return
    }
    const r = corrige(v, validas, p.tipo, p.errores)
    if (r.ok) { setMsg({ clase: 'bien', texto: (fallos ? '' : '¡Bien! ') + p.porque }); setFase('fin'); if (voz) suena(voz); return }
    primera.current ||= v.trim()
    apunta({ modulo, problema: p.id, tipo: (r.tipo ?? p.tipo) as Evento['tipo'], datos: { puso: v.trim().slice(0, 120) } })
    setFallos(fallos + 1)
    if (examen) { setMsg({ clase: 'mal', texto: `Es: ${p.bien}. ${p.porque}` }); setFase('fin'); return }
    if (fallos >= 1) { setMsg({ clase: 'mal', texto: `Es: ${p.bien}. ${p.porque} Escríbela tú una vez bien.` }); setFase('copia'); setV(''); campo.current?.focus(); return }
    setMsg({ clase: 'mal', texto: (r.pista ?? p.pista ?? 'No es esa.') + ' Prueba otra vez.' })
    campo.current?.focus()
  }
  return (
    <form class="ejercicio-pal" onSubmit={comprueba}>
      <p class="enunciado-pal">{p.enunciado}</p>
      {oye && <Audio2 id={oye} />}
      <Texto t={p.texto} />
      <div class="fila-campos">
        <input ref={campo} class="campo-ing" value={v} disabled={fase === 'fin'} onInput={(e) => setV((e.target as HTMLInputElement).value)} style={{ width: `${Math.min(34, Math.max(12, largo + 4))}ch` }}
          autoCapitalize="off" autoComplete="off" spellcheck={false} lang="en" aria-label="Tu respuesta en inglés" autoFocus {...{ autoCorrect: 'off' }} />
        {fase !== 'fin' && <button class="principal" type="submit">Comprobar</button>}
      </div>
      {msg && <p class={'mensaje ' + msg.clase} role="status">{msg.texto}</p>}
      {fase === 'fin' && <button class="principal" type="button" autoFocus onClick={() => fin(fallos, primera.current ? { puso: primera.current.slice(0, 120) } : {})}>Siguiente</button>}
    </form>
  )
}

export function OrdenaIng({ p, modulo, alAcabar, examen }: { p: Ordena } & Comun) {
  const fin = useFin({ modulo, id: p.id, modo: p.modo, alAcabar })
  const fichas = useMemo(() => {
    const i = p.fichas.map((_, k) => k)
    for (let n = 0; n < 20; n++) { const m = mezcla([...i]); if (m.some((x, k) => x !== k)) return m }
    return i.reverse()
  }, [p.id])
  const [puestas, setPuestas] = useState<number[]>([])
  const [fallos, setFallos] = useState(0)
  const [msg, setMsg] = useState<Msg>(null)
  const [hecho, setHecho] = useState(false)
  const bien = p.fichas.join(' ')
  const comprueba = () => {
    const s = puestas.map((i) => p.fichas[i]).join(' ')
    if ([bien, ...(p.vale ?? [])].some((x) => limpiaIng(x) === limpiaIng(s))) { setMsg({ clase: 'bien', texto: (fallos ? '' : '¡Bien! ') + p.porque }); setHecho(true); return }
    apunta({ modulo, problema: p.id, tipo: p.tipo as Evento['tipo'], datos: { puso: s.slice(0, 120) } })
    setFallos(fallos + 1)
    if (examen || fallos >= 1) { setMsg({ clase: 'mal', texto: `Es: ${bien}${p.cierre} ${p.porque}` }); setHecho(true) }
    else { setMsg({ clase: 'mal', texto: p.pista + ' Prueba otra vez.' }); setPuestas([]) }
  }
  return (
    <div class="ejercicio-pal">
      <p class="enunciado-pal">{p.enunciado}</p>
      <div class="orden-puesto" aria-label="Tu frase">
        {puestas.map((i) => <button type="button" key={i} class="ficha-ing" disabled={hecho} title="Quitar" onClick={() => setPuestas(puestas.filter((x) => x !== i))}>{p.fichas[i]}</button>)}
        {!puestas.length && <span class="suave">Toca las palabras en orden.</span>}
        <span class="cierre-ing">{p.cierre}</span>
      </div>
      <div class="opciones">
        {fichas.map((i) => <button type="button" key={i} class="ficha-ing" disabled={hecho || puestas.includes(i)} onClick={() => setPuestas([...puestas, i])}>{p.fichas[i]}</button>)}
      </div>
      {!hecho && <button class="principal" type="button" disabled={puestas.length < p.fichas.length} onClick={comprueba}>Comprobar</button>}
      {msg && <p class={'mensaje ' + msg.clase} role="status">{msg.texto}</p>}
      {hecho && <button class="principal" type="button" autoFocus onClick={() => fin(fallos)}>Siguiente</button>}
    </div>
  )
}
