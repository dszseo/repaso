// Gramática de los módulos 1 y 2 de su libro: huecos, preguntas de elegir y frases para ordenar.
// Reglas y ejemplos de su cuaderno (corregidos) y lo demás del índice del libro; solo con su vocabulario.
import { type Error, type TipoIng, conIng, erroresBase, erroresIng, erroresTercera, reglaIng, reglaTercera, tercera } from '../lib/ingles'

interface Base { id: string; modo: string; grupo: string; tipo: TipoIng; enunciado: string; porque: string }
export interface Elige extends Base { clase: 'elige'; texto?: string[]; opciones: readonly string[]; mezclar?: boolean; bien: string; pista?: Record<string, string> }
export interface Escribe extends Base { clase: 'escribe'; texto?: string[]; bien: string; vale?: string[]; errores?: Error[]; pista?: string }
export interface Ordena extends Base { clase: 'ordena'; /** trozos en su orden bueno */ fichas: string[]; vale?: string[]; cierre: '.' | '?'; pista: string }
export type Ejercicio = Elige | Escribe | Ordena

const slug = (s: string) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)
/** Hueco para elegir. */
const E = (modo: string, grupo: string, tipo: TipoIng, frase: string, bien: string, opciones: string[], porque: string, pista?: Record<string, string>, enunciado = 'Elige lo que falta.'): Elige =>
  ({ clase: 'elige', id: `${grupo}-${slug(frase)}`, modo, grupo, tipo, enunciado, texto: [frase], opciones, bien, porque, pista })
/** Hueco para escribir. */
const W = (modo: string, grupo: string, tipo: TipoIng, enunciado: string, frase: string, bien: string, porque: string, x: Partial<Escribe> = {}): Escribe =>
  ({ clase: 'escribe', id: `${grupo}-${slug(frase)}`, modo, grupo, tipo, enunciado, texto: [frase], bien, porque, ...x })
/** Frase para ordenar: los trozos separados por «|». */
const O = (modo: string, grupo: string, tipo: TipoIng, es: string, frase: string, porque: string, pista: string, vale?: string[]): Ordena => {
  const cierre = frase.endsWith('?') ? '?' as const : '.' as const
  return { clase: 'ordena', id: `${grupo}-o-${slug(frase)}`, modo, grupo, tipo, enunciado: `Ordena la frase: «${es}»`, fichas: frase.slice(0, -1).split('|'), cierre, porque, pista, vale }
}

