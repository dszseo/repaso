// Inglés: junta vocabulario, gramática, frases y textos en prácticas, y elige qué sale en cada tanda
// (primero lo que falló la última vez, luego lo que no ha hecho y al final lo que ya sabe).
import { type Evento, leeRegistro } from '../lib/registro'
import { APUNTES, FRASES } from './ingles-frases'
import { type Ejercicio, type Elige, type Escribe, GRAMATICA } from './ingles-gramatica'
import { type ListaVoc, type Palabra, VOCABULARIO } from './ingles-vocab'
import datosTextos from './ingles-textos.json'

export type NumModulo = 1 | 2 | 3
export interface TextoIng { id: string; clase: 'listening' | 'reading'; modulo: NumModulo; titulo: string; lineas: [string, string, string][]; preguntas: [string, string, string[], string][] }
export const TEXTOS = (datosTextos as unknown as { textos: TextoIng[] }).textos

const mezcla = <T,>(a: T[]): T[] => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

// ===================== ejercicios de cada palabra =====================
const pide = (w: Palabra) => w.pide ?? w.es
const parecidas = (w: Palabra) => VOCABULARIO.filter((x) => x.lista === w.lista && x.id !== w.id && !w.no?.includes(x.en) && !x.no?.includes(w.en))
function deVocab(w: Palabra): [Elige, Escribe, Escribe] {
  const porque = `${w.en} = ${w.es}.`
  const otras = mezcla(parecidas(w)).slice(0, 3)
  const inicio = `Empieza por «${w.en[0]}»${w.en.includes(' ') ? ` y son ${w.en.split(' ').length} palabras` : ` y tiene ${w.en.length} letras`}.`
  const errores = VOCABULARIO.filter((x) => x.id !== w.id).map((x) => ({ si: x.en, tipo: 'ing_vocab' as const, pista: `${x.en} es «${x.es}».` }))
  return [
    { clase: 'elige', id: 'voc-en-' + w.id, modo: 'ing-voc-' + w.lista, grupo: 'en', tipo: 'ing_vocab', enunciado: '¿Qué significa?', texto: [w.en], opciones: [w.es, ...otras.map((x) => x.es)], mezclar: true, bien: w.es, porque, pista: Object.fromEntries(otras.map((x) => [x.es, `«${x.es}» es ${x.en}.`])) },
    { clase: 'escribe', id: 'voc-es-' + w.id, modo: 'ing-voc-' + w.lista, grupo: 'es', tipo: 'ing_vocab', enunciado: 'Escríbelo en inglés.', texto: [pide(w)], bien: w.en, vale: w.vale, porque, pista: 'No es esa. ' + inicio, errores },
    { clase: 'escribe', id: 'voc-oye-' + w.id, modo: 'ing-voc-' + w.lista, grupo: 'oye', tipo: 'ing_vocab', enunciado: 'Escucha y escribe lo que oyes, en inglés.', bien: w.en, vale: w.vale, porque, pista: 'Escúchalo otra vez, más despacio. ' + inicio, errores },
  ]
}
const DE_VOCAB = new Map(VOCABULARIO.map((w) => [w.id, deVocab(w)]))
/** la palabra de un ejercicio de vocabulario (para que suene) */
export const vozDe = (id: string) => { const m = /^voc-(?:en|es|oye)-(.+)$/.exec(id); return m ? 'w-' + m[1] : undefined }

// ===================== preguntas de los textos =====================
export interface DeTexto extends Elige { deTexto: string }
const DE_TEXTOS: DeTexto[] = TEXTOS.flatMap((t) => t.preguntas.map(([q, bien, otras, porque], i): DeTexto => ({
  clase: 'elige', deTexto: t.id, id: `${t.id}-${i + 1}`, modo: 'ing-' + t.clase, grupo: t.id, tipo: t.clase === 'listening' ? 'ing_listening' : 'ing_reading',
  enunciado: bien === 'True' || bien === 'False' ? 'True or false? (¿verdadero o falso?)' : 'Elige la respuesta.', texto: [q],
  opciones: bien === 'True' || bien === 'False' ? ['True', 'False'] : [bien, ...otras], mezclar: bien !== 'True' && bien !== 'False', bien, porque,
  pista: Object.fromEntries(otras.map((o) => [o, t.clase === 'listening' ? 'Escúchalo otra vez y fíjate en esa parte.' : 'Búscalo otra vez en el texto.'])),
})))

export const EJERCICIOS: Ejercicio[] = [...[...DE_VOCAB.values()].flat(), ...GRAMATICA, ...FRASES, ...DE_TEXTOS]
export const porIdIng = new Map(EJERCICIOS.map((e) => [e.id, e]))

