// mcm y MCD (recuperación de la 1.ª evaluación): explicación con voz, práctica paso a paso,
// los ejercicios de su hoja y sus apuntes, sin ayudas, y problemas.
import { useState } from 'preact/hooks'
import { PasoMcm } from '../componentes/PasoMcm'
import { SinAyuda, UnProblema } from '../componentes/ProblemaMcm'
import { Reproductor, type EscenaR } from '../componentes/Reproductor'
import { TablaRaya } from '../componentes/TablaRaya'
import guion from '../contenido/explicacion-mcm.json'
import { PROBLEMAS_MCM } from '../contenido/mcm-problemas'
import { DE_CLASE, escribe, factores, grupoAzar, mcd, mcm, numerosSueltos, sup, tabla, valor, type Factores } from '../lib/mcm'
import { leeRegistro } from '../lib/registro'

type Vista =
  | { tipo: 'titulo'; texto: string }
  | { tipo: 'tabla'; n: number; filas: number; pot?: boolean; comprueba?: boolean }
  | { tipo: 'potencias'; nums: number[]; marca?: 'mcd' | 'mcm'; resultado?: boolean; valor?: boolean }
  | { tipo: 'resumen' }
  | { tipo: 'problema'; p: string; clave?: boolean; tabla?: boolean }
type Escena = EscenaR & { vista: Vista }

/** Una descomposición con los factores elegidos resaltados. */
function Linea({ n, f, elegidos }: { n: number; f: Factores; elegidos?: Map<number, number> }) {
  return (
    <div class="op linea-pot">
      {n} = {[...f].map(([p, e], k) => {
        const si = elegidos?.has(p) && elegidos.get(p) === e
        return <span key={p}>{k > 0 && '·'}<span class={elegidos ? (si ? 'cogido' : 'apagado-f') : ''}>{p}{e > 1 ? sup(e) : ''}</span></span>
      })}
    </div>
  )
}

function VistaMcm({ v }: { v: Vista }) {
  if (v.tipo === 'titulo') return <div class="pizarra"><div class="op grande">{v.texto}</div></div>
  if (v.tipo === 'tabla') {
    const t = tabla(v.n)
    const filas = t.slice(0, v.filas + 1).map((x, i) => ({ n: x.n, p: i < v.filas ? x.p : undefined }))
    const f = factores(v.n)
    return (
      <div class="pizarra">
        <TablaRaya filas={filas} cuenta={v.pot && !v.comprueba} />
        {v.pot && <div class="op nueva">{v.n} = {escribe(f)}</div>}
        {v.comprueba && <div class="nota-cuenta">{[...f].map(([p, e]) => `${p}${e > 1 ? sup(e) : ''} = ${p ** e}`).join(' · ')} → {[...f].map(([p, e]) => p ** e).join(' · ')} = {v.n} ✓</div>}
      </div>
    )
  }
  if (v.tipo === 'potencias') {
    const fs = v.nums.map(factores)
    const r = v.marca === 'mcd' ? mcd(fs) : v.marca === 'mcm' ? mcm(fs) : null
    const nombre = v.marca === 'mcd' ? 'MCD' : 'mcm'
    return (
      <div class="pizarra">
        {v.nums.map((n, i) => <Linea key={n} n={n} f={fs[i]} elegidos={r ?? undefined} />)}
        {v.marca && <div class="flecha">{v.marca === 'mcd' ? 'Comunes, con el menor exponente' : 'Todos, con el mayor exponente'}</div>}
        {r && v.resultado && (
          <div class={'op resultado-baja' + (v.valor ? '' : ' nueva')}>{nombre} = {r.size === 0 ? '1' : [...r].map(([p, e], k) => (
            <span key={p} class={v.valor ? '' : 'baja'} style={{ animationDelay: `${0.3 + k * 0.45}s` }}>{k > 0 && '·'}{p}{e > 1 ? sup(e) : ''}</span>
          ))}{(v.valor || v.marca === 'mcd') && r.size > 0 && <span class="baja" style={{ animationDelay: `${0.3 + r.size * 0.45}s` }}> = {valor(r)}</span>}</div>
        )}
        {v.valor && <div class="nota-cuenta">{[...r!].map(([p, e]) => p ** e).join(' · ')} = {valor(r!)}</div>}
      </div>
    )
  }
  if (v.tipo === 'resumen') return (
    <div class="pizarra">
      <div class="op">MCD → <span class="cogido">comunes</span>, <span class="cogido">menor</span> exponente</div>
      <div class="op">mcm → <span class="cogido">todos</span>, <span class="cogido">mayor</span> exponente</div>
    </div>
  )
  const pb = PROBLEMAS_MCM.find((x) => x.id === v.p)!
  const res = valor((pb.tipo === 'mcd' ? mcd : mcm)(pb.nums.map(factores)))
  return (
    <div class="pizarra izquierda">
      <p class="enunciado-problema">{pb.texto}</p>
      {v.clave && <div class="flecha">{pb.tipo === 'mcm' ? '¿Cuándo vuelven a coincidir? → mcm' : 'Repartir en partes iguales, lo más grandes posible → MCD'}</div>}
      {v.tabla && (
        <table class="dos-tres">
          <thead><tr><th>Datos</th><th>Operación</th><th>Solución</th></tr></thead>
          <tbody><tr><td>{pb.nums.join(', ')}</td><td>{pb.tipo === 'mcd' ? 'MCD' : 'mcm'} = {res}</td><td>{pb.preguntas.map((q) => <div key={q.texto}>{q.respuesta} {q.unidad}</div>)}</td></tr></tbody>
        </table>
      )}
    </div>
  )
}