// ===================== Módulo 1 =====================
const AMISARE = ['am', 'is', 'are'], NOBE = ['’m not', 'isn’t', 'aren’t']
const pBe = { am: '«am» va solo con I.', is: '«is» va con he, she, it (una sola persona o cosa).', are: '«are» va con you, we, they (o varias personas).' }
const pNoBe = { '’m not': '«’m not» va solo con I.', 'isn’t': '«isn’t» va con he, she, it.', 'aren’t': '«aren’t» va con you, we, they.' }
const B = 'ing-be-have'
const TOBE: Ejercicio[] = [
  E(B, 'tobe', 'ing_tobe', 'My sister ___ tall.', 'is', AMISARE, 'My sister = she → is.', pBe),
  E(B, 'tobe', 'ing_tobe', 'I ___ thirteen years old.', 'am', AMISARE, 'I → am. La edad se dice con to be, no con have.', pBe),
  E(B, 'tobe', 'ing_tobe', 'My friends ___ at school.', 'are', AMISARE, 'My friends = they → are.', pBe),
  E(B, 'tobe', 'ing_tobe', 'Paul and I ___ good friends.', 'are', AMISARE, 'Paul and I = we → are.', pBe),
  E(B, 'tobe', 'ing_tobe', 'You ___ very young.', 'are', AMISARE, 'You → are.', pBe),
  E(B, 'tobe', 'ing_tobe', 'The dog ___ in the garden.', 'is', AMISARE, 'The dog = it → is.', pBe),
  E(B, 'tobe', 'ing_tobe', 'My hair is curly. It ___ straight.', 'isn’t', NOBE, 'It → isn’t (is not).', pNoBe),
  E(B, 'tobe', 'ing_tobe', 'We ___ at home. We are at the cinema.', 'aren’t', NOBE, 'We → aren’t (are not).', pNoBe),
  E(B, 'tobe', 'ing_tobe', 'I ___ tall. I am medium height.', '’m not', NOBE, 'I → I’m not. Con I no existe la forma con n’t.', pNoBe),
  E(B, 'tobe', 'ing_tobe', '“Are you Spanish?” “Yes, ___.”', 'I am', ['I am', 'I’m', 'you are', 'I have'], 'La respuesta corta afirmativa va sin contraer: Yes, I am.', { 'I’m': 'En la respuesta corta con yes no se puede contraer.', 'you are': 'Te preguntan a ti: respondes con I.', 'I have': 'La pregunta es con are: se responde con to be.' }),
  E(B, 'tobe', 'ing_tobe', '“Is your father old?” “No, ___.”', 'he isn’t', ['he isn’t', 'he aren’t', 'he hasn’t', 'he doesn’t'], 'Is → No, he isn’t.', { 'he aren’t': 'Con he no va are.', 'he hasn’t': 'La pregunta es con is, no con has.', 'he doesn’t': 'La pregunta es con is, no con does.' }),
  O(B, 'tobe', 'ing_tobe', '¿Es alto tu hermano?', 'Is|your brother|tall?', 'En las preguntas con to be, el verbo va primero: Is your brother tall?', 'En la pregunta, el verbo to be se pone delante.'),
  O(B, 'tobe', 'ing_tobe', '¿Sois del mismo colegio?', 'Are|you|from the same school?', 'Verbo delante: Are you…?', 'En la pregunta, el verbo to be se pone delante.'),
  O(B, 'tobe', 'ing_tobe', 'Mis amigos no están en casa.', 'My friends|are|not|at home.', 'La negativa: are + not.', 'Primero quién, luego el verbo y detrás not.'),
  W(B, 'tobe-w', 'ing_tobe', 'Escribe el verbo to be (am, is, are).', 'My eyes ___ dark.', 'are', 'My eyes = they → are.', { pista: '¿Son uno o varios?' }),
  W(B, 'tobe-w', 'ing_tobe', 'Escribe el verbo to be (am, is, are).', 'My mother ___ middle-aged.', 'is', 'My mother = she → is.', { pista: 'My mother es una sola persona: she.' }),
  W(B, 'tobe-w', 'ing_tobe', 'Escribe el verbo to be en negativa.', 'They ___ (not) old. They are young.', 'aren’t', 'They → aren’t o are not.', { pista: 'Con they es are; añade not o n’t.' }),
  W(B, 'tobe-w', 'ing_tobe', 'Escribe el verbo to be en negativa.', 'She ___ (not) at school today.', 'isn’t', 'She → isn’t o is not.', { pista: 'Con she es is; añade not o n’t.' }),
]
const HAVE = ['have got', 'has got'], NOHAVE = ['haven’t got', 'hasn’t got']
const pHa = { 'have got': '«have got» va con I, you, we, they.', 'has got': '«has got» va con he, she, it.', 'haven’t got': '«haven’t got» va con I, you, we, they.', 'hasn’t got': '«hasn’t got» va con he, she, it.' }
const HAVEGOT: Ejercicio[] = [
  E(B, 'have', 'ing_havegot', 'My brother ___ short hair.', 'has got', HAVE, 'My brother = he → has got.', pHa),
  E(B, 'have', 'ing_havegot', 'I ___ curly hair.', 'have got', HAVE, 'I → have got.', pHa),
  E(B, 'have', 'ing_havegot', 'We ___ a big dog.', 'have got', HAVE, 'We → have got.', pHa),
  E(B, 'have', 'ing_havegot', 'The cat ___ a long tail.', 'has got', HAVE, 'The cat = it → has got.', pHa),
  E(B, 'have', 'ing_havegot', 'My parents ___ dark hair.', 'have got', HAVE, 'My parents = they → have got.', pHa),
  E(B, 'have', 'ing_havegot', 'Paul ___ a guitar. He has got a bike.', 'hasn’t got', NOHAVE, 'Paul = he → hasn’t got.', pHa),
  E(B, 'have', 'ing_havegot', 'They ___ a computer.', 'haven’t got', NOHAVE, 'They → haven’t got.', pHa),
  E(B, 'have', 'ing_havegot', '“Have you got a sister?” “Yes, ___.”', 'I have', ['I have', 'I have got', 'I am', 'you have'], 'La respuesta corta va sin got: Yes, I have.', { 'I have got': 'En la respuesta corta no se pone got.', 'I am': 'La pregunta es con have.', 'you have': 'Te preguntan a ti: respondes con I.' }),
  E(B, 'have', 'ing_havegot', '“Has she got long hair?” “No, she ___.”', 'hasn’t', ['hasn’t', 'haven’t', 'isn’t', 'hasn’t got'], 'Has → No, she hasn’t (sin got).', { 'haven’t': 'Con she es has.', 'isn’t': 'La pregunta es con has, no con is.', 'hasn’t got': 'En la respuesta corta no se pone got.' }),
  E(B, 'have', 'ing_havegot', '¿Cuál significa «Tengo doce años»?', 'I am twelve.', ['I am twelve.', 'I have got twelve.', 'I have twelve years.'], 'La edad va con to be: I am twelve (years old).', { 'I have got twelve.': 'Es lo que saldría palabra por palabra, pero la edad no va con have got.', 'I have twelve years.': 'Es lo que saldría palabra por palabra, pero la edad no va con have.' }, 'Elige la frase correcta.'),
  O(B, 'have', 'ing_havegot', '¿Tiene perro tu amigo?', 'Has|your friend|got|a dog?', 'Has + quién + got: Has your friend got a dog?', 'En la pregunta, has va delante y got se queda detrás de la persona.'),
  O(B, 'have', 'ing_havegot', '¿Tenéis bici?', 'Have|you|got|a bike?', 'Have + quién + got: Have you got a bike?', 'En la pregunta, have va delante y got se queda detrás de la persona.'),
  W(B, 'have-w', 'ing_havegot', 'Escribe have got o has got.', 'My sister ___ thick hair.', 'has got', 'My sister = she → has got.', { errores: [{ si: 'has', tipo: 'ing_havegot', pista: 'Te falta got.' }, { si: 'have got', tipo: 'ing_havegot', pista: 'My sister es she: ¿have o has?' }] }),
  W(B, 'have-w', 'ing_havegot', 'Escribe have got o has got.', 'You ___ beautiful eyes.', 'have got', 'You → have got.', { errores: [{ si: 'have', tipo: 'ing_havegot', pista: 'Te falta got.' }, { si: 'has got', tipo: 'ing_havegot', pista: '«has» es solo para he, she, it.' }] }),
  W(B, 'have-w', 'ing_havegot', 'Escribe have got en negativa.', 'I ___ (not) straight hair.', 'haven’t got', 'I → haven’t got (have not got).', { pista: 'have + n’t + got.', errores: [{ si: 'hasn’t got', tipo: 'ing_havegot', pista: '«hasn’t» es solo para he, she, it.' }, { si: 'don’t have got', tipo: 'ing_havegot', pista: 'Con have got no se usa don’t: es have + n’t.' }] }),
  W(B, 'have-w', 'ing_havegot', 'Escribe have got en negativa.', 'He ___ (not) a computer.', 'hasn’t got', 'He → hasn’t got (has not got).', { pista: 'has + n’t + got.', errores: [{ si: 'haven’t got', tipo: 'ing_havegot', pista: 'He va con has.' }, { si: 'doesn’t have got', tipo: 'ing_havegot', pista: 'Con have got no se usa doesn’t: es has + n’t.' }] }),
]

