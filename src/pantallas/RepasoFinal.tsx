// Repaso final antes del examen de recuperación (11-14/01): lo que más le falla (de su registro),
// todo mezclado con ayuda y un simulacro de examen sin ayudas. Usa los ejercicios de cada tema.
import { useState } from 'preact/hooks'
import { PasoMcm, MODULO_MCM } from '../componentes/PasoMcm'
import { SinAyuda, UnProblema } from '../componentes/ProblemaMcm'
import { Tanda, useApuntaHecho } from '../componentes/Tanda'
import { PROBLEMAS_MCM, type ProblemaMcm } from '../contenido/mcm-problemas'
import { COMBINADAS, PROBLEMAS_NAT, type Combinada, type ProblemaNat } from '../contenido/naturales'
import { COMBINADAS_ENT, PROBLEMAS_ENT } from '../contenido/enteros'
import { COMBINADAS_FR, PROBLEMAS_FR, type CombinadaFr, type ProblemaFr } from '../contenido/fracciones'
import { DE_CLASE, escribe, factores, mcd, mcm, valor } from '../lib/mcm'
import { tablaMcm } from '../lib/hechos'
import { type FalloHoja, datosHoja, pasoRaya } from '../lib/hoja'
import { apunta, leeRegistro } from '../lib/registro'
import { loQueMasFalla } from '../lib/repaso-final'
import { MODULO_NAT, PasoCombinada, ProblemaSinAyuda, SinAyudaComb, UnProblemaNat, mezcla, num } from './Naturales'
import { MODULO_ENT, UnaCuentaEnt } from './Enteros'
import { MODULO_FR, PasoCombinadaFr, ProblemaFrSinAyuda, SinAyudaFr, UnProblemaFr, UnaCuentaFr } from './Fracciones'

type Item =
  | { m: 'mcm'; k: 'grupo'; id: string; nums: number[]; sin?: boolean }
  | { m: 'mcm'; k: 'prob'; pb: ProblemaMcm; sin?: boolean }
  | { m: 'naturales' | 'enteros'; k: 'comb'; c: Combinada; sin?: boolean }
  | { m: 'naturales' | 'enteros'; k: 'prob'; pb: ProblemaNat; sin?: boolean }
  | { m: 'enteros'; k: 'cuenta'; expr: string }
  | { m: 'fracciones'; k: 'comb'; c: CombinadaFr; sin?: boolean }
  | { m: 'fracciones'; k: 'prob'; pb: ProblemaFr; sin?: boolean }
  | { m: 'fracciones'; k: 'cuenta'; expr: string }

const MODULOS = [MODULO_MCM, MODULO_NAT, MODULO_ENT, MODULO_FR]
const uno = <T,>(xs: T[]) => mezcla(xs)[0]

/** El ejercicio que corresponde a un id del registro (con ayuda), o null si no se puede rehacer. */
export function itemDe(modulo: string, id: string): Item | null {
  if (modulo === MODULO_MCM) {
    const pb = PROBLEMAS_MCM.find((p) => p.id === id)
    if (pb) return { m: 'mcm', k: 'prob', pb }
    const g = /^[hna]-(\d+(?:-\d+)+)$/.exec(id)
    if (g) return { m: 'mcm', k: 'grupo', id, nums: g[1].split('-').map(Number) }
    return null
  }
  if (modulo === MODULO_NAT || modulo === MODULO_ENT) {
    const m = modulo === MODULO_NAT ? 'naturales' : 'enteros'
    const c = (m === 'naturales' ? COMBINADAS : COMBINADAS_ENT).find((x) => x.id === id)
    if (c) return { m, k: 'comb', c }
    const pb = (m === 'naturales' ? PROBLEMAS_NAT : PROBLEMAS_ENT).find((x) => x.id === id)
    if (pb) return { m, k: 'prob', pb }
    if (m === 'enteros' && id.startsWith('c-')) return { m: 'enteros', k: 'cuenta', expr: id.slice(2) }
    return null
  }
  if (modulo === MODULO_FR) {
    const c = COMBINADAS_FR.find((x) => x.id === id)
    if (c) return { m: 'fracciones', k: 'comb', c }
    const pb = PROBLEMAS_FR.find((x) => x.id === id)
    if (pb) return { m: 'fracciones', k: 'prob', pb }
    if (id.startsWith('c-')) return { m: 'fracciones', k: 'cuenta', expr: id.slice(2) }
  }
  return null
}

