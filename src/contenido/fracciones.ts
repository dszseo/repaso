// Fracciones (recuperación de la 1.ª evaluación). Las 15 operaciones de su hoja (10 a 24) tal cual,
// las dos de su cuaderno (f y 57 a) y otras del mismo tipo con números más pequeños; los 3 problemas
// de su hoja y otros parecidos. Todo comprobado en tests/fracciones.test.ts.
// Escritura: «/» es la raya de fracción y «:» dividir (lib/fracciones.ts).
import type { Fr } from '../lib/fracciones'

export interface CombinadaFr { id: string; origen: 'hoja' | 'como-hoja' | 'apuntes' | 'nuevo'; expr: string }

export const COMBINADAS_FR: CombinadaFr[] = [
  { id: 'hoja-10', origen: 'hoja', expr: '(2/3+1/5−1/7)·1/3·1/5' },
  { id: 'hoja-11', origen: 'hoja', expr: '3/4(2/5+1/7)+2/7(4/3+9/8)' },
  { id: 'hoja-12', origen: 'hoja', expr: '(2/7+2/7)·3/4+1/5' },
  { id: 'hoja-13', origen: 'hoja', expr: '(7/8+3/4)·(1/3+2/7)+3/4' },
  { id: 'hoja-14', origen: 'hoja', expr: '(−2/3)·(8/−5)+(−3/4·4/3)' },
  { id: 'hoja-15', origen: 'hoja', expr: '3/5·8/4·3/9·[2/5+1/7]' },
  { id: 'hoja-16', origen: 'hoja', expr: '2/7·[(3/4+2/7):(1/9−2/5)]' },
  { id: 'hoja-17', origen: 'hoja', expr: '(7/4+2/7−1/5):(2/4+1/9−1/10)' },
  { id: 'hoja-18', origen: 'hoja', expr: '(3/9:4/3)−(2/7:3/9)+2/5' },
  { id: 'hoja-19', origen: 'hoja', expr: '[(3+5/9):(3/7−5)]+2/7' },
  { id: 'hoja-20', origen: 'hoja', expr: '[(4/9+8/3):(4/5−1/7)]:3/8' },
  { id: 'hoja-21', origen: 'hoja', expr: '(3+4/5)·(1/2:3/2)' },
  { id: 'hoja-22', origen: 'hoja', expr: '[(1/5+1/7+3/8)−1/7]:(2/3+1/4)' },
  { id: 'hoja-23', origen: 'hoja', expr: '[(1/5:2/3)·2/7]:(2/9−1/5)' },
  { id: 'hoja-24', origen: 'hoja', expr: '(1/2−5/3):3−4/3·5/6' },
  // parecidas a las de la hoja (28/12): m-10 como la 10, m-11 como la 11…
  { id: 'm-10', origen: 'como-hoja', expr: '(1/2+1/3−1/6)·3/4·1/5' },
  { id: 'm-11', origen: 'como-hoja', expr: '2/5(1/2+1/3)+1/4(2/3+5/6)' },
  { id: 'm-12', origen: 'como-hoja', expr: '(3/8+3/8)·2/3+1/6' },
  { id: 'm-13', origen: 'como-hoja', expr: '(5/6+2/3)·(1/2+1/4)+3/8' },
  { id: 'm-14', origen: 'como-hoja', expr: '(−3/5)·(10/−9)+(−2/3·5/4)' },
  { id: 'm-15', origen: 'como-hoja', expr: '2/3·6/5·5/8·[1/4+2/3]' },
  { id: 'm-16', origen: 'como-hoja', expr: '3/4·[(1/2+2/3):(1/4−5/6)]' },
  { id: 'm-17', origen: 'como-hoja', expr: '(5/4+1/2−1/3):(3/4+1/6−1/2)' },
  { id: 'm-18', origen: 'como-hoja', expr: '(2/9:4/3)−(1/4:3/8)+5/6' },
  { id: 'm-19', origen: 'como-hoja', expr: '[(2+3/4):(1/4−3)]+2/5' },
  { id: 'm-20', origen: 'como-hoja', expr: '[(5/6+3/4):(2/3−1/4)]:2/5' },
  { id: 'm-21', origen: 'como-hoja', expr: '(2+2/5)·(3/4:9/8)' },
  { id: 'm-22', origen: 'como-hoja', expr: '[(1/3+1/4+5/6)−2/3]:(1/2+3/8)' },
  { id: 'm-23', origen: 'como-hoja', expr: '[(2/5:4/3)·5/6]:(3/4−1/2)' },
  { id: 'm-24', origen: 'como-hoja', expr: '(1/4−5/6):2−3/5·10/9' },
  // de su cuaderno
  { id: 'cuaderno-f', origen: 'apuntes', expr: '2:8/5−16/3:4' },
  { id: 'cuaderno-57a', origen: 'apuntes', expr: '3/4−1/4·(3/5−1/10)' },
  // nuevas, del mismo tipo que las de la hoja
  { id: 'f-01', origen: 'nuevo', expr: '(1/2+1/3−1/4)·2/5' },
  { id: 'f-02', origen: 'nuevo', expr: '2/3(1/4+1/2)+1/5(5/2+1/2)' },
  { id: 'f-03', origen: 'nuevo', expr: '(3/5+1/5)·5/8+1/4' },
  { id: 'f-04', origen: 'nuevo', expr: '(1/2+1/4):(1/3+1/6)+1/2' },
  { id: 'f-05', origen: 'nuevo', expr: '(−3/4)·(2/−3)+(−1/2·4/5)' },
  { id: 'f-06', origen: 'nuevo', expr: '2/3·3/4·[1/2+1/3]' },
  { id: 'f-07', origen: 'nuevo', expr: '3/5·[(1/2+1/3):(1/2−1/3)]' },
  { id: 'f-08', origen: 'nuevo', expr: '(5/6−1/3+1/2):(1/4+1/2)' },
  { id: 'f-09', origen: 'nuevo', expr: '(1/2:3/4)−(1/3:2/3)+1/6' },
  { id: 'f-10', origen: 'nuevo', expr: '[(2+1/3):(1/2−2)]+1/3' },
  { id: 'f-11', origen: 'nuevo', expr: '[(1/3+2/3):(3/4−1/2)]:2/5' },
  { id: 'f-12', origen: 'nuevo', expr: '(2+1/2)·(1/5:3/10)' },
  { id: 'f-13', origen: 'nuevo', expr: '[(1/2+1/4+1/8)−1/4]:(1/2+1/8)' },
  { id: 'f-14', origen: 'nuevo', expr: '[(1/3:1/2)·3/4]:(1/2−1/3)' },
  { id: 'f-15', origen: 'nuevo', expr: '(1/3−3/4):2−1/2·1/3' },
  { id: 'f-16', origen: 'nuevo', expr: '3/4−1/2:(2/3+1/6)' },
]