// ---- Present Simple afirmativa: se escribe el verbo ----
const S = 'ing-simple'
const DE3 = new Set(['he', 'she', 'it'])
const AF: [string, 'he' | 'she' | 'it' | 'I' | 'you' | 'we' | 'they', string, string][] = [
  // quién (como sale) · qué persona es · verbo · resto
  ['He', 'he', 'play', 'football after school.'], ['We', 'we', 'play', 'computer games at the weekend.'], ['They', 'they', 'play', 'football in the park.'],
  ['My brother', 'he', 'play', 'the guitar.'], ['She', 'she', 'tidy', 'her room on Saturdays.'], ['My friend', 'he', 'study', 'with friends.'],
  ['The baby', 'it', 'try', 'to walk.'], ['My sister', 'she', 'brush', 'her teeth in the morning.'], ['My father', 'he', 'wash', 'the dishes.'],
  ['She', 'she', 'watch', 'TV in the evening.'], ['He', 'he', 'go', 'to school at eight o’clock.'], ['My mother', 'she', 'do', 'sport every day.'],
  ['He', 'he', 'have', 'breakfast at seven o’clock.'], ['The dog', 'it', 'have', 'dinner at nine o’clock.'], ['My parents', 'they', 'have', 'lunch at home.'],
  ['I', 'I', 'wake', 'up at eight every day.'], ['The earth', 'it', 'go', 'around the sun.'], ['Paul', 'he', 'live', 'in London.'],
  ['You', 'you', 'listen', 'to music in your bedroom.'], ['My sister', 'she', 'ride', 'a bike.'], ['We', 'we', 'go', 'to the cinema on Fridays.'],
  ['My friends', 'they', 'chat', 'online.'], ['She', 'she', 'cross', 'the road.'], ['He', 'he', 'get', 'dressed at half past seven.'],
  ['Paul and I', 'we', 'walk', 'the dog.'], ['My brother', 'he', 'send', 'messages to his friends.'], ['They', 'they', 'watch', 'TV after dinner.'],
  ['She', 'she', 'read', 'magazines.'],
]
const PERSONA = (quien: string, p: string) => (quien.toLowerCase() === p.toLowerCase() ? quien : `${quien} = ${p}`)
const SIMPLE_AF: Ejercicio[] = AF.map(([quien, p, v, resto]) => {
  const de3 = DE3.has(p), bien = de3 ? tercera(v) : v
  return W(S, de3 ? 'af3' : 'af', de3 ? 'ing_tercera' : 'ing_s_sobra', 'Escribe el verbo en Present Simple.', `${quien} ___ (${v}) ${resto}`, bien,
    de3 ? `${PERSONA(quien, p)} → ${bien}. ${reglaTercera(v)}` : `${PERSONA(quien, p)} → ${bien}, sin -s.`,
    { errores: de3 ? erroresTercera(v) : erroresBase(v), pista: de3 ? 'Mira quién lo hace y cómo acaba el verbo.' : 'Mira quién lo hace: ¿lleva -s?' })
})
/** Solo la escritura de la -s: he + verbo. */
const S_VERBOS = ['play', 'try', 'study', 'tidy', 'watch', 'wash', 'brush', 'cross', 'go', 'do', 'have', 'read', 'live', 'send', 'surf', 'cook', 'sleep', 'chat']
const SIMPLE_S: Ejercicio[] = S_VERBOS.map((v) => W(S, 'ese', 'ing_es_ies', 'Escríbelo con he, she, it.', `I ${v} → he ___`, tercera(v), reglaTercera(v), { errores: erroresTercera(v), pista: 'Fíjate en las últimas letras del verbo.' }))
const SIMPLE_USOS: Ejercicio[] = [
  ['I wake up at eight every day.', 'Una rutina', 'every day: algo que haces siempre, una rutina.'],
  ['The earth goes around the sun.', 'Una verdad general', 'Es un hecho científico: siempre es verdad.'],
  ['My aunt lives in London.', 'Un estado permanente', 'Dónde vive alguien es un estado permanente.'],
  ['My father works in a hospital.', 'Un estado permanente', 'Dónde trabaja alguien es un estado permanente.'],
  ['She brushes her teeth in the morning and at night.', 'Una rutina', 'Es algo que hace todos los días: una rutina.'],
  ['Ice is cold.', 'Una verdad general', 'Siempre es verdad: una verdad general.'],
].map(([f, b, por]) => E(S, 'usos', 'ing_simple_cont', f, b, ['Una rutina', 'Una verdad general', 'Un estado permanente'], por,
  { 'Una rutina': 'Una rutina es algo que alguien hace muchas veces.', 'Una verdad general': 'Una verdad general es un hecho científico o algo que siempre ocurre.', 'Un estado permanente': 'Un estado permanente es dónde vivimos o dónde trabajamos.' }, '¿Para qué se usa aquí el Present Simple?'))

