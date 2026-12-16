// Notas para nosotros: algo que no funciona, lo que no entiende, qué quiere practicar más o ideas.
// Van con el resto del registro al servidor (se ven en los dos portátiles) y llegan por Telegram.
import { useEffect, useState } from 'preact/hooks'
import { LECCIONES } from '../contenido/mecanografia'
import { TEMARIO } from '../contenido/temario'
import { apunta, leeRegistro } from '../lib/registro'
import { configurado, enviado, sube } from '../lib/servidor'
import { MODOS } from './Mcm'

export const MODULO_NOTAS = 'notas'
export const CLASES_NOTA = [
  { id: 'no-funciona', texto: 'Algo no funciona' },
  { id: 'no-entiendo', texto: 'No entiendo algo' },
  { id: 'practicar', texto: 'Quiero practicar más algo' },
  { id: 'mejorar', texto: 'Una idea para mejorar' },
  { id: 'otra', texto: 'Otra cosa' },
]
const MAX = 1500

/** Nombre de la pantalla en la que estaba, para saber de qué habla la nota. */
export function nombreDe(r: string[]): string {
  if (!r.length || r[0] === 'notas') return ''
  if (r[0] === 'meca') {
    const l = LECCIONES.find((x) => x.id === r[1])
    return 'Mecanografía' + (l ? ` · ${l.titulo}` : '')
  }
  const a = TEMARIO.find((x) => x.id === r[0])
  if (!a) return ''
  const m = a.modulos.find((x) => x.id === r[1])
  let t = a.nombre + (m ? ` · ${m.titulo}` : '')
  if (r[1] === 'mcm' && r[2]) t += r[2] === 'explicacion' ? ' · la explicación' : ` · ${MODOS.find((x) => x.id === r[2])?.titulo.replace(/^\d\. /, '') ?? ''}`
  return t
}

const fecha = (t: number) => new Date(t).toLocaleString('es-ES', { weekday: 'short', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })

export function Notas({ desde }: { desde: string[] }) {
  const lugar = nombreDe(desde)
  const [clase, setClase] = useState('')
  const [sobreAqui, setSobreAqui] = useState(true)
  const [texto, setTexto] = useState('')
  const [aviso, setAviso] = useState('')
  const [, repinta] = useState(0)
  useEffect(() => {
    const f = () => repinta((n) => n + 1)
    addEventListener('repaso:subido', f)
    addEventListener('repaso:progreso', f)
    return () => { removeEventListener('repaso:subido', f); removeEventListener('repaso:progreso', f) }
  }, [])

  const mias = leeRegistro().filter((e) => e.modulo === MODULO_NOTAS && e.tipo === 'nota').reverse()

  const envia = () => {
    const t = texto.trim()
    if (!t) { setAviso('Escribe primero lo que nos quieres contar.'); return }
    apunta({
      modulo: MODULO_NOTAS, problema: clase || 'otra', tipo: 'nota',
      datos: { texto: t.slice(0, MAX), sobre: sobreAqui && lugar ? lugar : '', ruta: sobreAqui ? desde.join('/') : '' },
    })
    setTexto(''); setClase('')
    setAviso(configurado() ? '¡Enviada! Gracias por contárnoslo.' : 'Guardada. Se enviará cuando este ordenador esté conectado a la app.')
    sube().then(() => repinta((n) => n + 1))
  }

  return (
    <div class="notas">
      <h2>Enviar una nota</h2>
      <p class="suave">Cuéntanos lo que quieras: algo que no funciona, algo que no entiendes, qué te gustaría practicar más o cómo mejorarías la app.</p>

      <div class="chips">
        {CLASES_NOTA.map((c) => (
          <button key={c.id} class={'chip' + (clase === c.id ? ' activo' : '')} aria-pressed={clase === c.id} onClick={() => setClase(clase === c.id ? '' : c.id)}>{c.texto}</button>
        ))}
      </div>

      {lugar && (
        <label class="sobre">
          <input type="checkbox" checked={sobreAqui} onChange={(e) => setSobreAqui((e.target as HTMLInputElement).checked)} />
          {' '}Es sobre lo que estaba haciendo: <strong>{lugar}</strong>
        </label>
      )}

      <textarea class="nota-texto" rows={6} maxLength={MAX} value={texto} placeholder="Escribe aquí…" aria-label="Tu nota"
        onInput={(e) => { setTexto((e.target as HTMLTextAreaElement).value); setAviso('') }} />
      <div class="fila-campos">
        <button class="principal" onClick={envia}>Enviar</button>
        {aviso && <span class="mensaje-corto" role="status">{aviso}</span>}
      </div>

      {mias.length > 0 && (
        <>
          <h3>Tus notas</h3>
          <ul class="lista-notas">
            {mias.map((e) => {
              const d = (e.datos ?? {}) as { texto?: string; sobre?: string }
              return (
                <li key={e.id}>
                  <div class="suave">
                    {fecha(e.t)} · {CLASES_NOTA.find((c) => c.id === e.problema)?.texto ?? 'Nota'}{d.sobre ? ` · ${d.sobre}` : ''}
                    {' · '}{enviado(e) ? <span class="ok">enviada</span> : <span>pendiente de enviar</span>}
                  </div>
                  <div class="nota-dicha">{d.texto}</div>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </div>
  )
}
