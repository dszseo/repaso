// Ejercicios típicos de examen (corregir el error y traducir) y la lista de errores de los apuntes con su corrección.
import type { TipoIng } from '../lib/ingles'
import type { Escribe } from './ingles-gramatica'

const slug = (s: string) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)
/** Una frase con UN error: escribirla bien entera. */
const M = (modo: string, tipo: TipoIng, mal: string, bien: string, pista: string, porque: string, vale?: string[]): Escribe =>
  ({ clase: 'escribe', id: 'corr-' + slug(mal) + '-' + slug(bien).slice(-6), modo, grupo: 'corrige', tipo, enunciado: 'Esta frase tiene un error. Escríbela bien entera.', texto: [mal], bien, vale, porque, pista, errores: [{ si: mal, tipo, pista: 'Así está la frase con el error. ' + pista }] })
const T = (modo: string, tipo: TipoIng, es: string, bien: string, pista: string, porque: string, vale?: string[]): Escribe =>
  ({ clase: 'escribe', id: 'trad-' + slug(bien), modo, grupo: 'traduce', tipo, enunciado: 'Traduce al inglés.', texto: [es], bien, vale, porque, pista })

const F1 = 'ing-frases1', F2 = 'ing-frases2'
export const FRASES: Escribe[] = [
  M(F1, 'ing_s_sobra', 'We plays football.', 'We play football.', '¿La -s va con we?', 'La -s es solo para he, she, it: we play.'),
  M(F1, 'ing_tercera', 'He play the guitar.', 'He plays the guitar.', 'Mira el verbo: lo hace él.', 'He → plays, con -s.'),
  M(F1, 'ing_es_ies', 'My sister studys with friends.', 'My sister studies with friends.', 'study acaba en consonante + y.', 'study → studies.'),
  M(F1, 'ing_dont_doesnt', 'She don’t like music.', 'She doesn’t like music.', '¿don’t va con she?', 'She → doesn’t.'),
  M(F1, 'ing_verbo_base', 'He doesn’t plays football.', 'He doesn’t play football.', 'La -s ya está en doesn’t.', 'Detrás de doesn’t, el verbo va sin -s.'),
  M(F1, 'ing_do_does', 'Do your brother go to school?', 'Does your brother go to school?', 'your brother = he.', 'Your brother = he → Does.'),
  M(F1, 'ing_tobe', 'My friends is at home.', 'My friends are at home.', '¿Son uno o varios?', 'My friends = they → are.'),
  M(F1, 'ing_tobe', 'I have twelve years.', 'I am twelve years old.', 'La edad se dice con to be.', 'I am twelve (years old).', ['I am twelve', 'I am 12 years old', 'I am 12']),
  M(F1, 'ing_havegot', 'My brother have got a bike.', 'My brother has got a bike.', 'My brother = he.', 'He → has got.'),
  M(F1, 'ing_orden_adj', 'She has got hair long.', 'She has got long hair.', '¿Dónde va el adjetivo en inglés?', 'El adjetivo va delante del nombre: long hair.'),
  M(F1, 'ing_orden_adj', 'They are talls.', 'They are tall.', '¿El adjetivo cambia en plural?', 'El adjetivo no lleva -s en plural.'),
  M(F1, 'ing_frecuencia', 'I walk always the dog.', 'I always walk the dog.', 'Mira dónde está always.', 'El adverbio de frecuencia va delante del verbo.'),
  M(F1, 'ing_preposiciones', 'I get up on seven o’clock.', 'I get up at seven o’clock.', '¿Qué preposición va con las horas?', 'Con las horas, at.', ['I get up at 7 o’clock']),
  T(F1, 'ing_tercera', 'Mi hermana ve la tele todos los días.', 'My sister watches TV every day.', 'Mi hermana = she: el verbo watch cambia.', 'My sister = she → watches.', ['Every day my sister watches TV']),
  T(F1, 'ing_dont_doesnt', 'Él no juega al fútbol.', 'He doesn’t play football.', 'He + doesn’t + verbo.', 'He → doesn’t play.'),
  T(F1, 'ing_do_does', '¿Vas al cine?', 'Do you go to the cinema?', 'Do + you + verbo.', 'You → Do you go…?'),
  T(F1, 'ing_havegot', 'Ella tiene el pelo rizado.', 'She has got curly hair.', 'She + has got, y el adjetivo delante.', 'She has got curly hair, sin the.', ['She has curly hair']),
  T(F1, 'ing_tobe', 'No soy alto.', 'I’m not tall.', 'I am + not.', 'I’m not tall o I am not tall.'),
  T(F1, 'ing_tobe', 'Mis amigos son jóvenes.', 'My friends are young.', 'My friends = they.', 'They → are; young no cambia en plural.'),
  T(F1, 'ing_frecuencia', 'Siempre desayuno en casa.', 'I always have breakfast at home.', 'always va delante del verbo.', 'I + always + have breakfast.'),
  T(F1, 'ing_frecuencia', 'Él nunca friega los platos.', 'He never washes the dishes.', 'never va delante del verbo, y el verbo lleva -s.', 'He + never + washes.'),
  T(F1, 'ing_preposiciones', 'Me levanto a las ocho.', 'I get up at eight o’clock.', 'Con las horas, at.', 'I get up at eight (o’clock).', ['I get up at eight', 'I get up at 8', 'I get up at 8 o’clock']),
  T(F1, 'ing_havegot', '¿Tienes perro?', 'Have you got a dog?', 'Have + you + got.', 'Have you got a dog?', ['Do you have a dog']),

  M(F2, 'ing_thereis', 'There is two bedrooms.', 'There are two bedrooms.', '¿Es uno o son varios?', 'Two bedrooms: varios → There are.'),
  M(F2, 'ing_someany', 'There aren’t some chairs.', 'There aren’t any chairs.', 'Es una frase negativa.', 'En negativa, any.'),
  M(F2, 'ing_someany', 'There is a armchair.', 'There is an armchair.', 'armchair empieza por vocal.', 'Delante de vocal, an.'),
  M(F2, 'ing_someany', 'Are there any bathroom?', 'Are there any bathrooms?', 'Con are there, ¿uno o varios?', 'Are there any… va con plural: bathrooms.'),
  M(F2, 'ing_continuous', 'She playing the guitar.', 'She is playing the guitar.', 'Falta una palabra.', 'Hace falta am, is o are: She is playing.'),
  M(F2, 'ing_continuous', 'They is watching TV.', 'They are watching TV.', 'Mira quién lo hace.', 'They → are.'),
  M(F2, 'ing_forma_ing', 'He is runing in the park.', 'He is running in the park.', 'Mira cómo se escribe el verbo con -ing.', 'run → running: se dobla la n.'),
  M(F2, 'ing_forma_ing', 'We are makeing a video.', 'We are making a video.', 'Mira cómo se escribe el verbo con -ing.', 'make → making: se quita la -e.'),
  M(F2, 'ing_continuous', 'You are playing football?', 'Are you playing football?', 'Es una pregunta: ¿qué va primero?', 'En la pregunta, are va delante.'),
  M(F2, 'ing_simple_cont', 'I am going to school every day.', 'I go to school every day.', 'every day: ¿pasa ahora o siempre?', 'every day → Present Simple: I go.', ['Every day I go to school']),
  M(F2, 'ing_simple_cont', 'Look! He eats my cake!', 'Look! He is eating my cake!', 'Look!: ¿pasa ahora o siempre?', 'Look! → Present Continuous: He is eating.', ['He is eating my cake']),
  T(F2, 'ing_thereis', 'Hay una nevera en la cocina.', 'There is a fridge in the kitchen.', 'Una sola cosa: There is.', 'There is a fridge in the kitchen.', ['In the kitchen there is a fridge']),
  T(F2, 'ing_thereis', 'Hay tres dormitorios.', 'There are three bedrooms.', 'Varios: There are.', 'There are three bedrooms.', ['There are 3 bedrooms']),
  T(F2, 'ing_someany', 'No hay cortinas.', 'There aren’t any curtains.', 'Varias y en negativa: There aren’t any…', 'There aren’t any curtains.', ['There are no curtains']),
  T(F2, 'ing_thereis', '¿Hay un museo?', 'Is there a museum?', 'En la pregunta, is va delante.', 'Is there a museum?'),
  T(F2, 'ing_continuous', 'Estoy escuchando música.', 'I am listening to music.', 'I am + verbo con -ing. Y no te dejes to.', 'I am listening to music (listen to).'),
  T(F2, 'ing_continuous', 'Ella no está durmiendo.', 'She isn’t sleeping.', 'She + isn’t + -ing.', 'She isn’t sleeping.'),
  T(F2, 'ing_continuous', '¿Qué estás haciendo?', 'What are you doing?', 'What + are + you + verbo do con -ing.', 'What are you doing?'),
  T(F2, 'ing_simple_cont', 'Mi padre está cocinando ahora.', 'My father is cooking now.', 'ahora: Present Continuous.', 'now → is cooking.', ['Now my father is cooking', 'My dad is cooking now', 'My father is now cooking']),
  T(F2, 'ing_simple_cont', 'Ellos van al parque los sábados.', 'They go to the park on Saturdays.', 'los sábados: una costumbre.', 'on Saturdays → Present Simple: They go.', ['On Saturdays they go to the park']),
]

