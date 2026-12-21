// Fracciones como en su clase (recuperación de la 1.ª evaluación).
// Sumar y restar: común denominador con el mcm de TODOS los denominadores (con la raya, como en
// el tema del mcm) y cada numerador nuevo = mcm : denominador · numerador. Multiplicar: en línea.
// Dividir: en cruz. Al final de cada operación, simplificar si se puede.
// El orden de las operaciones es el mismo que en naturales y enteros (lib/combinadas.ts): el árbol es
// el mismo, con el denominador en las hojas (d).
import { type Nodo, type Op, busca, esSignos, nuevoId, posibles, aplicaSignos, texto } from './combinadas'
import { escribe, factores, mcm as mcmF } from './mcm'

export interface Fr { n: number; d: number }

export const mcd2 = (a: number, b: number) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1 }
export const mcm2 = (a: number, b: number) => (a / mcd2(a, b)) * b
export const mcmDe = (ds: number[]) => ds.reduce(mcm2, 1)
/** Con el denominador siempre positivo. */
export const fr = (n: number, d = 1): Fr => (d < 0 ? { n: -n, d: -d } : { n, d })
export const simp = (f: Fr): Fr => { if (f.n === 0) return { n: 0, d: 1 }; const g = mcd2(f.n, f.d); return { n: f.n / g, d: f.d / g } }
export const igual = (a: Fr, b: Fr) => a.n * b.d === b.n * a.d
export const irreducible = (f: Fr) => f.n !== 0 && mcd2(f.n, f.d) === 1 || (f.n === 0 && f.d === 1)
export const frDe = (n: Nodo): Fr => n.k === 'num' ? { n: n.v, d: n.d ?? 1 } : { n: NaN, d: 1 }
/** «−8/15», «3», «5/4» (texto llano, con el menos de verdad) */
export const fmtFr = (f: Fr) => (f.n < 0 ? '−' : '') + Math.abs(f.n) + (f.d !== 1 ? '/' + f.d : '')

export function cuentaFr(op: Op, a: Fr, b: Fr): Fr {
  if (op === '·') return fr(a.n * b.n, a.d * b.d)
  if (op === ':') return fr(a.n * b.d, a.d * b.n)
  const m = mcm2(a.d, b.d)
  return { n: (m / a.d) * a.n + (op === '+' ? 1 : -1) * (m / b.d) * b.n, d: m }
}

// ---------- leer ----------
/** Lee «(2/3+1/5−1/7)·1/3·1/5», «3/4(2/5+1/7)», «(−2/3)·(8/−5)», «[(3+5/9):(3/7−5)]+2/7».
 *  «/» es la raya de fracción; «:» dividir. Las fracciones van sin paréntesis propios: «−3/4·4/3». */
export function leeFr(s: string): Nodo {
  const t = s.replace(/\s+/g, '').replace(/-/g, '−').replace(/[*x×]/g, '·')
  let i = 0
  const ver = () => t[i]
  const entero = (): number => {
    const m = /^\d+/.exec(t.slice(i))
    if (!m) throw new Error(`Falta un número en «${s}» (posición ${i})`)
    i += m[0].length
    return Number(m[0])
  }
  /** número o fracción, con el signo delante si lo hay */
  const hoja = (signo = 1, mas = false): Nodo => {
    const n = entero() * signo
    if (ver() === '/') {
      i++
      let dneg = false
      if (ver() === '−') { dneg = true; i++ }
      const d = entero()
      if (d === 0) throw new Error(`Denominador 0 en «${s}»`)
      return dneg ? { k: 'num', v: -n, d, dneg: true, id: nuevoId() } : { k: 'num', v: n, d, id: nuevoId(), ...(mas ? { mas } : {}) }
    }
    return { k: 'num', v: n, id: nuevoId(), ...(mas ? { mas } : {}) }
  }
  const primario = (): Nodo => {
    const c = ver()
    if (c === '(' || c === '[') {
      i++
      const a = suma()
      const cierra = c === '(' ? ')' : ']'
      if (ver() !== cierra) throw new Error(`Falta «${cierra}» en «${s}»`)
      i++
      if (a.k === 'num') return a // «(−2/3)» es una fracción, no un paréntesis por resolver
      return { k: 'grupo', cierra, a, id: nuevoId() }
    }
    return hoja()
  }
  const sigueProducto = (a: Nodo): Nodo => {
    for (;;) {
      if (ver() === '·' || ver() === ':') { const op = ver() as Op; i++; a = { k: 'op', op, a, b: primario(), id: nuevoId() } }
      else if (ver() === '(' || ver() === '[') a = { k: 'op', op: '·', a, b: primario(), id: nuevoId() } // 3/4(2/5+1/7)
      else return a
    }
  }
  const suma = (): Nodo => {
    let a: Nodo
    if (ver() === '−' || ver() === '+') {
      const signo = ver(); i++
      if (!/\d/.test(ver() ?? '')) throw new Error(`Signo suelto en «${s}»`)
      a = sigueProducto(hoja(signo === '−' ? -1 : 1, signo === '+'))
    } else a = sigueProducto(primario())
    while (ver() === '+' || ver() === '−') { const op = ver() as Op; i++; a = { k: 'op', op, a, b: sigueProducto(primario()), id: nuevoId() } }
    return a
  }
  const r = suma()
  if (i !== t.length) throw new Error(`Sobra «${t.slice(i)}» en «${s}»`)
  return r
}

