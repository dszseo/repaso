// Un problema de mcm o MCD como lo hacen en clase: Datos | Operación | Solución.
// 1) ¿mcm o MCD?  2) ¿con qué números?  3) el resultado (puede hacerlo en la tabla)  4) lo que pregunta.
import { useState } from 'preact/hooks'
import type { ProblemaMcm } from '../contenido/mcm-problemas'
import { escribe, factores, mcd, mcm, valor, type TipoMcm } from '../lib/mcm'
import { tablaMcm } from '../lib/hechos'
import { type FalloHoja, type PasoHoja, datosHoja, nuevaHoja, pasosMcm } from '../lib/hoja'
import { apunta } from '../lib/registro'
import { useApuntaHecho } from './Tanda'
import { MODULO_MCM, PasoMcm } from './PasoMcm'

type Fase = 'tipo' | 'datos' | 'resultado' | 'tabla' | 'preguntas' | 'fin'
type Msg = { clase: 'mal' | 'bien' | 'nota'; texto: string } | null
const num = (s: string) => (/^\s*[\d.]+\s*$/.test(s) ? Number(s.replace(/\./g, '')) : NaN)

export function UnProblema({ pb, alAcabar }: { pb: ProblemaMcm; alAcabar: (fallos: number) => void }) {
  const apuntaHecho = useApuntaHecho()
  const [H] = useState(nuevaHoja)
  const fs = pb.nums.map(factores)
  const f = pb.tipo === 'mcd' ? mcd(fs) : mcm(fs)
  const res = valor(f)
  const NOM = pb.tipo === 'mcd' ? 'MCD' : 'mcm'
  const [fase, setFase] = useState<Fase>('tipo')
  const [msg, setMsg] = useState<Msg>(null)
  const [fallos, setFallos] = useState(0)
  const [intentos, setIntentos] = useState(0)
  const [datos, setDatos] = useState<string[]>(pb.nums.map(() => ''))
  const [r, setR] = useState('')
  const [resp, setResp] = useState<string[]>(pb.preguntas.map(() => ''))
  const [qi, setQi] = useState(0)
  const [tablaEmpezada, setTablaEmpezada] = useState(false) // puede ir y volver: la tabla se queda como la dejó

  const falla = (tipo: TipoMcm, texto: string, revelar: () => void, revelado: string, puso: string) => {
    H.falla(puso, texto)
    apunta({ modulo: MODULO_MCM, problema: pb.id, tipo })
    setFallos((k) => k + 1)
    if (intentos >= 1) { setMsg({ clase: 'mal', texto: `${texto} ${revelado}` }); setIntentos(0); revelar() }
    else { setIntentos(1); setMsg({ clase: 'mal', texto }) }
  }

  const eligeTipo = (t: 'mcm' | 'mcd') => {
    if (t === pb.tipo) { setMsg({ clase: 'bien', texto: pb.pista }); setIntentos(0); setFase('datos') }
    else falla('problema_tipo', pb.pista, () => setFase('datos'), '', t === 'mcd' ? 'El MCD' : 'El mcm')
  }
  const compruebaDatos = () => {
    const ns = datos.map(num)
    if (ns.some(isNaN)) { setMsg({ clase: 'nota', texto: 'Escribe cada número en su casilla.' }); return }
    const ok = [...ns].sort((a, b) => a - b).join() === [...pb.nums].sort((a, b) => a - b).join()
    if (ok) { setMsg(null); setIntentos(0); setFase('resultado') }
    else falla('problema_datos', 'Esos no son los números del problema. Vuelve a leerlo y busca las cantidades.', () => { setDatos(pb.nums.map(String)); setFase('resultado') }, `Son ${pb.nums.join(', ')}.`, `Números: ${ns.join(', ')}`)
  }
  const compruebaRes = () => {
    const x = num(r)
    if (isNaN(x)) { setMsg({ clase: 'nota', texto: 'Escribe el resultado con un número.' }); return }
    if (x === res) { setMsg({ clase: 'bien', texto: `${NOM} = ${escribe(f)} = ${res}` }); setIntentos(0); setFase('preguntas') }
    else falla('problema_resultado', `El ${NOM} de ${pb.nums.join(', ')} no es ${x}. Si quieres, hazlo con la tabla.`, () => setFase('preguntas'), `Es ${escribe(f)} = ${res}.`, `${NOM} = ${x}`)
  }
  const compruebaPregunta = () => {
    const q = pb.preguntas[qi]
    const x = num(resp[qi])
    if (isNaN(x)) { setMsg({ clase: 'nota', texto: 'Escribe la respuesta con un número.' }); return }
    const sigue = () => { if (qi + 1 < pb.preguntas.length) setQi(qi + 1); else setFase('fin') }
    if (x === q.respuesta) { setMsg({ clase: 'bien', texto: `${q.respuesta} ${q.unidad}` }); setIntentos(0); sigue() }
    else falla('problema_pregunta', `No es ${x}. El ${NOM} (${res}) son los ${pb.significa}: piensa qué te pregunta y qué cuenta tienes que hacer con él.`, sigue, `Son ${q.respuesta} ${q.unidad}.`, `${x} ${q.unidad}`)
  }

  const terminar = () => {
    H.pon(tablaMcm(pb))
    apuntaHecho({ modulo: MODULO_MCM, problema: pb.id, tipo: 'hecho', fallos, datos: { modo: 'problema', ...datosHoja('Problema', H.pasos, pb.texto) } })
    alAcabar(fallos)
  }

  return (
    <div class="problema">
      <p class="enunciado-problema">{pb.texto}</p>
      <table class="dos-tres">
        <thead><tr><th>Datos</th><th>Operación</th><th>Solución</th></tr></thead>
        <tbody><tr>
          <td>{fase === 'tipo' || fase === 'datos' ? '' : pb.nums.join(', ')}</td>
          <td>{['preguntas', 'fin'].includes(fase) ? `${NOM}(${pb.nums.join(', ')}) = ${escribe(f)} = ${res}` : ['resultado', 'tabla'].includes(fase) ? `${NOM}(${pb.nums.join(', ')})` : ''}</td>
          <td>{pb.preguntas.slice(0, fase === 'fin' ? pb.preguntas.length : qi).map((q) => <div key={q.texto}>{q.respuesta} {q.unidad}</div>)}</td>
        </tr></tbody>
      </table>

      {fase === 'tipo' && (
        <div class="tarea">
          <p>¿Qué tienes que calcular?</p>
          <div class="fila-campos">
            <button onClick={() => eligeTipo('mcm')}>El mcm (mínimo común múltiplo)</button>
            <button onClick={() => eligeTipo('mcd')}>El MCD (máximo común divisor)</button>
          </div>
        </div>
      )}
      {fase === 'datos' && (
        <div class="tarea">
          <p>¿De qué números?</p>
          <div class="fila-campos">
            {datos.map((d, i) => <input key={i} class="campo" size={5} inputMode="numeric" aria-label={`Número ${i + 1}`} value={d} autoFocus={i === 0}
              onInput={(e) => { const c = [...datos]; c[i] = (e.target as HTMLInputElement).value; setDatos(c) }} onKeyDown={(e) => { if (e.key === 'Enter') compruebaDatos() }} />)}
            <button class="principal" onClick={compruebaDatos}>Comprobar</button>
          </div>
        </div>
      )}
      {fase === 'resultado' && (
        <div class="tarea">
          <div class="fila-campos">
            <span class="op">{NOM}({pb.nums.join(', ')}) =</span>
            <input class="campo" size={6} inputMode="numeric" aria-label="Resultado" value={r} autoFocus onInput={(e) => setR((e.target as HTMLInputElement).value)} onKeyDown={(e) => { if (e.key === 'Enter') compruebaRes() }} />
            <button class="principal" onClick={compruebaRes}>Comprobar</button>
            <button onClick={() => { setMsg(null); setTablaEmpezada(true); setFase('tabla') }}>{tablaEmpezada ? 'Seguir con la tabla' : 'Hacerlo con la tabla'}</button>
          </div>
        </div>
      )}
      {tablaEmpezada && (fase === 'tabla' || fase === 'resultado') && (
        <div hidden={fase !== 'tabla'}>
          <p><button onClick={() => setFase('resultado')}>← Hacerlo sin la tabla</button></p>
          <PasoMcm nums={pb.nums} id={pb.id + '-tabla'} alAcabar={(_, pasos) => { pasos.forEach(H.pon); setMsg({ clase: 'bien', texto: `${NOM} = ${escribe(f)} = ${res}` }); setFase('preguntas') }} />
        </div>
      )}
      {fase === 'preguntas' && (
        <div class="tarea">
          <p>{pb.preguntas[qi].texto}</p>
          <div class="fila-campos">
            <input class="campo" size={6} inputMode="numeric" aria-label="Respuesta" value={resp[qi]} autoFocus key={qi}
              onInput={(e) => { const c = [...resp]; c[qi] = (e.target as HTMLInputElement).value; setResp(c) }} onKeyDown={(e) => { if (e.key === 'Enter') compruebaPregunta() }} />
            <span>{pb.preguntas[qi].unidad}</span>
            <button class="principal" onClick={compruebaPregunta}>Comprobar</button>
          </div>
        </div>
      )}
      {msg && fase !== 'tabla' && <p class={'mensaje ' + msg.clase} role="status">{msg.texto}</p>}
      {fase === 'fin' && <div class="tarea"><button class="principal" autoFocus onClick={terminar}>Siguiente</button></div>}
    </div>
  )
}

