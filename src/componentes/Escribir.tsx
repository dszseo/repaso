// Un ejercicio de mecanografía: copia el texto que ve. Si se equivoca, la letra queda en rojo
// y sigue adelante. Sin reloj a la vista: al terminar, solo las pulsaciones por minuto y los fallos.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { clic, ponSonido, sonidoActivo } from '../lib/sonido'
import { aprueba, maxFallos, ppm, textoDe, type Ejercicio } from '../lib/mecanografia'
import { apunta } from '../lib/registro'
import { pulsaciones } from '../lib/teclado'
import { TecladoManos, type Destello } from './TecladoManos'

interface Fin { ppm: number; fallos: number; max: number; aprobado: boolean }

export function Escribir({ ejercicio, siguiente, volver }: {
  ejercicio: Ejercicio
  siguiente: (() => void) | null
  volver: () => void
}) {
  const [intento, setIntento] = useState(0)
  const texto = useMemo(() => textoDe(ejercicio), [ejercicio.id, intento])
  const [pos, setPos] = useState(0)
  const [mal, setMal] = useState<Set<number>>(new Set())
  const [paso, setPaso] = useState(0) // dentro de un carácter con tilde: 0 = tilde, 1 = vocal
  const [destello, setDestello] = useState<Destello | null>(null)
  const [foco, setFoco] = useState(true)
  const [fin, setFin] = useState<Fin | null>(null)
  const [sonido, setSonido] = useState(sonidoActivo())
  const area = useRef<HTMLTextAreaElement>(null)
  const caja = useRef<HTMLDivElement>(null)
  const ultimoCode = useRef('')
  const t0 = useRef(0)
  const tUlt = useRef(0)
  const falladas = useRef<Record<string, number>>({})
  const cambios = useRef<Record<string, number>>({})
  const leido = useRef('') // lo ya leído de la caja de escritura (ver leeArea)
  const estado = useRef({ pos: 0, mal: new Set<number>(), texto, terminado: false })
  estado.current.texto = texto

  // al irse a mitad, se apunta el rato que ha estado
  useEffect(() => () => {
    const s = estado.current
    if (!s.terminado && s.pos > 0) apunta({
      modulo: 'meca', problema: ejercicio.id, tipo: 'dejado', fallos: s.mal.size,
      datos: { ms: Math.round(tUlt.current - t0.current), caracteres: s.pos, total: s.texto.length },
    })
  }, [ejercicio.id, intento])

  useEffect(() => { area.current?.focus() }, [intento, ejercicio.id])

  useEffect(() => {
    caja.current?.querySelector('.cursor')?.scrollIntoView({ block: 'nearest' })
  }, [pos])

  const reinicia = () => {
    estado.current = { pos: 0, mal: new Set(), texto, terminado: false }
    falladas.current = {}; cambios.current = {}; t0.current = 0
    leido.current = ''; if (area.current) area.current.value = ''
    setPos(0); setMal(new Set()); setPaso(0); setFin(null); setIntento((n) => n + 1)
  }

  const termina = () => {
    const s = estado.current
    s.terminado = true
    const ms = Math.round(tUlt.current - t0.current)
    const fallos = s.mal.size
    const max = maxFallos(s.texto.length)
    const aprobado = fallos <= max
    const v = ppm(s.texto.length, ms)
    if (aprobado) aprueba(ejercicio.id)
    apunta({
      modulo: 'meca', problema: ejercicio.id, tipo: 'hecho', fallos,
      datos: { ms, caracteres: s.texto.length, ppm: v, aprobado, max, falladas: falladas.current, cambios: cambios.current },
    })
    setFin({ ppm: v, fallos, max, aprobado })
  }

  const escribe = (c: string) => {
    const s = estado.current
    if (s.terminado || s.pos >= s.texto.length) return
    if (c === '\n' || c === '\r' || c === '\t') return
    const ahora = performance.now()
    if (!t0.current) t0.current = ahora
    tUlt.current = ahora
    const esperado = s.texto[s.pos]
    const bien = c === esperado
    if (!bien) {
      s.mal = new Set(s.mal).add(s.pos)
      falladas.current[esperado] = (falladas.current[esperado] || 0) + 1
      const k = `${esperado}>${c}`
      cambios.current[k] = (cambios.current[k] || 0) + 1
      setMal(s.mal)
    }
    setDestello({ code: ultimoCode.current, bien, n: ahora })
    // una tilde suelta donde no tocaba (Windows escribe «´» + la letra): un fallo en esa letra,
    // pero la letra que viene detrás se sigue comprobando en su sitio
    if (!bien && '´¨`^'.includes(c)) { setPaso(0); return }
    s.pos++
    setPos(s.pos); setPaso(0)
    if (s.pos >= s.texto.length) termina()
  }

  // Lo escrito se lee comparando con lo ya leído, no vaciando la caja en cada letra: los teclados
  // de móvil y tablet «componen» la palabra y, si se la vacías a medias, la vuelven a mandar entera.
  const leeArea = (componiendo = false) => {
    const a = area.current!
    const v = a.value
    let nuevo = v.startsWith(leido.current) ? v.slice(leido.current.length) : v.length > leido.current.length ? v.slice(leido.current.length) : ''
    if (componiendo) {
      // tilde de Windows a medio escribir («´» y luego la vocal): se espera a la letra completa
      const k = [...nuevo].findIndex((c) => '´¨`^'.includes(c))
      if (k >= 0) nuevo = [...nuevo].slice(0, k).join('')
    }
    leido.current += nuevo
    if (v.length < leido.current.length) leido.current = v
    for (const c of nuevo) escribe(c)
    if (!componiendo && (v.length > 40 || v.endsWith(' ') || !v.length)) { a.value = ''; leido.current = '' }
  }

  const onKeyDown = (e: KeyboardEvent) => {
    ultimoCode.current = e.code
    if (!e.repeat && !estado.current.terminado && !['Shift', 'Control', 'Alt', 'AltGraph', 'Meta', 'CapsLock', 'Tab', 'Enter', 'Backspace', 'Escape'].includes(e.key)) clic()
    if (e.key === 'Tab' || e.key === 'Enter') { e.preventDefault(); return }
    if (e.key === 'Backspace') { e.preventDefault(); return } // los fallos se quedan: se sigue adelante
    if (e.key === 'Dead') {
      const p = pulsaciones(estado.current.texto[estado.current.pos] || '')
      if (p && p.length > 1 && p[0].code === e.code) setPaso(1)
      else setDestello({ code: e.code, bien: false, n: performance.now() })
    }
  }

  const onInput = (e: Event) => leeArea((e as InputEvent).isComposing)

  const actual = texto[pos]
  const ps = actual ? pulsaciones(actual) : null
  const pulsacion = ps ? ps[Math.min(paso, ps.length - 1)] : null
  const previo = pos > 0 ? pulsaciones(texto[pos - 1]) : null
  const pulgar = previo && previo[previo.length - 1].dedo[0] === 'R' && previo[0].code !== 'Space' ? 'L1' : 'R1'

  return (
    <div class="escribir" onClick={() => area.current?.focus()}>
      <textarea ref={area} class="captura" aria-label="Escribe aquí" autoCapitalize="off" autoComplete="off" spellcheck={false}
        onKeyDown={onKeyDown} onInput={onInput} onCompositionEnd={() => leeArea(false)} autoCorrect="off" {...{ writingsuggestions: "false" }}
        onFocus={() => setFoco(true)} onBlur={() => setFoco(false)} />
      <div class="barra-meca">
        <button class="chip pequeno" aria-pressed={sonido} title="Sonido al pulsar las teclas"
          onClick={() => { ponSonido(!sonido); setSonido(!sonido) }}>{sonido ? '🔊 Sonido de teclas' : '🔇 Sin sonido'}</button>
      </div>
      <div ref={caja} class={'texto-meca' + (foco || fin ? '' : ' sin-foco')}>
        {[...texto].map((c, i) => (
          <span key={i} class={i === pos && !fin ? 'cursor' : i < pos ? (mal.has(i) ? 'mal' : 'hecho') : ''}>{c}</span>
        ))}
        {!foco && !fin && <div class="aviso-foco">Haz clic aquí para seguir escribiendo</div>}
      </div>
      {fin ? (
        <div class="fin-tanda fin-meca">
          <p class="ppm"><strong>{fin.ppm}</strong> pulsaciones por minuto</p>
          {fin.aprobado ? (
            <p>{fin.fallos === 0 ? 'Sin ningún fallo.' : fin.fallos === 1 ? 'Un fallo.' : `${fin.fallos} fallos.`} Ejercicio superado.</p>
          ) : (
            <p>Esta vez han sido {fin.fallos} fallos y para pasar hacen falta {fin.max} o menos. Vuelve a probar con calma, sin mirar el teclado.</p>
          )}
          <div class="mandos">
            {fin.aprobado && siguiente && <button class="principal" autoFocus onClick={siguiente}>Siguiente</button>}
            <button autoFocus={!fin.aprobado} class={fin.aprobado ? '' : 'principal'} onClick={(e) => { e.stopPropagation(); reinicia() }}>Repetir</button>
            <button onClick={volver}>Volver a la lección</button>
          </div>
        </div>
      ) : (
        <TecladoManos pulsacion={pulsacion} pulgar={pulgar} destello={destello} />
      )}
    </div>
  )
}