// ===================== corrige tus apuntes =====================
/** [lo que pone, cómo es, por qué o qué significa] */
export interface HojaApuntes { id: string; titulo: string; errores: [string, string, string][] }
export const APUNTES: HojaApuntes[] = [
  { id: 'simple1', titulo: 'Present Simple (la primera hoja)', errores: [
    ['We plays · You plays · Thay plays', 'We play · You play · They play', 'La -s es solo para he, she, it. Con we, you, they va sin -s. Y se escribe They, con e.'],
    ['He plas · She plas · It plas', 'He plays · She plays · It plays', 'play + s = plays: la y no se quita.'],
    ['Verbos que acaban en Y → -IES', 'consonante + y → -ies (try → tries)', 'Si delante de la y hay una vocal, solo se añade -s: play → plays.'],
    ['Sujet', 'Subject', 'Es el sujeto, en inglés.'],
  ] },
  { id: 'simple2', titulo: 'Negativa, preguntas y adverbios de frecuencia', errores: [
    ['He dosen’t eat', 'He doesn’t eat', 'does + n’t = doesn’t: primero la o y luego la e. Está así en he, she e it.'],
    ['Gramar advers of frequency', 'Grammar: adverbs of frequency', 'Grammar con dos emes; adverbs, con b.'],
  ] },
  { id: 'continuous', titulo: 'Present Continuous (las dos hojas)', errores: [
    ['She isent playing', 'She isn’t playing', 'is + n’t = isn’t: el apóstrofo va en el sitio de la o de not.'],
    ['am + n’t', 'I’m not', 'Con am no existe la forma con n’t: siempre I’m not. Con is y are, sí: isn’t, aren’t.'],
    ['Present Continious', 'Present Continuous', 'Acaba en -uous.'],
    ['Are you playing', 'Are you playing?', 'Es una pregunta: lleva el signo ? al final.'],
  ] },
  { id: 'casa', titulo: 'The home', errores: [
    ['sink → hundir', 'sink → fregadero, lavabo', 'sink también es el verbo hundir, pero en la lista de la casa es el fregadero.'],
    ['cooker → estufa', 'cooker → cocina (el aparato de guisar)', 'La habitación es kitchen; el aparato, cooker.'],
    ['toilet → baño', 'toilet → váter, aseo', 'El cuarto de baño entero es bathroom.'],
    ['kichen', 'kitchen', 'Lleva una t antes de ch.'],
    ['living rom', 'living room', 'room, con dos oes.'],
    ['armcharir', 'armchair', 'arm (brazo) + chair (silla): la silla con brazos.'],
    ['chairs → silla', 'chair → silla', 'chairs, con -s, son sillas.'],
  ] },
  { id: 'hay', titulo: 'There is / There are', errores: [
    ['Are there any bathroom', 'Are there any bathrooms?', 'Con are there, el nombre va en plural. Y es una pregunta: lleva ?'],
    ['Articles and quentions', 'Articles and quantifiers', 'Los quantifiers son los que dicen cantidad: some, any…'],
  ] },
  { id: 'ciudad', titulo: 'Places around town', errores: [
    ['Palace around town', 'Places around town', 'places = lugares; palace es un palacio.'],
    ['bakery → banquería', 'bakery → panadería', 'bake es hornear: la bakery es donde se hace el pan.'],
    ['amusemet park', 'amusement park', 'Falta la n: amuse-ment.'],
    ['musium', 'museum', 'Se escribe museum, como museo.'],
    ['departament store', 'department store', 'En inglés, sin la a del medio: depart-ment.'],
    ['El número 6 está en blanco', 'Míralo en tu libro y complétalo', 'Está entre butcher’s y café.'],
  ] },
  { id: 'rutinas', titulo: 'Routines y Vocabulary', errores: [
    ['Wash the disher', 'Wash the dishes', 'dish (plato) → dishes (platos).'],
    ['Lisend to music', 'Listen to music', 'Se escribe listen; la t no suena. Y siempre con to.'],
    ['Play computer game', 'Play computer games', 'games, en plural.'],
    ['Do homework / study with friends → estudiar con los amigos', 'do homework = hacer los deberes · study with friends = estudiar con los amigos', 'Son dos cosas distintas.'],
  ] },
  { id: 'describir', titulo: 'Adjectives of description', errores: [
    ['Medium → / Height →', 'medium height = de estatura media', 'Van juntas: es una sola expresión.'],
    ['Good → / Looking →', 'good-looking = atractivo/a', 'Van juntas y con guion.'],
    ['Middle → / Aged → joven mediana edad', 'middle-aged = de mediana edad', 'Van juntas y con guion. No es joven: es entre joven y viejo.'],
  ] },
  { id: 'tiempo', titulo: 'The weather', errores: [
    ['fod → niebla', 'fog → niebla', 'Con g: fog, y con niebla es foggy.'],
    ['stom → tormenta', 'storm → tormenta', 'Falta la r.'],
    ['wet → lluvioso', 'wet → mojado, húmedo', 'lluvioso es rainy.'],
    ['foggy → niebla brumosa', 'foggy → con niebla', 'fog es la niebla; foggy, cuando hay niebla.'],
  ] },
  { id: 'espanol', titulo: 'Y algunas faltas en español', errores: [
    ['recojer la habitación', 'recoger la habitación', 'recoger, con g, como coger.'],
    ['banko', 'banco', 'Con c.'],
    ['parque de atraciones', 'parque de atracciones', 'Con dos ces: a-trac-cio-nes.'],
    ['stación de tren', 'estación de tren', 'En español empieza por es-; en inglés, station.'],
    ['garage', 'garaje', 'En español, con j; en inglés, garage.'],
    ['osuro/a', 'oscuro/a', 'Falta la c.'],
  ] },
]
