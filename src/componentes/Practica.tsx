// Práctica de divisiones paso a paso: se comprueba cada paso y se apunta en cuál falla.
import { useEffect, useRef, useState } from 'preact/hooks'
import { type Cuenta, acciones, divide, fmt, quitaComa, vista } from '../lib/division'
import { type Fallo, type Siguiente, correctoSiguiente, diagCociente, diagGrupo, diagMover, diagProducto, diagSaltar, diagSiguiente, restoBien } from '../lib/diagnostico'
import { type Problema, tanda, tandaComa } from '../lib/generador'
import { datosHoja, nuevaHoja } from '../lib/hoja'
import { apunta } from '../lib/registro'
import { Cuaderno } from './Cuaderno'
import { Tanda, useApuntaHecho } from './Tanda'

export const MODULO_DIV = 'division-decimales'
type Fase = 'mover' | 'grupo' | 'q' | 'r' | 'prod' | 'sig' | 'fin'
type Msg = { clase: 'mal' | 'bien' | 'nota'; texto: string } | null

function Campo({ valor, set, alEnviar, ancho = 4, etiqueta, auto = true }: { valor: string; set: (s: string) => void; alEnviar: () => void; ancho?: number; etiqueta: string; auto?: boolean }) {
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => { if (auto) ref.current?.focus() }, [])
  return (
    <input ref={ref} class="campo" inputMode="decimal" autoComplete="off" aria-label={etiqueta} size={ancho} value={valor}
      onInput={(e) => set((e.target as HTMLInputElement).value)}
      onKeyDown={(e) => { if (e.key === 'Enter') alEnviar() }} />
  )
}

