// Inglés: módulos 1, 2 y 3 de su libro (Advanced Think Ahead 1) y «Corrige tus apuntes».
import { useState } from 'preact/hooks'
import { Altavoz, Audio2, EligeIng, EscribeIng, OrdenaIng, calla } from '../componentes/EjerciciosIng'
import { Marcado } from '../componentes/Pregunta'
import { Reproductor, type EjemploR, type EscenaR } from '../componentes/Reproductor'
import { Tanda } from '../componentes/Tanda'
import guion1 from '../contenido/explicacion-ingles1.json'
import guion2 from '../contenido/explicacion-ingles2.json'
import { APUNTES, type DeTexto, MODOS_APUNTES, MODULOS_ING, type ModoIng, type ModuloIng, TEXTOS, nuevaTandaIng, porIdIng, vozDe } from '../contenido/ingles'
import { NOMBRE_LISTA, VOCABULARIO } from '../contenido/ingles-vocab'
import { apunta, leeRegistro } from '../lib/registro'

type Vista = { tipo: 'lineas'; lineas: string[]; nota?: string } | { tipo: 'tabla'; cab?: string[]; filas: string[][]; nota?: string }
type E = EscenaR & { vista: Vista }
const GUIONES: Record<number, EjemploR<E>[]> = {
  1: (guion1 as unknown as { ejemplos: EjemploR<E>[] }).ejemplos,
  2: (guion2 as unknown as { ejemplos: EjemploR<E>[] }).ejemplos,
}
function VistaIng({ v }: { v: Vista }) {
  return (
    <div class="pizarra">
      {v.tipo === 'lineas'
        ? <div class="lineas-nat">{v.lineas.map((l, i) => <div key={i + l} class="linea-com"><Marcado s={l} /></div>)}</div>
        : (
          <table class="tabla-ing">
            {v.cab && <thead><tr>{v.cab.map((c, i) => <th key={i}>{c}</th>)}</tr></thead>}
            <tbody>{v.filas.map((f, i) => <tr key={i + f[0]}>{f.map((c, j) => <td key={j}><Marcado s={c} /></td>)}</tr>)}</tbody>
          </table>
        )}
      {v.nota && <div class="nota-ojo"><Marcado s={v.nota} /></div>}
    </div>
  )
}

/** Las palabras del módulo: oírlas y taparse una columna para preguntarse. */
function Palabras({ m }: { m: ModuloIng }) {
  const [tapa, setTapa] = useState<'' | 'en' | 'es'>('')
  const [vistas, setVistas] = useState<Set<string>>(new Set())
  const cambia = (t: '' | 'en' | 'es') => { setTapa(t); setVistas(new Set()) }
  const celda = (id: string, texto: string, cual: 'en' | 'es') => (tapa === cual && !vistas.has(id)
    ? <button type="button" class="tapada" aria-label="Destapar" onClick={() => setVistas(new Set([...vistas, id]))}>{texto}</button>
    : <span class={cual} lang={cual}>{texto}</span>)
  return (
    <div>
      <p class="suave">Escucha cada palabra y repítela en voz alta. Luego tapa una columna, di la palabra y toca para comprobar.</p>
      <div class="fila-campos">
        <button class={'chip' + (tapa === '' ? ' activo' : '')} onClick={() => cambia('')}>Ver todo</button>
        <button class={'chip' + (tapa === 'es' ? ' activo' : '')} onClick={() => cambia('es')}>Tapar el español</button>
        <button class={'chip' + (tapa === 'en' ? ' activo' : '')} onClick={() => cambia('en')}>Tapar el inglés</button>
      </div>
      {m.listas.map((l) => (
        <section key={l}>
          <h3 lang="en">{NOMBRE_LISTA[l]}</h3>
          {VOCABULARIO.filter((w) => w.lista === l).map((w) => (
            <div class="fila-voc" key={w.id}><Altavoz id={'w-' + w.id} texto={tapa === 'en' ? '' : w.en} />{celda(w.id, w.en, 'en')}{celda(w.id, w.es, 'es')}</div>
          ))}
        </section>
      ))}
    </div>
  )
}

function Lectura({ id }: { id: string }) {
  const t = TEXTOS.find((x) => x.id === id)!
  return (
    <div class="lectura" lang="en">
      <h3>{t.titulo}</h3>
      {t.lineas.map(([, quien, l], i) => <p key={i}>{quien && <strong>{quien}: </strong>}{l}</p>)}
    </div>
  )
}

