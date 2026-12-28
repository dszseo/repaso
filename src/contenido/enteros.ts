// Números enteros (recuperación de la 1.ª evaluación). Las 12 operaciones de su hoja, en su orden
// (en la última la hoja no se lee bien, «32» o «3²»: va con 3², decidido el 28/12), 24 del mismo
// tipo (dos por cada una de la hoja),
// las 5 de su ficha «más, menos» (sus apuntes) y otras del mismo tipo; los 5 problemas de su
// hoja y otros parecidos. Todo comprobado en tests/enteros.test.ts.
import type { Combinada, ProblemaNat } from './naturales'

export const COMBINADAS_ENT: Combinada[] = [
  { id: 'hoja-e1', origen: 'hoja', expr: '16−30:[6−2·(3−1)+3]' },
  { id: 'hoja-e2', origen: 'hoja', expr: '[23+(−5)]:[12−3·(−2)]' },
  { id: 'hoja-e3', origen: 'hoja', expr: '[−30+(−18)]:(−6)+[125−(−30)]:(−5)' },
  { id: 'hoja-e4', origen: 'hoja', expr: '[14−(−6)+(−6)]:[17+(−7)−3]' },
  { id: 'hoja-e5', origen: 'hoja', expr: '−4:(−2)(−1)+(−2)' },
  { id: 'hoja-e6', origen: 'hoja', expr: '−4−(−3)^2+9' },
  { id: 'hoja-e7', origen: 'hoja', expr: '[3·(5−2)−10:2]·[5·(1−4)−(3−7)]' },
  { id: 'hoja-e8', origen: 'hoja', expr: '−4−3·5+12:3−2(5−2)' },
  { id: 'hoja-e9', origen: 'hoja', expr: '[2−(−5)−10+(−6)+12]^3' },
  { id: 'hoja-e10', origen: 'hoja', expr: '(−2)^3+3(4−18:6)(6−2−(−5)·2·4)' },
  { id: 'hoja-e11', origen: 'hoja', expr: '2−3[5−4(4−6)]+8^2:4' },
  { id: 'hoja-e12', origen: 'hoja', expr: '6:2:3+5·2·3^2−6(5−2+4−3^2·2)' },
  // parecidas a las de la hoja (las pidió ella el 28/12): m-01 y m-02 como la e1, m-03 y m-04 como la e2…
  { id: 'm-01', origen: 'como-hoja', expr: '20−36:[8−3·(4−2)+4]' },
  { id: 'm-02', origen: 'como-hoja', expr: '9−40:[7−2·(6−4)+5]' },
  { id: 'm-03', origen: 'como-hoja', expr: '[40+(−4)]:[10−4·(−2)]' },
  { id: 'm-04', origen: 'como-hoja', expr: '[9+(−45)]:[3−3·(−3)]' },
  { id: 'm-05', origen: 'como-hoja', expr: '[−20+(−22)]:(−7)+[60−(−12)]:(−8)' },
  { id: 'm-06', origen: 'como-hoja', expr: '[−15+(−21)]:(−4)+[35−(−10)]:(−9)' },
  { id: 'm-07', origen: 'como-hoja', expr: '[18−(−4)+(−2)]:[15+(−6)−4]' },
  { id: 'm-08', origen: 'como-hoja', expr: '[10−(−9)+(−1)]:[4+(−8)−2]' },
  { id: 'm-09', origen: 'como-hoja', expr: '−12:(−3)(−2)+(−5)' },
  { id: 'm-10', origen: 'como-hoja', expr: '18:(−6)(−4)−(−3)' },
  { id: 'm-11', origen: 'como-hoja', expr: '−7−(−2)^2+15' },
  { id: 'm-12', origen: 'como-hoja', expr: '−1−(−4)^2+6' },
  { id: 'm-13', origen: 'como-hoja', expr: '[4·(6−3)−14:2]·[3·(2−5)−(4−9)]' },
  { id: 'm-14', origen: 'como-hoja', expr: '[2·(7−3)−15:3]·[4·(1−3)−(2−8)]' },
  { id: 'm-15', origen: 'como-hoja', expr: '−6−2·4+15:5−3(6−4)' },
  { id: 'm-16', origen: 'como-hoja', expr: '−3−4·2+20:4−5(7−9)' },
  { id: 'm-17', origen: 'como-hoja', expr: '[4−(−3)−8+(−7)+6]^3' },
  { id: 'm-18', origen: 'como-hoja', expr: '[1−(−6)−9+(−5)+3]^2' },
  { id: 'm-19', origen: 'como-hoja', expr: '(−3)^3+2(5−12:4)(4−1−(−3)·2·2)' },
  { id: 'm-20', origen: 'como-hoja', expr: '(−1)^3+2(6−16:4)(2−7−(−3)·2·2)' },
  { id: 'm-21', origen: 'como-hoja', expr: '5−2[4−3(2−6)]+6^2:4' },
  { id: 'm-22', origen: 'como-hoja', expr: '3−4[7−2(5−3)]+10^2:5' },
  { id: 'm-23', origen: 'como-hoja', expr: '12:3:2+4·2·3^2−5(6−3+2−2^2·3)' },
  { id: 'm-24', origen: 'como-hoja', expr: '18:3:2+2·5·2^2−3(8−6+1−3^2·2)' },
  // su ficha «más, menos» (la hizo bien con apuntes): ahora sin ellos
  { id: 'ficha-1', origen: 'apuntes', expr: '19−(−3)·[5−(+8)]' },
  { id: 'ficha-2', origen: 'apuntes', expr: '12−[13−(−7)]:(−5)' },
  { id: 'ficha-3', origen: 'apuntes', expr: '(−2)·(5−7)−(−3)·(8−6)' },
  { id: 'ficha-4', origen: 'apuntes', expr: '12+(−5)·[8+(−9)]' },
  { id: 'ficha-5', origen: 'apuntes', expr: '(9−6)·(−2)+(13+3):(−4)' },
  // nuevas del mismo tipo
  { id: 'e-01', origen: 'nuevo', expr: '15−(−4)·[3−(+7)]' },
  { id: 'e-02', origen: 'nuevo', expr: '20−[11−(−9)]:(−4)' },
  { id: 'e-03', origen: 'nuevo', expr: '(−3)·(4−9)−(−2)·(7−5)' },
  { id: 'e-04', origen: 'nuevo', expr: '10+(−3)·[6+(−8)]' },
  { id: 'e-05', origen: 'nuevo', expr: '(8−5)·(−4)+(10+8):(−3)' },
  { id: 'e-06', origen: 'nuevo', expr: '[−12+(−8)]:(−5)+[40−(−20)]:(−6)' },
  { id: 'e-07', origen: 'nuevo', expr: '−6−(−2)^3+4' },
  { id: 'e-08', origen: 'nuevo', expr: '−5−2·6+18:3−3(4−1)' },
  { id: 'e-09', origen: 'nuevo', expr: '[3−(−4)−9+(−5)+6]^2' },
  { id: 'e-10', origen: 'nuevo', expr: '(−1)^5+2(10−12:4)' },
  { id: 'e-11', origen: 'nuevo', expr: '4−2[6−3(5−7)]+6^2:9' },
  { id: 'e-12', origen: 'nuevo', expr: '[25+(−7)]:[10−4·(−2)]' },
]