// ---- Present Simple negativa y preguntas ----
const N = 'ing-simple-neg'
const pDont = { 'don’t': '«don’t» va con I, you, we, they.', 'doesn’t': '«doesn’t» va con he, she, it.', 'isn’t': 'Aquí hay otro verbo detrás: la negativa se hace con do o does.', 'aren’t': 'Aquí hay otro verbo detrás: la negativa se hace con do o does.' }
const pDo = { Do: '«Do» va con I, you, we, they.', Does: '«Does» va con he, she, it.', Is: 'Hay otro verbo detrás: la pregunta se hace con do o does.', Are: 'Hay otro verbo detrás: la pregunta se hace con do o does.' }
const NEG: [string, string, string, string][] = [
  ['He', 'he', 'eat', 'breakfast.'], ['They', 'they', 'eat', 'at school.'], ['My sister', 'she', 'like', 'computer games.'], ['I', 'I', 'go', 'to bed at nine o’clock.'],
  ['We', 'we', 'watch', 'TV in the morning.'], ['Paul', 'he', 'play', 'the guitar.'], ['My friends', 'they', 'read', 'magazines.'], ['She', 'she', 'do', 'homework on Saturdays.'],
  ['The dog', 'it', 'sleep', 'in my bedroom.'], ['You', 'you', 'tidy', 'your room.'],
]
const SIMPLE_NEG: Ejercicio[] = [
  E(N, 'neg', 'ing_dont_doesnt', 'My brother ___ like football.', 'doesn’t', ['don’t', 'doesn’t', 'isn’t'], 'My brother = he → doesn’t.', pDont),
  E(N, 'neg', 'ing_dont_doesnt', 'I ___ get up at six o’clock.', 'don’t', ['don’t', 'doesn’t', 'aren’t'], 'I → don’t.', pDont),
  E(N, 'neg', 'ing_dont_doesnt', 'My parents ___ surf the web.', 'don’t', ['don’t', 'doesn’t', 'aren’t'], 'My parents = they → don’t.', pDont),
  E(N, 'neg', 'ing_dont_doesnt', 'She ___ walk the dog.', 'doesn’t', ['don’t', 'doesn’t', 'isn’t'], 'She → doesn’t.', pDont),
  E(N, 'neg', 'ing_verbo_base', 'He doesn’t ___ sport.', 'do', ['do', 'does', 'doing'], 'Detrás de doesn’t, el verbo va sin -s: doesn’t do.', { does: 'La -s ya está en doesn’t: no se pone dos veces.', doing: 'Detrás de doesn’t va el verbo tal cual.' }),
  E(N, 'neg', 'ing_verbo_base', 'My mother doesn’t ___ TV.', 'watch', ['watch', 'watches', 'watching'], 'Detrás de doesn’t, el verbo va sin -s: doesn’t watch.', { watches: 'La -s ya está en doesn’t: no se pone dos veces.', watching: 'Detrás de doesn’t va el verbo tal cual.' }),
  ...NEG.map(([quien, p, v, resto]) => {
    const aux = DE3.has(p) ? 'doesn’t' : 'don’t', otro = DE3.has(p) ? 'don’t' : 'doesn’t'
    return W(N, 'neg-w', 'ing_dont_doesnt', 'Escribe el verbo en negativa.', `${quien} ___ (not ${v}) ${resto}`, `${aux} ${v}`, `${PERSONA(quien, p)} → ${aux} + ${v} (el verbo, sin -s).`, {
      pista: 'Es don’t o doesn’t, y detrás el verbo tal cual.',
      errores: [{ si: `${otro} ${v}`, tipo: 'ing_dont_doesnt', pista: 'Mira quién lo hace: ¿don’t o doesn’t?' }, { si: `${aux} ${tercera(v)}`, tipo: 'ing_verbo_base', pista: 'Detrás de don’t y doesn’t, el verbo va sin -s.' }, { si: `not ${v}`, tipo: 'ing_dont_doesnt', pista: 'Falta do o does: en Present Simple la negativa se hace con don’t o doesn’t.' }, { si: aux, tipo: 'ing_verbo_base', pista: 'Bien, y ahora añade el verbo detrás.' }],
    })
  }),
]
const PREG: [string, string, string, string][] = [
  // en español · quién · verbo · resto
  ['¿Vas a la biblioteca?', 'you', 'go', 'to the library'], ['¿Desayuna él?', 'he', 'have', 'breakfast'], ['¿Escucha ella música?', 'she', 'listen', 'to music'],
  ['¿Juegan ellos al fútbol?', 'they', 'play', 'football'], ['¿Pasea tu hermana al perro?', 'your sister', 'walk', 'the dog'], ['¿Ven la tele tus amigos?', 'your friends', 'watch', 'TV'],
  ['¿Friega él los platos?', 'he', 'wash', 'the dishes'], ['¿Quedas con amigos?', 'you', 'meet', 'friends'],
]
const es3 = (q: string) => ['he', 'she', 'it', 'your sister'].includes(q)
const SIMPLE_PREG: Ejercicio[] = [
  E(N, 'preg', 'ing_do_does', '___ you ride a bike?', 'Do', ['Do', 'Does', 'Are'], 'You → Do.', pDo),
  E(N, 'preg', 'ing_do_does', '___ your brother go to school?', 'Does', ['Do', 'Does', 'Is'], 'Your brother = he → Does.', pDo),
  E(N, 'preg', 'ing_do_does', '___ they have lunch at home?', 'Do', ['Do', 'Does', 'Are'], 'They → Do.', pDo),
  E(N, 'preg', 'ing_do_does', '___ she play the guitar?', 'Does', ['Do', 'Does', 'Is'], 'She → Does.', pDo),
  E(N, 'preg', 'ing_verbo_base', 'Does he ___ magazines?', 'read', ['read', 'reads', 'reading'], 'La -s ya está en does: read, sin -s.', { reads: 'La -s ya está en does: no se pone dos veces.', reading: 'Detrás de does + he va el verbo tal cual.' }),
  E(N, 'preg', 'ing_do_does', '“Do you like music?” “Yes, I ___.”', 'do', ['do', 'like', 'am', 'does'], 'Pregunta con do → respuesta con do: Yes, I do.', { like: 'En la respuesta corta no se repite el verbo: se usa do.', am: 'La pregunta es con do, no con are.', does: '«does» es para he, she, it.' }),
  E(N, 'preg', 'ing_do_does', '“Does she do sport?” “No, she ___.”', 'doesn’t', ['doesn’t', 'don’t', 'isn’t'], 'Pregunta con does → No, she doesn’t.', { 'don’t': 'She va con does.', 'isn’t': 'La pregunta es con does, no con is.' }),
  ...PREG.slice(0, 5).map(([es, q, v, r]) => W(N, 'preg-w', 'ing_do_does', `Escribe la pregunta: «${es}»`, `(${q} / ${v} ${r})`, `${es3(q) ? 'Does' : 'Do'} ${q} ${v} ${r}?`, `${es3(q) ? 'Does' : 'Do'} + ${q} + ${v} (sin -s).`, {
    pista: 'Do o Does + quién + verbo.',
    errores: [{ si: `${es3(q) ? 'Do' : 'Does'} ${q} ${v} ${r}`, tipo: 'ing_do_does', pista: `Mira quién lo hace (${q}): ¿do o does?` }, { si: `Does ${q} ${tercera(v)} ${r}`, tipo: 'ing_verbo_base', pista: 'La -s ya está en does: el verbo va sin -s.' }, { si: `${q} ${v} ${r}`, tipo: 'ing_do_does', pista: 'Falta do o does delante: en inglés la pregunta no se hace solo con la entonación.' }, { si: `${q} ${tercera(v)} ${r}`, tipo: 'ing_do_does', pista: 'Falta does delante, y el verbo va sin -s.' }],
  })),
  ...PREG.slice(5).map(([es, q, v, r]) => O(N, 'preg-w', 'ing_do_does', es, `${es3(q) ? 'Does' : 'Do'}|${q}|${v}|${r}?`, `${es3(q) ? 'Does' : 'Do'} + quién + verbo.`, 'Do o does va lo primero, y luego quién lo hace.')),
]