// ===================== prácticas =====================
export interface ModoIng { id: string; titulo: string; texto: string; /** solo un intento, sin pistas */ examen?: boolean }
export interface ModuloIng { n: NumModulo; ruta: string; titulo: string; intro: string; listas: ListaVoc[]; explicacion?: string; modos: ModoIng[]; nota?: string }
export const MODULOS_ING: ModuloIng[] = [
  {
    n: 1, ruta: 'modulo1', titulo: 'Module 1 · My life', intro: 'Describir personas, rutinas y tiempo libre. To be, have got y Present Simple.', listas: ['describir', 'rutinas', 'tiempo-libre'],
    explicacion: 'To be, have got, el Present Simple (afirmativa, negativa y preguntas), los adverbios de frecuencia, at / on / in y dónde va el adjetivo. Con voz.',
    modos: [
      { id: 'describir', titulo: '1. Vocabulario: adjetivos para describir', texto: 'tall, curly, middle-aged… Qué significan, escribirlos y reconocerlos al oírlos. Doce.' },
      { id: 'rutinas', titulo: '2. Vocabulario: rutinas y tiempo libre', texto: 'get up, wash the dishes, listen to music… Doce.' },
      { id: 'be-have', titulo: '3. To be y have got', texto: 'am, is, are, have got y has got: afirmar, negar y preguntar. Doce.' },
      { id: 'simple', titulo: '4. Present Simple: la -s', texto: 'he plays, she studies, it goes. Cuándo va la -s y cómo se escribe. Doce.' },
      { id: 'simple-neg', titulo: '5. Present Simple: negativa y preguntas', texto: 'don’t, doesn’t, do y does. Doce.' },
      { id: 'frecuencia', titulo: '6. Always, never… at, on, in y el orden de la frase', texto: 'Adverbios de frecuencia, preposiciones de tiempo y dónde va el adjetivo. Doce.' },
      { id: 'frases', titulo: '7. Corregir y traducir frases', texto: 'Encuentra el error y traduce, como en los exámenes. Diez.' },
      { id: 'listening', titulo: '8. Listening', texto: 'Escucha a una persona o una conversación y contesta cinco preguntas.' },
      { id: 'reading', titulo: '9. Reading', texto: 'Lee un texto corto y contesta.' },
      { id: 'falla', titulo: 'Lo que más te falla', texto: 'Lo que no te salió a la primera, otra vez. Doce.' },
      { id: 'examen', titulo: 'Examen de prueba', texto: 'Grammar and Vocabulary del módulo 1. Un solo intento en cada una, sin pistas. Veintidós.', examen: true },
    ],
  },
  {
    n: 2, ruta: 'modulo2', titulo: 'Module 2 · Fun and games', intro: 'La casa y la ciudad. There is / there are y Present Continuous.', listas: ['casa', 'ciudad'],
    explicacion: 'There is y there are, a / an / some / any, much y many, el Present Continuous y cuándo usar cada presente. Con voz.',
    nota: 'Las prácticas 4 y 6 salen del índice de tu libro, no de tus apuntes. Si todavía no lo habéis dado en clase, sáltatelas.',
    modos: [
      { id: 'casa', titulo: '1. Vocabulario: la casa', texto: 'armchair, sink, cupboard… Qué significan, escribirlos y reconocerlos al oírlos. Doce.' },
      { id: 'ciudad', titulo: '2. Vocabulario: sitios de la ciudad', texto: 'bakery, library, train station… Doce.' },
      { id: 'hay', titulo: '3. There is, there are, a, an, some, any', texto: 'Afirmar, negar y preguntar qué hay. Catorce.' },
      { id: 'cantidad', titulo: '4. Much, many, a lot of', texto: 'Lo que se puede contar y lo que no. Diez.' },
      { id: 'continuous', titulo: '5. Present Continuous', texto: 'Escribir la forma -ing (running, living) y usarla con am, is, are. Catorce.' },
      { id: 'simple-continuous', titulo: '6. ¿Present Simple o Continuous?', texto: 'Lo que pasa siempre y lo que está pasando ahora. Diez.' },
      { id: 'frases', titulo: '7. Corregir y traducir frases', texto: 'Encuentra el error y traduce, como en los exámenes. Diez.' },
      { id: 'listening', titulo: '8. Listening', texto: 'Escucha una conversación y contesta cinco preguntas.' },
      { id: 'reading', titulo: '9. Reading', texto: 'Lee un texto corto y contesta.' },
      { id: 'falla', titulo: 'Lo que más te falla', texto: 'Lo que no te salió a la primera, otra vez. Doce.' },
      { id: 'examen', titulo: 'Examen de prueba', texto: 'Grammar and Vocabulary del módulo 2. Un solo intento en cada una, sin pistas. Veintidós.', examen: true },
    ],
  },
  {
    n: 3, ruta: 'modulo3', titulo: 'Module 3 · The weather', intro: 'El tiempo que hace: lo primero del segundo trimestre.', listas: ['tiempo'],
    modos: [
      { id: 'tiempo', titulo: '1. Vocabulario: el tiempo', texto: 'foggy, storm, lightning… Qué significan, escribirlos y reconocerlos al oírlos. Doce.' },
      { id: 'listening', titulo: '2. Listening', texto: 'El tiempo en la radio o una llamada: escucha y contesta.' },
      { id: 'reading', titulo: '3. Reading', texto: 'Lee un texto corto y contesta.' },
    ],
  },
]
export const MODOS_APUNTES: ModoIng[] = [{ id: 'practicar', titulo: 'Practicar lo corregido', texto: 'Las palabras y frases que estaban mal en tus apuntes, ahora bien escritas. Doce.' }]