/** Cuentas sueltas para los signos: sumas y restas, y multiplicar, dividir y potencias. */
export const SUMAS_ENT = [
  '−7+3', '5−9', '−4−6', '−8+12', '3−10', '−2−9', '−15+6', '6−14', '−9+9', '−1−7',
  '8−(−3)', '−6+(−2)', '4+(−9)', '−5−(−8)', '10−(+4)', '−3−(+5)', '7+(+2)', '−12−(−5)', '2+(−6)', '−7−(−7)',
]
export const PRODUCTOS_ENT = [
  '(−3)·(−4)', '(−3)·4', '6·(−5)', '(−7)·(−2)', '20:(−5)', '(−18):(−6)', '(−24):4', '35:(−7)', '(−9)·0', '(−8):(−1)',
  '(−2)^3', '(−3)^2', '(−1)^4', '(−1)^5', '(−5)^2', '(−2)^4', '(−10)^3', '(−4)^2', '(−6)·(−6)', '(−36):9',
]

export const PROBLEMAS_ENT: ProblemaNat[] = [
  {
    id: 'hoja-p1', origen: 'hoja',
    texto: 'Mónica parte en ascensor desde la planta cero de su edificio. El ascensor sube 5 plantas, después baja 3, sube 5, baja 8, sube 10, sube 5 y baja 6. ¿En qué planta está?',
    datos: ['Empieza en la planta 0', 'Subir = +, bajar = −', '+5, −3, +5, −8, +10, +5, −6'],
    pasos: [
      { pregunta: '¿En qué planta acaba? (sube con +, baja con −)', cuenta: '5−3+5−8+10+5−6', otras: ['5+3+5+8+10+5+6', '−5+3−5+8−10−5+6'], resultado: 8, unidad: '' },
    ],
    soluciones: [{ texto: '¿En qué planta está?', respuesta: 8, unidad: '(planta)' }],
  },
  {
    id: 'hoja-p2', origen: 'hoja',
    texto: 'Juan debe 40 euros a un taller por la reparación de su moto. Si abona 35 euros, ¿cuánto debe?',
    datos: ['Debe 40 € → −40', 'Paga 35 € → +35'],
    pasos: [
      { pregunta: '¿Cómo queda su cuenta con el taller?', cuenta: '−40+35', otras: ['40+35', '−40−35'], resultado: -5, unidad: '€' },
    ],
    soluciones: [{ texto: '¿Cuánto debe todavía?', respuesta: 5, unidad: '€' }],
  },
  {
    id: 'hoja-p3', origen: 'hoja',
    texto: 'En una estación de esquí el termómetro marcaba 14 grados bajo cero a las 8 de la mañana; al mediodía la temperatura había subido 10 grados y a las 19:00 había bajado 5 grados respecto al mediodía. ¿Cuál era la temperatura a esa hora?',
    datos: ['8:00 → 14 bajo cero = −14 ºC', 'Mediodía: sube 10 → +10', '19:00: baja 5 → −5'],
    pasos: [
      { pregunta: '¿Qué temperatura hacía al mediodía?', cuenta: '−14+10', otras: ['14+10', '−14−10'], resultado: -4, unidad: 'ºC' },
      { pregunta: '¿Y a las 19:00?', cuenta: '−4−5', otras: ['−4+5', '4−5'], resultado: -9, unidad: 'ºC' },
    ],
    soluciones: [{ texto: '¿Qué temperatura había a las 19:00?', respuesta: -9, unidad: 'ºC' }],
  },
  {
    id: 'hoja-p4', origen: 'hoja',
    texto: 'El día 28 de enero, el termómetro marcó en Burgos una mínima de −12 ºC y en Santa Cruz de Tenerife llegó a una máxima de 25 ºC. ¿Cuál fue la diferencia de temperatura entre ambas ciudades?',
    datos: ['Burgos: −12 ºC', 'Tenerife: 25 ºC', 'Diferencia: la mayor menos la menor'],
    pasos: [
      { pregunta: '¿Cuántos grados hay de diferencia?', cuenta: '25−(−12)', otras: ['25−12', '−12−25'], resultado: 37, unidad: 'ºC' },
    ],
    soluciones: [{ texto: '¿Cuál fue la diferencia?', respuesta: 37, unidad: 'ºC' }],
  },
  {
    id: 'hoja-p5', origen: 'hoja',
    texto: 'Un depósito de agua potable de 10 000 litros está lleno. Cada día entran 2000 litros y salen 3000 litros. Indica el tiempo que tardará en vaciarse.',
    datos: ['Lleno: 10 000 litros', 'Cada día: entran +2000, salen −3000'],
    pasos: [
      { pregunta: '¿Cuánto cambia el agua cada día?', cuenta: '2000−3000', otras: ['2000+3000', '3000+2000'], resultado: -1000, unidad: 'litros' },
      { pregunta: 'Pierde 1000 litros al día. ¿Cuántos días tarda en vaciar 10 000?', cuenta: '10000:1000', otras: ['10000−1000', '10000·1000'], resultado: 10, unidad: 'días' },
    ],
    soluciones: [{ texto: '¿Cuántos días tardará en vaciarse?', respuesta: 10, unidad: 'días' }],
  },
  {
    id: 'e-p1', origen: 'nuevo',
    texto: 'Un submarino está a 120 metros de profundidad. Sube 45 metros y después baja 30 metros. ¿A qué profundidad está ahora?',
    datos: ['Profundidad: −120 m', 'Sube 45 → +45', 'Baja 30 → −30'],
    pasos: [
      { pregunta: '¿A cuánto está después de subir?', cuenta: '−120+45', otras: ['120+45', '−120−45'], resultado: -75, unidad: 'm' },
      { pregunta: '¿Y después de bajar 30 metros?', cuenta: '−75−30', otras: ['−75+30', '75−30'], resultado: -105, unidad: 'm' },
    ],
    soluciones: [{ texto: '¿A qué altura está? (bajo el mar, en negativo)', respuesta: -105, unidad: 'm' }],
  },
  {
    id: 'e-p2', origen: 'nuevo',
    texto: 'En un congelador hay −18 ºC y en la cocina, 22 ºC. ¿Cuántos grados de diferencia hay?',
    datos: ['Congelador: −18 ºC', 'Cocina: 22 ºC', 'Diferencia: la mayor menos la menor'],
    pasos: [
      { pregunta: '¿Cuántos grados hay de diferencia?', cuenta: '22−(−18)', otras: ['22−18', '−18−22'], resultado: 40, unidad: 'ºC' },
    ],
    soluciones: [{ texto: '¿Cuál es la diferencia?', respuesta: 40, unidad: 'ºC' }],
  },
  {
    id: 'e-p3', origen: 'nuevo',
    texto: 'Arquímedes nació en el año 287 antes de Cristo y murió en el año 212 antes de Cristo. ¿Cuántos años vivió?',
    datos: ['Nace: 287 a. C. → −287', 'Muere: 212 a. C. → −212', 'Años vividos: muerte menos nacimiento'],
    pasos: [
      { pregunta: '¿Cuántos años vivió?', cuenta: '−212−(−287)', otras: ['−212−287', '287+212'], resultado: 75, unidad: 'años' },
    ],
    soluciones: [{ texto: '¿Cuántos años vivió?', respuesta: 75, unidad: 'años' }],
  },
  {
    id: 'e-p4', origen: 'nuevo',
    texto: 'Marta tiene 50 € en el banco. Paga con la tarjeta una compra de 80 € y después ingresa 45 €. ¿Cuánto dinero tiene ahora en el banco?',
    datos: ['Tiene: +50 €', 'Paga 80 € → −80', 'Ingresa 45 € → +45'],
    pasos: [
      { pregunta: '¿Cómo queda la cuenta después de pagar?', cuenta: '50−80', otras: ['80−50', '50+80'], resultado: -30, unidad: '€' },
      { pregunta: '¿Y después de ingresar 45 €?', cuenta: '−30+45', otras: ['30+45', '−30−45'], resultado: 15, unidad: '€' },
    ],
    soluciones: [{ texto: '¿Cuánto dinero tiene ahora?', respuesta: 15, unidad: '€' }],
  },
]