// ---- Adverbios de frecuencia, at/on/in y orden de los adjetivos ----
const F = 'ing-frecuencia'
export const FRECUENCIA: [string, string, string][] = [['always', 'siempre', '100 %'], ['usually', 'normalmente', '90 %'], ['often', 'a menudo', '70 %'], ['sometimes', 'a veces', '50 %'], ['rarely', 'casi nunca', '20 %'], ['never', 'nunca', '0 %']]
const FREC: Ejercicio[] = [
  ...FRECUENCIA.map(([en, es, por], i): Elige => ({ clase: 'elige', id: 'frec-' + en, modo: F, grupo: 'frec', tipo: 'ing_frecuencia', enunciado: `¿Qué significa ${en}?`, opciones: [0, 1, 2, 3].map((k) => FRECUENCIA[(i + k) % 6][1]), mezclar: true, bien: es, porque: `${en} = ${es} (${por}).` })),
  ...FRECUENCIA.map(([en, es, por]): Escribe => ({ clase: 'escribe', id: 'frecw-' + en, modo: F, grupo: 'frec', tipo: 'ing_frecuencia', enunciado: `Escribe en inglés: «${es}» (${por})`, bien: en, porque: `${es} = ${en}.`, pista: `Empieza por «${en[0]}».` })),
  ...([
    ['Él siempre duerme ocho horas.', 'He|always|sleeps|eight hours.'], ['Normalmente cocino para mi familia.', 'I|usually|cook|for my family.'],
    ['Ella juega a menudo con mi perro.', 'She|often|plays|with my dog.'], ['Paul toca a veces el piano.', 'Paul|sometimes|plays|the piano.'],
    ['Nunca me echo la siesta.', 'I|never|take|naps.'], ['Casi nunca vemos la tele.', 'We|rarely|watch|TV.'],
  ] as [string, string][]).map(([es, f]) => {
    const p = f.slice(0, -1).split('|')
    // sometimes y usually también pueden ir al principio de la frase
    const vale = ['sometimes', 'usually', 'often'].includes(p[1]) ? [[p[1], p[0], ...p.slice(2)].join(' ')] : undefined
    return O(F, 'sitio', 'ing_frecuencia', es, f, `El adverbio va delante del verbo: ${p[1]} ${p[2]}.`, 'El adverbio de frecuencia va justo delante del verbo.', vale)
  }),
  O(F, 'sitio', 'ing_frecuencia', 'Él está a menudo en su habitación.', 'He|is|often|in his room.', 'Con el verbo to be, el adverbio va detrás: is often.', 'Ojo: con am, is, are el adverbio va detrás del verbo.'),
  O(F, 'sitio', 'ing_frecuencia', 'Siempre estoy en casa a las ocho.', 'I|am|always|at home|at eight o’clock.', 'Con el verbo to be, el adverbio va detrás: am always.', 'Ojo: con am, is, are el adverbio va detrás del verbo.'),
]
const pPrep = { at: '«at» va con las horas (y at night, at the weekend).', on: '«on» va con los días.', in: '«in» va con las partes del día, los meses, las estaciones y los años.' }
const PREPOS: Ejercicio[] = ([
  ['I get up ___ half past seven.', 'at', 'Una hora → at.'], ['We play football ___ Saturdays.', 'on', 'Un día → on.'], ['She has a shower ___ the morning.', 'in', 'Una parte del día → in the morning.'],
  ['It is cold ___ January.', 'in', 'Un mes → in.'], ['He does homework ___ the evening.', 'in', 'Una parte del día → in the evening.'], ['I go to bed ___ ten o’clock.', 'at', 'Una hora → at.'],
  ['They go to the cinema ___ Friday.', 'on', 'Un día → on.'], ['We go shopping ___ the weekend.', 'at', 'Se dice at the weekend.'], ['The dog sleeps ___ night.', 'at', 'Se dice at night.'],
  ['I ride a bike ___ summer.', 'in', 'Una estación → in.'], ['My birthday is ___ 2nd May.', 'on', 'Un día concreto → on.'], ['I have lunch ___ three o’clock.', 'at', 'Una hora → at.'],
] as [string, string, string][]).map(([f, b, p]) => E(F, 'prep', 'ing_preposiciones', f, b, ['at', 'on', 'in'], p, pPrep))
const ADJ: Ejercicio[] = ([
  ['Ella tiene el pelo largo.', 'She|has got|long|hair.'], ['Es un perro feo.', 'It|is|an|ugly|dog.'], ['Tengo una habitación pequeña y bonita.', 'I|have got|a|beautiful|small|room.'],
  ['Mi hermano tiene el pelo corto y rizado.', 'My brother|has got|short|curly|hair.'], ['Es una calle estrecha.', 'It|is|a|narrow|street.'], ['Él tiene los ojos oscuros.', 'He|has got|dark|eyes.'],
] as [string, string][]).map(([es, f]) => O(F, 'adj', 'ing_orden_adj', es, f, 'En inglés el adjetivo va delante del nombre, y no cambia en plural.', 'En inglés el adjetivo va delante del nombre, al revés que en español.'))