export function UnaDivision({ p, soloComa, alAcabar }: { p: Problema; soloComa: boolean; alAcabar: (fallos: number) => void }) {
  const mv = quitaComa(p.a, p.b)
  const c: Cuenta = divide(mv.D, mv.d)!
  const lista = acciones(c)
  const [fase, setFase] = useState<Fase>(mv.k > 0 ? 'mover' : 'grupo')
  const [n, setN] = useState(0)
  const [i, setI] = useState(0)
  const [comaYa, setComaYa] = useState(false)
  const [fallos, setFallos] = useState(0)
  const [intentos, setIntentos] = useState(0)
  const [msg, setMsg] = useState<Msg>(null)
  const [t1, setT1] = useState('')
  const [t2, setT2] = useState('')
  const [marcada, setMarcada] = useState<number | null>(null)
  const id = `${fmt(p.a)}:${fmt(p.b)}`
  const apuntaHecho = useApuntaHecho()
  const [H] = useState(nuevaHoja)
  const restoMal = useRef(0)

  const limpia = () => { setT1(''); setT2(''); setIntentos(0) }
  const falla = (f: Fallo | Fallo[], alRevelar: () => void, revelado: string, puso: string) => {
    const fs = Array.isArray(f) ? f : [f]
    H.falla(puso, fs.map((x) => x.texto).join(' '))
    fs.forEach((x) => apunta({ modulo: MODULO_DIV, problema: id, tipo: x.tipo }))
    setFallos((k) => k + 1)
    if (intentos >= 1) {
      setMsg({ clase: 'mal', texto: fs.map((x) => x.texto).join(' ') + ' ' + revelado })
      alRevelar()
    } else {
      setIntentos(intentos + 1)
      setMsg({ clase: 'mal', texto: fs.map((x) => x.texto).join(' ') })
    }
  }
  const acierta = (texto?: string) => { setMsg(texto ? { clase: 'bien', texto } : null); limpia() }
  const terminar = () => setFase('fin')

  /** «3,5 : 0,7 → 35 : 7»: los fallos al mover la coma se quedan con esta línea */
  const ponMovida = () => H.pon({ k: 'l', t: `${fmt(p.a)} : ${fmt(p.b)} → ⟦${fmt(mv.D)} : ${mv.d}⟧` })
  // ---- pasos
  const comprobarMover = () => {
    const r = diagMover(p.a, p.b, t1, t2)
    if (r.ok) {
      acierta(r.nota); ponMovida()
      setFase(soloComa ? 'fin' : 'grupo')
      return
    }
    if (r.fallo.tipo === 'formato') { setMsg({ clase: 'nota', texto: r.fallo.texto }); return }
    apunta({ modulo: soloComa ? MODULO_DIV + '-coma' : MODULO_DIV, problema: id, tipo: r.fallo.tipo })
    H.falla(`${t1} : ${t2}`, r.fallo.texto)
    setFallos((k) => k + 1)
    if (intentos >= 1) {
      setMsg({ clase: 'mal', texto: `${r.fallo.texto} Queda ${fmt(mv.D)} : ${mv.d}.` })
      limpia(); ponMovida()
      if (soloComa) setFase('fin'); else setFase('grupo')
    } else { setIntentos(1); setMsg({ clase: 'mal', texto: r.fallo.texto }) }
  }

  const elegirGrupo = (e: number | 'nocabe') => {
    const f = diagGrupo(c, e)
    const avanza = () => { setN(c.empiezaCero ? 2 : 1); setFase('q'); setMarcada(null); limpia() }
    if (!f) { acierta(); avanza(); return }
    falla(f, avanza, c.empiezaCero ? 'Lo pongo yo: «0,» y seguimos.' : 'Te lo marco y seguimos.', e === 'nocabe' ? 'No cabe' : `Empezar con ${c.cifras.slice(0, e + 1).join('')}`)
  }

  const comprobarQ = () => {
    const txt = t1.trim()
    const conComa = /^[,.]/.test(txt)
    const q = Number(txt.replace(/^[,.]/, ''))
    if (!/^[,.]?\d$/.test(txt)) { setMsg({ clase: 'nota', texto: 'Escribe una sola cifra (si toca coma, ponla delante: ,8).' }); return }
    const fs = diagCociente(c, i, q, conComa, comaYa)
    const conLaComa = lista[n]?.k === 'coma'
    const avanza = () => { setN(n + (conLaComa ? 2 : 1)); if (conLaComa) setComaYa(true); setFase('r'); limpia() }
    if (fs.length === 0) { acierta(); avanza(); return }
    const bien = (conLaComa ? ',' : '') + c.pasos[i].q
    falla(fs, avanza, `Lo pongo yo: ${bien}.`, `Cociente: ${txt}`)
  }

  const saltar = () => {
    const f = diagSaltar(c, i)
    falla(f, () => {}, '', 'No cabe: bajo otra cifra')
    setIntentos(0)
  }

  const comprobarR = () => {
    const r = Number(t1.trim())
    if (t1.trim() === '' || !Number.isInteger(r)) { setMsg({ clase: 'nota', texto: 'Escribe cuánto sobra, con cifras.' }); return }
    if (restoBien(c, i, r)) { acierta(); setN(n + 1); setFase('sig'); return }
    // no se cuenta aún: primero averiguamos si falla la multiplicación o la resta
    setMsg({ clase: 'mal', texto: `Ese resto no es. Vamos por partes: ¿cuánto es ${c.pasos[i].q} × ${c.d}?` })
    restoMal.current = r
    setT1(''); setFase('prod')
  }

  const comprobarProd = () => {
    const pr = Number(t1.trim())
    if (t1.trim() === '' || !Number.isInteger(pr)) return
    const f = diagProducto(c, i, pr)
    apunta({ modulo: MODULO_DIV, problema: id, tipo: f.tipo })
    // si la multiplicación está bien, lo que falló fue la resta: solo se enseña el resto que puso
    H.falla(`Resto: ${restoMal.current}` + (pr === c.pasos[i].q * c.d ? '' : ` (con ${c.pasos[i].q} × ${c.d} = ${pr})`), f.texto)
    setFallos((k) => k + 1)
    if (intentos >= 1) {
      setMsg({ clase: 'mal', texto: `${f.texto.split('.')[0]}. El resto es ${c.pasos[i].r}.` })
      limpia(); setN(n + 1); setFase('sig')
    } else { setIntentos(1); setMsg({ clase: 'mal', texto: f.texto }); setT1(''); setFase('r') }
  }

  const siguiente = (e: Siguiente) => {
    const f = diagSiguiente(c, i, e)
    const bien = correctoSiguiente(c, i)
    const avanza = () => {
      limpia()
      if (bien === 'fin') { terminar(); return }
      setN(n + 1); setI(i + 1); setFase('q')
    }
    if (!f) { acierta(); avanza(); return }
    const txt = { bajar: 'Bajamos la siguiente cifra.', cero: 'Añadimos un 0.', fin: 'Hemos terminado.' }[bien]
    falla(f, avanza, txt, { bajar: 'Bajar la siguiente cifra', cero: 'Añadir un 0', fin: 'He terminado' }[e])
  }

  const guarda = () => {
    if (!soloComa) {
      H.pon({ k: 'd', a: p.a, b: p.b })
      H.pon({ k: 'l', t: `${fmt(p.a)} : ${fmt(p.b)} = ⟦${c.cociente}⟧` })
    }
    apuntaHecho({ modulo: soloComa ? MODULO_DIV + '-coma' : MODULO_DIV, problema: id, tipo: 'hecho', fallos, datos: { ...datosHoja(`${fmt(p.a)} : ${fmt(p.b)}`, H.pasos) } })
    alAcabar(fallos)
  }
  const v = vista(c, n)
  const p0 = c.pasos[i]
  return (
    <div class="practica">
      <div class="enunciado">
        <span class="op grande">{fmt(p.a)} <span class="signo">:</span> {fmt(p.b)}</span>
        {fase !== 'mover' && mv.k > 0 && !soloComa && <span class="op pequena">→ {fmt(mv.D)} : {mv.d}</span>}
      </div>

      {fase === 'mover' && (
        <div class="tarea">
          <p>Primero, deja el divisor sin coma. ¿Cómo queda la división?</p>
          <div class="fila-campos">
            <Campo valor={t1} set={setT1} alEnviar={comprobarMover} ancho={6} etiqueta="Dividendo" />
            <span class="signo">:</span>
            <Campo valor={t2} set={setT2} alEnviar={comprobarMover} ancho={4} etiqueta="Divisor" auto={false} />
            <button class="principal" onClick={comprobarMover}>Comprobar</button>
          </div>
        </div>
      )}

      {fase !== 'mover' && !soloComa && <Cuaderno c={c} v={v} alElegir={fase === 'grupo' ? (x) => { setMarcada(x); elegirGrupo(x) } : undefined} marcada={marcada} />}

      {fase === 'grupo' && (
        <div class="tarea">
          <p>¿Con qué cifras empiezas? Toca la <b>última</b> cifra del primer trozo que vas a dividir.</p>
          <button onClick={() => elegirGrupo('nocabe')}>No cabe ni con toda la parte entera</button>
        </div>
      )}

      {fase === 'q' && (
        <div class="tarea">
          <p>{i === 0 ? '¿Cuántas veces cabe?' : `Ahora tienes ${p0.parcial}. ¿Cuántas veces cabe el ${c.d}?`} Escribe la cifra del cociente. Si toca poner la coma, escríbela delante (,8).</p>
          <div class="fila-campos">
            <Campo valor={t1} set={setT1} alEnviar={comprobarQ} ancho={3} etiqueta="Cifra del cociente" />
            <button class="principal" onClick={comprobarQ}>Comprobar</button>
            {i > 0 && <button onClick={saltar}>No cabe: bajo otra cifra</button>}
          </div>
        </div>
      )}

      {fase === 'r' && (
        <div class="tarea">
          <p>¿Cuánto sobra (el resto)?</p>
          <div class="fila-campos">
            <Campo valor={t1} set={setT1} alEnviar={comprobarR} ancho={4} etiqueta="Resto" />
            <button class="principal" onClick={comprobarR}>Comprobar</button>
          </div>
        </div>
      )}

      {fase === 'prod' && (
        <div class="tarea">
          <div class="fila-campos">
            <span>{c.pasos[i].q} × {c.d} =</span>
            <Campo valor={t1} set={setT1} alEnviar={comprobarProd} ancho={4} etiqueta="Multiplicación" />
            <button class="principal" onClick={comprobarProd}>Comprobar</button>
          </div>
        </div>
      )}

      {fase === 'sig' && (
        <div class="tarea">
          <p>¿Y ahora qué?</p>
          <div class="fila-campos">
            <button onClick={() => siguiente('bajar')}>Bajar la siguiente cifra</button>
            <button onClick={() => siguiente('cero')}>Añadir un 0</button>
            <button onClick={() => siguiente('fin')}>He terminado</button>
          </div>
        </div>
      )}

      {msg && <p class={'mensaje ' + msg.clase} role="status">{msg.texto}</p>}

      {fase === 'fin' && (
        <div class="tarea">
          <p class="resultado">{soloComa ? `${fmt(p.a)} : ${fmt(p.b)} → ${fmt(mv.D)} : ${mv.d}` : `${fmt(p.a)} : ${fmt(p.b)} = ${c.cociente}`}</p>
          <button class="principal" autoFocus onClick={guarda}>Siguiente</button>
        </div>
      )}
    </div>
  )
}

export function Practica({ nivel, soloComa = false, volver }: { nivel: number; soloComa?: boolean; volver: () => void }) {
  return (
    <Tanda clave={soloComa ? 'division/coma' : 'division/' + nivel} nueva={() => (soloComa ? tandaComa(10) : tanda(nivel, 5))}
      idDe={(p) => p.id} volver={volver} guardado={(p) => [soloComa ? MODULO_DIV + '-coma' : MODULO_DIV, `${fmt(p.a)}:${fmt(p.b)}`]} textoOtra="Otra tanda" tituloFin="Tanda terminada"
      pinta={(p, sigue) => <UnaDivision p={p} soloComa={soloComa} alAcabar={sigue} />} />
  )
}