export function valorFr(n: Nodo): Fr {
  if (n.k === 'num') return fr(n.v, n.d ?? 1)
  if (n.k === 'grupo') return valorFr(n.a)
  if (n.k === 'op') return simp(cuentaFr(n.op, valorFr(n.a), valorFr(n.b)))
  throw new Error('En fracciones no hay potencias ni raíces')
}

// ---------- sumas y restas encadenadas ----------
const aditiva = (n: Nodo) => n.k === 'op' && (n.op === '+' || n.op === '−')

/** La suma o resta de varias fracciones a la que pertenece esta operación: en clase se hace de una vez,
 *  con el mcm de todos los denominadores. Devuelve el nodo de arriba y los términos con su signo. */
export function cadena(raiz: Nodo, id: number): { top: Nodo; terminos: { signo: 1 | -1; f: Fr; id: number }[] } | null {
  const n = busca(raiz, id)
  if (!n || !aditiva(n)) return null
  // sube mientras el padre sea una suma o resta que tenga este nodo a su izquierda
  const padreDe = (x: Nodo, buscado: number): Nodo | null => {
    if (x.k === 'num') return null
    if (x.k === 'op') { if (x.a.id === buscado || x.b.id === buscado) return x; return padreDe(x.a, buscado) ?? padreDe(x.b, buscado) }
    if (x.k === 'pot') return x.base.id === buscado ? x : padreDe(x.base, buscado)
    return x.a.id === buscado ? x : padreDe(x.a, buscado)
  }
  let top = n
  for (;;) {
    const p = padreDe(raiz, top.id)
    if (p && aditiva(p) && p.k === 'op' && p.a.id === top.id) top = p
    else break
  }
  const terminos: { signo: 1 | -1; f: Fr; id: number }[] = []
  const baja = (x: Nodo, signo: 1 | -1) => {
    if (x.k === 'op' && aditiva(x)) { baja(x.a, signo); const b = x.b; terminos.push({ signo: x.op === '−' ? -1 : 1, f: frDe(b), id: b.id }); return }
    terminos.push({ signo, f: frDe(x), id: x.id })
  }
  baja(top, 1)
  if (terminos.some((t) => isNaN(t.f.n))) return null
  return { top, terminos }
}

// ---------- pasos de cada operación ----------
export type PasoFr =
  | { k: 'mcm'; ds: number[]; bien: number }
  /** numerador nuevo: m : f.d · f.n */
  | { k: 'equiv'; f: Fr; m: number; bien: number; i: number }
  /** junta los numeradores: suma con signo de nums sobre m */
  | { k: 'numeradores'; nums: number[]; signos: (1 | -1)[]; m: number; bien: number }
  | { k: 'mult'; a: Fr; b: Fr; bien: Fr }
  | { k: 'div'; a: Fr; b: Fr; bien: Fr }
  | { k: 'simplifica'; f: Fr; bien: Fr }

