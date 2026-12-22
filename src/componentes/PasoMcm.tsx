// mcm y MCD paso a paso, como en su clase: tabla de la raya de cada número → potencias →
// MCD (comunes, menor exponente) → mcm (todos, mayor exponente). Se corrige cada paso y se
// apunta en cuál falla. Al segundo fallo en el mismo paso se le da la respuesta y sigue.
import { useEffect, useRef, useState } from 'preact/hooks'
import {
  type Factores, type Fallo, compruebaEleccion, compruebaFila, compruebaPotencias, compruebaValor, escribe,
  factores, mcd, mcm, menorPrimo, primosDe, valor,
} from '../lib/mcm'
import { type PasoHoja, datosHoja, lineaMcm, nuevaHoja, pasoRaya } from '../lib/hoja'
import { apunta } from '../lib/registro'
import { useApuntaHecho } from './Tanda'
import { TablaRaya, type FilaRaya } from './TablaRaya'

export const MODULO_MCM = 'mcm'
type Msg = { clase: 'mal' | 'bien' | 'nota'; texto: string } | null
type Fase = { k: 'tabla'; i: number } | { k: 'pot'; i: number } | { k: 'elige'; que: 'mcd' | 'mcm' } | { k: 'valor'; que: 'mcd' | 'mcm' } | { k: 'fin' }

const num = (s: string) => (/^\s*\d+\s*$/.test(s) ? Number(s) : NaN)
const NOMBRE = { mcd: 'MCD', mcm: 'mcm' }

function Entrada({ valor, set, alEnviar, etiqueta, ancho = 4, foco = false, clase = '' }: {
  valor: string; set: (s: string) => void; alEnviar: () => void; etiqueta: string; ancho?: number; foco?: boolean; clase?: string
}) {
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => { if (foco) ref.current?.focus() }, [foco])
  return <input ref={ref} class={'campo ' + clase} inputMode="numeric" autoComplete="off" aria-label={etiqueta} size={ancho} value={valor}
    onInput={(e) => set((e.target as HTMLInputElement).value)} onKeyDown={(e) => { if (e.key === 'Enter') alEnviar() }} />
}