// ===================== Módulo 2 =====================
const H = 'ing-hay'
const pHay = { 'There is': '«There is» es para una sola cosa o algo que no se puede contar.', 'There are': '«There are» es para varias cosas.', 'There isn’t': '«There isn’t» es para una sola cosa o algo que no se puede contar.', 'There aren’t': '«There aren’t» es para varias cosas.', 'Is there': '«Is there» es para una sola cosa o algo que no se puede contar.', 'Are there': '«Are there» es para varias cosas.' }
const pArt = { a: '«a» va con una sola cosa que empieza por consonante.', an: '«an» va con una sola cosa que empieza por vocal.', some: '«some» va en frases afirmativas, con varias cosas o con algo que no se puede contar.', any: '«any» va en negativas y preguntas, con varias cosas o con algo que no se puede contar.' }
const HAY: Ejercicio[] = [
  ...([
    ['___ an armchair in the living room.', 'There is', 'An armchair es una sola cosa → There is.'], ['___ some lamps on the desk.', 'There are', 'Some lamps son varias → There are.'],
    ['___ some furniture in the bedroom.', 'There is', 'Furniture (muebles) no se puede contar en inglés → There is.'], ['___ two bathrooms in my house.', 'There are', 'Two bathrooms son varias → There are.'],
    ['___ a bakery near my school.', 'There is', 'A bakery es una sola → There is.'], ['___ three museums in my town.', 'There are', 'Three museums son varios → There are.'],
  ] as [string, string, string][]).map(([f, b, p]) => E(H, 'hay', 'ing_thereis', f, b, ['There is', 'There are'], p, pHay)),
  ...([
    ['___ a bed in the kitchen.', 'There isn’t', 'A bed es una sola cosa → There isn’t.'], ['___ any curtains in the bathroom.', 'There aren’t', 'Curtains son varias → There aren’t.'],
    ['___ any water in the fridge.', 'There isn’t', 'Water no se puede contar → There isn’t.'], ['___ any chairs in the garden.', 'There aren’t', 'Chairs son varias → There aren’t.'],
  ] as [string, string, string][]).map(([f, b, p]) => E(H, 'hay', 'ing_thereis', f, b, ['There isn’t', 'There aren’t'], p, pHay)),
  ...([
    ['___ a desk in your bedroom?', 'Is there', 'A desk es una sola cosa → Is there.'], ['___ any bathrooms on this floor?', 'Are there', 'Bathrooms son varios → Are there.'], ['___ any coffee?', 'Is there', 'Coffee no se puede contar → Is there.'],
    ['___ any shops near here?', 'Are there', 'Shops son varias → Are there.'],
  ] as [string, string, string][]).map(([f, b, p]) => E(H, 'hay', 'ing_thereis', f, b, ['Is there', 'Are there'], p, pHay)),
  E(H, 'corta', 'ing_thereis', '“Is there a park in your town?” “Yes, ___.”', 'there is', ['there is', 'there are', 'it is'], 'Is there…? → Yes, there is.', { 'there are': 'La pregunta es con is there.', 'it is': 'Se responde con las mismas palabras: there…' }),
  E(H, 'corta', 'ing_thereis', '“Are there any hotels?” “No, ___.”', 'there aren’t', ['there aren’t', 'there isn’t', 'they aren’t'], 'Are there…? → No, there aren’t.', { 'there isn’t': 'La pregunta es con are there.', 'they aren’t': 'Es there, no they.' }),
  E(H, 'corta', 'ing_thereis', '“Is there any coffee?” “No, ___.”', 'there isn’t', ['there isn’t', 'there aren’t', 'it isn’t'], 'Is there…? → No, there isn’t.', { 'there aren’t': 'La pregunta es con is there.', 'it isn’t': 'Se responde con las mismas palabras: there…' }),
  ...([
    ['There is ___ armchair.', 'an', 'Armchair empieza por vocal → an.'], ['There is ___ sofa in the living room.', 'a', 'Sofa empieza por consonante y es uno → a.'], ['There are ___ shelves in the bedroom.', 'some', 'Varias cosas en afirmativa → some.'],
    ['There aren’t ___ lamps.', 'any', 'Varias cosas en negativa → any.'], ['Are there ___ cupboards in the kitchen?', 'any', 'Varias cosas en pregunta → any.'], ['There is ___ milk in the fridge.', 'some', 'Milk no se puede contar, y la frase es afirmativa → some.'],
    ['There isn’t ___ furniture in the garage.', 'any', 'Furniture no se puede contar, y la frase es negativa → any.'], ['Is there ___ rug in your room?', 'a', 'Una sola cosa, empieza por consonante → a.'], ['There is ___ old church in my town.', 'an', 'La palabra de detrás (old) empieza por vocal → an.'],
    ['Is there ___ water?', 'any', 'Water no se puede contar, y es una pregunta → any.'],
  ] as [string, string, string][]).map(([f, b, p]) => E(H, 'art', 'ing_someany', f, b, ['a', 'an', 'some', 'any'], p, pArt)),
  ...([
    ['Hay una farmacia. (chemist’s)', '___ a chemist’s.', 'There is', 'Una sola → There is (There’s).'], ['Hay dos dormitorios.', '___ two bedrooms.', 'There are', 'Varios → There are.'],
    ['No hay cortinas.', '___ any curtains.', 'There aren’t', 'Varias, negativa → There aren’t.'], ['No hay jardín.', '___ a garden.', 'There isn’t', 'Uno, negativa → There isn’t.'],
    ['¿Hay un banco?', '___ a bank?', 'Is there', 'Pregunta con uno → Is there.'], ['¿Hay restaurantes?', '___ any restaurants?', 'Are there', 'Pregunta con varios → Are there.'],
  ] as [string, string, string, string][]).map(([es, f, b, p]) => W(H, 'hay-w', 'ing_thereis', `Completa: «${es}»`, f, b, p, { pista: '¿Es una cosa o varias? ¿Afirma, niega o pregunta?' })),
]
const Q = 'ing-cantidad'
const CONT = 'Se puede contar', INC = 'No se puede contar'
const pCant = { much: '«much» va con lo que no se puede contar, en negativas y preguntas.', many: '«many» va con cosas que se pueden contar.', 'a lot of': '«a lot of» va sobre todo en afirmativas.' }
const CANTIDAD: Ejercicio[] = [
  ...([['water', INC], ['chairs', CONT], ['furniture', INC], ['coffee', INC], ['lamps', CONT], ['shops', CONT], ['music', INC], ['museums', CONT]] as [string, string][]).map(([w, b]) =>
    E(Q, 'contable', 'ing_cantidad', w, b, [CONT, INC], b === CONT ? `One, two, three ${w}: se puede contar (countable).` : `No se dice «two ${w}s»: no se puede contar (uncountable).`, undefined, '¿Se puede contar en inglés?')),
  ...([
    ['How ___ bedrooms are there?', 'many', 'Bedrooms se puede contar → How many.'], ['How ___ water is there?', 'much', 'Water no se puede contar → How much.'], ['There aren’t ___ shops in my town.', 'many', 'Shops se puede contar → many.'],
    ['There isn’t ___ furniture in the room.', 'much', 'Furniture no se puede contar → much.'], ['How ___ friends have you got?', 'many', 'Friends se puede contar → How many.'], ['We haven’t got ___ coffee.', 'much', 'Coffee no se puede contar → much.'],
    ['Are there ___ restaurants near the port?', 'many', 'Restaurants se puede contar → many.'],
  ] as [string, string, string][]).map(([f, b, p]) => E(Q, 'mm', 'ing_cantidad', f, b, ['much', 'many'], p, pCant)),
  ...([
    ['¿Cuál significa «Hay muchos parques»?', 'There are a lot of parks.', ['There are a lot of parks.', 'There is a lot of parks.', 'There are much parks.'], 'Parks se puede contar y son varios: There are a lot of parks.', { 'There is a lot of parks.': 'Son varios parques: ¿is o are?', 'There are much parks.': 'Parks se puede contar: no va con much.' }],
    ['¿Cuál significa «Hay mucha agua»?', 'There is a lot of water.', ['There is a lot of water.', 'There are a lot of water.', 'There is many water.'], 'Water no se puede contar: There is a lot of water.', { 'There are a lot of water.': 'Water no se puede contar: ¿is o are?', 'There is many water.': 'Water no se puede contar: no va con many.' }],
    ['¿Cuál significa «No hay muchas sillas»?', 'There aren’t many chairs.', ['There aren’t many chairs.', 'There aren’t much chairs.', 'There isn’t many chairs.'], 'Chairs se puede contar, en negativa: There aren’t many chairs.', { 'There aren’t much chairs.': 'Chairs se puede contar: no va con much.', 'There isn’t many chairs.': 'Son varias: ¿isn’t o aren’t?' }],
  ] as [string, string, string[], string, Record<string, string>][]).map(([f, b, o, p, pi]): Elige => ({ ...E(Q, 'frase', 'ing_cantidad', f, b, o, p, pi, 'Elige la frase correcta.'), mezclar: true })),
]