/** Pasos de una suma o resta de varias fracciones (términos con signo). */
export function pasosSuma(terminos: { signo: 1 | -1; f: Fr }[]): PasoFr[] {
  const ds = terminos.map((t) => t.f.d)
  const m = mcmDe(ds)
  const pasos: PasoFr[] = []
  const todosIguales = ds.every((d) => d === ds[0])
  if (!todosIguales) {
    const fraccionarios = ds.filter((d) => d !== 1)
    // con un entero y una sola fracción, el mcm es el denominador de la fracción: no hace falta calcularlo
    if (new Set(fraccionarios).size > 1) pasos.push({ k: 'mcm', ds: [...new Set(ds.filter((d) => d !== 1))], bien: m })
  }
  const nums = terminos.map((t, i) => {
    const nuevo = (m / t.f.d) * t.f.n
    if (t.f.d !== m) pasos.push({ k: 'equiv', f: { n: Math.abs(t.f.n), d: t.f.d }, m, bien: Math.abs(nuevo), i })
    return Math.abs(nuevo) * Math.sign(t.f.n || 1)
  })
  // el signo de cada término: el de la operación por el de la fracción (los dobles signos ya se han quitado)
  const signos = terminos.map((t, i) => (t.signo * Math.sign(nums[i] || 1)) as 1 | -1)
  const absN = nums.map(Math.abs)
  pasos.push({ k: 'numeradores', nums: absN, signos, m, bien: absN.reduce((s, x, i) => s + signos[i] * x, 0) })
  return pasos
}

export function pasosOp(op: '·' | ':', a: Fr, b: Fr): PasoFr[] {
  return op === '·' ? [{ k: 'mult', a, b, bien: cuentaFr('·', a, b) }] : [{ k: 'div', a, b, bien: cuentaFr(':', a, b) }]
}

// ---------- fallos ----------
export type TipoFr =
  | 'fr_mcm' | 'fr_mcm_producto' | 'fr_no_multiplica' | 'fr_divide_numerador' | 'fr_equivalente'
  | 'fr_numeradores' | 'fr_signo' | 'fr_mult' | 'fr_mult_cruz' | 'fr_div_recta' | 'fr_div_al_reves' | 'fr_div'
  | 'fr_simplifica' | 'fr_sin_simplificar' | 'fr_sin_ayuda' | 'fr_de_cantidad'

export const ETIQUETAS_FR: Record<TipoFr, string> = {
  fr_mcm: 'Fracciones: el mcm de los denominadores mal',
  fr_mcm_producto: 'Fracciones: multiplica los denominadores en vez de buscar el mcm',
  fr_no_multiplica: 'Fracciones: al pasar a común denominador NO multiplica el numerador (3/5 → 3/10)',
  fr_divide_numerador: 'Fracciones: divide el mcm entre el numerador en vez de entre el denominador',
  fr_equivalente: 'Fracciones: otro fallo al pasar a común denominador (mcm : denominador · numerador)',
  fr_numeradores: 'Fracciones: suma o resta mal los numeradores',
  fr_signo: 'Fracciones: el número bien pero el signo mal',
  fr_mult: 'Fracciones: multiplica mal',
  fr_mult_cruz: 'Fracciones: multiplica en cruz (como si dividiera)',
  fr_div_recta: 'Fracciones: divide multiplicando en línea en vez de en cruz',
  fr_div_al_reves: 'Fracciones: hace la cruz al revés y le sale dada la vuelta (2 : 8/5 → 4/5)',
  fr_div: 'Fracciones: divide mal (otro fallo en la cruz)',
  fr_simplifica: 'Fracciones: simplifica mal (no divide los dos entre el mismo número)',
  fr_sin_simplificar: 'Fracciones, sin ayudas: el resultado bien pero sin simplificar',
  fr_sin_ayuda: 'Fracciones, sin ayudas: resultado final mal',
  fr_de_cantidad: 'Fracciones: fracción de una cantidad mal (360 : 8 · 3)',
}

export interface FalloFr { tipo: TipoFr; texto: string }
type Res = { ok: true } | { ok: false; fallo: FalloFr }

/** «4 = 2², 6 = 2·3 → mcm = 2²·3 = 12» */
export function explicaMcm(ds: number[]): string {
  const fs = ds.map(factores)
  return `${ds.map((d, i) => `${d} = ${escribe(fs[i])}`).join(', ')} → mcm = ${escribe(mcmF(fs))} = ${mcmDe(ds)}`
}

const fNum = (x: number) => (x < 0 ? `−${-x}` : String(x))