export function PasoMcm({ nums, id, alAcabar, soloDescomponer = false }: {
  nums: number[]; id: string; alAcabar: (fallos: number, pasos: PasoHoja[]) => void; soloDescomponer?: boolean
}) {
  const apuntaHecho = useApuntaHecho()
  const [H] = useState(nuevaHoja)
  const fs: Factores[] = nums.map(factores)
  const [fase, setFase] = useState<Fase>({ k: 'tabla', i: 0 })
  const [filas, setFilas] = useState<{ n: number; p?: number }[]>([{ n: nums[0] }]) // tabla del número actual
  const [hechas, setHechas] = useState<{ n: number; p?: number }[][]>([]) // tablas terminadas
  const [potHechas, setPotHechas] = useState<boolean[]>([])
  const [p, setP] = useState(''); const [q, setQ] = useState('')
  const [exps, setExps] = useState<Record<number, string>>({})
  const [elegidos, setElegidos] = useState<Record<number, string | null>>({})
  const [v, setV] = useState('')
  const [msg, setMsg] = useState<Msg>(null)
  const [intentos, setIntentos] = useState(0)
  const [fallos, setFallos] = useState(0)
  const [focoQ, setFocoQ] = useState(false)

  const limpia = () => { setP(''); setQ(''); setExps({}); setV(''); setIntentos(0); setFocoQ(false) }
  /** Primer fallo: aviso. Segundo: se le da la respuesta (alRevelar) y sigue. */
  const falla = (f: Fallo, alRevelar: () => void, revelado: string, puso: string) => {
    H.falla(puso, f.texto)
    apunta({ modulo: MODULO_MCM, problema: id, tipo: f.tipo })
    setFallos((k) => k + 1)
    if (intentos >= 1) { setMsg({ clase: 'mal', texto: `${f.texto} ${revelado}` }); limpia(); alRevelar() }
    else { setIntentos(intentos + 1); setMsg({ clase: 'mal', texto: f.texto }) }
  }

  const despuesDeTabla = (i: number, t: { n: number; p?: number }[]) => {
    setHechas((h) => [...h, t])
    setFase({ k: 'pot', i })
  }
  const despuesDePot = (i: number) => {
    H.pon(pasoRaya(nums[i]))
    setPotHechas((h) => [...h, true])
    if (i + 1 < nums.length) { setFilas([{ n: nums[i + 1] }]); setFase({ k: 'tabla', i: i + 1 }) }
    else if (soloDescomponer) setFase({ k: 'fin' })
    else { setElegidos({}); setTimeout(() => setMsg(null), 1500); setFase({ k: 'elige', que: 'mcd' }) }
  }

  // ---- tabla
  const actual = filas[filas.length - 1].n
  const ponFila = (primo: number) => {
    const nuevas = [...filas.slice(0, -1), { n: actual, p: primo }, { n: actual / primo }]
    setFilas(nuevas); limpia()
    if (actual / primo === 1) despuesDeTabla((fase as { i: number }).i, nuevas)
  }
  const compruebaTabla = () => {
    const pp = num(p), qq = num(q)
    if (isNaN(pp) || isNaN(qq)) { setMsg({ clase: 'nota', texto: 'Escribe el primo a la derecha de la raya y, debajo, lo que da la división.' }); return }
    const r = compruebaFila(actual, pp, qq)
    if (r.ok) { setMsg(r.nota ? { clase: 'nota', texto: r.nota } : null); ponFila(pp) }
    else { const m = menorPrimo(actual); falla(r.fallo, () => ponFila(m), `Se pone ${m}: ${actual} : ${m} = ${actual / m}.`, `${actual} : ${pp} = ${qq}`) }
  }

  // ---- potencias
  const compruebaPot = (i: number) => {
    const ps = [...fs[i].keys()]
    const puestos = new Map(ps.map((x) => [x, exps[x] === undefined || exps[x].trim() === '' ? 1 : num(exps[x])]))
    if ([...puestos.values()].some((x) => isNaN(x))) { setMsg({ clase: 'nota', texto: 'Escribe cada exponente con un número.' }); return }
    const r = compruebaPotencias(nums[i], puestos)
    if (r.ok) { setMsg({ clase: 'bien', texto: `${nums[i]} = ${escribe(fs[i])}` }); limpia(); despuesDePot(i) }
    else falla(r.fallo, () => despuesDePot(i), `${nums[i]} = ${escribe(fs[i])}.`, `${nums[i]} = ${escribe(puestos)}`)
  }

  // ---- elegir factores
  const compruebaEleccionYa = (que: 'mcd' | 'mcm') => {
    const m = new Map<number, number>()
    for (const [k, e] of Object.entries(elegidos)) {
      if (e === null) continue
      const x = e.trim() === '' ? 1 : num(e)
      if (isNaN(x) || x < 1) { setMsg({ clase: 'nota', texto: 'Escribe el exponente de cada factor que coges.' }); return }
      m.set(Number(k), x)
    }
    const r = compruebaEleccion(que, fs, m, nums)
    const bien = que === 'mcd' ? mcd(fs) : mcm(fs)
    const sigue = () => { setV(''); setFase({ k: 'valor', que }) }
    if (r.ok) { setMsg({ clase: 'bien', texto: `${NOMBRE[que]} = ${escribe(bien)}` }); setIntentos(0); sigue() }
    else falla(r.fallo, sigue, `${NOMBRE[que]} = ${escribe(bien)}.`, `${NOMBRE[que]} = ${m.size ? escribe(new Map([...m].sort((a, b) => a[0] - b[0]))) : 'ningún factor'}`)
  }

  // ---- valor
  const compruebaValorYa = (que: 'mcd' | 'mcm') => {
    const f = que === 'mcd' ? mcd(fs) : mcm(fs)
    const x = num(v)
    if (isNaN(x)) { setMsg({ clase: 'nota', texto: 'Escribe el resultado con un número.' }); return }
    const sigue = () => { H.pon({ k: 'l', t: lineaMcm(que === 'mcd' ? 'MCD' : 'mcm', f) }); if (que === 'mcd') { setElegidos({}); setFase({ k: 'elige', que: 'mcm' }) } else setFase({ k: 'fin' }) }
    const r = compruebaValor(f, x)
    if (r.ok) { setMsg({ clase: 'bien', texto: `${NOMBRE[que]} = ${escribe(f)} = ${valor(f)}` }); limpia(); sigue() }
    else falla(r.fallo, sigue, `${escribe(f)} = ${valor(f)}.`, `${NOMBRE[que]} = ${x}`)
  }

  const termina = () => { apuntaHecho({ modulo: MODULO_MCM, problema: id, tipo: 'hecho', fallos, datos: { modo: soloDescomponer ? 'descomponer' : 'paso-a-paso', ...datosHoja(soloDescomponer ? `Descomponer ${nums[0]}` : `MCD y mcm de ${nums.join(', ')}`, H.pasos) } }); alAcabar(fallos, H.pasos) }

  // ---- dibujo
  const conPotencias = (i: number) => potHechas[i]
  const tablas = nums.map((n, i) => {
    let t: { n: number; p?: number }[] | null = null
    if (i < hechas.length) t = hechas[i]
    else if (fase.k === 'tabla' && fase.i === i) t = filas
    if (!t) return null
    const enCurso = fase.k === 'tabla' && fase.i === i
    const filasDibujo: FilaRaya[] = t.map((f, k) => (enCurso && k === t!.length - 1
      ? { n: f.n, p: <Entrada valor={p} set={setP} alEnviar={() => setFocoQ(true)} etiqueta={`Primo que divide a ${f.n}`} ancho={2} foco={!focoQ} clase="en-raya" />, marca: true }
      : f))
    if (enCurso) filasDibujo.push({ n: <Entrada valor={q} set={setQ} alEnviar={compruebaTabla} etiqueta={`${actual} entre el primo`} ancho={4} foco={focoQ} clase="en-raya" /> })
    return (
      <div class="bloque-raya" key={n}>
        <TablaRaya filas={filasDibujo} />
        {conPotencias(i) && <div class="potencia">{n} = {escribe(fs[i])}</div>}
      </div>
    )
  })

  const que = fase.k === 'elige' || fase.k === 'valor' ? fase.que : null
  const todos = primosDe(fs)

  return (
    <div class="paso-mcm">
      <div class="enunciado">
        <span class="op">{soloDescomponer ? `Descompón ${nums[0]}` : `MCD y mcm de ${nums.join(', ')}`}</span>
      </div>
      <div class="tablas">{tablas}</div>

      {fase.k === 'tabla' && (
        <div class="tarea">
          <p>¿Entre qué número primo se puede dividir <strong>{actual}</strong>? Escríbelo a la derecha de la raya y, debajo, lo que da.</p>
          <button class="principal" onClick={compruebaTabla}>Comprobar</button>
        </div>
      )}

      {fase.k === 'pot' && (
        <div class="tarea">
          <p>Ahora escríbelo con potencias. Cuenta cuántas veces sale cada primo a la derecha de la raya.</p>
          <div class="fila-campos potencias-campos">
            <span class="op">{nums[fase.i]} =</span>
            {[...fs[fase.i].keys()].map((x, k) => (
              <span class="base-exp" key={x}>
                {k > 0 && <span class="signo">·</span>}
                <span class="op">{x}</span>
                <Entrada valor={exps[x] ?? ''} set={(s) => setExps({ ...exps, [x]: s })} alEnviar={() => compruebaPot(fase.i)} etiqueta={`Exponente del ${x}`} ancho={1} foco={k === 0} clase="exp" />
              </span>
            ))}
            <button class="principal" onClick={() => compruebaPot(fase.i)}>Comprobar</button>
          </div>
          <p class="suave">Si sale una sola vez, puedes dejar el exponente vacío o poner 1.</p>
        </div>
      )}

      {que && (
        <div class="tarea">
          <div class="lista-potencias">{nums.map((n, i) => <div key={n} class="op pequena-op">{n} = {escribe(fs[i])}</div>)}</div>
          {fase.k === 'elige' && que === 'mcm' && <p class="op pequena-op ya">MCD = {escribe(mcd(fs))} = {valor(mcd(fs))}</p>}
          {fase.k === 'elige' ? (
            <>
              <p>{que === 'mcd'
                ? <>Para el <strong>MCD</strong>: toca los factores <strong>comunes</strong> (los que están en todos) y pon el <strong>menor</strong> exponente. Si no hay ninguno común, no toques nada: el MCD es 1.</>
                : <>Para el <strong>mcm</strong>: coge <strong>todos</strong> los factores con el <strong>mayor</strong> exponente.</>}</p>
              <div class="fila-campos elegir">
                <span class="op">{NOMBRE[que]} =</span>
                {todos.map((x) => {
                  const e = elegidos[x]
                  const dentro = e !== undefined && e !== null
                  return (
                    <span class={'factor' + (dentro ? ' dentro' : '')} key={x}>
                      <button class={'chip' + (dentro ? ' activo' : '')} onClick={() => setElegidos({ ...elegidos, [x]: dentro ? null : '' })} aria-pressed={dentro}>{x}</button>
                      {dentro && <Entrada valor={e!} set={(s) => setElegidos({ ...elegidos, [x]: s })} alEnviar={() => compruebaEleccionYa(que)} etiqueta={`Exponente del ${x}`} ancho={1} clase="exp" />}
                    </span>
                  )
                })}
                <button class="principal" onClick={() => compruebaEleccionYa(que)}>Comprobar</button>
              </div>
            </>
          ) : (
            <div class="fila-campos">
              <span class="op">{NOMBRE[que]} = {escribe(que === 'mcd' ? mcd(fs) : mcm(fs))} =</span>
              <Entrada valor={v} set={setV} alEnviar={() => compruebaValorYa(que)} etiqueta={`Valor del ${NOMBRE[que]}`} ancho={6} foco />
              <button class="principal" onClick={() => compruebaValorYa(que)}>Comprobar</button>
            </div>
          )}
        </div>
      )}

      {msg && <p class={'mensaje ' + msg.clase} role="status">{msg.texto}</p>}

      {fase.k === 'fin' && (
        <div class="tarea">
          {!soloDescomponer && (
            <div class="lista-potencias resultado">
              {([['MCD', mcd(fs)], ['mcm', mcm(fs)]] as const).map(([q, f]) => <div key={q} class="op">{q} = {f.size > 0 && `${escribe(f)} = `}<strong>{valor(f)}</strong></div>)}
            </div>
          )}
          <button class="principal" autoFocus onClick={termina}>Siguiente</button>
        </div>
      )}
    </div>
  )
}

