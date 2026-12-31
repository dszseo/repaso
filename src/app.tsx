import { useEffect, useState } from 'preact/hooks'
import { Explicacion } from './componentes/Explicacion'
import { TarjetaHechos } from './componentes/HojaGuardada'
import { MODULOS_DE, MisHechos } from './pantallas/MisHechos'
import { Practica } from './componentes/Practica'
import { ENLACES, NOMBRE_TRIMESTRE, TEMARIO, trimestreAbierto, type Modulo } from './contenido/temario'
import { Buscador } from './componentes/Buscador'
import { NIVELES } from './lib/generador'
import { Informe } from './pantallas/Informe'
import { MuestraIngles } from './pantallas/MuestraIngles'
import { Mecanografia } from './pantallas/Mecanografia'
import { Mcm } from './pantallas/Mcm'
import { Naturales } from './pantallas/Naturales'
import { Enteros } from './pantallas/Enteros'
import { Fracciones } from './pantallas/Fracciones'
import { RepasoFinal } from './pantallas/RepasoFinal'
import { Recomendados, Repite } from './pantallas/Repite'
import { Recuperacion } from './pantallas/Recuperacion'
import { Notas } from './pantallas/Notas'
import { Palabra } from './pantallas/Palabra'
import { Literatura } from './pantallas/Literatura'
import { Comunicacion } from './pantallas/Comunicacion'
import { Narracion } from './pantallas/Narracion'
import { paraHoy } from './contenido/recuperacion'
import { lenguaHoy } from './contenido/plan-lengua'
import { inglesHoy } from './contenido/plan-ingles'
import { Ingles } from './pantallas/Ingles'
import { LECCIONES } from './contenido/mecanografia'
import { leccionAbierta, leccionHecha } from './lib/mecanografia'