const C = 'ing-continuous'
const ING_VERBOS = ['live', 'run', 'sit', 'travel', 'lie', 'die', 'prefer', 'begin', 'play', 'look', 'make', 'ride', 'study', 'have', 'get', 'chat', 'watch', 'read', 'surf', 'tidy']
const pAux = { am: '«am» va solo con I.', is: '«is» va con he, she, it.', are: '«are» va con you, we, they.' }
const CONTI: [string, string, string, string][] = [
  ['She', 'is', 'listen', 'to music now.'], ['I', 'am', 'do', 'homework now.'], ['They', 'are', 'play', 'football in the park.'], ['My brother', 'is', 'have', 'a shower.'],
  ['We', 'are', 'make', 'a video.'], ['The dog', 'is', 'run', 'in the garden.'], ['My friends', 'are', 'chat', 'online.'], ['Paul', 'is', 'ride', 'his bike.'],
]
const CONTINUOUS: Ejercicio[] = [
  ...ING_VERBOS.map((v) => W(C, 'ing', 'ing_forma_ing', 'Escribe la forma con -ing.', `${v} → ___`, conIng(v), `${conIng(v)}. ${reglaIng(v)}`, { errores: erroresIng(v), pista: 'Fíjate en cómo acaba el verbo.' })),
  ...([
    ['I ___ looking for my dog.', 'am', 'I → am looking.'], ['He ___ playing the guitar.', 'is', 'He → is playing.'], ['We ___ studying in the library.', 'are', 'We → are studying.'],
    ['My sister ___ sitting on the sofa.', 'is', 'My sister = she → is sitting.'], ['Your friends ___ running in the park.', 'are', 'Your friends = they → are running.'],
  ] as [string, string, string][]).map(([f, b, p]) => E(C, 'aux', 'ing_continuous', f, b, AMISARE, p, pAux)),
  ...CONTI.map(([q, a, v, r]) => W(C, 'cont-w', 'ing_continuous', 'Escribe el verbo en Present Continuous (am, is, are + -ing).', `${q} ___ (${v}) ${r}`, `${a} ${conIng(v)}`, `${q} + ${a} + ${conIng(v)}. ${reglaIng(v)}`, {
    pista: 'Son dos palabras: am, is o are, y el verbo con -ing.',
    errores: [{ si: conIng(v), tipo: 'ing_continuous', pista: 'Te falta am, is o are delante.' }, { si: `${a} ${v}`, tipo: 'ing_forma_ing', pista: 'Bien el verbo to be; al otro le falta -ing.' }, ...AMISARE.filter((x) => x !== a).map((x) => ({ si: `${x} ${conIng(v)}`, tipo: 'ing_continuous' as const, pista: 'Mira quién lo hace: ¿am, is o are?' })), ...erroresIng(v).slice(1).map((e) => ({ ...e, si: `${a} ${e.si}` }))],
  })),
  ...([
    ['I ___ playing. I’m studying.', '’m not', 'I → I’m not playing.'], ['She ___ playing. She is watching TV.', 'isn’t', 'She → isn’t playing.'], ['They ___ sleeping. They are chatting.', 'aren’t', 'They → aren’t sleeping.'],
  ] as [string, string, string][]).map(([f, b, p]) => E(C, 'neg', 'ing_continuous', f, b, NOBE, p, pNoBe)),
  O(C, 'neg', 'ing_continuous', '¿Estás jugando?', 'Are|you|playing?', 'En la pregunta, am, is, are va delante.', 'En la pregunta, am, is o are se pone delante.'),
  O(C, 'neg', 'ing_continuous', '¿Está cocinando tu padre?', 'Is|your father|cooking?', 'En la pregunta, am, is, are va delante.', 'En la pregunta, am, is o are se pone delante.'),
  O(C, 'neg', 'ing_continuous', 'No estamos viendo la tele.', 'We|are|not|watching|TV.', 'are + not + verbo con -ing.', 'Quién + are + not + el verbo con -ing.'),
  E(C, 'neg', 'ing_continuous', '“Are you playing?” “No, ___.”', 'I’m not', ['I’m not', 'I don’t', 'I’m not play'], 'La pregunta es con are → No, I’m not.', { 'I don’t': 'La pregunta es con are, no con do.', 'I’m not play': 'En la respuesta corta no se repite el verbo.' }),
  E(C, 'neg', 'ing_continuous', '“Is he running?” “Yes, he ___.”', 'is', ['is', 'does', 'is run'], 'La pregunta es con is → Yes, he is.', { does: 'La pregunta es con is, no con does.', 'is run': 'En la respuesta corta no se repite el verbo.' }),
]
const X = 'ing-simple-cont'
const SENALES: [string, 'Present Simple' | 'Present Continuous', string][] = [
  ['every day', 'Present Simple', 'todos los días: una rutina.'], ['now', 'Present Continuous', 'ahora: está pasando en este momento.'], ['always', 'Present Simple', 'siempre: una rutina.'], ['at the moment', 'Present Continuous', 'en este momento: está pasando ahora.'],
  ['usually', 'Present Simple', 'normalmente: una rutina.'], ['Look!', 'Present Continuous', '¡Mira!: está pasando ahora.'], ['on Saturdays', 'Present Simple', 'los sábados: una rutina.'], ['Listen!', 'Present Continuous', '¡Escucha!: está pasando ahora.'],
]
const pSC = { 'Present Simple': 'El Present Simple es para lo que pasa siempre o por costumbre.', 'Present Continuous': 'El Present Continuous es para lo que está pasando ahora.' }
const SIMPLE_CONT: Ejercicio[] = [
  ...SENALES.map(([s, b, p]) => E(X, 'senal', 'ing_simple_cont', s, b, ['Present Simple', 'Present Continuous'], p, pSC, '¿Con qué tiempo va?')),
  ...([
    ['She ___ to music every day.', 'listens', 'is listening', 'every day → Present Simple.'], ['Look! The dog ___ in the kitchen.', 'is eating', 'eats', 'Look! → está pasando ahora: Present Continuous.'], ['We ___ TV at the moment.', 'are watching', 'watch', 'at the moment → Present Continuous.'],
    ['I always ___ my teeth at night.', 'brush', 'am brushing', 'always → Present Simple.'], ['They ___ football on Saturdays.', 'play', 'are playing', 'on Saturdays → Present Simple.'], ['Be quiet! The baby ___.', 'is sleeping', 'sleeps', 'Está pasando ahora: Present Continuous.'],
    ['He usually ___ to school at eight.', 'goes', 'is going', 'usually → Present Simple.'], ['My sister ___ a shower now.', 'is having', 'has', 'now → Present Continuous.'],
  ] as [string, string, string, string][]).map(([f, b, o, p]): Elige => ({ ...E(X, 'elige', 'ing_simple_cont', f, b, [b, o], p, { [o]: 'Busca en la frase la palabra que te dice cuándo pasa.' }), mezclar: true })),
  ...([
    ['He ___ (walk) the dog every morning.', 'walks', 'every morning → Present Simple; he → walks.', 'is walking'], ['Look! They ___ (dance).', 'are dancing', 'Look! → Present Continuous: are dancing.', 'dance'], ['I ___ (read) a magazine now.', 'am reading', 'now → Present Continuous: am reading.', 'read'],
    ['My mother often ___ (go) shopping.', 'goes', 'often → Present Simple; she → goes.', 'is going'], ['We ___ (have) lunch at the moment.', 'are having', 'at the moment → Present Continuous: are having.', 'have'], ['She ___ (study) with friends on Mondays.', 'studies', 'on Mondays → Present Simple; she → studies.', 'is studying'],
  ] as [string, string, string, string][]).map(([f, b, p, otro]) => W(X, 'escribe', 'ing_simple_cont', 'Escribe el verbo en Present Simple o Present Continuous.', f, b, p, { pista: 'Primero busca la palabra que dice cuándo pasa: ¿siempre o ahora?', errores: [{ si: otro, tipo: 'ing_simple_cont', pista: 'Mira la palabra que dice cuándo pasa: ¿siempre o ahora?' }] })),
]

export const GRAMATICA: Ejercicio[] = [
  ...TOBE, ...HAVEGOT, ...SIMPLE_AF, ...SIMPLE_S, ...SIMPLE_USOS, ...SIMPLE_NEG, ...SIMPLE_PREG, ...FREC, ...PREPOS, ...ADJ,
  ...HAY, ...CANTIDAD, ...CONTINUOUS, ...SIMPLE_CONT,
]