const LISTAS: Record<string, ListaVoc[]> = { describir: ['describir'], rutinas: ['rutinas', 'tiempo-libre'], casa: ['casa'], ciudad: ['ciudad'], tiempo: ['tiempo'] }
/** Cuántos de cada grupo salen en cada tanda de gramática. */
export const CUPOS_ING: Record<string, [string, number][]> = {
  '1/be-have': [['tobe', 4], ['tobe-w', 2], ['have', 4], ['have-w', 2]],
  '1/simple': [['usos', 1], ['ese', 4], ['af3', 4], ['af', 3]],
  '1/simple-neg': [['neg', 2], ['neg-w', 4], ['preg', 3], ['preg-w', 3]],
  '1/frecuencia': [['frec', 3], ['sitio', 3], ['prep', 4], ['adj', 2]],
  '1/frases': [['corrige', 5], ['traduce', 5]],
  '1/examen': [['tobe-w', 1], ['have-w', 2], ['af3', 3], ['af', 1], ['neg-w', 2], ['preg-w', 2], ['sitio', 1], ['prep', 2], ['adj', 1], ['corrige', 1], ['traduce', 1]],
  '2/hay': [['hay', 4], ['hay-w', 4], ['art', 4], ['corta', 2]],
  '2/cantidad': [['contable', 4], ['mm', 4], ['frase', 2]],
  '2/continuous': [['ing', 5], ['aux', 2], ['cont-w', 4], ['neg', 3]],
  '2/simple-continuous': [['senal', 3], ['elige', 4], ['escribe', 3]],
  '2/frases': [['corrige', 5], ['traduce', 5]],
  '2/examen': [['hay-w', 3], ['art', 2], ['corta', 1], ['ing', 3], ['cont-w', 3], ['neg', 1], ['corrige', 2], ['traduce', 2]],
}
const DE_MODULO: Record<number, Set<string>> = {
  1: new Set(['ing-be-have', 'ing-simple', 'ing-simple-neg', 'ing-frecuencia', 'ing-frases1']),
  2: new Set(['ing-hay', 'ing-cantidad', 'ing-continuous', 'ing-simple-cont', 'ing-frases2']),
}
export const delGrupo = (n: number, g: string) => EJERCICIOS.filter((e) => e.grupo === g && DE_MODULO[n]?.has(e.modo))

/** El último resultado de cada ejercicio de Inglés: fallos y cuándo. */
export function ultimos(reg: Evento[] = leeRegistro()): Map<string, { fallos: number; t: number }> {
  const m = new Map<string, { fallos: number; t: number }>()
  for (const e of reg) if (e.tipo === 'hecho' && e.modulo.startsWith('ingles-') && (m.get(e.problema)?.t ?? -1) < e.t) m.set(e.problema, { fallos: e.fallos ?? 0, t: e.t })
  return m
}
type Ult = ReturnType<typeof ultimos>
/** Primero lo fallado la última vez, luego lo nuevo y al final lo que ya sabe (lo más antiguo antes). */
export function porOrden<T extends { id: string }>(pool: T[], ult: Ult): T[] {
  const nota = (x: T) => { const u = ult.get(x.id); return !u ? 1 : u.fallos ? 0 : 2 + u.t / 1e13 }
  return mezcla([...pool]).sort((a, b) => nota(a) - nota(b))
}