/** Corrige un número (mcm, numerador nuevo, suma de numeradores). */
export function compruebaNumero(p: PasoFr, x: number): Res {
  if (p.k === 'mcm') {
    if (x === p.bien) return { ok: true }
    const prod = p.ds.reduce((a, b) => a * b, 1)
    if (x === prod) return { ok: false, fallo: { tipo: 'fr_mcm_producto', texto: `Multiplicando los denominadores sale ${prod}, pero en clase se usa el mcm, que es más pequeño. Descompón: ${explicaMcm(p.ds)}.` } }
    return { ok: false, fallo: { tipo: 'fr_mcm', texto: `Descompón cada denominador con la raya y coge todos los factores con el mayor exponente.${x % p.bien !== 0 && p.ds.some((d) => x % d !== 0) ? ` ${x} no se puede dividir entre ${p.ds.find((d) => x % d !== 0)}.` : ''}` } }
  }
  if (p.k === 'equiv') {
    if (x === p.bien) return { ok: true }
    const cociente = p.m / p.f.d
    if (x === p.f.n || x === cociente) return { ok: false, fallo: { tipo: 'fr_no_multiplica', texto: `El numerador también se multiplica: ${p.m} : ${p.f.d} = ${cociente}, y ese ${cociente} se multiplica por el numerador, ${p.f.n}.` } }
    if (p.f.n !== 0 && p.m % p.f.n === 0 && x === p.m / p.f.n) return { ok: false, fallo: { tipo: 'fr_divide_numerador', texto: `El mcm se divide entre el DENOMINADOR (el de abajo, ${p.f.d}), no entre el numerador: ${p.m} : ${p.f.d}.` } }
    if (p.f.n !== 0 && p.m % p.f.n === 0 && x === (p.m / p.f.n) * p.f.d) return { ok: false, fallo: { tipo: 'fr_divide_numerador', texto: `Se divide entre el de abajo y se multiplica por el de arriba: ${p.m} : ${p.f.d} · ${p.f.n}.` } }
    return { ok: false, fallo: { tipo: 'fr_equivalente', texto: `${p.m} : ${p.f.d} = ${cociente}; y ${cociente} · ${p.f.n} = ?` } }
  }
  if (p.k === 'numeradores') {
    if (x === p.bien) return { ok: true }
    const cuenta = p.nums.map((n, i) => (i === 0 ? (p.signos[0] < 0 ? '−' : '') + n : `${p.signos[i] < 0 ? ' − ' : ' + '}${n}`)).join('')
    if (x === -p.bien) return { ok: false, fallo: { tipo: 'fr_signo', texto: `El número está bien, pero el signo no: ${cuenta}. ¿Qué pesa más, lo que sumas o lo que restas?` } }
    return { ok: false, fallo: { tipo: 'fr_numeradores', texto: `Los denominadores ya son iguales: solo hay que hacer ${cuenta} (el ${p.m} de abajo se queda igual).` } }
  }
  return { ok: false, fallo: { tipo: 'fr_numeradores', texto: 'Revisa la cuenta.' } }
}

/** Corrige una fracción (multiplicar, dividir o simplificar). Vale cualquier fracción igual. */
export function compruebaFraccion(p: PasoFr, x: Fr): Res {
  if (x.d === 0) return { ok: false, fallo: { tipo: p.k === 'div' ? 'fr_div' : p.k === 'mult' ? 'fr_mult' : 'fr_simplifica', texto: 'El denominador no puede ser 0.' } }
  if (p.k === 'simplifica') {
    if (igual(x, p.f) && Math.abs(x.d) < p.f.d) return { ok: true }
    if (igual(x, p.f)) return { ok: false, fallo: { tipo: 'fr_simplifica', texto: `Divide el numerador y el denominador entre el mismo número. Los dos se pueden dividir entre ${mcd2(p.f.n, p.f.d)}.` } }
    return { ok: false, fallo: { tipo: 'fr_simplifica', texto: `Al simplificar hay que dividir los DOS, arriba y abajo, entre el mismo número. ${Math.abs(p.f.n)} y ${p.f.d} se pueden dividir entre ${mcd2(p.f.n, p.f.d)}.` } }
  }
  if (p.k !== 'mult' && p.k !== 'div') return { ok: false, fallo: { tipo: 'fr_mult', texto: '' } }
  if (igual(x, p.bien)) return { ok: true }
  const { a, b } = p
  const linea = cuentaFr('·', a, b), cruz = cuentaFr(':', a, b)
  const signoFin = Math.sign(p.bien.n)
  if (p.bien.n !== 0 && igual(x, { n: -p.bien.n, d: p.bien.d })) return { ok: false, fallo: { tipo: 'fr_signo', texto: `El número está bien, pero el signo no. Regla de los signos: ${a.n < 0 ? '−' : '+'} ${p.k === 'mult' ? '·' : ':'} ${b.n < 0 ? '−' : '+'} da ${signoFin < 0 ? '−' : '+'}.` } }
  if (p.k === 'mult') {
    if (igual(x, cruz) && !igual(cruz, linea)) return { ok: false, fallo: { tipo: 'fr_mult_cruz', texto: `Para multiplicar no se hace en cruz (eso es para dividir): numerador por numerador y denominador por denominador, ${fNum(a.n)} · ${fNum(b.n)} arriba y ${a.d} · ${b.d} abajo.` } }
    return { ok: false, fallo: { tipo: 'fr_mult', texto: `Arriba, ${fNum(a.n)} · ${fNum(b.n)}; abajo, ${a.d} · ${b.d}.` } }
  }
  if (igual(x, linea) && !igual(linea, cruz)) return { ok: false, fallo: { tipo: 'fr_div_recta', texto: `Para dividir se multiplica EN CRUZ: el numerador de la primera por el denominador de la segunda (${fNum(a.n)} · ${b.d}) va arriba, y el denominador de la primera por el numerador de la segunda (${a.d} · ${fNum(b.n)}) va abajo.` } }
  if (cruz.n !== 0 && igual(x, { n: cruz.d * Math.sign(cruz.n), d: Math.abs(cruz.n) })) return { ok: false, fallo: { tipo: 'fr_div_al_reves', texto: `Te ha salido dada la vuelta. Arriba va el numerador de la PRIMERA por el denominador de la segunda: ${fNum(a.n)} · ${b.d}. Abajo, ${a.d} · ${fNum(b.n)}.` } }
  return { ok: false, fallo: { tipo: 'fr_div', texto: `En cruz: arriba ${fNum(a.n)} · ${b.d}, abajo ${a.d} · ${fNum(b.n)}.` } }
}

