// Números enteros (recuperación de la 1.ª evaluación). Mismo método que naturales y, como en su
// ficha «más, menos», primero se quitan los dobles signos. Lo que hay que mirar, en amarillo.
import { useMemo, useState } from 'preact/hooks'
import { TarjetaHechos } from '../componentes/HojaGuardada'
import { Tanda, useApuntaHecho } from '../componentes/Tanda'
import { Reproductor } from '../componentes/Reproductor'
import { COMBINADAS_ENT, PRODUCTOS_ENT, PROBLEMAS_ENT, SUMAS_ENT } from '../contenido/enteros'
import guion from '../contenido/explicacion-enteros.json'
import { type Fallo, compruebaCuenta, cuenta, esSignos, lee, valorDe } from '../lib/combinadas'
import { datosHoja } from '../lib/hoja'
import { leeRegistro } from '../lib/registro'
import {
  Campo, PasoCombinada, ProblemaSinAyuda, SinAyudaComb, UnProblemaNat, VistaNat, type Vista, bonita, fmt, mezcla, num, useFallos,
} from './Naturales'

export const MODULO_ENT = 'enteros'

export function ExplicacionEnt() {
  type E = { id: string; texto: string; vista: Vista }
  return <Reproductor ejemplos={(guion as { ejemplos: { id: string; titulo: string; escenas: E[] }[] }).ejemplos} carpeta="enteros"
    vista={(e) => <VistaNat v={e.vista} problemas={PROBLEMAS_ENT} />} />
}

/** Una cuenta suelta con signos: −7 + 3, 8 − (−3), (−3)·(−4), (−2)³… */
export function UnaCuentaEnt({ expr, alAcabar }: { expr: string; alAcabar: (f: number) => void }) {
  const id = 'c-' + expr
  const F = useFallos(id, MODULO_ENT)
  const apuntaHecho = useApuntaHecho()
  const n = useMemo(() => lee(expr), [expr])
  const bien = valorDe(n)
  const [v, setV] = useState('')
  const [fin, setFin] = useState(false)
  const comprueba = () => {
    const x = num(v)
    if (isNaN(x)) { F.setMsg({ clase: 'nota', texto: 'Escribe un número (con − delante si es negativo).' }); return }
    if (x === bien) { F.acierta({ clase: 'bien', texto: '¡Bien!' }); setFin(true); return }
    let f: Fallo
    if (n.k === 'op' && esSignos(n)) {
      const a = (n.a as { v: number }).v, b = Math.abs((n.b as { v: number }).v)
      const malJuntado = cuenta(n.op === '+' ? '+' : '−', a, b) // dejó el signo de fuera sin juntar
      f = x === malJuntado && malJuntado !== bien
        ? { tipo: 'dobles_signos', texto: `Primero junta los dos signos: ${n.op} y ${(n.b as { v: number }).v < 0 ? '−' : '+'}; iguales dan +, distintos dan −.` }
        : x === -bien ? { tipo: 'signo_suma', texto: 'El número está bien, pero el signo no. Junta primero los dos signos y luego mira cuál manda.' }
          : { tipo: 'calculo_suma', texto: 'Junta primero los dos signos en uno y luego haz la cuenta.' }
    } else {
      const r = compruebaCuenta(n, x)
      f = r.ok ? { tipo: 'calculo_suma', texto: '' } : r.fallo
    }
    F.falla(f, () => setFin(true), `Es ${fmt(bien)}.`, fmt(x))
  }
  const siguiente = () => {
    F.H.pon({ k: 'l', t: `${bonita(expr)} = ⟦${fmt(bien)}⟧` })
    apuntaHecho({ modulo: MODULO_ENT, problema: id, tipo: 'hecho', fallos: F.fallos, datos: { modo: /[·:^]/.test(expr) ? 'productos' : 'sumas', ...datosHoja(bonita(expr), F.H.pasos) } })
    alAcabar(F.fallos)
  }
  return (
    <div class="paso-nat">
      <div class="fila-campos">
        <span class="op">{bonita(expr)} =</span>
        <Campo valor={v} set={setV} alEnviar={comprueba} etiqueta="Resultado" ancho={5} desactivado={fin} negativos />
        {!fin && <button class="principal" onClick={comprueba}>Comprobar</button>}
      </div>
      {F.msg && <p class={'mensaje ' + F.msg.clase} role="status">{F.msg.texto}</p>}
      {fin && <button class="principal" autoFocus onClick={siguiente}>Siguiente</button>}
    </div>
  )
}

// ======================= tandas y menú =======================
type Modo = 'sumas' | 'productos' | 'paso-a-paso' | 'hoja' | 'mas' | 'problemas' | 'sin-ayuda'
export const MODOS_ENT: { id: Modo; titulo: string; texto: string }[] = [
  { id: 'sumas', titulo: '1. Sumar y restar con signos', texto: 'Diez cuentas, con dobles signos como − (−3).' },
  { id: 'productos', titulo: '2. Multiplicar, dividir y potencias', texto: 'La regla de los signos y las potencias de negativos.' },
  { id: 'paso-a-paso', titulo: '3. Operaciones combinadas, paso a paso', texto: 'Las de tu ficha «más, menos» (ahora sin apuntes) y otras parecidas. Tres cada vez.' },
  { id: 'hoja', titulo: '4. Las de tu hoja', texto: 'Las doce de tu hoja de recuperación, en su orden y paso a paso. En la última no se lee bien un número: aquí es 3².' },
  { id: 'mas', titulo: '5. Más como las de tu hoja', texto: 'Veinticuatro nuevas del mismo estilo, paso a paso. Seis cada vez; primero, las que aún no tienes bien.' },
  { id: 'problemas', titulo: '6. Problemas', texto: 'Los cinco de tu hoja y otros parecidos: temperaturas, deudas, plantas…' },
  { id: 'sin-ayuda', titulo: '7. Sin ayudas, como en el examen', texto: 'Lo haces en el cuaderno y escribes el resultado.' },
]

