// Literatura 1 · medir versos y buscar la rima (lo que dice su libro, pág. 206):
// regla general obligatoria (aguda +1, llana igual, esdrújula −1) y sinalefa;
// rima desde la última vocal acentuada: consonante (vocales y consonantes) o asonante (solo vocales).

const VOCAL = 'aeiouáéíóúü'
const FUERTE = 'aeoáéó'
const TILDE = 'áéíóú'
const INSEPARABLES = new Set(['pl', 'pr', 'bl', 'br', 'fl', 'fr', 'tr', 'dr', 'cl', 'cr', 'gl', 'gr', 'kl', 'kr'])

const limpia = (p: string) => p.toLowerCase().replace(/[^a-záéíóúüñ]/g, '')
const sinTilde = (s: string) => s.replace(/[áéíóú]/g, (c) => 'aeiou'['áéíóú'.indexOf(c)])

type Unidad = { t: string; v: boolean }

/** Letras agrupadas: «ch», «ll», «rr», «qu» y «gu» (ante e, i) cuentan como una consonante; la «y» final es vocal. */
function unidades(w: string): Unidad[] {
  const u: Unidad[] = []
  for (let i = 0; i < w.length; i++) {
    const c = w[i], d = w[i + 1] ?? '', e = w[i + 2] ?? ''
    if ((c === 'c' && d === 'h') || (c === 'l' && d === 'l') || (c === 'r' && d === 'r')) { u.push({ t: c + d, v: false }); i++; continue }
    if ((c === 'q' || c === 'g') && d === 'u' && 'eiéí'.includes(e)) { u.push({ t: c + d, v: false }); i++; continue }
    if (c === 'y') { const vocal = w.length === 1 || i === w.length - 1 || !VOCAL.includes(d); u.push({ t: c, v: vocal }); continue }
    u.push({ t: c, v: VOCAL.includes(c) })
  }
  return u
}

const debil = (c: string) => !FUERTE.includes(c) && !TILDE.includes(c) // i, u, ü, y sin tilde
/** ¿Van en la misma sílaba dos vocales seguidas? (diptongo) */
const diptongo = (a: string, b: string) => !(FUERTE.includes(a) && FUERTE.includes(b)) && (debil(a) || debil(b)) && !'íú'.includes(a) && !'íú'.includes(b)

/** Separa una palabra en sílabas: «caminante» → ca-mi-nan-te. */
export function silabas(palabra: string): string[] {
  const u = unidades(limpia(palabra))
  if (!u.length) return []
  // núcleos: grupos de vocales, partidos en los hiatos
  const nucleos: [number, number][] = []
  for (let i = 0; i < u.length; i++) {
    if (!u[i].v) continue
    let j = i
    while (j + 1 < u.length && u[j + 1].v && diptongo(u[j].t, u[j + 1].t)) j++
    nucleos.push([i, j]); i = j
  }
  if (!nucleos.length) return [u.map((x) => x.t).join('')]
  const cortes: number[] = []
  for (let k = 0; k + 1 < nucleos.length; k++) {
    const a = nucleos[k][1] + 1, b = nucleos[k + 1][0] // consonantes entre a y b-1
    const n = b - a
    const par = (i: number) => INSEPARABLES.has(u[i].t + u[i + 1].t)
    let corte = a
    if (n === 1) corte = a
    else if (n === 2) corte = par(a) ? a : a + 1
    else if (n === 3) corte = par(a + 1) ? a + 1 : a + 2
    else if (n >= 4) corte = a + 2
    cortes.push(corte)
  }
  const s: string[] = []
  let ini = 0
  for (const c of [...cortes, u.length]) { s.push(u.slice(ini, c).map((x) => x.t).join('')); ini = c }
  return s
}

export type Acento = 'aguda' | 'llana' | 'esdrújula'
/** Dónde lleva el acento: por la tilde o por las reglas de acentuación. */
export function acentoDe(palabra: string): Acento {
  const s = silabas(palabra)
  const n = s.length
  const t = s.findIndex((x) => /[áéíóú]/.test(x))
  const pos = t >= 0 ? t : n === 1 ? 0 : /[aeiouns]$/.test(limpia(palabra)) ? n - 2 : n - 1
  const desdeFin = n - 1 - pos
  return desdeFin === 0 ? 'aguda' : desdeFin === 1 ? 'llana' : 'esdrújula'
}
export const SUMA: Record<Acento, number> = { aguda: 1, llana: 0, 'esdrújula': -1 }

const palabrasDe = (verso: string) => verso.match(/[a-záéíóúüñ]+/gi) ?? []
const empiezaPorVocal = (p: string) => {
  const w = limpia(p)
  const sinH = w.startsWith('h') ? w.slice(1) : w
  if (/^(ie|ue)/.test(sinH) && w.startsWith('h')) return false // hierba, huerto: suenan como consonante
  if (sinH === 'y') return true
  return unidades(sinH)[0]?.v ?? false
}
const acabaEnVocal = (p: string) => { const u = unidades(limpia(p)); return u[u.length - 1]?.v ?? false }