/** Sumas y restas sueltas (común denominador). Las de «hoja» y «apuntes» salen de dentro de sus operaciones. */
export const SUMAS_FR: { expr: string; origen: 'hoja' | 'apuntes' | 'nuevo' }[] = [
  { expr: '4/5−4/3', origen: 'apuntes' },
  { expr: '3/5−1/10', origen: 'apuntes' },
  { expr: '3/4−1/8', origen: 'apuntes' },
  { expr: '2/7+2/7', origen: 'hoja' },
  { expr: '1/3+2/7', origen: 'hoja' },
  { expr: '7/8+3/4', origen: 'hoja' },
  { expr: '2/5+1/7', origen: 'hoja' },
  { expr: '4/3+9/8', origen: 'hoja' },
  { expr: '3+5/9', origen: 'hoja' },
  { expr: '3/7−5', origen: 'hoja' },
  { expr: '2/9−1/5', origen: 'hoja' },
  { expr: '1/5+1/7+3/8', origen: 'hoja' },
  { expr: '2/3+1/4', origen: 'nuevo' },
  { expr: '1/2+1/3+1/4', origen: 'nuevo' },
  { expr: '5/6−1/4', origen: 'nuevo' },
  { expr: '3/10+1/6', origen: 'nuevo' },
  { expr: '3/4+2/7', origen: 'nuevo' },
  { expr: '5/8+1/6', origen: 'nuevo' },
  { expr: '2−3/4', origen: 'nuevo' },
  { expr: '5/6−1/3+1/2', origen: 'nuevo' },
]