const ruta = () => location.hash.replace(/^#\/?/, '').split('/').filter(Boolean)
const ir = (r: string) => { location.hash = '/' + r }

function leccionActual() {
  const i = LECCIONES.findIndex((l) => leccionAbierta(l) && !leccionHecha(l))
  if (i < 0) return 'Todo hecho'
  const l = LECCIONES[i]
  return l.textos ? l.titulo : `Lección ${i + 1} · ${l.titulo}`
}

function ParaHoy() {
  const ph = paraHoy()
  if (!ph) return null
  const ruta = ph.dia?.ruta ?? ph.semana.ruta
  return (
    <a class="tarjeta sigue" href={ph.semana.listo ? `#/${ruta}` : '#/mates/recuperacion'}>
      <span class="suave">Para hoy · recuperación de Mates</span>
      <span class="nombre">{ph.dia ? ph.dia.texto : ph.semana.tema}</span>
      <span class="suave">{ph.semana.tema} · unos 20-30 minutos</span>
    </a>
  )
}

function LenguaHoy() {
  const d = lenguaHoy()
  if (!d) return null
  return (
    <a class="tarjeta sigue" href={`#/${d.ruta}`}>
      <span class="suave">Para hoy · Lengua, después de Mates</span>
      <span class="nombre">{d.texto}</span>
      <span class="suave">{d.tema} · unos 10-15 minutos</span>
    </a>
  )
}

function InglesHoy() {
  const d = inglesHoy()
  if (!d) return null
  return (
    <a class="tarjeta sigue" href={`#/${d.ruta}`}>
      <span class="suave">Para hoy · Inglés</span>
      <span class="nombre">{d.texto}</span>
      <span class="suave">{d.tema} · unos 10 minutos</span>
    </a>
  )
}

function Inicio() {
  return (
    <div>
      <h2 class="saludo">¿Qué repasamos hoy?</h2>
      <ParaHoy />
      <Recomendados />
      <LenguaHoy />
      <InglesHoy />
      <Buscador />
      <div class="rejilla">
        {TEMARIO.map((a) => (
          <a class="tarjeta asignatura" href={`#/${a.id}`} key={a.id}>
            <span class="nombre">{a.nombre}</span>
            <span class="suave">{a.modulos.filter((m) => m.listo).length ? a.modulos.filter((m) => m.listo).map((m) => m.titulo).join(' · ') : 'Muy pronto'}</span>
          </a>
        ))}
        <a class="tarjeta asignatura" href="#/meca">
          <span class="nombre">Mecanografía</span>
          <span class="suave">{leccionActual()}</span>
        </a>
      </div>
    </div>
  )
}

function TarjetaModulo({ a, m }: { a: string; m: Modulo }) {
  return m.listo ? (
    <a class="tarjeta modulo" href={`#/${a}/${m.id}`}>
      <span class="nombre">{m.titulo}</span>
      <span class="suave">{m.texto}</span>
    </a>
  ) : (
    <div class="tarjeta modulo apagado">
      <span class="nombre">{m.titulo}</span>
      <span class="suave">Muy pronto</span>
    </div>
  )
}

/** Los temas agrupados por trimestre: el de ahora abierto y los demás plegados (se abren con un clic). */
function Asignatura({ id }: { id: string }) {
  const a = TEMARIO.find((x) => x.id === id)
  if (!a) return <Inicio />
  const trimestres = [...new Set(a.modulos.map((m) => m.trimestre))].sort()
  const abierto = trimestreAbierto(a)
  return (
    <div>
      <h2>{a.nombre}</h2>
      {!a.modulos.length && <p class="suave">Aquí irán los temas según los vayas dando en clase.</p>}
      {a.modulos.some((m) => m.listo) && <Buscador asignatura={a.nombre} />}
      {trimestres.map((t) => {
        const ms = a.modulos.filter((m) => m.trimestre === t)
        const listos = ms.filter((m) => m.listo).length
        return (
          <details class="trimestre" open={t === abierto} key={t}>
            <summary><span class="nombre-trimestre">{NOMBRE_TRIMESTRE[t]}</span> <span class="suave">· {listos ? `${listos} ${listos === 1 ? 'tema' : 'temas'}` : 'muy pronto'}</span></summary>
            {ms.map((m) => <TarjetaModulo a={a.id} m={m} key={m.id} />)}
          </details>
        )
      })}
      {ENLACES[a.id] && <h3>Webs que manda tu profesora</h3>}
      {ENLACES[a.id]?.map((e) => (
        <a class="tarjeta modulo" href={e.url} target="_blank" rel="noopener noreferrer" key={e.url}>
          <span class="nombre">{e.titulo} ↗</span>
          <span class="suave">{e.texto} Se abre en otra pestaña.</span>
        </a>
      ))}
    </div>
  )
}

function Division({ sub, nivel }: { sub?: string; nivel?: string }) {
  const mods = ['division-decimales', 'division-decimales-coma']
  if (sub === 'explicacion') return <><h2>Cómo se divide con decimales</h2><Explicacion /></>
  if (sub === 'practica') {
    const n = Number(nivel) || 1
    return <><h2>Practicar · {NIVELES[n - 1].titulo}</h2><Practica key={n} nivel={n} volver={() => ir('mates/division')} /></>
  }
  if (sub === 'coma') return <><h2>Solo mover la coma</h2><Practica nivel={2} soloComa volver={() => ir('mates/division')} /></>
  return (
    <div>
      <h2>Divisiones con decimales</h2>
      <a class="tarjeta modulo" href="#/mates/division/explicacion">
        <span class="nombre">▶ Ver la explicación</span>
        <span class="suave">Tres ejemplos, paso a paso y con voz. Puedes pararla y repetir cada paso.</span>
      </a>
      <TarjetaHechos tema="division" modulos={mods} />
      <h3>Practicar</h3>
      {NIVELES.map((l) => (
        <a class="tarjeta modulo" href={`#/mates/division/practica/${l.n}`} key={l.n}>
          <span class="nombre">{l.titulo}</span>
          <span class="suave">{l.texto}</span>
        </a>
      ))}
      <a class="tarjeta modulo" href="#/mates/division/coma">
        <span class="nombre">Solo mover la coma</span>
        <span class="suave">Diez seguidas, solo el primer paso.</span>
      </a>
    </div>
  )
}

let ultima: string[] = [] // la pantalla en la que estaba antes de abrir las notas

export function App() {
  const [r, setR] = useState(ruta())
  useEffect(() => {
    const f = () => { setR(ruta()); scrollTo(0, 0) }
    const g = () => setR(ruta()) // progreso traído del otro portátil: repintar sin mover la página
    addEventListener('hashchange', f)
    addEventListener('repaso:progreso', g)
    return () => { removeEventListener('hashchange', f); removeEventListener('repaso:progreso', g) }
  }, [])
  if (r[0] !== 'notas') ultima = r
  let cuerpo
  if (r[0] === 'notas') cuerpo = <Notas desde={ultima} />
  else if (r[0] === 'informe') cuerpo = <Informe />
  else if (r[0] === 'muestra-ingles') cuerpo = <MuestraIngles />
  else if (r[0] === 'meca') cuerpo = <Mecanografia leccion={r[1]} ejercicio={r[2]} />
  else if (r[0] === 'mates' && r[2] === 'hechos' && MODULOS_DE[r[1]]) cuerpo = <MisHechos key={r[1]} tema={r[1]} />
  else if (r[0] === 'mates' && r[1] === 'mcm') cuerpo = <Mcm sub={r[2]} />
  else if (r[0] === 'mates' && r[1] === 'naturales') cuerpo = <Naturales sub={r[2]} />
  else if (r[0] === 'mates' && r[1] === 'enteros') cuerpo = <Enteros sub={r[2]} />
  else if (r[0] === 'mates' && r[1] === 'fracciones') cuerpo = <Fracciones sub={r[2]} />
  else if (r[0] === 'mates' && r[1] === 'final') cuerpo = <RepasoFinal sub={r[2]} />
  else if (r[0] === 'mates' && r[1] === 'repite' && r[3]) cuerpo = <Repite key={r[2] + r[3]} modulo={r[2]} id={decodeURIComponent(r[3])} />
  else if (r[0] === 'mates' && r[1] === 'recuperacion') cuerpo = <Recuperacion />
  else if (r[0] === 'lengua' && r[1] === 'palabra') cuerpo = <Palabra sub={r[2]} />
  else if (r[0] === 'lengua' && r[1] === 'literatura') cuerpo = <Literatura sub={r[2]} />
  else if (r[0] === 'lengua' && r[1] === 'comunicacion') cuerpo = <Comunicacion sub={r[2]} />
  else if (r[0] === 'lengua' && r[1] === 'narracion') cuerpo = <Narracion sub={r[2]} />
  else if (r[0] === 'ingles' && /^(apuntes|modulo[123])$/.test(r[1] ?? '')) cuerpo = <Ingles mod={r[1]} sub={r[2]} />
  else if (r[0] === 'mates' && r[1] === 'division') cuerpo = <Division sub={r[2]} nivel={r[3]} />
  else if (r[0]) cuerpo = <Asignatura id={r[0]} />
  else cuerpo = <Inicio />
  const atras = r[0] === 'notas' ? '#/' + ultima.join('/') : r[1] === 'repite' ? '#/' : r.length ? '#/' + r.slice(0, r[0] === 'mates' && r[2] === 'practica' ? 2 : r.length - 1).join('/') : null
  return (
    <div class="app">
      <header>
        {atras ? <a class="atras" href={atras}>← Volver</a> : <span />}
        <span class="cabecera-der">
          {r[0] !== 'notas' && <a class="enlace-nota" href="#/notas" title="Algo no funciona, no entiendes algo o quieres practicar más">✉ Enviar una nota</a>}
          <a class="marca" href="#/">Repaso</a>
        </span>
      </header>
      <main>{cuerpo}</main>
    </div>
  )
}