/** El mismo ejercicio sin ayudas, con el id con que se apuntó (s-… o sim-…). */
export function sinAyudas(it: Item, id: string): Item {
  if (it.k === 'cuenta') return it
  if (it.k === 'grupo') return { ...it, id, sin: true }
  return (it.k === 'comb' ? { ...it, c: { ...it.c, id }, sin: true } : { ...it, pb: { ...it.pb, id }, sin: true }) as Item
}

const idItem = (it: Item) => it.k === 'grupo' ? it.id : it.k === 'comb' ? it.c.id : it.k === 'prob' ? it.pb.id : 'c-' + it.expr

function mezclado(): Item[] {
  const g = uno(DE_CLASE)
  const prob = uno<Item>([
    ...PROBLEMAS_MCM.filter((p) => p.origen === 'hoja').map((pb): Item => ({ m: 'mcm', k: 'prob', pb })),
    ...PROBLEMAS_NAT.filter((p) => p.origen === 'hoja').map((pb): Item => ({ m: 'naturales', k: 'prob', pb })),
    ...PROBLEMAS_ENT.filter((p) => p.origen === 'hoja').map((pb): Item => ({ m: 'enteros', k: 'prob', pb })),
    ...PROBLEMAS_FR.filter((p) => p.origen === 'hoja').map((pb): Item => ({ m: 'fracciones', k: 'prob', pb })),
  ])
  return [
    { m: 'mcm', k: 'grupo', id: g.id, nums: g.nums },
    { m: 'naturales', k: 'comb', c: uno(COMBINADAS) },
    { m: 'enteros', k: 'comb', c: uno(COMBINADAS_ENT) },
    { m: 'fracciones', k: 'comb', c: uno(COMBINADAS_FR.filter((c) => c.origen !== 'hoja' || c.id === 'hoja-12' || c.id === 'hoja-21' || c.id === 'hoja-24')) },
    prob,
  ]
}

function simulacro(): Item[] {
  const sim = <T extends { id: string }>(x: T): T => ({ ...x, id: 'sim-' + x.id })
  const g = uno(DE_CLASE.filter((x) => x.origen === 'hoja'))
  const probNE = uno<Item>([
    ...PROBLEMAS_NAT.filter((p) => p.origen === 'hoja').map((pb): Item => ({ m: 'naturales', k: 'prob', pb: sim(pb), sin: true })),
    ...PROBLEMAS_ENT.filter((p) => p.origen === 'hoja').map((pb): Item => ({ m: 'enteros', k: 'prob', pb: sim(pb), sin: true })),
  ])
  return [
    { m: 'mcm', k: 'grupo', id: 'sim-' + g.id, nums: g.nums, sin: true },
    { m: 'mcm', k: 'prob', pb: sim(uno(PROBLEMAS_MCM.filter((p) => p.origen === 'hoja'))), sin: true },
    { m: 'naturales', k: 'comb', c: sim(uno(COMBINADAS.filter((c) => c.origen === 'hoja'))), sin: true },
    { m: 'enteros', k: 'comb', c: sim(uno(COMBINADAS_ENT.filter((c) => c.origen === 'hoja'))), sin: true },
    { m: 'fracciones', k: 'comb', c: sim(uno(COMBINADAS_FR.filter((c) => c.origen === 'hoja'))), sin: true },
    probNE,
    { m: 'fracciones', k: 'prob', pb: sim(uno(PROBLEMAS_FR.filter((p) => p.origen === 'hoja'))), sin: true },
  ]
}

function loQueFalla(): { items: Item[]; relleno: number } {
  const pend = loQueMasFalla(leeRegistro(), MODULOS)
  const items: Item[] = []
  for (const p of pend) {
    const it = itemDe(p.modulo, p.id)
    if (it && !items.some((x) => x.m === it.m && idItem(x) === idItem(it))) items.push(it)
    if (items.length >= 5) break
  }
  const relleno = 5 - items.length
  if (relleno > 0) for (const it of mezclado()) if (items.length < 5 && !items.some((x) => x.m === it.m && idItem(x) === idItem(it))) items.push(it)
  return { items, relleno }
}