function TandaIng({ n, modo, volver }: { n: number; modo: ModoIng; volver: () => void }) {
  const modulo = n ? 'ingles-' + n : 'ingles-apuntes'
  return (
    <Tanda clave={`ingles${n}/${modo.id}`} nueva={() => nuevaTandaIng(n, modo.id)} idDe={(id) => id} volver={volver} textoOtra={modo.id === 'listening' || modo.id === 'reading' ? 'Otro texto' : 'Otra vez'}
      pinta={(id, sigue) => {
        const p = porIdIng.get(id)
        if (!p) return <button class="principal" onClick={() => sigue(0)}>Siguiente</button>
        const comun = { modulo, alAcabar: sigue, examen: modo.examen, voz: vozDe(id) }
        if (p.clase === 'escribe') return <EscribeIng p={p} {...comun} oye={id.startsWith('voc-oye-') ? comun.voz : undefined} />
        if (p.clase === 'ordena') return <OrdenaIng p={p} {...comun} />
        const de = (p as DeTexto).deTexto
        return <>{de && (modo.id === 'listening' ? <Audio2 id={de} /> : <Lectura id={de} />)}<EligeIng p={p} {...comun} />{de && modo.id === 'listening' && <details class="ver-texto"><summary>Ver lo que dicen (mejor cuando ya hayas contestado)</summary><Lectura id={de} /></details>}</>
      }} />
  )
}

/** Lo que estaba mal en su cuaderno, hoja por hoja: cómo estaba, cómo es y por qué. */
function Apuntes() {
  const [, pinta] = useState(0)
  const hechas = new Set(leeRegistro().filter((e) => e.modulo === 'ingles-apuntes' && e.tipo === 'hecho').map((e) => e.problema))
  return (
    <div>
      <h2>Corrige tus apuntes</h2>
      <p class="mensaje nota">Tus apuntes tienen algunos errores, y si estudias con ellos se te quedan. Coge el cuaderno y ve corrigiéndolos hoja por hoja. Si ves algo más que no te cuadra, envía una nota.</p>
      {APUNTES.map((h) => {
        const ya = hechas.has('hoja-' + h.id)
        return (
          <details class="trimestre" open={!ya} key={h.id + ya}>
            <summary><span class="nombre-trimestre">{h.titulo}</span> <span class="suave">· {ya ? 'corregida ✓' : h.errores.length + (h.errores.length === 1 ? ' cosa' : ' cosas')}</span></summary>
            {h.errores.map(([mal, bien, por]) => (
              <div class="apunte" key={mal}>
                <span class="antes">✗ {mal}</span><span class="ahora">✓ {bien}</span><span class="por">{por}</span>
              </div>
            ))}
            {!ya && <p><button onClick={() => { apunta({ modulo: 'ingles-apuntes', problema: 'hoja-' + h.id, tipo: 'hecho', fallos: 0, datos: { modo: 'ing-corregido' } }); pinta((x) => x + 1) }}>Ya la he corregido en mi cuaderno</button></p>}
          </details>
        )
      })}
      {MODOS_APUNTES.map((x) => <Enlace key={x.id} ruta={'apuntes/' + x.id} titulo={x.titulo} texto={x.texto} />)}
    </div>
  )
}
const Enlace = ({ ruta, titulo, texto }: { ruta: string; titulo: string; texto: string }) => (
  <a class="tarjeta modulo" href={'#/ingles/' + ruta}><span class="nombre">{titulo}</span><span class="suave">{texto}</span></a>
)

export function Ingles({ mod, sub }: { mod: string; sub?: string }) {
  const volver = () => { calla(); location.hash = '/ingles/' + mod }
  if (mod === 'apuntes') {
    const x = MODOS_APUNTES.find((y) => y.id === sub)
    return x ? <><h2>{x.titulo}</h2><TandaIng n={0} modo={x} volver={volver} /></> : <Apuntes />
  }
  const m = MODULOS_ING.find((x) => x.ruta === mod)!
  if (sub === 'explicacion' && GUIONES[m.n]) return <><h2>{m.titulo}, paso a paso</h2><Reproductor ejemplos={GUIONES[m.n]} carpeta={'ingles' + m.n} vista={(e) => <VistaIng v={e.vista} />} /></>
  if (sub === 'palabras') return <><h2>Las palabras · {m.titulo}</h2><Palabras m={m} /></>
  const x = m.modos.find((y) => y.id === sub)
  if (x) return <><h2>{x.titulo.replace(/^\d\. /, '')}</h2>{x.examen && <p class="suave">Sin apuntes, como en clase: un intento en cada pregunta.</p>}<TandaIng key={mod + x.id} n={m.n} modo={x} volver={volver} /></>
  return (
    <div>
      <h2>{m.titulo}</h2>
      <p class="suave">{m.intro}</p>
      {m.explicacion && <Enlace ruta={mod + '/explicacion'} titulo="▶ Ver la explicación" texto={m.explicacion} />}
      <Enlace ruta={mod + '/palabras'} titulo="🔊 Las palabras" texto="Todas las del módulo, con su pronunciación. Puedes tapar una columna para preguntarte." />
      <h3>Practicar</h3>
      {m.nota && <p class="suave">{m.nota}</p>}
      {m.modos.map((y) => <Enlace key={y.id} ruta={mod + '/' + y.id} titulo={y.titulo} texto={y.texto} />)}
    </div>
  )
}
