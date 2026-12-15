// División con decimales: aritmética exacta (enteros escalados) y el paso a paso
// tal y como se hace en el cuaderno en España (dividendo | divisor, restos debajo).

/** Número decimal exacto: valor = m / 10^s */
export interface Dec { m: number; s: number }

export function normaliza(x: Dec): Dec {
  let { m, s } = x
  while (s > 0 && m % 10 === 0) { m /= 10; s-- }
  return { m, s }
}

/** Lee «7,56», «7.56», « 12 ». Devuelve null si no es un número válido. */
export function leeDec(texto: string): Dec | null {
  const t = texto.trim().replace(/\s/g, '').replace('.', ',')
  if (!/^\d+(,\d+)?$/.test(t) && !/^,\d+$/.test(t)) return null
  const [ent, dec = ''] = t.split(',')
  const m = Number((ent || '0') + dec)
  if (!Number.isSafeInteger(m)) return null
  return normaliza({ m, s: dec.length })
}

export function fmt(x: Dec): string {
  const n = normaliza(x)
  const t = String(n.m).padStart(n.s + 1, '0')
  if (n.s === 0) return t
  return t.slice(0, t.length - n.s) + ',' + t.slice(t.length - n.s)
}

export function iguales(a: Dec, b: Dec): boolean {
  const x = normaliza(a), y = normaliza(b)
  return x.m === y.m && x.s === y.s
}

/** Multiplica por 10^k */
export function por10(x: Dec, k: number): Dec {
  if (k <= x.s) return normaliza({ m: x.m, s: x.s - k })
  return normaliza({ m: x.m * 10 ** (k - x.s), s: 0 })
}

export interface Movida {
  /** cuántos lugares se mueve la coma (decimales del divisor) */
  k: number
  D: Dec
  d: number
  /** el dividendo necesitaba ceros añadidos */
  ceros: number
}

export function quitaComa(a: Dec, b: Dec): Movida {
  const bn = normaliza(b), an = normaliza(a)
  const k = bn.s
  return { k, D: por10(an, k), d: bn.m, ceros: Math.max(0, k - an.s) }
}

export interface Paso {
  /** índice (en la lista de cifras, contando ceros añadidos) de la última cifra usada */
  fin: number
  parcial: number
  q: number
  r: number
  /** la cifra que lo cierra está detrás de la coma */
  decimal: boolean
  /** la cifra es un cero añadido (no estaba en el dividendo) */
  anadido: boolean
}

export interface Cuenta {
  D: Dec
  d: number
  cifras: number[]
  /** cifras de la parte entera */
  enteras: number
  /** la parte entera no llega al divisor: el cociente empieza por «0,» */
  empiezaCero: boolean
  /** cifras del primer grupo (sin contar el caso «0,») */
  pasos: Paso[]
  /** cociente final como texto con coma */
  cociente: string
  /** el cociente lleva coma */
  conComa: boolean
  /** índice del primer paso decimal (o -1) */
  primerDecimal: number
}

/** Hace la división D : d (d entero > 0). Devuelve null si no es exacta en pocas cifras o es un caso raro. */
export function divide(D: Dec, d: number, maxCeros = 3): Cuenta | null {
  if (!Number.isInteger(d) || d <= 0) return null
  const n = normaliza(D)
  const texto = String(n.m).padStart(n.s + 1, '0')
  const cifras = texto.split('').map(Number)
  const enteras = cifras.length - n.s
  const cifra = (i: number) => (i < cifras.length ? cifras[i] : 0)
  const parteEntera = Math.floor(n.m / 10 ** n.s)
  const empiezaCero = parteEntera < d
  let fin: number
  let parcial = 0
  if (!empiezaCero) {
    fin = 0
    parcial = cifra(0)
    while (parcial < d) { fin++; parcial = parcial * 10 + cifra(fin) }
    if (fin >= enteras) return null
  } else {
    // «0,» y se coge la parte entera más la primera cifra decimal (o un cero añadido)
    parcial = parteEntera * 10 + cifra(enteras)
    fin = enteras
    if (parcial < d) return null // haría falta un 0 decimal en el cociente: lo dejamos fuera
  }
  const pasos: Paso[] = []
  let r = 0
  for (;;) {
    const q = Math.floor(parcial / d)
    r = parcial - q * d
    pasos.push({ fin, parcial, q, r, decimal: fin >= enteras, anadido: fin >= cifras.length })
    if (fin >= cifras.length - 1 && r === 0) break
    if (fin - cifras.length + 1 >= maxCeros) return null
    fin++
    parcial = r * 10 + cifra(fin)
  }
  const primerDecimal = pasos.findIndex((p) => p.decimal)
  let cociente = empiezaCero ? '0,' : ''
  pasos.forEach((p, i) => {
    if (!empiezaCero && i === primerDecimal) cociente += ','
    cociente += String(p.q)
  })
  return { D: n, d, cifras, enteras, empiezaCero, pasos, cociente, conComa: primerDecimal >= 0, primerDecimal }
}

/** Acciones en orden, tal como se escriben en el cuaderno. */
export type Accion =
  | { k: 'cero-coma' }
  | { k: 'grupo' }
  | { k: 'baja'; i: number }
  | { k: 'coma' }
  | { k: 'q'; i: number }
  | { k: 'r'; i: number }

export function acciones(c: Cuenta): Accion[] {
  const out: Accion[] = []
  if (c.empiezaCero) out.push({ k: 'cero-coma' })
  out.push({ k: 'grupo' })
  c.pasos.forEach((_, i) => {
    if (i > 0) out.push({ k: 'baja', i })
    if (!c.empiezaCero && i === c.primerDecimal) out.push({ k: 'coma' })
    out.push({ k: 'q', i })
    out.push({ k: 'r', i })
  })
  return out
}

/** Estado visible después de hacer las primeras n acciones. */
export interface Vista {
  cociente: string
  grupo: boolean
  /** por cada paso: resto escrito y cifra bajada */
  filas: { r: number | null; bajada: boolean }[]
  ultima: Accion | null
}

export function vista(c: Cuenta, n: number): Vista {
  const lista = acciones(c).slice(0, n)
  const v: Vista = { cociente: '', grupo: false, filas: c.pasos.map(() => ({ r: null, bajada: false })), ultima: lista[lista.length - 1] ?? null }
  for (const a of lista) {
    if (a.k === 'cero-coma') v.cociente += '0,'
    else if (a.k === 'grupo') v.grupo = true
    else if (a.k === 'coma') v.cociente += ','
    else if (a.k === 'q') v.cociente += String(c.pasos[a.i].q)
    else if (a.k === 'r') v.filas[a.i].r = c.pasos[a.i].r
    else if (a.k === 'baja') v.filas[a.i - 1].bajada = true
  }
  return v
}

/** Cifras que forman el primer grupo (índices) */
export function primerGrupo(c: Cuenta): number[] {
  const f = c.pasos[0].fin
  return Array.from({ length: f + 1 }, (_, i) => i)
}
