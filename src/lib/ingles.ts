// Inglés: tipos de fallo, reglas de escritura de los verbos (las de su cuaderno) y corrección de lo que escribe.

export type TipoIng =
  | 'ing_vocab' | 'ing_ortografia' | 'ing_apostrofo' | 'ing_tobe' | 'ing_havegot'
  | 'ing_tercera' | 'ing_s_sobra' | 'ing_es_ies' | 'ing_dont_doesnt' | 'ing_do_does' | 'ing_verbo_base'
  | 'ing_frecuencia' | 'ing_preposiciones' | 'ing_orden_adj'
  | 'ing_thereis' | 'ing_someany' | 'ing_cantidad' | 'ing_forma_ing' | 'ing_continuous' | 'ing_simple_cont'
  | 'ing_listening' | 'ing_reading'

export const ETIQUETAS_INGLES: Record<TipoIng, string> = {
  ing_vocab: 'No recuerda una palabra o la confunde con otra',
  ing_ortografia: 'Sabe la palabra pero la escribe con faltas',
  ing_apostrofo: 'Se olvida del apóstrofo (dont, isnt)',
  ing_tobe: 'Verbo to be: confunde am, is y are',
  ing_havegot: 'Have got: confunde have got y has got (o sus negativas)',
  ing_tercera: 'Present Simple: se olvida de la -s con he, she, it',
  ing_s_sobra: 'Present Simple: pone -s donde no va (we plays)',
  ing_es_ies: 'Present Simple: falla al escribir la -s (-es, -ies)',
  ing_dont_doesnt: 'Present Simple negativo: confunde don’t y doesn’t (o los escribe mal)',
  ing_do_does: 'Preguntas: confunde do y does, o no los pone',
  ing_verbo_base: 'Pone -s al verbo después de does o doesn’t',
  ing_frecuencia: 'Adverbios de frecuencia: el significado o el sitio en la frase',
  ing_preposiciones: 'Preposiciones de tiempo: confunde at, on, in',
  ing_orden_adj: 'Pone el adjetivo detrás del nombre, como en español',
  ing_thereis: 'Confunde there is y there are',
  ing_someany: 'Confunde a, an, some y any',
  ing_cantidad: 'Confunde much, many y a lot of',
  ing_forma_ing: 'Escribe mal la forma -ing (runing, liveing)',
  ing_continuous: 'Present Continuous: se deja am, is, are o los confunde',
  ing_simple_cont: 'Confunde Present Simple y Present Continuous',
  ing_listening: 'Listening: no entiende un dato de lo que oye',
  ing_reading: 'Reading: no encuentra un dato en el texto',
}

const VOCAL = /[aeiou]/
/** Verbos de una sílaba acabados en consonante + vocal + consonante (no w, x, y): doblan la última. */
const unaSilabaCVC = (v: string) => /^[^aeiou]*[aeiou][^aeiouwxy]$/.test(v)
/** De dos sílabas con el golpe de voz en la última (los de su cuaderno). */
const DOBLAN = new Set(['prefer', 'begin'])

/** 3.ª persona del Present Simple: play → plays, try → tries, watch → watches, go → goes. */
export function tercera(v: string): string {
  const [p, ...resto] = v.split(' ')
  const s = p === 'have' ? 'has'
    : /[^aeiou]y$/.test(p) ? p.slice(0, -1) + 'ies'
      : /(x|sh|ch|ss|o)$/.test(p) ? p + 'es' : p + 's'
  return [s, ...resto].join(' ')
}

/** Forma -ing: live → living, run → running, travel → travelling, lie → lying. */
export function conIng(v: string): string {
  const [p, ...resto] = v.split(' ')
  const s = p.endsWith('ie') ? p.slice(0, -2) + 'ying'
    : /[^aeiou]e$/.test(p) && VOCAL.test(p.slice(0, -1)) ? p.slice(0, -1) + 'ing'
      : unaSilabaCVC(p) || DOBLAN.has(p) || /[^aeiou][aeiou]l$/.test(p) ? p + p[p.length - 1] + 'ing' : p + 'ing'
  return [s, ...resto].join(' ')
}

