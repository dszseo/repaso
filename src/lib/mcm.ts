// mcm y MCD como en su clase: descomponer con la raya vertical (primos de menor a mayor hasta el 1),
// escribir en potencias, MCD = comunes con el menor exponente, mcm = todos con el mayor exponente.

export type Factores = Map<number, number> // primo → exponente

export const esPrimo = (n: number) => {
  if (!Number.isInteger(n) || n < 2) return false
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false
  return true
}

export const menorPrimo = (n: number) => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return d; return n }

/** Filas de la tabla: [número, primo] … y al final [1]. */
export function tabla(n: number): { n: number; p?: number }[] {
  const filas: { n: number; p?: number }[] = []
  let m = n
  while (m > 1) { const p = menorPrimo(m); filas.push({ n: m, p }); m /= p }
  filas.push({ n: 1 })
  return filas
}

export function factores(n: number): Factores {
  const f: Factores = new Map()
  for (const r of tabla(n)) if (r.p) f.set(r.p, (f.get(r.p) || 0) + 1)
  return f
}

export const valor = (f: Factores) => [...f].reduce((a, [p, e]) => a * p ** e, 1)

export function mcd(fs: Factores[]): Factores {
  const r: Factores = new Map()
  for (const [p] of fs[0]) if (fs.every((f) => f.has(p))) r.set(p, Math.min(...fs.map((f) => f.get(p)!)))
  return r
}

export function mcm(fs: Factores[]): Factores {
  const r: Factores = new Map()
  for (const f of fs) for (const [p, e] of f) r.set(p, Math.max(r.get(p) || 0, e))
  return new Map([...r].sort((a, b) => a[0] - b[0]))
}

/** Todos los primos que salen en alguno, ordenados. */
export const primosDe = (fs: Factores[]) => [...new Set(fs.flatMap((f) => [...f.keys()]))].sort((a, b) => a - b)

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹'
export const sup = (e: number) => String(e).split('').map((c) => SUP[+c]).join('')
/** 2³·5 (1 si no hay factores) */
export const escribe = (f: Factores) => f.size ? [...f].map(([p, e]) => p + (e > 1 ? sup(e) : '')).join('·') : '1'

// ---- fallos (para la práctica y el resumen) ----
export type TipoMcm =
  | 'uno' | 'no_primo' | 'no_divide' | 'cociente' | 'exponente'
  | 'mcd_no_comun' | 'mcd_falta_comun' | 'mcd_exponente'
  | 'mcm_falta' | 'mcm_exponente' | 'multiplicar' | 'sin_ayuda_mcd' | 'sin_ayuda_mcm'
  | 'problema_tipo' | 'problema_datos' | 'problema_resultado' | 'problema_pregunta'

export const ETIQUETAS_MCM: Record<TipoMcm, string> = {
  uno: 'Divide entre 1 en la tabla',
  no_primo: 'Divide entre un número que no es primo (4, 6, 9…)',
  no_divide: 'Elige un primo que no divide exacto (criterios de divisibilidad)',
  cociente: 'Se equivoca en la división de la tabla',
  exponente: 'Cuenta mal el exponente al pasar de la tabla a potencias',
  mcd_no_comun: 'Mete en el MCD un factor que no es común',
  mcd_falta_comun: 'Se deja un factor común en el MCD',
  mcd_exponente: 'En el MCD no coge el menor exponente',
  mcm_falta: 'Se deja un factor en el mcm (entran todos)',
  mcm_exponente: 'En el mcm no coge el mayor exponente',
  multiplicar: 'Se equivoca al multiplicar las potencias al final',
  sin_ayuda_mcd: 'Sin ayudas: MCD mal',
  sin_ayuda_mcm: 'Sin ayudas: mcm mal',
  problema_tipo: 'Problema: no sabe si es de mcm o de MCD',
  problema_datos: 'Problema: no saca bien los números del enunciado',
  problema_resultado: 'Problema: el mcm o el MCD le sale mal',
  problema_pregunta: 'Problema: falla la respuesta final (lo que pregunta)',
}

export interface Fallo { tipo: TipoMcm; texto: string }
export type Comprobacion = { ok: true; nota?: string } | { ok: false; fallo: Fallo }

const CRITERIO: Record<number, string> = {
  2: 'Entre 2 se puede si acaba en 0, 2, 4, 6 u 8.',
  3: 'Entre 3 se puede si al sumar sus cifras sale 3, 6, 9, 12…',
  5: 'Entre 5 se puede si acaba en 0 o en 5.',
}

/** Una fila de la tabla: el primo que pone a la derecha y lo que escribe debajo. */
export function compruebaFila(n: number, p: number, q: number): Comprobacion {
  if (p === 1) return { ok: false, fallo: { tipo: 'uno', texto: 'Entre 1 no se divide: no cambia nada. Busca un número primo: 2, 3, 5, 7, 11…' } }
  if (!esPrimo(p)) {
    const m = menorPrimo(p)
    return { ok: false, fallo: { tipo: 'no_primo', texto: `El ${p} no es primo (${p} = ${m} · ${p / m}). En la tabla solo van primos: 2, 3, 5, 7, 11, 13…` } }
  }
  if (n % p !== 0) {
    return { ok: false, fallo: { tipo: 'no_divide', texto: `${n} no se puede dividir exacto entre ${p}. ${CRITERIO[p] ?? ''} Prueba con los primos de menor a mayor: 2, 3, 5, 7…`.replace('  ', ' ') } }
  }
  if (q !== n / p) return { ok: false, fallo: { tipo: 'cociente', texto: `${n} : ${p} no da ${q}. Repasa la división.` } }
  if (p !== menorPrimo(n)) return { ok: true, nota: `Bien. En clase vais de menor a mayor (aquí podías empezar por el ${menorPrimo(n)}): así no se escapa ninguno.` }
  return { ok: true }
}