/** Multiplicar y dividir sueltas. */
export const PRODUCTOS_FR: { expr: string; origen: 'hoja' | 'apuntes' | 'nuevo' }[] = [
  { expr: '2:8/5', origen: 'apuntes' },
  { expr: '16/3:4', origen: 'apuntes' },
  { expr: '1/2:3/2', origen: 'hoja' },
  { expr: '3/9:4/3', origen: 'hoja' },
  { expr: '2/7:3/9', origen: 'hoja' },
  { expr: '1/5:2/3', origen: 'hoja' },
  { expr: '(−2/3)·(8/−5)', origen: 'hoja' },
  { expr: '−3/4·4/3', origen: 'hoja' },
  { expr: '4/3·5/6', origen: 'hoja' },
  { expr: '3/4·2/5', origen: 'nuevo' },
  { expr: '3/5·8/4', origen: 'nuevo' },
  { expr: '2/3:4/5', origen: 'nuevo' },
  { expr: '5/6·3/10', origen: 'nuevo' },
  { expr: '3·2/9', origen: 'nuevo' },
  { expr: '3/4:3', origen: 'nuevo' },
  { expr: '(−1/2):3/4', origen: 'nuevo' },
  { expr: '7/10·5/14', origen: 'nuevo' },
  { expr: '4:2/3', origen: 'nuevo' },
]

// ---------- problemas ----------
export interface PasoProblemaFr {
  pregunta: string
  /** la cuenta buena, escrita como las operaciones (con «/» para las fracciones) */
  cuenta: string
  /** cuentas que no sirven, para elegir */
  otras: string[]
  unidad: string
}
export interface ProblemaFr {
  id: string
  origen: 'hoja' | 'nuevo'
  texto: string
  datos: string[]
  pasos: PasoProblemaFr[]
  soluciones: { texto: string; respuesta: Fr; unidad: string }[]
}

const f = (n: number, d = 1): Fr => ({ n, d })