/** Por qué se escribe así la 3.ª persona. */
export function reglaTercera(v: string): string {
  const p = v.split(' ')[0]
  if (p === 'have') return 'have es especial: con he, she, it es has.'
  if (/[^aeiou]y$/.test(p)) return `${p} acaba en consonante + y: la y cambia a -ies.`
  if (/[aeiou]y$/.test(p)) return `${p} acaba en vocal + y: la y no cambia, solo se añade -s.`
  if (/(x|sh|ch|ss)$/.test(p)) return `${p} acaba en -${/(sh|ch|ss)$/.exec(p)?.[0] ?? 'x'}: se añade -es.`
  if (p.endsWith('o')) return `${p} acaba en -o: se añade -es.`
  return 'Con he, she, it el verbo lleva -s.'
}
/** Por qué se escribe así la forma -ing. */
export function reglaIng(v: string): string {
  const p = v.split(' ')[0]
  if (p.endsWith('ie')) return `${p} acaba en -ie: cambia a -y y se añade -ing.`
  if (/[^aeiou]e$/.test(p)) return `${p} acaba en -e muda: se quita la -e y se añade -ing.`
  if (/[^aeiou][aeiou]l$/.test(p)) return `${p} acaba en -l: se dobla la l.`
  if (DOBLAN.has(p)) return `${p} tiene dos sílabas y suena más fuerte la última: se dobla la consonante.`
  if (unaSilabaCVC(p)) return `${p} tiene una sílaba y acaba en vocal + consonante: se dobla la consonante.`
  return 'Solo se añade -ing.'
}