/** Sin ayudas, como en el examen: escribe el MCD y el mcm directamente. */
export function SinAyuda({ nums, id, alAcabar }: { nums: number[]; id: string; alAcabar: (fallos: number) => void }) {
  const apuntaHecho = useApuntaHecho()
  const fs = nums.map(factores)
  const bien = { mcd: valor(mcd(fs)), mcm: valor(mcm(fs)) }
  const [a, setA] = useState(''); const [b, setB] = useState('')
  const [hecho, setHecho] = useState<null | { mcd: boolean; mcm: boolean }>(null)
  const comprueba = () => {
    const r = { mcd: num(a) === bien.mcd, mcm: num(b) === bien.mcm }
    if (!r.mcd) apunta({ modulo: MODULO_MCM, problema: id, tipo: 'sin_ayuda_mcd' })
    if (!r.mcm) apunta({ modulo: MODULO_MCM, problema: id, tipo: 'sin_ayuda_mcm' })
    setHecho(r)
  }
  const fallos = hecho ? Number(!hecho.mcd) + Number(!hecho.mcm) : 0
  const pasos = (): PasoHoja[] => {
    const ps = pasosMcm(nums), x = (s: string): FalloHoja[] => [[s.trim() || 'nada', '']]
    if (!hecho!.mcd) ps[nums.length] = { ...ps[nums.length], x: x(a) }
    if (!hecho!.mcm) ps[nums.length + 1] = { ...ps[nums.length + 1], x: x(b) }
    return ps
  }
  return (
    <div class="paso-mcm">
      <div class="enunciado"><span class="op">MCD y mcm de {nums.join(', ')}</span></div>
      <p class="suave">Hazlo en tu cuaderno, como en el examen, y escribe aquí los resultados.</p>
      <div class="fila-campos">
        <span class="op">MCD =</span>
        <input class="campo" size={6} inputMode="numeric" aria-label="MCD" value={a} autoFocus disabled={!!hecho} onInput={(e) => setA((e.target as HTMLInputElement).value)} />
        <span class="op">mcm =</span>
        <input class="campo" size={7} inputMode="numeric" aria-label="mcm" value={b} disabled={!!hecho} onInput={(e) => setB((e.target as HTMLInputElement).value)} onKeyDown={(e) => { if (e.key === 'Enter') comprueba() }} />
        {!hecho && <button class="principal" onClick={comprueba}>Comprobar</button>}
      </div>
      {hecho && (
        <div class="tarea">
          <p class={'mensaje ' + (fallos ? 'mal' : 'bien')}>
            {hecho.mcd ? 'MCD bien. ' : `El MCD es ${escribe(mcd(fs))} = ${bien.mcd}. `}
            {hecho.mcm ? 'mcm bien.' : `El mcm es ${escribe(mcm(fs))} = ${bien.mcm}.`}
          </p>
          {fallos > 0 && <p class="suave">{nums.map((n, i) => `${n} = ${escribe(fs[i])}`).join(' · ')}</p>}
          <button class="principal" autoFocus onClick={() => { apuntaHecho({ modulo: MODULO_MCM, problema: id, tipo: 'hecho', fallos, datos: { modo: 'sin-ayuda', ...datosHoja(`MCD y mcm de ${nums.join(', ')}`, pasos()) } }); alAcabar(fallos) }}>Siguiente</button>
        </div>
      )}
    </div>
  )
}
