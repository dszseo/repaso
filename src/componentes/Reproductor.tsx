// Explicación «como un vídeo» para cualquier tema: escenas con voz; se puede parar, volver atrás
// y repetir el paso que no se entienda. Cada tema pone su propia pizarra (vista).
import type { ComponentChildren } from 'preact'
import { useEffect, useRef, useState } from 'preact/hooks'

export interface EscenaR { id: string; texto: string }
export interface EjemploR<E extends EscenaR> { id: string; titulo: string; escenas: E[] }

export function Reproductor<E extends EscenaR>({ ejemplos, carpeta, vista }: {
  ejemplos: EjemploR<E>[]
  /** carpeta de los mp3 dentro de public/audio */
  carpeta: string
  vista: (e: E) => ComponentChildren
}) {
  const [ej, setEj] = useState(0)
  const [i, setI] = useState(0)
  const [sonando, setSonando] = useState(false)
  const [despacio, setDespacio] = useState(false)
  const ref = useRef<HTMLAudioElement>(null)
  const e = ejemplos[ej]
  const esc = e.escenas[i]

  useEffect(() => {
    const au = ref.current
    if (!au) return
    au.src = `${import.meta.env.BASE_URL}audio/${carpeta}/${esc.id}.mp3`
    au.playbackRate = despacio ? 0.85 : 1
    if (sonando) au.play().catch(() => setSonando(false))
  }, [ej, i])
  useEffect(() => { if (ref.current) ref.current.playbackRate = despacio ? 0.85 : 1 }, [despacio])

  const ir = (n: number) => {
    if (n < 0) return
    if (n >= e.escenas.length) {
      if (ej < ejemplos.length - 1) { setEj(ej + 1); setI(0) } else setSonando(false)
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
      if ((ev.target as HTMLElement)?.tagName === 'INPUT') return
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
        {ejemplos.map((x, k) => (
          <button key={x.id} class={'chip' + (k === ej ? ' activo' : '')} onClick={() => { setEj(k); setI(0) }}>{k + 1}. {x.titulo}</button>
        ))}
      </div>
      {vista(esc)}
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
