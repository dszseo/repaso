// Operaciones combinadas como en su clase: se reescribe la expresión entera en cada línea.
// Orden: paréntesis y corchetes de dentro afuera → potencias y raíces → multiplicaciones y
// divisiones de izquierda a derecha → sumas y restas de izquierda a derecha.
// La expresión se guarda como árbol; una operación «se puede hacer» cuando sus dos partes ya son
// números y además, si es una suma o resta, no queda nada más fuerte en su mismo paréntesis.
// Enteros: «a − (−7)» es un doble signo; se quita primero (como en su ficha «más, menos»): a + 7.

export type Op = '+' | '−' | '·' | ':'
export type Nodo =
  | { k: 'num'; v: number; id: number; mas?: boolean; d?: number; dneg?: boolean } // mas: escrito «(+8)»; d: denominador (fracciones, v es el numerador); dneg: escrito «8/−5»
  | { k: 'op'; op: Op; a: Nodo; b: Nodo; id: number }
  | { k: 'pot'; base: Nodo; exp: number; id: number }
  | { k: 'raiz'; a: Nodo; id: number }
  | { k: 'grupo'; cierra: ')' | ']'; a: Nodo; id: number }

let contador = 0
const nuevo = () => ++contador
export const nuevoId = nuevo

// ---------- leer ----------
/** Lee «3·40−120:3−(30+20)», con ^ para los exponentes (2^3) y √ para las raíces.
 *  Enteros: «(−5)», «(+8)», un signo al principio («−4−3·5», «[−30+…]») y el producto sin punto «2(5−2)». */
