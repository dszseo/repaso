// El plan de la recuperación de Mates, semana a semana, con lo de hoy marcado.
import { Recomendados } from './Repite'
import { EXAMEN, SEMANAS, fechaCorta, hoyISO, paraHoy } from '../contenido/recuperacion'

export function Recuperacion() {
  const hoy = hoyISO()
  const ph = paraHoy(hoy)
  return (
    <div>
      <h2>Recuperación de Matemáticas</h2>
      <p class="suave">Examen el {fechaCorta(EXAMEN)}: MCD y mcm, números naturales, números enteros y fracciones. Unos 20-30 minutos al día.</p>
      <Recomendados todos />
      {SEMANAS.map((s) => {
        const ahora = ph?.semana === s
        const contenido = (
          <>
            <span class="suave">Del {fechaCorta(s.desde)} al {fechaCorta(s.hasta)}{ahora ? ' · ahora' : ''}</span>
            <span class="nombre">{s.tema}</span>
            {ahora && ph?.dia && <span>Hoy: {ph.dia.texto}</span>}
            {!s.listo && <span class="suave">Estará listo antes de que empiece.</span>}
          </>
        )
        return s.listo
          ? <a class={'tarjeta modulo' + (ahora ? ' sigue' : '')} href={`#/${ah(s, ahora, ph?.dia?.ruta)}`} key={s.desde}>{contenido}</a>
          : <div class={'tarjeta modulo' + (ahora ? ' sigue' : ' apagado')} key={s.desde}>{contenido}</div>
      })}
    </div>
  )
}

const ah = (s: { ruta: string }, ahora: boolean, rutaDia?: string) => (ahora && rutaDia ? rutaDia : s.ruta)
