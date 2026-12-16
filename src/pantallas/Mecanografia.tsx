// Mecanografía: lista de lecciones → lección (explicación y ejercicios) → ejercicio.
import { Escribir } from '../componentes/Escribir'
import { LECCIONES } from '../contenido/mecanografia'
import { leeRegistro } from '../lib/registro'
import { TODOS, abierto, ejerciciosDe, leccionAbierta, leccionHecha, leeProgreso } from '../lib/mecanografia'

const ir = (r: string) => { location.hash = '/' + r }

export function Mecanografia({ leccion, ejercicio }: { leccion?: string; ejercicio?: string }) {
  const p = leeProgreso()
  const l = LECCIONES.find((x) => x.id === leccion)

  if (l && ejercicio) {
    const e = TODOS.find((x) => x.id === ejercicio)
    if (!e || !abierto(e.id, p)) { ir('meca/' + l.id); return null }
    const i = TODOS.indexOf(e)
    const sig = TODOS[i + 1]
    const n = LECCIONES.indexOf(l) + 1
    return (
      <>
        <h2 class="titulo-meca">{l.textos ? e.titulo : <>Lección {n} · {l.titulo} <span class="suave">· {e.titulo}</span></>}</h2>
        <Escribir key={e.id} ejercicio={e}
          siguiente={sig ? () => ir(`meca/${sig.leccion.id}/${sig.id}`) : null}
          volver={() => ir('meca/' + l.id)} />
      </>
    )
  }

  if (l) {
    const n = LECCIONES.indexOf(l) + 1
    // último resultado de cada ejercicio (de cualquiera de los dos portátiles)
    const ultimo = new Map<string, { ppm?: number; fallos?: number }>()
    for (const ev of leeRegistro()) if (ev.modulo === 'meca' && ev.tipo === 'hecho') ultimo.set(ev.problema, { ppm: ev.datos?.ppm as number, fallos: ev.fallos })
    const resultado = (id: string) => {
      const u = ultimo.get(id)
      if (!u || u.ppm == null) return ''
      return ` · la última vez ${u.ppm} ppm, ${u.fallos === 1 ? '1 fallo' : `${u.fallos ?? 0} fallos`}`
    }
    return (
      <div>
        <h2>{l.textos ? l.titulo : `Lección ${n} · ${l.titulo}`}</h2>
        <p class="explica-meca">{l.explicacion}</p>
        {ejerciciosDe(l).map((e) => {
          const ok = p.aprobados.includes(e.id)
          return abierto(e.id, p) ? (
            <a class="tarjeta modulo fila" href={`#/meca/${l.id}/${e.id}`} key={e.id}>
              <span class="nombre">{e.titulo}</span>
              <span class="suave">{(ok ? 'Hecho ✓' : 'Empezar') + resultado(e.id)}</span>
            </a>
          ) : (
            <div class="tarjeta modulo fila apagado" key={e.id}>
              <span class="nombre">{e.titulo}</span>
              <span class="suave">Al terminar el anterior</span>
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div>
      <h2>Mecanografía</h2>
      <p class="suave">Copia el texto sin mirar el teclado. Para pasar al siguiente ejercicio hay que tener pocos fallos; no hay prisa.</p>
      {LECCIONES.map((x, i) => {
        const hecha = leccionHecha(x, p)
        return leccionAbierta(x, p) ? (
          <a class="tarjeta modulo fila" href={`#/meca/${x.id}`} key={x.id}>
            <span class="nombre">{x.textos ? x.titulo : `${i + 1}. ${x.titulo}`}</span>
            <span class="suave">{hecha ? 'Hecha ✓' : 'Ahora'}</span>
          </a>
        ) : (
          <div class="tarjeta modulo fila apagado" key={x.id}>
            <span class="nombre">{x.textos ? x.titulo : `${i + 1}. ${x.titulo}`}</span>
            <span class="suave">Al terminar la anterior</span>
          </div>
        )
      })}
    </div>
  )
}
