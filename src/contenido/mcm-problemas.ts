// Problemas de mcm y MCD. Los 10-14 son los de su hoja de recuperación, tal cual;
// los demás son del mismo tipo. Todas las respuestas se comprueban en tests/mcm.test.ts.

export interface Pregunta { texto: string; respuesta: number; unidad: string }
export interface ProblemaMcm {
  id: string
  origen: 'hoja' | 'nuevo'
  texto: string
  tipo: 'mcm' | 'mcd'
  nums: number[]
  /** qué es el mcm o el MCD en este problema */
  significa: string
  preguntas: Pregunta[]
  /** por qué es de mcm o de MCD (se enseña si se equivoca) */
  pista: string
}

export const PROBLEMAS_MCM: ProblemaMcm[] = [
  {
    id: 'hoja-10', origen: 'hoja', tipo: 'mcm', nums: [3, 12, 18],
    texto: 'Tres aviones de línea regular salen del aeropuerto cada 3 días, cada 12 días y cada 18 días. ¿Cada cuántos días saldrán los tres aviones a la vez?',
    significa: 'días hasta que vuelven a coincidir',
    preguntas: [{ texto: '¿Cada cuántos días saldrán a la vez?', respuesta: 36, unidad: 'días' }],
    pista: 'Buscamos cuándo vuelven a coincidir: tiene que ser un múltiplo de 3, de 12 y de 18 a la vez, y el más pequeño. Eso es el mcm.',
  },
  {
    id: 'hoja-11', origen: 'hoja', tipo: 'mcd', nums: [82, 44],
    texto: 'Queremos cubrir el suelo de una habitación rectangular de 82 dm de largo por 44 dm de anchura con baldosas cuadradas tan grandes como sea posible. Calcula el lado de cada baldosa y su superficie.',
    significa: 'lado de la baldosa en dm',
    preguntas: [
      { texto: '¿Cuánto mide el lado de cada baldosa?', respuesta: 2, unidad: 'dm' },
      { texto: '¿Cuál es su superficie? (lado · lado)', respuesta: 4, unidad: 'dm²' },
    ],
    pista: 'El lado de la baldosa tiene que caber justo en 82 y en 44 (dividirlos), y lo más grande posible. Eso es el MCD.',
  },
  {
    id: 'hoja-12', origen: 'hoja', tipo: 'mcd', nums: [180, 240, 360],
    texto: 'Se desean repartir 180 libros, 240 juguetes y 360 chocolatinas entre un cierto número de niños, de tal modo que cada uno reciba un número exacto de cada uno de esos elementos. ¿Cuál es el mayor número de niños que puede beneficiarse así y qué cantidad recibe cada uno?',
    significa: 'número de niños',
    preguntas: [
      { texto: '¿Cuántos niños como máximo?', respuesta: 60, unidad: 'niños' },
      { texto: '¿Cuántos libros recibe cada uno?', respuesta: 3, unidad: 'libros' },
      { texto: '¿Cuántos juguetes recibe cada uno?', respuesta: 4, unidad: 'juguetes' },
      { texto: '¿Cuántas chocolatinas recibe cada uno?', respuesta: 6, unidad: 'chocolatinas' },
    ],
    pista: 'Repartimos en partes iguales sin que sobre nada y buscamos el mayor número posible: un divisor de 180, de 240 y de 360, el más grande. Eso es el MCD.',
  },
  {
    id: 'hoja-13', origen: 'hoja', tipo: 'mcd', nums: [1830, 1170],
    texto: 'Se desean acondicionar 1.830 latas de aceite y 1.170 latas de vinagre en un cierto número de cajones que contengan el mismo número de latas, sin que sobre ninguna y sin mezclar las latas. ¿Cuál será el mayor número posible de latas que puedan ponerse en cada cajón?',
    significa: 'latas en cada cajón',
    preguntas: [{ texto: '¿Cuántas latas en cada cajón como máximo?', respuesta: 30, unidad: 'latas' }],
    pista: 'Cajones iguales, sin que sobre ninguna lata y lo más llenos posible: un divisor de 1.830 y de 1.170, el mayor. Eso es el MCD.',
  },
  {
    id: 'hoja-14', origen: 'hoja', tipo: 'mcd', nums: [720, 240, 360, 480],
    texto: 'David, el jardinero, desea colocar 720 plantas de violetas, 240 de pensamientos, 360 de jacintos y 480 de claveles en el menor número posible de maceteros que contengan el mismo número de plantas, sin mezclar las mismas. ¿Qué cantidad de plantas debe contener cada macetero y cuántos hay?',
    significa: 'plantas en cada macetero',
    preguntas: [
      { texto: '¿Cuántas plantas en cada macetero?', respuesta: 120, unidad: 'plantas' },
      { texto: '¿Cuántos maceteros hay en total?', respuesta: 15, unidad: 'maceteros' },
    ],
    pista: 'Para usar el menor número de maceteros, cada uno tiene que llevar el mayor número de plantas posible, y ese número tiene que dividir a 720, 240, 360 y 480. Eso es el MCD. Luego, maceteros = plantas de cada tipo entre las de cada macetero, y se suman.',
  },
  {
    id: 'n-piscina', origen: 'nuevo', tipo: 'mcm', nums: [4, 6],
    texto: 'Lucía va a la piscina cada 4 días y su primo Pablo cada 6 días. Hoy han coincidido. ¿Dentro de cuántos días volverán a coincidir?',
    significa: 'días hasta que vuelven a coincidir',
    preguntas: [{ texto: '¿Dentro de cuántos días?', respuesta: 12, unidad: 'días' }],
    pista: 'Volver a coincidir es encontrar el primer número que está en la «tabla» del 4 y en la del 6: el mcm.',
  },
  {
    id: 'n-cuerdas', origen: 'nuevo', tipo: 'mcd', nums: [48, 72],
    texto: 'Tenemos dos cuerdas de 48 m y 72 m. Queremos cortarlas en trozos iguales, lo más largos posible y sin que sobre nada. ¿Cuánto medirá cada trozo? ¿Cuántos trozos saldrán en total?',
    significa: 'metros de cada trozo',
    preguntas: [
      { texto: '¿Cuánto mide cada trozo?', respuesta: 24, unidad: 'm' },
      { texto: '¿Cuántos trozos salen en total?', respuesta: 5, unidad: 'trozos' },
    ],
    pista: 'Cortar en trozos iguales sin que sobre es dividir 48 y 72 exacto, y lo más largos posible es el mayor: el MCD.',
  },
  {
    id: 'n-semaforos', origen: 'nuevo', tipo: 'mcm', nums: [40, 60],
    texto: 'Un semáforo se pone en verde cada 40 segundos y otro cada 60 segundos. Acaban de ponerse en verde a la vez. ¿Cuántos segundos pasarán hasta que vuelvan a coincidir?',
    significa: 'segundos hasta que coinciden',
    preguntas: [{ texto: '¿Cuántos segundos?', respuesta: 120, unidad: 'segundos' }],
    pista: 'Coincidir otra vez es un múltiplo de 40 y de 60, el más pequeño: el mcm.',
  },
  {
    id: 'n-fruta', origen: 'nuevo', tipo: 'mcd', nums: [36, 60],
    texto: 'En una frutería tienen 36 naranjas y 60 manzanas. Quieren hacer bolsas con el mismo número de piezas, lo más grandes posible, sin mezclar frutas y sin que sobre ninguna. ¿Cuántas piezas llevará cada bolsa? ¿Cuántas bolsas harán?',
    significa: 'piezas en cada bolsa',
    preguntas: [
      { texto: '¿Cuántas piezas en cada bolsa?', respuesta: 12, unidad: 'piezas' },
      { texto: '¿Cuántas bolsas en total?', respuesta: 8, unidad: 'bolsas' },
    ],
    pista: 'Bolsas iguales sin que sobre: un divisor de 36 y de 60; lo más grandes posible: el mayor. Es el MCD.',
  },
  {
    id: 'n-faros', origen: 'nuevo', tipo: 'mcm', nums: [8, 12, 20],
    texto: 'Tres faros se encienden cada 8, 12 y 20 segundos. Si se acaban de encender a la vez, ¿cuántos segundos tardarán en volver a encenderse juntos?',
    significa: 'segundos hasta que se encienden juntos',
    preguntas: [{ texto: '¿Cuántos segundos?', respuesta: 120, unidad: 'segundos' }],
    pista: 'Volver a encenderse juntos: un múltiplo de 8, de 12 y de 20, el más pequeño. Es el mcm.',
  },
  {
    id: 'n-suelo', origen: 'nuevo', tipo: 'mcd', nums: [120, 90],
    texto: 'Queremos cubrir un suelo de 120 cm por 90 cm con baldosas cuadradas lo más grandes posible, sin cortar ninguna. ¿Cuánto medirá el lado de cada baldosa? ¿Cuántas baldosas harán falta?',
    significa: 'lado de la baldosa en cm',
    preguntas: [
      { texto: '¿Cuánto mide el lado de cada baldosa?', respuesta: 30, unidad: 'cm' },
      { texto: '¿Cuántas baldosas hacen falta? (las que caben a lo largo por las que caben a lo ancho)', respuesta: 12, unidad: 'baldosas' },
    ],
    pista: 'El lado tiene que caber justo en 120 y en 90, y ser lo más grande posible: el MCD.',
  },
  {
    id: 'n-canicas', origen: 'nuevo', tipo: 'mcm', nums: [6, 8, 10],
    texto: '¿Cuál es el menor número de canicas que se puede repartir en grupos de 6, en grupos de 8 o en grupos de 10 sin que sobre ninguna?',
    significa: 'canicas',
    preguntas: [{ texto: '¿Cuántas canicas como mínimo?', respuesta: 120, unidad: 'canicas' }],
    pista: 'Tiene que poder dividirse entre 6, entre 8 y entre 10: es un múltiplo de los tres, y el menor. Es el mcm.',
  },
  {
    id: 'n-autobuses', origen: 'nuevo', tipo: 'mcm', nums: [15, 20],
    texto: 'Un autobús pasa por la parada cada 15 minutos y otro cada 20 minutos. A las nueve de la mañana pasan los dos a la vez. ¿Cuántos minutos después volverán a coincidir?',
    significa: 'minutos hasta que coinciden',
    preguntas: [{ texto: '¿Cuántos minutos después?', respuesta: 60, unidad: 'minutos' }],
    pista: 'Coincidir otra vez es un múltiplo de 15 y de 20, el más pequeño: el mcm.',
  },
]
