// Buscador de temas y ejercicios (por nombre). En la portada busca en todo; en una asignatura, solo en ella.
import { useState } from 'preact/hooks'
import { busca } from '../contenido/indice'

export function Buscador({ asignatura }: { asignatura?: string }) {
  const [q, setQ] = useState('')
  const rs = busca(q, asignatura)
  const max = 12
  return (
    <div class="buscador">
      <input type="search" class="campo-buscar" value={q} aria-label="Buscar un tema o un ejercicio"
        placeholder={asignatura ? `Buscar en ${asignatura}…` : 'Buscar un tema o un ejercicio (fracciones, mcm, narrador…)'}
        onInput={(e) => setQ((e.target as HTMLInputElement).value)} />
      {q.trim() !== '' && (
        <div class="resultados" role="list">
          {!rs.length && <p class="suave">No hay nada con «{q.trim()}». Prueba con otra palabra.</p>}
          {rs.slice(0, max).map((e) => (
            <a class="tarjeta modulo encontrado" role="listitem" href={`#/${e.ruta}`} key={e.ruta}>
              <span class="suave">{[e.asignatura, e.tipo !== 'tema' ? e.tema : '', e.trimestre].filter(Boolean).join(' · ')}</span>
              <span class="nombre">{e.tipo === 'explicacion' ? '▶ ' : ''}{e.titulo}</span>
              <span class="suave">{e.texto}</span>
            </a>
          ))}
          {rs.length > max && <p class="suave">Y {rs.length - max} más: escribe otra palabra para afinar.</p>}
        </div>
      )}
    </div>
  )
}