/** Problema de mcm o MCD sin ayudas: escribe las respuestas. */
function ProblemaMcmSinAyuda({ pb, alAcabar }: { pb: ProblemaMcm; alAcabar: (f: number) => void }) {
  const apuntaHecho = useApuntaHecho()
  const [vs, setVs] = useState(pb.preguntas.map(() => ''))
  const [hecho, setHecho] = useState<boolean[] | null>(null)
  const fs = pb.nums.map(factores)
  const f = pb.tipo === 'mcd' ? mcd(fs) : mcm(fs)
  const comprueba = () => {
    const r = pb.preguntas.map((q, i) => num(vs[i]) === q.respuesta)
    if (r.some((x) => !x)) apunta({ modulo: MODULO_MCM, problema: pb.id, tipo: 'problema_pregunta' })
    setHecho(r)
  }
  const fallos = hecho ? hecho.filter((x) => !x).length : 0
  const malas = (): FalloHoja[] => pb.preguntas.flatMap((q, i): FalloHoja[] => (hecho![i] ? [] : [[`${vs[i].trim() || 'nada'} ${q.unidad}`, q.texto]]))
  return (
    <div class="problema">
      <p class="enunciado-problema">{pb.texto}</p>
      <p class="suave">Hazlo en tu cuaderno con la tabla Datos | Operación | Solución y escribe aquí la solución.</p>
      {pb.preguntas.map((q, i) => (
        <div class="fila-campos" key={q.texto} style={{ marginBottom: '8px' }}>
          <span>{q.texto}</span>
          <input class="campo" size={6} inputMode="numeric" aria-label={q.texto} value={vs[i]} disabled={!!hecho} autoFocus={i === 0}
            onInput={(e) => { const c = [...vs]; c[i] = (e.target as HTMLInputElement).value; setVs(c) }} onKeyDown={(e) => { if (e.key === 'Enter') comprueba() }} />
          <span>{q.unidad}</span>
        </div>
      ))}
      {!hecho && <button class="principal" onClick={comprueba}>Comprobar</button>}
      {hecho && (
        <div class="tarea">
          <p class={'mensaje ' + (fallos ? 'mal' : 'bien')}>{fallos
            ? `Es de ${pb.tipo === 'mcd' ? 'MCD' : 'mcm'}: ${pb.pista} ${pb.tipo === 'mcd' ? 'MCD' : 'mcm'} (${pb.nums.join(', ')}) = ${escribe(f)} = ${valor(f)}. ${pb.preguntas.map((q) => `${q.texto} ${q.respuesta} ${q.unidad}`).join(' · ')}`
            : '¡Bien!'}</p>
          <button class="principal" autoFocus onClick={() => { apuntaHecho({ modulo: MODULO_MCM, problema: pb.id, tipo: 'hecho', fallos, datos: { modo: 'sin-ayuda', ...datosHoja('Problema', [...pb.nums.map(pasoRaya), { ...tablaMcm(pb), ...(fallos ? { x: malas() } : {}) }], pb.texto) } }); alAcabar(fallos) }}>Siguiente</button>
        </div>
      )}
    </div>
  )
}

const TEMA: Record<Item['m'], string> = { mcm: 'mcm y MCD', naturales: 'Números naturales', enteros: 'Números enteros', fracciones: 'Fracciones' }