/** De cada palabra, el ejercicio que toca: reconocerla → escribirla → escribirla de oído. */
function tandaVocab(listas: ListaVoc[], n: number, ult: Ult): string[] {
  const sabe = (id: string) => ult.get(id)?.fallos === 0
  const falla = (id: string) => (ult.get(id)?.fallos ?? 0) > 0
  const sig = VOCABULARIO.filter((w) => listas.includes(w.lista)).map((w) => {
    const ids = ['voc-en-', 'voc-es-', 'voc-oye-'].map((p) => p + w.id)
    const mal = ids.find(falla)
    const hechas = ids.filter(sabe).length
    const t = Math.max(0, ...ids.map((i) => ult.get(i)?.t ?? 0))
    return { w, id: mal ?? ids.find((i) => !ult.has(i)) ?? ids[1], nota: mal ? 0 : hechas === 3 ? 3 + t / 1e13 : 1 + t / 1e13 }
  })
  const elegidas = mezcla(sig).sort((a, b) => a.nota - b.nota).slice(0, n)
  // la mitad de las que no ha visto nunca, directamente a escribirlas (en clase ya las ha dado)
  let k = 0
  return mezcla(elegidas.map((x) => (x.id.startsWith('voc-en-') && !ult.has(x.id) && k++ % 2 ? 'voc-es-' + x.w.id : x.id)))
}

/** Los ejercicios de «Practicar lo corregido»: justo lo que estaba mal en sus apuntes. */
export const IDS_APUNTES: string[] = [
  ...['sink', 'cooker', 'toilet', 'kitchen', 'living-room', 'armchair', 'bakery', 'amusement-park', 'museum', 'department-store', 'wash-the-dishes', 'listen-to-music', 'play-computer-games', 'do-homework', 'medium-height', 'good-looking', 'middle-aged', 'fog', 'storm', 'wet', 'foggy'].map((x) => 'voc-es-' + x),
  ...GRAMATICA.filter((e) => (e.grupo === 'af3' || e.grupo === 'af') && e.clase === 'escribe' && /\(play\)/.test(e.texto?.[0] ?? '')).map((e) => e.id),
  ...GRAMATICA.filter((e) => e.grupo === 'neg-w' && e.clase === 'escribe' && e.bien.startsWith('doesn’t')).map((e) => e.id),
  ...GRAMATICA.filter((e) => e.grupo === 'ese' && ['plays', 'tries', 'studies'].includes(e.clase === 'escribe' ? e.bien : '')).map((e) => e.id),
  ...FRASES.filter((e) => ['We plays football.', 'Are there any bathroom?', 'You are playing football?'].includes(e.texto?.[0] ?? '')).map((e) => e.id),
]

export function nuevaTandaIng(n: number, modo: string, ult: Ult = ultimos()): string[] {
  if (modo === 'practicar') {
    const p = IDS_APUNTES.map((id) => porIdIng.get(id)!)
    return mezcla([...porOrden(p.filter((e) => e.id.startsWith('voc-')), ult).slice(0, 6), ...porOrden(p.filter((e) => !e.id.startsWith('voc-')), ult).slice(0, 6)]).map((e) => e.id)
  }
  if (modo === 'listening' || modo === 'reading') {
    // el texto que menos ha hecho; sus preguntas, en orden
    const ts = TEXTOS.filter((t) => t.modulo === n && t.clase === modo).map((t) => ({ t, u: Math.max(0, ...t.preguntas.map((_, i) => ult.get(`${t.id}-${i + 1}`)?.t ?? 0)) }))
    const t = mezcla(ts).sort((a, b) => a.u - b.u)[0].t
    return t.preguntas.map((_, i) => `${t.id}-${i + 1}`)
  }
  if (LISTAS[modo]) return tandaVocab(LISTAS[modo], 12, ult)
  const m = MODULOS_ING.find((x) => x.n === n)!
  if (modo === 'falla') {
    const lemas = new Set(VOCABULARIO.filter((w) => m.listas.includes(w.lista)).flatMap((w) => ['voc-en-' + w.id, 'voc-es-' + w.id, 'voc-oye-' + w.id]))
    const mios = EJERCICIOS.filter((e) => lemas.has(e.id) || DE_MODULO[n].has(e.modo))
    const mal = mezcla(mios.filter((e) => (ult.get(e.id)?.fallos ?? 0) > 0)).sort((a, b) => ult.get(b.id)!.fallos - ult.get(a.id)!.fallos).slice(0, 12)
    const resto = porOrden(mios.filter((e) => e.clase !== 'elige' && !mal.includes(e)), ult).slice(0, 12 - mal.length)
    return mezcla([...mal, ...resto]).map((e) => e.id)
  }
  const ids = (CUPOS_ING[`${n}/${modo}`] ?? []).flatMap(([g, k]) => porOrden(delGrupo(n, g), ult).slice(0, k).map((e) => e.id))
  if (modo === 'examen') ids.push(...mezcla(VOCABULARIO.filter((w) => m.listas.includes(w.lista))).slice(0, 5).map((w) => 'voc-es-' + w.id))
  return mezcla(ids)
}
export { APUNTES }