export function lee(s: string): Nodo {
  const t = s.replace(/\s+/g, '').replace(/-/g, '−').replace(/[*x×]/g, '·').replace(/\//g, ':')
  let i = 0
  const ver = () => t[i]
  const numero = (): number => {
    const m = /^\d+/.exec(t.slice(i))
    if (!m) throw new Error(`Falta un número en «${s}» (posición ${i})`)
    i += m[0].length
    return Number(m[0])
  }
  const primario = (): Nodo => {
    const c = ver()
    if (c === '(' || c === '[') {
      i++
      const a = suma()
      const cierra = c === '(' ? ')' : ']'
      if (ver() !== cierra) throw new Error(`Falta «${cierra}» en «${s}»`)
      i++
      if (a.k === 'num') return a // «(−5)» o «(+8)» es un número, no un paréntesis por resolver
      return { k: 'grupo', cierra, a, id: nuevo() }
    }
    if (c === '√') { i++; return { k: 'raiz', a: primario(), id: nuevo() } }
    return { k: 'num', v: numero(), id: nuevo() }
  }
  const potencia = (): Nodo => {
    const base = primario()
    if (ver() === '^') { i++; return { k: 'pot', base, exp: numero(), id: nuevo() } }
    return base
  }
  const producto = (): Nodo => {
    let a = potencia()
    for (;;) {
      if (ver() === '·' || ver() === ':') { const op = ver() as Op; i++; a = { k: 'op', op, a, b: potencia(), id: nuevo() } }
      else if (ver() === '(' || ver() === '[') a = { k: 'op', op: '·', a, b: potencia(), id: nuevo() } // 2(5−2)
      else return a
    }
  }
  const suma = (): Nodo => {
    let a: Nodo
    if (ver() === '−' || ver() === '+') {
      // signo al principio: solo delante de un número («−4», «(+8)»)
      const signo = ver(); i++
      if (!/\d/.test(ver() ?? '')) throw new Error(`Signo suelto en «${s}»`)
      const n: Nodo = { k: 'num', v: signo === '−' ? -numero() : numero(), id: nuevo(), ...(signo === '+' ? { mas: true } : {}) }
      if (ver() === '^') throw new Error(`«−3^2» es ambiguo: escribe (−3)^2 en «${s}»`)
      a = n
      for (;;) {
        if (ver() === '·' || ver() === ':') { const op = ver() as Op; i++; a = { k: 'op', op, a, b: potencia(), id: nuevo() } }
        else if (ver() === '(' || ver() === '[') a = { k: 'op', op: '·', a, b: potencia(), id: nuevo() }
        else break
      }
    } else a = producto()
    while (ver() === '+' || ver() === '−') { const op = ver() as Op; i++; a = { k: 'op', op, a, b: producto(), id: nuevo() } }
    return a
  }
  const r = suma()
  if (i !== t.length) throw new Error(`Sobra «${t.slice(i)}» en «${s}»`)
  return r
}

// ---------- calcular ----------
const raizExacta = (n: number) => { const r = Math.round(Math.sqrt(n)); return r * r === n ? r : NaN }

export function cuenta(op: Op, a: number, b: number): number {
  if (op === '+') return a + b
  if (op === '−') return a - b
  if (op === '·') return a * b
  return a % b === 0 ? a / b : NaN
}

export function valorDe(n: Nodo): number {
  if (n.k === 'num') return n.v
  if (n.k === 'grupo') return valorDe(n.a)
  if (n.k === 'raiz') return raizExacta(valorDe(n.a))
  if (n.k === 'pot') return valorDe(n.base) ** n.exp
  return cuenta(n.op, valorDe(n.a), valorDe(n.b))
}

/** Resultado de hacer esta operación (que ya tiene números en sus partes). */
export function resultadoDe(n: Nodo): number {
  if (n.k === 'pot') return (n.base as { v: number }).v ** n.exp
  if (n.k === 'raiz') return raizExacta((n.a as { v: number }).v)
  if (n.k === 'op') return cuenta(n.op, (n.a as { v: number }).v, (n.b as { v: number }).v)
  return NaN
}

// ---------- recorrer ----------
export function busca(n: Nodo, id: number): Nodo | null {
  if (n.id === id) return n
  if (n.k === 'num') return null
  if (n.k === 'op') return busca(n.a, id) ?? busca(n.b, id)
  if (n.k === 'pot') return busca(n.base, id)
  return busca(n.a, id)
}

/** Nodos de su mismo nivel (dentro del mismo paréntesis, sin entrar en los de dentro). */
function nivelDe(raiz: Nodo, id: number): Nodo[] | null {
  const recoge = (n: Nodo, out: Nodo[]) => {
    out.push(n)
    if (n.k === 'op') { recoge(n.a, out); recoge(n.b, out) }
    else if (n.k === 'pot') recoge(n.base, out)
    else if (n.k === 'raiz') recoge(n.a, out)
    // en un grupo no se entra: es otro nivel
  }
  const prueba = (cont: Nodo): Nodo[] | null => {
    const nivel: Nodo[] = []
    recoge(cont, nivel)
    if (nivel.some((x) => x.id === id)) return nivel
    for (const x of nivel) if (x.k === 'grupo') { const r = prueba(x.a); if (r) return r }
    return null
  }
  return prueba(raiz)
}

const esNum = (n: Nodo): n is { k: 'num'; v: number; id: number; mas?: boolean } => n.k === 'num'
/** «a − (−7)», «a + (−5)», «a − (+8)»: dos signos seguidos que se juntan en uno. */
export const esSignos = (n: Nodo) => n.k === 'op' && (n.op === '+' || n.op === '−') && n.b.k === 'num' && (n.b.v < 0 || !!n.b.mas)
/** El signo que queda al juntar los dos. */
export const signoQueQueda = (n: Nodo): '+' | '−' => {
  const o = (n as { op: Op }).op, neg = (n as { b: { v: number } }).b.v < 0
  return (o === '−') === neg ? '+' : '−'
}
const aditiva = (n: Nodo) => n.k === 'op' && (n.op === '+' || n.op === '−')
const multiplicativa = (n: Nodo) => n.k === 'op' && (n.op === '·' || n.op === ':')
const NOMBRE_OP: Record<Op, string> = { '+': 'la suma', '−': 'la resta', '·': 'la multiplicación', ':': 'la división' }

// ---------- fallos ----------
export type TipoNat =
  | 'orden_parentesis' | 'orden_potencia' | 'orden_suma_antes' | 'orden_izquierda'
  | 'calculo_suma' | 'calculo_resta' | 'calculo_mult' | 'calculo_div'
  | 'potencia_por_exponente' | 'calculo_potencia' | 'raiz_entre_dos' | 'calculo_raiz'
  | 'misma_base_producto' | 'misma_base_cociente_divide' | 'misma_base_cociente_suma' | 'misma_base_otro'
  | 'sin_ayuda' | 'problema_operacion' | 'problema_cuenta' | 'problema_solucion'
  | 'dobles_signos' | 'signo_suma' | 'signo_producto' | 'signo_potencia'

export const ETIQUETAS_NAT: Record<TipoNat, string> = {
  orden_parentesis: 'Orden: hace algo de fuera antes de resolver el paréntesis o corchete',
  orden_potencia: 'Orden: multiplica, divide, suma o resta antes de la potencia o raíz',
  orden_suma_antes: 'Orden: suma o resta antes que las multiplicaciones y divisiones',
  orden_izquierda: 'Orden: no va de izquierda a derecha',
  calculo_suma: 'Cuenta: suma mal',
  calculo_resta: 'Cuenta: resta mal',
  calculo_mult: 'Cuenta: multiplica mal',
  calculo_div: 'Cuenta: divide mal',
  potencia_por_exponente: 'Potencias: multiplica la base por el exponente (3² → 6)',
  calculo_potencia: 'Potencias: otro fallo al calcularla',
  raiz_entre_dos: 'Raíces: divide entre 2 (√64 → 32)',
  calculo_raiz: 'Raíces: otro fallo',
  misma_base_producto: 'Misma base, producto: no suma los exponentes',
  misma_base_cociente_divide: 'Misma base, cociente: divide los exponentes en vez de restarlos',
  misma_base_cociente_suma: 'Misma base, cociente: suma los exponentes en vez de restarlos',
  misma_base_otro: 'Misma base: otro fallo con el exponente',
  sin_ayuda: 'Sin ayudas: resultado final mal',
  problema_operacion: 'Problema: no sabe qué cuenta hay que hacer',
  problema_cuenta: 'Problema: elige bien la cuenta pero la calcula mal',
  problema_solucion: 'Problema: sin ayudas, la solución mal',
  dobles_signos: 'Enteros: junta mal los dos signos (− (−) es +, + (−) es −)',
  signo_suma: 'Enteros: suma o resta bien el número pero se equivoca de signo',
  signo_producto: 'Enteros: multiplica o divide bien pero se equivoca de signo (regla de los signos)',
  signo_potencia: 'Enteros: potencia de un negativo con el signo mal (par +, impar −)',
}

export interface Fallo { tipo: TipoNat; texto: string }

const muestra = (n: Nodo): string => texto(n)

/** ¿Puede hacer ya esta operación? Si no, por qué. */
export function sePuede(raiz: Nodo, id: number): { ok: true } | { ok: false; fallo: Fallo } {
  const n = busca(raiz, id)
  if (!n || n.k === 'num' || n.k === 'grupo') return { ok: false, fallo: { tipo: 'orden_parentesis', texto: 'Toca un signo de operación.' } }
  if (esSignos(n)) return { ok: true } // los dobles signos se pueden quitar siempre (en clase, lo primero)
  const hijos = n.k === 'op' ? [n.a, n.b] : n.k === 'pot' ? [n.base] : [n.a]
  const grupo = hijos.find((h) => h.k === 'grupo')
  if (grupo) return { ok: false, fallo: { tipo: 'orden_parentesis', texto: `Primero hay que resolver lo de dentro del ${grupo.k === 'grupo' && grupo.cierra === ']' ? 'corchete' : 'paréntesis'}: ${muestra(grupo)}.` } }
  if (n.k === 'raiz' && !esNum(n.a)) return { ok: false, fallo: { tipo: 'orden_parentesis', texto: 'Primero lo de dentro de la raíz.' } }
  if (n.k === 'op') {
    const potH = hijos.find((h) => h.k === 'pot' || h.k === 'raiz')
    if (potH) {
      const dentro = potH.k === 'pot' ? potH.base : potH.a
      if (dentro.k === 'grupo') return { ok: false, fallo: { tipo: 'orden_parentesis', texto: `Primero hay que resolver el ${dentro.cierra === ']' ? 'corchete' : 'paréntesis'} ${muestra(dentro)}; luego la ${potH.k === 'pot' ? 'potencia' : 'raíz'}, y después ${NOMBRE_OP[n.op]}.` } }
    }
    if (potH) return { ok: false, fallo: { tipo: 'orden_potencia', texto: `Antes que ${NOMBRE_OP[n.op]}, la ${potH.k === 'pot' ? 'potencia' : 'raíz'}: ${muestra(potH)}. Las potencias y raíces van primero.` } }
    if (aditiva(n) && hijos.some(multiplicativa)) {
      const m = hijos.find(multiplicativa)!
      return { ok: false, fallo: { tipo: 'orden_suma_antes', texto: `Antes que ${NOMBRE_OP[n.op]} va ${NOMBRE_OP[(m as { op: Op }).op]}: ${muestra(m)}. Primero multiplicaciones y divisiones, luego sumas y restas.` } }
    }
    if (!esNum(n.a)) return { ok: false, fallo: { tipo: 'orden_izquierda', texto: `De izquierda a derecha: primero ${muestra(n.a)}.` } }
    if (!esNum(n.b)) return { ok: false, fallo: { tipo: 'orden_izquierda', texto: `Primero ${muestra(n.b)}.` } }
    if (aditiva(n)) {
      const nivel = nivelDe(raiz, id) ?? []
      const fuerte = nivel.find((x) => x.k === 'grupo' || x.k === 'pot' || x.k === 'raiz' || multiplicativa(x))
      if (fuerte?.k === 'grupo') return { ok: false, fallo: { tipo: 'orden_parentesis', texto: `Todavía queda un ${fuerte.cierra === ']' ? 'corchete' : 'paréntesis'} por resolver: ${muestra(fuerte)}. Va antes que las sumas y restas.` } }
      if (fuerte) return { ok: false, fallo: { tipo: 'orden_suma_antes', texto: `Antes de sumar y restar, ${fuerte.k === 'op' ? 'las multiplicaciones y divisiones' : 'las potencias y raíces'}: ${muestra(fuerte)}.` } }
    }
  }
  return { ok: true }
}

/** Las operaciones que se pueden hacer ya (para dar una pista). */
export function posibles(raiz: Nodo): Nodo[] {
  const out: Nodo[] = []
  const r = (n: Nodo) => {
    if (n.k === 'num') return
    if (n.k !== 'grupo' && sePuede(raiz, n.id).ok) out.push(n)
    if (n.k === 'op') { r(n.a); r(n.b) } else if (n.k === 'pot') r(n.base); else r(n.a)
  }
  r(raiz)
  return out
}

/** Corrige el resultado que escribe para una operación. */
export function compruebaCuenta(n: Nodo, x: number): { ok: true } | { ok: false; fallo: Fallo } {
  const bien = resultadoDe(n)
  if (x === bien) return { ok: true }
  const ver = (v: number) => (v < 0 ? `(−${-v})` : String(v))
  if (bien !== 0 && x === -bien) {
    if (n.k === 'pot') { const b = (n.base as { v: number }).v; return { ok: false, fallo: { tipo: 'signo_potencia', texto: `El número está bien, pero el signo no. ${ver(b)}${sup(n.exp)}: con exponente ${n.exp % 2 ? 'impar el resultado conserva el signo de la base' : 'par el resultado es positivo'}.` } } }
    if (n.k === 'op') {
      const a = (n.a as { v: number }).v, b = (n.b as { v: number }).v
      if (n.op === '·' || n.op === ':') return { ok: false, fallo: { tipo: 'signo_producto', texto: `El número está bien, pero el signo no. Regla de los signos: ${a < 0 ? '−' : '+'} ${n.op} ${b < 0 ? '−' : '+'} da ${(a < 0) === (b < 0) ? '+' : '−'}.` } }
      return { ok: false, fallo: { tipo: 'signo_suma', texto: `El número está bien, pero el signo no. Piensa en deudas: ${a < 0 ? `debes ${-a}` : `tienes ${a}`} y ${n.op === '+' ? (b < 0 ? `debes ${-b} más` : `te dan ${b}`) : (b < 0 ? `te quitan una deuda de ${-b}` : `gastas ${b}`)}.` } }
    }
  }
  if (n.k === 'pot') {
    const b = (n.base as { v: number }).v
    const veces = Array(n.exp).fill(ver(b)).join('·')
    if (x === b * n.exp) return { ok: false, fallo: { tipo: 'potencia_por_exponente', texto: `${ver(b)}${sup(n.exp)} no es ${ver(b)} · ${n.exp}. El exponente dice cuántas veces se repite el ${b}: ${veces}.` } }
    return { ok: false, fallo: { tipo: 'calculo_potencia', texto: `${ver(b)}${sup(n.exp)} = ${veces}. Hazlo con calma, de dos en dos.` } }
  }
  if (n.k === 'raiz') {
    const v = (n.a as { v: number }).v
    if (x * 2 === v) return { ok: false, fallo: { tipo: 'raiz_entre_dos', texto: `La raíz no es dividir entre 2. Busca qué número multiplicado por sí mismo da ${v}: ${x} · ${x} = ${x * x}, no ${v}.` } }
    return { ok: false, fallo: { tipo: 'calculo_raiz', texto: `Comprueba: ${x} · ${x} = ${x * x}, no ${v}. Busca el número que por sí mismo da ${v}.` } }
  }
  if (n.k === 'op') {
    const a = (n.a as { v: number }).v, b = (n.b as { v: number }).v
    const tipo = ({ '+': 'calculo_suma', '−': 'calculo_resta', '·': 'calculo_mult', ':': 'calculo_div' } as const)[n.op]
    const extra = n.op === ':' ? ` Comprueba: ${ver(x)} · ${ver(b)} = ${x * b}, no ${a}.` : n.op === '−' && a >= 0 && b >= 0 && x >= 0 ? ` Comprueba: ${x} + ${b} = ${x + b}, no ${a}.` : ''
    return { ok: false, fallo: { tipo, texto: `${a < 0 ? `−${-a}` : a} ${n.op} ${ver(b)} no da ${x}.${extra}` } }
  }
  return { ok: false, fallo: { tipo: 'calculo_suma', texto: 'Revisa la cuenta.' } }
}

/** Cambia la operación por su resultado; un paréntesis que se queda con un solo número se quita. */
export function aplica(raiz: Nodo, id: number, v: number): { arbol: Nodo; nuevoId: number } {
  const nid = nuevo()
  const r = (n: Nodo): Nodo => {
    if (n.id === id) return { k: 'num', v, id: nid }
    if (n.k === 'num') return n
    if (n.k === 'op') return { ...n, a: r(n.a), b: r(n.b) }
    if (n.k === 'pot') return { ...n, base: r(n.base) }
    if (n.k === 'raiz') return { ...n, a: r(n.a) }
    const a = r(n.a)
    return a.k === 'num' ? a : { ...n, a }
  }
  return { arbol: r(raiz), nuevoId: nid }
}

/** Junta los dos signos: «a − (−7)» → «a + 7». El valor no cambia. */
export function aplicaSignos(raiz: Nodo, id: number): { arbol: Nodo; nuevoId: number } {
  const nid = nuevo()
  const r = (n: Nodo): Nodo => {
    if (n.id === id && n.k === 'op') return { ...n, op: signoQueQueda(n), b: { k: 'num', v: Math.abs((n.b as { v: number }).v), d: (n.b as { d?: number }).d, id: nid } }
    if (n.k === 'num') return n
    if (n.k === 'op') return { ...n, a: r(n.a), b: r(n.b) }
    if (n.k === 'pot') return { ...n, base: r(n.base) }
    return { ...n, a: r(n.a) }
  }
  return { arbol: r(raiz), nuevoId: nid }
}

// ---------- escribir ----------
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹'
export const sup = (e: number) => String(e).split('').map((c) => SUP[+c]).join('')

export interface Trozo { t: string; id?: number; sup?: boolean; op?: boolean }
/** Trozos para dibujar: cada signo lleva el id de su operación (para tocarlo). */
/** «inicio»: lo primero de la expresión o de un paréntesis; ahí un negativo va sin paréntesis (−4 − 3·5). */
export function trozos(n: Nodo, inicio = true): Trozo[] {
  if (n.k === 'num') {
    if (n.d && n.d !== 1) {
      const t = n.dneg ? `${-n.v}/−${n.d}` : `${n.v < 0 ? '−' : n.mas ? '+' : ''}${Math.abs(n.v)}/${n.d}`
      return [{ t: (n.v < 0 && !inicio) || n.mas || n.dneg ? `(${t})` : t, id: n.id }]
    }
    if (n.v < 0) return [{ t: inicio ? `−${-n.v}` : `(−${-n.v})`, id: n.id }]
    return [{ t: n.mas ? `(+${n.v})` : String(n.v), id: n.id }]
  }
  if (n.k === 'grupo') return [{ t: n.cierra === ')' ? '(' : '[' }, ...trozos(n.a, true), { t: n.cierra }]
  if (n.k === 'raiz') return [{ t: '√', id: n.id, op: true }, ...trozos(n.a, false)]
  if (n.k === 'pot') return [...trozos(n.base, false), { t: String(n.exp), id: n.id, sup: true, op: true }]
  return [...trozos(n.a, inicio), { t: ` ${n.op} `, id: n.id, op: true }, ...trozos(n.b, false)]
}
export const texto = (n: Nodo) => trozos(n).map((x) => (x.sup ? sup(Number(x.t)) : x.t)).join('')

/** Todos los ids que hay debajo de un nodo (para resaltar la operación entera). */
export function idsDe(n: Nodo): number[] {
  if (n.k === 'num') return [n.id]
  if (n.k === 'op') return [n.id, ...idsDe(n.a), ...idsDe(n.b)]
  if (n.k === 'pot') return [n.id, ...idsDe(n.base)]
  return [n.id, ...idsDe(n.a)]
}

/** Resuelve la expresión entera siguiendo el orden de clase (para las pruebas y las soluciones). */
/** Con deGolpe, en cada línea hace todas las que ya se pueden (como en el cuaderno: menos líneas). */
export function resuelve(s: string, deGolpe = false): { lineas: string[]; valor: number } {
  let a = lee(s)
  const lineas = [texto(a)]
  for (let guarda = 0; a.k !== 'num' && guarda < 100; guarda++) {
    const ps = posibles(a)
    if (!ps.length) throw new Error('Atascado en ' + texto(a))
    // primero los dobles signos, como en su ficha
    const signos = ps.filter(esSignos)
    const toca = signos.length ? signos : ps
    for (const p of deGolpe ? toca : toca.slice(0, 1)) a = esSignos(p) ? aplicaSignos(a, p.id).arbol : aplica(a, p.id, resultadoDe(p)).arbol
    lineas.push(texto(a))
  }
  return { lineas, valor: (a as { v: number }).v }
}
