// Una pregunta de elegir respuesta, para los temas de Lengua hechos con datos (comunicación, narración…).
// Primer fallo: una pista. Segundo: se le da la respuesta y sigue. Cada fallo se apunta con su tipo.
import { useMemo, useState } from 'preact/hooks'
import { apunta, type Evento } from '../lib/registro'
import { mezcla } from '../pantallas/Naturales'
import { useApuntaHecho } from './Tanda'

export interface PreguntaE {
  id: string
  /** práctica a la que pertenece (sale en el resumen) */
  modo: string
  /** para repartir la tanda entre clases de pregunta */
  grupo: string
  /** tipo de fallo (uno de los ETIQUETAS_… de src/lib) */
  tipo: string
  enunciado: string
  /** situación, frase o diálogo; «⟦…⟧» va en amarillo */
  texto?: string[]
  opciones: readonly string[]
  /** las opciones salen en otro orden cada vez (las de categorías fijas, no) */
  mezclar?: boolean
  bien: string
  /** al acertar, o al darle la respuesta */
  porque: string
  /** pista al elegir una opción equivocada */
  pista?: Record<string, string>
}
type Msg = { clase: 'mal' | 'bien'; texto: string } | null

/** Texto con lo que va entre «⟦…⟧» en amarillo (sin la letra separada de las cuentas de Mates). */
export function Marcado({ s }: { s: string }) {
  return <>{s.split(/(⟦[^⟧]*⟧)/).filter(Boolean).map((t, i) => (t.startsWith('⟦') ? <span key={i} class="amarillo">{t.slice(1, -1)}</span> : <span key={i}>{t}</span>))}</>
}

/** Primer fallo: pista. Segundo: se le da la respuesta y sigue. */
export function PreguntaElige({ p, modulo, alAcabar }: { p: PreguntaE; modulo: string; alAcabar: (f: number) => void }) {
  const apuntaHecho = useApuntaHecho()
  const opciones = useMemo(() => (p.mezclar ? mezcla([...p.opciones]) : [...p.opciones]), [p.id])
  const [descartadas, setDescartadas] = useState<string[]>([])
  const [fallos, setFallos] = useState(0)
  const [msg, setMsg] = useState<Msg>(null)
  const [fin, setFin] = useState(false)
  const elige = (o: string) => {
    if (fin) return
    if (o === p.bien) { setMsg({ clase: 'bien', texto: (fallos ? '' : '¡Bien! ') + p.porque }); setFin(true); return }
    apunta({ modulo, problema: p.id, tipo: p.tipo as Evento['tipo'] })
    setDescartadas((d) => [...d, o])
    const pista = p.pista?.[o] ?? `«${o}» no es.`
    if (fallos >= 1) { setMsg({ clase: 'mal', texto: `${pista} La respuesta es: ${p.bien}. ${p.porque}` }); setFin(true) }
    else setMsg({ clase: 'mal', texto: pista + ' Prueba otra vez.' })
    setFallos((k) => k + 1)
  }
  return (
    <div class="ejercicio-pal">
      <p class="enunciado-pal">{p.enunciado}</p>
      {p.texto && (p.texto.length > 1
        ? <div class="dialogo">{p.texto.map((l, i) => <div key={i} class="dialogo-linea"><Marcado s={l} /></div>)}</div>
        : <blockquote class="definicion">{p.texto[0]}</blockquote>)}
      <div class="opciones">
        {opciones.map((o) => (
          <button key={o} class={'opcion' + (fin && o === p.bien ? ' acierto' : '') + (descartadas.includes(o) ? ' descartada' : '')}
            disabled={fin || descartadas.includes(o)} onClick={() => elige(o)}>{o}</button>
        ))}
      </div>
      {msg && <p class={'mensaje ' + msg.clase} role="status">{msg.texto}</p>}
      {fin && <button class="principal" autoFocus onClick={() => { apuntaHecho({ modulo, problema: p.id, tipo: 'hecho', fallos, datos: { modo: p.modo } }); alAcabar(fallos) }}>Siguiente</button>}
    </div>
  )
}