// ---------- comparar lo que escribe ----------
/** Minúsculas, un solo apóstrofo, sin puntos ni comas y sin espacios de más. */
export const limpiaIng = (s: string) => s.toLowerCase().replace(/[’‘´`]/g, "'").replace(/[.,!?¿¡;:]/g, ' ').replace(/\s*'\s*/g, "'").replace(/\s+/g, ' ').trim()

/** Contracciones abiertas: «isn't» = «is not», «she's got» = «she has got». */
export function abre(s: string): string {
  return limpiaIng(s)
    .replace(/\bcan't\b/g, 'cannot')
    .replace(/n't\b/g, ' not')
    .replace(/'s got\b/g, ' has got').replace(/'s not got\b/g, ' has not got')
    .replace(/\b(he|she|it|there|what|where|who|that)'s\b/g, '$1 is')
    .replace(/'re\b/g, ' are').replace(/'ve\b/g, ' have').replace(/\bi'm\b/g, 'i am')
}

/** Cambios de letra para pasar de una palabra a otra (con dos letras cambiadas de sitio = 1). */
export function distancia(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i ? (j ? 0 : i) : j)))
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
  }
  return d[a.length][b.length]
}

export interface Error { /** lo que escribe */ si: string; tipo: TipoIng; pista: string }
export interface Corregido { ok: boolean; tipo?: TipoIng; pista?: string }

/** ¿Está bien? Si no, de qué clase es el fallo y qué pista darle (sin decirle la respuesta). */
export function corrige(escrito: string, validas: string[], tipo: TipoIng, errores: Error[] = []): Corregido {
  const e = abre(escrito)
  if (validas.some((v) => abre(v) === e)) return { ok: true }
  const l = limpiaIng(escrito)
  if (!l) return { ok: false, tipo, pista: 'Escribe la respuesta en inglés.' }
  const conocido = errores.find((x) => abre(x.si) === e)
  if (conocido) return { ok: false, tipo: conocido.tipo, pista: conocido.pista }
  if (validas.some((v) => limpiaIng(v).includes("'") && limpiaIng(v).replace(/'/g, '') === l.replace(/'/g, '')))
    return { ok: false, tipo: 'ing_apostrofo', pista: 'Casi: mira bien el apóstrofo, va donde falta una letra (is not → isn’t).' }
  if (/\b(dosen'?t|dosn'?t|doesen'?t|does'nt|doens'?t)\b/.test(l))
    return { ok: false, tipo: 'ing_dont_doesnt', pista: 'Se escribe doesn’t: does + n’t. Primero la o y luego la e.' }
  if (/\b(isen'?t|is'nt|isnt|aren'nt|arent|are'nt)\b/.test(l))
    return { ok: false, tipo: 'ing_apostrofo', pista: 'Es is + n’t = isn’t, y are + n’t = aren’t.' }
  if (/\b(don't|doesn't|do not|does not|does (i|you|he|she|it|we|they|my|the)\b.*)/.test(l) && validas.some((v) => quitaS(abre(v)) === quitaS(e) && /\bdoes\b/.test(abre(v)) && /\bdoes\b/.test(e)))
    return { ok: false, tipo: 'ing_verbo_base', pista: 'La -s ya está en does: el verbo de detrás va sin -s.' }
  for (const v of validas) {
    const a = abre(v), n = distancia(a, e)
    if (a.length >= 4 && n <= (a.length >= 8 ? 2 : 1) && mismasPalabras(a, e))
      return { ok: false, tipo: 'ing_ortografia', pista: 'Casi: es esa, pero hay una falta de ortografía. Repásala letra a letra.' }
  }
  return { ok: false, tipo }
}
const quitaS = (s: string) => s.split(' ').map((w) => (w === 'does' || w === 'is' || w === 'has' ? w : w.replace(/ies$/, 'y').replace(/(x|sh|ch|ss|o)es$/, '$1').replace(/s$/, ''))).join(' ')
/** Las mismas palabras con alguna letra mal; si lo que cambia es la -s del final o la palabra entera, no es ortografía. */
function mismasPalabras(a: string, b: string) {
  const x = a.split(' '), y = b.split(' ')
  if (x.length !== y.length) return a.replace(/ /g, '') === b.replace(/ /g, '')
  return x.every((w, i) => w === y[i] || (w.length >= 4 && w + 's' !== y[i] && y[i] + 's' !== w && distancia(w, y[i]) <= 2 && !(COMUNES.has(y[i]))))
}
/** Palabras que existen: confundirlas no es una falta de ortografía. */
const COMUNES = new Set(['this', 'that', 'there', 'these', 'then', 'they', 'then', 'them', 'has', 'have', 'does', 'cloud', 'cloudy', 'rain', 'rainy', 'snow', 'snowy', 'fog', 'foggy', 'ice', 'icy', 'sun', 'sunny', 'cold', 'cool', 'warm', 'thin', 'thick', 'bathroom', 'bedroom', 'where', 'were', 'wash', 'watch', 'wind', 'windy'])

/** La forma de he/she/it que toca, con los fallos que se le ven y su pista. */
export function erroresTercera(v: string): Error[] {
  const bien = tercera(v), p = v.split(' ')[0], r: Error[] = [{ si: v, tipo: 'ing_tercera', pista: 'Mira quién lo hace: con he, she, it (o una sola persona) el verbo cambia.' }]
  const cambia = (f: string) => { if (f !== bien) r.push({ si: f, tipo: 'ing_es_ies', pista: 'La idea es buena, pero fíjate en cómo acaba el verbo: ' + (/y$/.test(p) ? '¿delante de la y hay vocal o consonante?' : '¿le basta con -s o necesita -es?') }) }
  cambia(p + 's'); cambia(p + 'es'); if (p.endsWith('y')) { cambia(p.slice(0, -1) + 'ies'); cambia(p.slice(0, -1) + 's'); cambia(p.slice(0, -1) + 'yes') }
  r.push({ si: conIng(v), tipo: 'ing_simple_cont', pista: 'Es algo que pasa siempre o por costumbre: Present Simple, sin -ing.' })
  return r
}
/** Con I, you, we, they el verbo va sin -s. */
export const erroresBase = (v: string): Error[] => [
  { si: tercera(v), tipo: 'ing_s_sobra', pista: 'La -s es solo para he, she, it.' },
  { si: v.split(' ')[0] + 's', tipo: 'ing_s_sobra', pista: 'La -s es solo para he, she, it.' },
  { si: conIng(v), tipo: 'ing_simple_cont', pista: 'Es algo que pasa siempre o por costumbre: Present Simple, sin -ing.' },
]
export function erroresIng(v: string): Error[] {
  const bien = conIng(v), p = v.split(' ')[0], r: Error[] = [{ si: v, tipo: 'ing_forma_ing', pista: 'Falta la terminación -ing.' }]
  const cambia = (f: string) => { if (f !== bien) r.push({ si: f, tipo: 'ing_forma_ing', pista: 'Mira cómo acaba el verbo: ¿se quita la -e?, ¿se dobla la última letra?, ¿o no cambia nada?' }) }
  cambia(p + 'ing'); cambia(p.slice(0, -1) + 'ing'); cambia(p + p[p.length - 1] + 'ing'); if (p.endsWith('y')) cambia(p.slice(0, -1) + 'ing'); if (p.endsWith('ie')) cambia(p.slice(0, -2) + 'ing')
  return r
}