type Item = { k: 'cuenta'; expr: string } | { k: 'comb'; c: { id: string; expr: string } } | { k: 'prob'; pb: (typeof PROBLEMAS_ENT)[number] }

const bienHechos = () => new Set(leeRegistro().filter((e) => e.modulo === MODULO_ENT && e.tipo === 'hecho' && !e.fallos).map((e) => e.problema))
const primeroPendientes = <T extends { id: string }>(xs: T[]) => { const b = bienHechos(); return mezcla(xs).sort((a, c) => Number(b.has(a.id)) - Number(b.has(c.id))) }

function nuevaTanda(modo: Modo): Item[] {
  const hoja = COMBINADAS_ENT.filter((c) => c.origen === 'hoja')
  const mas = COMBINADAS_ENT.filter((c) => c.origen === 'como-hoja')
  const otras = COMBINADAS_ENT.filter((c) => c.origen !== 'hoja' && c.origen !== 'como-hoja')
  if (modo === 'sumas') return mezcla(SUMAS_ENT).slice(0, 10).map((expr) => ({ k: 'cuenta', expr }))
  if (modo === 'productos') return mezcla(PRODUCTOS_ENT).slice(0, 10).map((expr) => ({ k: 'cuenta', expr }))
  if (modo === 'paso-a-paso') return primeroPendientes(otras).slice(0, 3).map((c) => ({ k: 'comb', c }))
  if (modo === 'hoja') return hoja.map((c) => ({ k: 'comb', c }))
  if (modo === 'mas') return primeroPendientes(mas).slice(0, 6).map((c) => ({ k: 'comb', c }))
  if (modo === 'problemas') {
    const b = bienHechos()
    return mezcla(PROBLEMAS_ENT).sort((a, c) => Number(b.has(a.id)) - Number(b.has(c.id)) || Number(a.origen !== 'hoja') - Number(c.origen !== 'hoja'))
      .slice(0, 4).map((pb) => ({ k: 'prob', pb }))
  }
  return [
    ...mezcla(hoja).slice(0, 2).map((c): Item => ({ k: 'comb', c: { ...c, id: 's-' + c.id } })),
    ...mezcla([...otras, ...mas]).slice(0, 2).map((c): Item => ({ k: 'comb', c: { ...c, id: 's-' + c.id } })),
    { k: 'prob', pb: mezcla(PROBLEMAS_ENT)[0] },
  ]
}

function TandaEnt({ modo, volver }: { modo: Modo; volver: () => void }) {
  const M = MODULO_ENT
  return (
    <Tanda clave={modo === 'hoja' ? 'enteros/hoja-entera' : 'enteros/' + modo} fija={modo === 'hoja'} nueva={() => nuevaTanda(modo)} volver={volver}
      guardado={(it) => [MODULO_ENT, it.k === 'comb' ? it.c.id : it.k === 'prob' ? it.pb.id : 'c-' + it.expr]}
      idDe={(it) => it.k === 'comb' ? it.c.id : it.k === 'prob' ? it.pb.id : it.expr}
      pinta={(it, sigue) => it.k === 'cuenta' ? <UnaCuentaEnt expr={it.expr} alAcabar={sigue} />
        : it.k === 'prob' ? (modo === 'sin-ayuda' ? <ProblemaSinAyuda pb={it.pb} alAcabar={sigue} modulo={M} /> : <UnProblemaNat pb={it.pb} alAcabar={sigue} modulo={M} />)
          : modo === 'sin-ayuda' ? <SinAyudaComb c={it.c} alAcabar={sigue} modulo={M} />
            : <PasoCombinada c={it.c} alAcabar={sigue} modo={modo === 'paso-a-paso' ? 'combinadas' : modo} modulo={M} />} />
  )
}

export function Enteros({ sub }: { sub?: string }) {
  const ir = (r: string) => { location.hash = '/' + r }
  if (sub === 'explicacion') return <><h2>Números enteros, paso a paso</h2><ExplicacionEnt /></>
  const m = MODOS_ENT.find((x) => x.id === sub)
  if (m) return <><h2>{m.titulo.replace(/^\d\. /, '')}</h2><TandaEnt key={m.id} modo={m.id} volver={() => ir('mates/enteros')} /></>
  return (
    <div>
      <h2>Números enteros</h2>
      <p class="suave">Para la recuperación del 15 de enero.</p>
      <a class="tarjeta modulo" href="#/mates/enteros/explicacion">
        <span class="nombre">▶ Ver la explicación</span>
        <span class="suave">Sumar y restar con signos, dobles signos, regla de los signos, una de tu ficha y un problema de tu hoja. Con voz.</span>
      </a>
      <TarjetaHechos tema="enteros" modulos={[MODULO_ENT]} />
      <h3>Practicar</h3>
      {MODOS_ENT.map((x) => (
        <a class="tarjeta modulo" href={`#/mates/enteros/${x.id}`} key={x.id}>
          <span class="nombre">{x.titulo}</span>
          <span class="suave">{x.texto}</span>
        </a>
      ))}
    </div>
  )
}