export interface Medida {
  palabras: string[]
  /** Sílabas de cada palabra. */
  porPalabra: string[][]
  /** Índices i de palabra con sinalefa entre la palabra i y la i+1. */
  sinalefas: number[]
  gramaticales: number
  /** Sílabas contando las sinalefas. */
  fonicas: string[]
  ultima: string
  acento: Acento
  metricas: number
}

export function mide(verso: string): Medida {
  const palabras = palabrasDe(verso)
  const porPalabra = palabras.map(silabas)
  const sinalefas: number[] = []
  for (let i = 0; i + 1 < palabras.length; i++) if (acabaEnVocal(palabras[i]) && empiezaPorVocal(palabras[i + 1])) sinalefas.push(i)
  const fonicas: string[] = []
  porPalabra.forEach((s, i) => s.forEach((x, k) => {
    if (k === 0 && sinalefas.includes(i - 1)) fonicas[fonicas.length - 1] += '‿' + x
    else fonicas.push(x)
  }))
  const ultima = palabras[palabras.length - 1]
  const acento = acentoDe(ultima)
  return { palabras, porPalabra, sinalefas, gramaticales: porPalabra.flat().length, fonicas, ultima, acento, metricas: fonicas.length + SUMA[acento] }
}

export const NOMBRE_VERSO: Record<number, string> = {
  2: 'Bisílabo', 3: 'Trisílabo', 4: 'Tetrasílabo', 5: 'Pentasílabo', 6: 'Hexasílabo', 7: 'Heptasílabo', 8: 'Octosílabo',
  9: 'Eneasílabo', 10: 'Decasílabo', 11: 'Endecasílabo', 12: 'Dodecasílabo', 14: 'Alejandrino',
}
export const arte = (n: number) => (n <= 8 ? 'Arte menor' : 'Arte mayor')

// ======================= rima =======================
/** Lo que cuenta para la rima: desde la última vocal acentuada. */
export function finalDeRima(palabra: string): { todo: string; vocales: string } {
  const s = silabas(palabra)
  const n = s.length
  const t = s.findIndex((x) => /[áéíóú]/.test(x))
  const pos = t >= 0 ? t : n === 1 ? 0 : /[aeiouns]$/.test(limpia(palabra)) ? n - 2 : n - 1
  const principal = (sil: string, tonica: boolean) => {
    const u = unidades(sil).filter((x) => x.v).map((x) => x.t)
    const ac = u.find((c) => TILDE.includes(c))
    if (tonica && ac) return ac
    return u.find((c) => FUERTE.includes(c)) ?? u[u.length - 1] ?? ''
  }
  const tonica = s[pos]
  const v = principal(tonica, true)
  const desde = tonica.lastIndexOf(v)
  const todo = sinTilde(tonica.slice(desde) + s.slice(pos + 1).join(''))
  const vocales = sinTilde([v, ...s.slice(pos + 1).map((x) => principal(x, false))].join('')).replace(/y/g, 'i')
  return { todo, vocales }
}

export type Rima = 'consonante' | 'asonante' | 'ninguna'
export function rimaEntre(a: string, b: string): Rima {
  const x = finalDeRima(a), y = finalDeRima(b)
  if (x.todo === y.todo) return 'consonante'
  if (x.vocales === y.vocales) return 'asonante'
  return 'ninguna'
}

/** Esquema métrico de una estrofa: «8a 8b 8b 8a». Los versos que no riman con ninguno llevan «-». */
export function esquema(versos: string[]): string[] {
  const m = versos.map(mide)
  const letra: string[] = versos.map(() => '-')
  let sig = 0
  for (let i = 0; i < versos.length; i++) {
    if (letra[i] !== '-') continue
    const con = versos.map((_, j) => j).filter((j) => j > i && rimaEntre(m[i].ultima, m[j].ultima) !== 'ninguna')
    if (!con.length) continue
    const l = 'abcdefgh'[sig++]
    for (const j of [i, ...con]) letra[j] = l
  }
  return m.map((x, i) => `${x.metricas}${letra[i] === '-' ? '-' : x.metricas > 8 ? letra[i].toUpperCase() : letra[i]}`)
}

// ======================= fallos (registro) =======================
export type TipoLit =
  | 'sinalefa_falta' | 'sinalefa_sobra' | 'acento' | 'cuenta' | 'nombre_verso' | 'arte' | 'rima' | 'estrofa' | 'genero' | 'subgenero' | 'figura' | 'concepto'

export const ETIQUETAS_LITERATURA: Record<TipoLit, string> = {
  sinalefa_falta: 'Al medir, no ve una sinalefa',
  sinalefa_sobra: 'Al medir, pone sinalefa donde no la hay',
  acento: 'Duda si la última palabra es aguda, llana o esdrújula',
  cuenta: 'Cuenta mal las sílabas del verso (o no aplica la regla de la última palabra)',
  nombre_verso: 'No recuerda el nombre del verso por sus sílabas',
  arte: 'Confunde arte menor y arte mayor',
  rima: 'Confunde rima asonante y consonante',
  estrofa: 'No reconoce la estrofa',
  genero: 'Confunde el género (lírica, épica, dramática)',
  subgenero: 'Confunde el subgénero',
  figura: 'No reconoce una figura literaria',
  concepto: 'No recuerda una definición del tema',
}