export function ExplicacionMcm() {
  return <Reproductor ejemplos={(guion as { ejemplos: { id: string; titulo: string; escenas: Escena[] }[] }).ejemplos} carpeta="mcm" vista={(e) => <VistaMcm v={e.vista} />} />
}

// ---- tandas ----
type Modo = 'descomponer' | 'dos' | 'clase' | 'sin-ayuda' | 'problemas'
export const MODOS: { id: Modo; titulo: string; texto: string }[] = [
  { id: 'descomponer', titulo: '1. Descomponer en factores primos', texto: 'Seis números con la raya y luego en potencias.' },
  { id: 'dos', titulo: '2. MCD y mcm de dos números', texto: 'Tres, paso a paso.' },
  { id: 'clase', titulo: '3. Los de tu hoja y tus apuntes', texto: 'MCD y mcm de tres números, paso a paso: los ocho de clase.' },
  { id: 'problemas', titulo: '4. Problemas', texto: 'Los cinco de tu hoja y otros parecidos: ¿mcm o MCD?' },
  { id: 'sin-ayuda', titulo: '5. Sin ayudas, como en el examen', texto: 'Lo haces en el cuaderno y escribes el resultado.' },
]

interface Item { id: string; nums?: number[]; problema?: string }

function nuevaTanda(modo: Modo): Item[] {
  if (modo === 'descomponer') return numerosSueltos(6).map((n) => ({ id: `d-${n}`, nums: [n] }))
  if (modo === 'dos') return Array.from({ length: 3 }, () => grupoAzar(2)).map((g) => ({ id: g.id, nums: g.nums }))
  if (modo === 'clase') return DE_CLASE.map((g) => ({ id: g.id, nums: g.nums }))
  if (modo === 'problemas') {
    // primero los de su hoja que no haya hecho bien, luego el resto
    const hechos = new Set(leeRegistro().filter((e) => e.modulo === 'mcm' && e.tipo === 'hecho' && !e.fallos).map((e) => e.problema))
    const orden = [...PROBLEMAS_MCM].sort((a, b) => Number(hechos.has(a.id)) - Number(hechos.has(b.id)) || Number(a.origen !== 'hoja') - Number(b.origen !== 'hoja'))
    return orden.slice(0, 5).map((p) => ({ id: p.id, problema: p.id }))
  }
  const mezcla = [...[...DE_CLASE].sort(() => Math.random() - 0.5).slice(0, 3), grupoAzar(3), grupoAzar(2)]
  return mezcla.map((g) => ({ id: 's-' + g.id, nums: g.nums }))
}

export function TandaMcm({ modo, volver }: { modo: Modo; volver: () => void }) {
  const [lista, setLista] = useState(() => nuevaTanda(modo))
  const [k, setK] = useState(0)
  const [sinFallos, setSinFallos] = useState(0)
  if (k >= lista.length) return (
    <div class="tarea fin-tanda">
      <h2>Terminado</h2>
      <p>{sinFallos} de {lista.length} sin ningún fallo.</p>
      <div class="fila-campos">
        <button class="principal" onClick={() => { setLista(nuevaTanda(modo)); setK(0); setSinFallos(0) }}>Otra vez</button>
        <button onClick={volver}>Volver</button>
      </div>
    </div>
  )
  const it = lista[k]
  const sigue = (f: number) => { if (!f) setSinFallos((s) => s + 1); setK(k + 1); scrollTo(0, 0) }
  return (
    <div>
      <p class="progreso">{k + 1} de {lista.length}</p>
      {it.problema ? <UnProblema key={it.id + k} pb={PROBLEMAS_MCM.find((p) => p.id === it.problema)!} alAcabar={sigue} />
        : modo === 'sin-ayuda' ? <SinAyuda key={it.id + k} nums={it.nums!} id={it.id} alAcabar={sigue} />
          : <PasoMcm key={it.id + k} nums={it.nums!} id={it.id} soloDescomponer={modo === 'descomponer'} alAcabar={sigue} />}
    </div>
  )
}

export function Mcm({ sub }: { sub?: string }) {
  const ir = (r: string) => { location.hash = '/' + r }
  if (sub === 'explicacion') return <><h2>mcm y MCD, paso a paso</h2><ExplicacionMcm /></>
  const m = MODOS.find((x) => x.id === sub)
  if (m) return <><h2>{m.titulo.replace(/^\d\. /, '')}</h2><TandaMcm key={m.id} modo={m.id} volver={() => ir('mates/mcm')} /></>
  return (
    <div>
      <h2>mcm y MCD</h2>
      <p class="suave">Para la recuperación del 15 de enero.</p>
      <a class="tarjeta modulo" href="#/mates/mcm/explicacion">
        <span class="nombre">▶ Ver la explicación</span>
        <span class="suave">Con los ejemplos de tus apuntes, paso a paso y con voz.</span>
      </a>
      <h3>Practicar</h3>
      {MODOS.map((x) => (
        <a class="tarjeta modulo" href={`#/mates/mcm/${x.id}`} key={x.id}>
          <span class="nombre">{x.titulo}</span>
          <span class="suave">{x.texto}</span>
        </a>
      ))}
    </div>
  )
}