export function Pinta({ it, sigue, modo }: { it: Item; sigue: (f: number) => void; modo: string }) {
  const cab = <p class="suave tema-item">{TEMA[it.m]}</p>
  let cuerpo
  if (it.m === 'mcm') cuerpo = it.k === 'grupo' ? (it.sin ? <SinAyuda nums={it.nums} id={it.id} alAcabar={sigue} /> : <PasoMcm nums={it.nums} id={it.id} alAcabar={sigue} />)
    : it.sin ? <ProblemaMcmSinAyuda pb={it.pb} alAcabar={sigue} /> : <UnProblema pb={it.pb} alAcabar={sigue} />
  else if (it.m === 'fracciones') cuerpo = it.k === 'comb' ? (it.sin ? <SinAyudaFr c={it.c} alAcabar={sigue} /> : <PasoCombinadaFr c={it.c} alAcabar={sigue} modo={modo} />)
    : it.k === 'prob' ? (it.sin ? <ProblemaFrSinAyuda pb={it.pb} alAcabar={sigue} /> : <UnProblemaFr pb={it.pb} alAcabar={sigue} />)
      : <UnaCuentaFr expr={it.expr} modo={modo} alAcabar={sigue} />
  else {
    const modulo = it.m === 'naturales' ? MODULO_NAT : MODULO_ENT
    cuerpo = it.k === 'comb' ? (it.sin ? <SinAyudaComb c={it.c} alAcabar={sigue} modulo={modulo} /> : <PasoCombinada c={it.c} alAcabar={sigue} modo={modo} modulo={modulo} />)
      : it.k === 'prob' ? (it.sin ? <ProblemaSinAyuda pb={it.pb} alAcabar={sigue} modulo={modulo} /> : <UnProblemaNat pb={it.pb} alAcabar={sigue} modulo={modulo} />)
        : <UnaCuentaEnt expr={it.expr} alAcabar={sigue} />
  }
  return <>{cab}{cuerpo}</>
}

type Modo = 'falla' | 'mezcla' | 'simulacro'
export const MODOS_FINAL: { id: Modo; titulo: string; texto: string }[] = [
  { id: 'falla', titulo: '1. Lo que más te falla', texto: 'Los ejercicios en los que más te has equivocado estas semanas, otra vez y con ayuda. Cinco cada vez.' },
  { id: 'mezcla', titulo: '2. Todo mezclado', texto: 'Uno de cada tema (mcm, naturales, enteros y fracciones) y un problema, con ayuda.' },
  { id: 'simulacro', titulo: '3. Simulacro de examen', texto: 'Siete ejercicios de tu hoja, sin ayudas, como en el examen: lo haces en el cuaderno y escribes el resultado.' },
]

function TandaFinal({ modo, volver }: { modo: Modo; volver: () => void }) {
  const [relleno] = useState(() => (modo === 'falla' ? loQueFalla().relleno : 0))
  return (
    <>
      {modo === 'falla' && relleno > 0 && <p class="suave">Todavía no hay muchos fallos apuntados, así que se completa con ejercicios mezclados.</p>}
      {modo === 'simulacro' && <p class="suave">Sin prisa y sin mirar los apuntes. Al final verás cuántos te han salido bien; luego puedes volver a cada uno tocando su número.</p>}
      <Tanda clave={'final/' + modo} volver={volver} idDe={(it: Item) => it.m + ':' + idItem(it)} guardado={(it: Item) => [it.m, idItem(it)]}
        nueva={() => (modo === 'falla' ? loQueFalla().items : modo === 'mezcla' ? mezclado() : simulacro())}
        tituloFin={modo === 'simulacro' ? 'Simulacro terminado' : 'Terminado'}
        pinta={(it, sigue) => <Pinta it={it} sigue={sigue} modo={modo === 'falla' ? 'repaso' : modo} />} />
    </>
  )
}

export function RepasoFinal({ sub }: { sub?: string }) {
  const ir = (r: string) => { location.hash = '/' + r }
  const m = MODOS_FINAL.find((x) => x.id === sub)
  if (m) return <><h2>{m.titulo.replace(/^\d\. /, '')}</h2><TandaFinal key={m.id} modo={m.id} volver={() => ir('mates/final')} /></>
  return (
    <div>
      <h2>Repaso final y simulacro</h2>
      <p class="suave">Los últimos días antes del examen del 15 de enero: todos los temas juntos.</p>
      {MODOS_FINAL.map((x) => (
        <a class="tarjeta modulo" href={`#/mates/final/${x.id}`} key={x.id}>
          <span class="nombre">{x.titulo}</span>
          <span class="suave">{x.texto}</span>
        </a>
      ))}
    </div>
  )
}