/** Exponentes que escribe al pasar la tabla a potencias. */
export function compruebaPotencias(n: number, puestos: Map<number, number>): Comprobacion {
  const f = factores(n)
  for (const [p, e] of f) {
    const suyo = puestos.get(p)
    if (suyo !== e) return { ok: false, fallo: { tipo: 'exponente', texto: `Cuenta cuántas veces sale el ${p} a la derecha de la raya: sale ${e === 1 ? 'una vez' : `${e} veces`}${e === 1 ? ', y entonces no hace falta escribir el exponente' : `, así que es ${p}${sup(e)}`}.` } }
  }
  return { ok: true }
}

/** Factores que elige para el MCD o el mcm (primo → exponente; los que no elige no están). */
export function compruebaEleccion(que: 'mcd' | 'mcm', fs: Factores[], elegidos: Map<number, number>, nums: number[]): Comprobacion {
  const bien = que === 'mcd' ? mcd(fs) : mcm(fs)
  for (const p of primosDe(fs)) {
    const en = fs.map((f) => f.get(p) || 0)
    const cuantos = en.filter((e) => e > 0).length
    const suyo = elegidos.get(p)
    const debe = bien.get(p)
    if (que === 'mcd') {
      if (suyo != null && debe == null) {
        const falta = nums.filter((_, i) => !en[i])
        return { ok: false, fallo: { tipo: 'mcd_no_comun', texto: `El ${p} no es común: no está en ${falta.join(' ni en ')}. En el MCD solo entran los factores que están en todos.` } }
      }
      if (suyo == null && debe != null) return { ok: false, fallo: { tipo: 'mcd_falta_comun', texto: `El ${p} está en ${cuantos === 2 ? 'los dos' : `los ${cuantos}`}: es común y entra en el MCD.` } }
      if (suyo != null && debe != null && suyo !== debe) return { ok: false, fallo: { tipo: 'mcd_exponente', texto: `El ${p} sale con exponentes ${en.filter(Boolean).join(', ')}. En el MCD se coge el MENOR: ${p}${debe > 1 ? sup(debe) : ''}.` } }
    } else {
      if (suyo == null) return { ok: false, fallo: { tipo: 'mcm_falta', texto: `Falta el ${p}. En el mcm entran TODOS los factores, aunque solo estén en un número.` } }
      if (suyo !== debe) return { ok: false, fallo: { tipo: 'mcm_exponente', texto: `El ${p} sale con exponentes ${en.filter(Boolean).join(', ')}. En el mcm se coge el MAYOR: ${p}${debe! > 1 ? sup(debe!) : ''}.` } }
    }
  }
  return { ok: true }
}

/** Cuenta final: 2³·5 = 40 */
export function compruebaValor(f: Factores, puesto: number): Comprobacion {
  const v = valor(f)
  if (puesto === v) return { ok: true }
  const pasos = [...f].map(([p, e]) => e > 1 ? `${p}${sup(e)} = ${p ** e}` : null).filter(Boolean).join(', ')
  return { ok: false, fallo: { tipo: 'multiplicar', texto: `${escribe(f)} no da ${puesto}.${pasos ? ` Calcula primero las potencias (${pasos}) y luego multiplica.` : ' Multiplica con calma.'}` } }
}

// ---- ejercicios ----
export interface Grupo { id: string; nums: number[]; origen: 'hoja' | 'apuntes' | 'nuevo' }

/** Los de su hoja de recuperación y los ejemplos de sus apuntes. */
export const DE_CLASE: Grupo[] = [
  { id: 'h-160-120-40', nums: [160, 120, 40], origen: 'hoja' },
  { id: 'h-24-72-48', nums: [24, 72, 48], origen: 'hoja' },
  { id: 'h-54-162-30', nums: [54, 162, 30], origen: 'hoja' },
  { id: 'h-8-17-12', nums: [8, 17, 12], origen: 'hoja' },
  { id: 'h-140-35-270', nums: [140, 35, 270], origen: 'hoja' },
  { id: 'a-25-50-12', nums: [25, 50, 12], origen: 'apuntes' },
  { id: 'a-26-18-40', nums: [26, 18, 40], origen: 'apuntes' },
  { id: 'a-84-200-121', nums: [84, 200, 121], origen: 'apuntes' },
]

const azar = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1))

/** Un número con primos pequeños entre min y max. */
export function numeroAzar(min = 12, max = 300): number {
  for (;;) {
    const n = 2 ** azar(0, 4) * 3 ** azar(0, 3) * 5 ** azar(0, 2) * (Math.random() < 0.25 ? 7 : 1) * (Math.random() < 0.08 ? 11 : 1)
    if (n >= min && n <= max && !esPrimo(n)) return n
  }
}

/** Grupo nuevo de 2 o 3 números distintos, casi siempre con algún factor común. */
export function grupoAzar(cuantos: 2 | 3): Grupo {
  for (;;) {
    const nums = Array.from({ length: cuantos }, () => numeroAzar(12, cuantos === 2 ? 200 : 300))
    if (new Set(nums).size < cuantos) continue
    const fs = nums.map(factores)
    if (valor(mcd(fs)) === 1 && Math.random() < 0.8) continue
    if (valor(mcm(fs)) > 20000) continue
    return { id: 'n-' + nums.join('-'), nums, origen: 'nuevo' }
  }
}

export function numerosSueltos(k: number): number[] {
  const r = new Set<number>()
  while (r.size < k) r.add(numeroAzar(24, 400))
  return [...r]
}