export const PROBLEMAS_FR: ProblemaFr[] = [
  {
    id: 'hoja-pf1', origen: 'hoja',
    texto: 'Una modista ha comprado un metro y medio de tela roja y tres cuartos de metro de tela azul. ¿Cuántos metros de tela se ha llevado?',
    datos: ['Roja: un metro y medio = 1 + 1/2 = 3/2 m', 'Azul: tres cuartos = 3/4 m'],
    pasos: [{ pregunta: '¿Cuántos metros se lleva entre las dos telas?', cuenta: '3/2+3/4', otras: ['3/2−3/4', '3/2·3/4'], unidad: 'm' }],
    soluciones: [{ texto: '¿Cuántos metros de tela se ha llevado?', respuesta: f(9, 4), unidad: 'm' }],
  },
  {
    id: 'hoja-pf2', origen: 'hoja',
    texto: 'Se ha volcado una caja con 30 docenas de huevos y se han roto 3/8 partes. ¿Cuántos huevos quedan?',
    datos: ['30 docenas (1 docena = 12)', 'Rotos: 3/8 de los huevos'],
    pasos: [
      { pregunta: '¿Cuántos huevos había en la caja?', cuenta: '30·12', otras: ['30+12', '30:12'], unidad: 'huevos' },
      { pregunta: '¿Cuántos se han roto? (3/8 de 360)', cuenta: '360:8·3', otras: ['360:3·8', '360·8:3'], unidad: 'huevos' },
      { pregunta: '¿Cuántos quedan?', cuenta: '360−135', otras: ['360+135', '135−3'], unidad: 'huevos' },
    ],
    soluciones: [{ texto: '¿Cuántos huevos quedan?', respuesta: f(225), unidad: 'huevos' }],
  },
  {
    id: 'hoja-pf3', origen: 'hoja',
    texto: 'Los 140 alumnos de 3.º y 4.º de ESO se distribuyen para realizar diferentes actividades: 1/7 está en plástica; 1/4, en teatro, y 2/5, en competiciones deportivas. El resto está en la sala de ordenadores. Calcula cuántos alumnos están en cada actividad y qué fracción del alumnado está en la sala de ordenadores.',
    datos: ['Total: 140 alumnos', 'Plástica: 1/7', 'Teatro: 1/4', 'Deportes: 2/5', 'Ordenadores: el resto'],
    pasos: [
      { pregunta: '¿Cuántos están en plástica? (1/7 de 140)', cuenta: '140:7·1', otras: ['140·7', '140−7'], unidad: 'alumnos' },
      { pregunta: '¿Cuántos en teatro? (1/4 de 140)', cuenta: '140:4·1', otras: ['140·4', '140−4'], unidad: 'alumnos' },
      { pregunta: '¿Cuántos en deportes? (2/5 de 140)', cuenta: '140:5·2', otras: ['140:2·5', '140·5:2'], unidad: 'alumnos' },
      { pregunta: '¿Cuántos quedan para los ordenadores?', cuenta: '140−20−35−56', otras: ['20+35+56', '140−20+35+56'], unidad: 'alumnos' },
      { pregunta: '¿Qué fracción está en los ordenadores? (todo, 1, menos lo de las otras tres)', cuenta: '1−(1/7+1/4+2/5)', otras: ['1/7+1/4+2/5', '1−1/7−1/4'], unidad: 'del alumnado' },
    ],
    soluciones: [
      { texto: 'Plástica', respuesta: f(20), unidad: 'alumnos' },
      { texto: 'Teatro', respuesta: f(35), unidad: 'alumnos' },
      { texto: 'Deportes', respuesta: f(56), unidad: 'alumnos' },
      { texto: 'Ordenadores', respuesta: f(29), unidad: 'alumnos' },
      { texto: 'Fracción en los ordenadores', respuesta: f(29, 140), unidad: '' },
    ],
  },
  {
    id: 'pf-01', origen: 'nuevo',
    texto: 'Lucía tiene una botella con 3/4 de litro de agua y otra con medio litro. ¿Cuánta agua tiene en total?',
    datos: ['Una botella: 3/4 l', 'Otra: medio litro = 1/2 l'],
    pasos: [{ pregunta: '¿Cuánta agua hay entre las dos?', cuenta: '3/4+1/2', otras: ['3/4−1/2', '3/4·1/2'], unidad: 'l' }],
    soluciones: [{ texto: '¿Cuánta agua tiene?', respuesta: f(5, 4), unidad: 'l' }],
  },
  {
    id: 'pf-02', origen: 'nuevo',
    texto: 'En una clase de 28 alumnos, 3/7 van al instituto en autobús. ¿Cuántos van en autobús? ¿Cuántos no?',
    datos: ['Total: 28 alumnos', 'En autobús: 3/7'],
    pasos: [
      { pregunta: '¿Cuántos van en autobús? (3/7 de 28)', cuenta: '28:7·3', otras: ['28:3·7', '28·7:3'], unidad: 'alumnos' },
      { pregunta: '¿Cuántos no van en autobús?', cuenta: '28−12', otras: ['28+12', '12−3'], unidad: 'alumnos' },
    ],
    soluciones: [
      { texto: 'En autobús', respuesta: f(12), unidad: 'alumnos' },
      { texto: 'No van en autobús', respuesta: f(16), unidad: 'alumnos' },
    ],
  },
  {
    id: 'pf-03', origen: 'nuevo',
    texto: 'Un depósito de 600 litros está lleno hasta los 2/5. ¿Cuántos litros tiene? ¿Cuántos faltan para llenarlo?',
    datos: ['Capacidad: 600 l', 'Lleno: 2/5'],
    pasos: [
      { pregunta: '¿Cuántos litros tiene? (2/5 de 600)', cuenta: '600:5·2', otras: ['600:2·5', '600−5−2'], unidad: 'l' },
      { pregunta: '¿Cuántos faltan para llenarlo?', cuenta: '600−240', otras: ['600+240', '240−2'], unidad: 'l' },
    ],
    soluciones: [
      { texto: 'Litros que tiene', respuesta: f(240), unidad: 'l' },
      { texto: 'Litros que faltan', respuesta: f(360), unidad: 'l' },
    ],
  },
  {
    id: 'pf-04', origen: 'nuevo',
    texto: 'Marta lee 1/3 de un libro el lunes y 2/5 el martes. ¿Qué fracción del libro ha leído? ¿Qué fracción le queda por leer?',
    datos: ['Lunes: 1/3', 'Martes: 2/5', 'El libro entero: 1'],
    pasos: [
      { pregunta: '¿Qué fracción ha leído entre los dos días?', cuenta: '1/3+2/5', otras: ['1/3·2/5', '2/5−1/3'], unidad: 'del libro' },
      { pregunta: '¿Qué fracción le queda? (todo, 1, menos lo leído)', cuenta: '1−11/15', otras: ['11/15−1', '1+11/15'], unidad: 'del libro' },
    ],
    soluciones: [
      { texto: 'Leído', respuesta: f(11, 15), unidad: 'del libro' },
      { texto: 'Le queda', respuesta: f(4, 15), unidad: 'del libro' },
    ],
  },
  {
    id: 'pf-05', origen: 'nuevo',
    texto: 'De una pizza, Juan se come 3/8 y Ana 1/4. ¿Qué fracción de la pizza se comen entre los dos? ¿Qué fracción sobra?',
    datos: ['Juan: 3/8', 'Ana: 1/4', 'La pizza entera: 1'],
    pasos: [
      { pregunta: '¿Cuánto se comen entre los dos?', cuenta: '3/8+1/4', otras: ['3/8−1/4', '3/8·1/4'], unidad: 'de la pizza' },
      { pregunta: '¿Cuánto sobra? (toda, 1, menos lo que se comen)', cuenta: '1−5/8', otras: ['5/8−1', '1+5/8'], unidad: 'de la pizza' },
    ],
    soluciones: [
      { texto: 'Se comen', respuesta: f(5, 8), unidad: 'de la pizza' },
      { texto: 'Sobra', respuesta: f(3, 8), unidad: 'de la pizza' },
    ],
  },
  {
    id: 'pf-06', origen: 'nuevo',
    texto: 'Pablo tiene 90 € y se gasta 2/3 en ropa. ¿Cuánto se gasta? ¿Cuánto le queda?',
    datos: ['Tiene: 90 €', 'Gasta: 2/3'],
    pasos: [
      { pregunta: '¿Cuánto se gasta? (2/3 de 90)', cuenta: '90:3·2', otras: ['90:2·3', '90−3−2'], unidad: '€' },
      { pregunta: '¿Cuánto le queda?', cuenta: '90−60', otras: ['90+60', '60−2'], unidad: '€' },
    ],
    soluciones: [
      { texto: 'Se gasta', respuesta: f(60), unidad: '€' },
      { texto: 'Le queda', respuesta: f(30), unidad: '€' },
    ],
  },
  {
    id: 'pf-07', origen: 'nuevo',
    texto: 'En un campamento hay 120 niños: 1/4 juega al fútbol, 1/3 al baloncesto y el resto hace natación. ¿Cuántos niños hay en cada actividad? ¿Qué fracción hace natación?',
    datos: ['Total: 120 niños', 'Fútbol: 1/4', 'Baloncesto: 1/3', 'Natación: el resto'],
    pasos: [
      { pregunta: '¿Cuántos juegan al fútbol? (1/4 de 120)', cuenta: '120:4·1', otras: ['120·4', '120−4'], unidad: 'niños' },
      { pregunta: '¿Cuántos al baloncesto? (1/3 de 120)', cuenta: '120:3·1', otras: ['120·3', '120−3'], unidad: 'niños' },
      { pregunta: '¿Cuántos hacen natación?', cuenta: '120−30−40', otras: ['30+40', '120−30+40'], unidad: 'niños' },
      { pregunta: '¿Qué fracción hace natación? (todo, 1, menos fútbol y baloncesto)', cuenta: '1−(1/4+1/3)', otras: ['1/4+1/3', '1/4·1/3'], unidad: 'de los niños' },
    ],
    soluciones: [
      { texto: 'Fútbol', respuesta: f(30), unidad: 'niños' },
      { texto: 'Baloncesto', respuesta: f(40), unidad: 'niños' },
      { texto: 'Natación', respuesta: f(50), unidad: 'niños' },
      { texto: 'Fracción en natación', respuesta: f(5, 12), unidad: '' },
    ],
  },
  {
    id: 'pf-08', origen: 'nuevo',
    texto: 'Tenemos 3/4 de kilo de queso y lo partimos en 3 trozos iguales. ¿Cuánto pesa cada trozo?',
    datos: ['Queso: 3/4 kg', 'Trozos iguales: 3'],
    pasos: [{ pregunta: '¿Cuánto pesa cada trozo? (repartir es dividir)', cuenta: '3/4:3', otras: ['3/4·3', '3/4−3'], unidad: 'kg' }],
    soluciones: [{ texto: 'Cada trozo pesa', respuesta: f(1, 4), unidad: 'kg' }],
  },
  {
    id: 'pf-09', origen: 'nuevo',
    texto: 'Una cinta mide 5/6 de metro. Se corta en trozos de 1/12 de metro. ¿Cuántos trozos salen?',
    datos: ['Cinta: 5/6 m', 'Cada trozo: 1/12 m'],
    pasos: [{ pregunta: '¿Cuántas veces cabe 1/12 en 5/6?', cuenta: '5/6:1/12', otras: ['5/6·1/12', '5/6−1/12'], unidad: 'trozos' }],
    soluciones: [{ texto: '¿Cuántos trozos salen?', respuesta: f(10), unidad: 'trozos' }],
  },
]