/** Paso de simplificar (si se puede). */
export const pasoSimplifica = (f: Fr): PasoFr | null => (f.n !== 0 && mcd2(f.n, f.d) > 1 ? { k: 'simplifica', f, bien: simp(f) } : null)

// ---------- aplicar ----------
/** Cambia la operación (o la cadena de sumas) por su resultado; un paréntesis con un solo número se quita. */
export function aplicaFr(raiz: Nodo, id: number, f: Fr): { arbol: Nodo; nuevoId: number } {
  const nid = nuevoId()
  const hoja: Nodo = { k: 'num', v: f.n, ...(f.d !== 1 ? { d: f.d } : {}), id: nid }
  const r = (n: Nodo): Nodo => {
    if (n.id === id) return hoja
    if (n.k === 'num') return n
    if (n.k === 'op') return { ...n, a: r(n.a), b: r(n.b) }
    if (n.k === 'pot') return { ...n, base: r(n.base) }
    if (n.k === 'raiz') return { ...n, a: r(n.a) }
    const a = r(n.a)
    return a.k === 'num' ? a : { ...n, a }
  }
  return { arbol: r(raiz), nuevoId: nid }
}

/** Lo que sale al hacer una operación elegida (con sus pasos): cadena de sumas entera o producto/cociente. */
export function operacion(raiz: Nodo, id: number): { top: number; pasos: PasoFr[]; resultado: Fr } | null {
  const n = busca(raiz, id)
  if (!n || n.k !== 'op') return null
  if (n.op === '+' || n.op === '−') {
    const c = cadena(raiz, id)
    if (!c) return null
    const pasos = pasosSuma(c.terminos)
    const ult = pasos[pasos.length - 1] as { bien: number; m: number }
    return { top: c.top.id, pasos, resultado: { n: ult.bien, d: ult.m } }
  }
  const a = frDe(n.a), b = frDe(n.b)
  const pasos = pasosOp(n.op, a, b)
  return { top: n.id, pasos, resultado: (pasos[0] as { bien: Fr }).bien }
}

/** Resuelve la expresión entera en el orden de clase (para las pruebas y para enseñar la solución). */
export function resuelveFr(s: string): { lineas: string[]; valor: Fr } {
  let a = leeFr(s)
  const lineas = [texto(a)]
  for (let guarda = 0; a.k !== 'num' && guarda < 100; guarda++) {
    const ps = posibles(a)
    if (!ps.length) throw new Error('Atascado en ' + texto(a))
    const signos = ps.filter(esSignos)
    if (signos.length) { a = aplicaSignos(a, signos[0].id).arbol; lineas.push(texto(a)); continue }
    // como en el árbol de naturales: la primera operación que se puede (la de más a la izquierda)
    const op = operacion(a, ps[0].id)!
    a = aplicaFr(a, op.top, simp(op.resultado)).arbol
    lineas.push(texto(a))
  }
  return { lineas, valor: frDe(a) }
}
