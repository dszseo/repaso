// Números naturales (recuperación de la 1.ª evaluación). Las 8 operaciones de su hoja tal cual
// y otras del mismo tipo; los 3 problemas de su hoja y otros parecidos. Todo comprobado en
// tests/naturales.test.ts (cada paso da un número natural y cada división es exacta).

export interface Combinada { id: string; origen: 'hoja' | 'como-hoja' | 'apuntes' | 'nuevo'; expr: string }

/** «^» es el exponente y «√» la raíz, como en lib/combinadas.ts */
export const COMBINADAS: Combinada[] = [
  { id: 'hoja-18', origen: 'hoja', expr: '3·40−120:3−(30+20−10·8:5)−5' },
  { id: 'hoja-19', origen: 'hoja', expr: '[45−(3+1)·9]·2−3·[(6−4)·2−2]' },
  { id: 'hoja-20', origen: 'hoja', expr: '8·5−4·(3+2)−40:8·3' },
  { id: 'hoja-21', origen: 'hoja', expr: '9·25−[(5+4)·12+20·2]+320:4' },
  { id: 'hoja-43', origen: 'hoja', expr: '560−2^2·(34−24)^2' },
  { id: 'hoja-44', origen: 'hoja', expr: '√4·(3^2−3)^2+2^2·(5^2−5)^2' },
  { id: 'hoja-45', origen: 'hoja', expr: '(√64−√25)^3+2·(4^2−13)−√16·(6^2−30)' },
  { id: 'hoja-46', origen: 'hoja', expr: '3^3−2^2+√81·(√49−3)^2' },
  // parecidas a las de la hoja (28/12), dos por cada una y en el mismo orden
  { id: 'm-01', origen: 'como-hoja', expr: '4·30−90:3−(25+15−12·5:3)−6' },
  { id: 'm-02', origen: 'como-hoja', expr: '6·20−80:4−(18+22−9·4:6)−7' },
  { id: 'm-03', origen: 'como-hoja', expr: '[50−(4+2)·7]·3−2·[(9−5)·3−4]' },
  { id: 'm-04', origen: 'como-hoja', expr: '[38−(2+3)·6]·4−5·[(7−4)·2−1]' },
  { id: 'm-05', origen: 'como-hoja', expr: '9·6−3·(4+3)−36:9·5' },
  { id: 'm-06', origen: 'como-hoja', expr: '7·8−2·(6+5)−45:5·3' },
  { id: 'm-07', origen: 'como-hoja', expr: '8·25−[(6+3)·11+15·4]+240:6' },
  { id: 'm-08', origen: 'como-hoja', expr: '12·20−[(7+5)·9+30·3]+150:5' },
  { id: 'm-09', origen: 'como-hoja', expr: '450−3^2·(25−18)^2' },
  { id: 'm-10', origen: 'como-hoja', expr: '700−2^3·(31−22)^2' },
  { id: 'm-11', origen: 'como-hoja', expr: '√9·(2^3−4)^2+3^2·(4^2−6)^2' },
  { id: 'm-12', origen: 'como-hoja', expr: '√16·(3^2−2)^2+2^3·(6^2−31)^2' },
  { id: 'm-13', origen: 'como-hoja', expr: '(√81−√49)^3+4·(5^2−18)−√9·(3^2−2)' },
  { id: 'm-14', origen: 'como-hoja', expr: '(√100−√36)^2+3·(6^2−28)−√25·(2^3−4)' },
  { id: 'm-15', origen: 'como-hoja', expr: '4^3−5^2+√36·(√64−5)^2' },
  { id: 'm-16', origen: 'como-hoja', expr: '2^5−3^2+√49·(√81−7)^2' },
  // otras
  { id: 'n-01', origen: 'nuevo', expr: '5·8−36:4−(12+6−2·5)' },
  { id: 'n-02', origen: 'nuevo', expr: '7·6−4·(2+3)+18:3' },
  { id: 'n-03', origen: 'nuevo', expr: '[30−(2+4)·3]·2−4' },
  { id: 'n-04', origen: 'nuevo', expr: '6·9−[(3+5)·4−10:2]+48:6' },
  { id: 'n-05', origen: 'nuevo', expr: '200−3^2·(9−5)^2' },
  { id: 'n-06', origen: 'nuevo', expr: '√9·(2^3−5)^2+3^2·(4^2−12)' },
  { id: 'n-07', origen: 'nuevo', expr: '(√36−√16)^3+5·(3^2−4)−√25·(2^2−1)' },
  { id: 'n-08', origen: 'nuevo', expr: '2^4−3^2+√64·(√25−2)^2' },
  { id: 'n-09', origen: 'nuevo', expr: '45:5+2·(15−3·4)' },
  { id: 'n-10', origen: 'nuevo', expr: '8·[20−2·(3+4)]:4' },
  { id: 'n-11', origen: 'nuevo', expr: '3·[18−(5+1)·2]−2·(9−6)' },
  { id: 'n-12', origen: 'nuevo', expr: '60:(4+2)·3−5·4:10' },
  { id: 'n-13', origen: 'nuevo', expr: '4^2+5·(6−2)−√49' },
  { id: 'n-14', origen: 'nuevo', expr: '(2+3)^2−4·(7−2)+√100' },
  { id: 'n-15', origen: 'nuevo', expr: '72:[3·(10−4)]+5^3−100' },
  { id: 'n-16', origen: 'nuevo', expr: '9·3−[16−(2·5−4)]·2' },
]

// ---------- potencias y raíces ----------
export type ItemPot =
  | { tipo: 'pot'; base: number; exp: number }
  | { tipo: 'raiz'; n: number }
  | { tipo: 'producto'; base: number; exps: number[]; origen?: 'apuntes' }
  | { tipo: 'cociente'; base: number; a: number; b: number; origen?: 'apuntes' }

/** Potencias que salen en su hoja y en clase (resultados pequeños, de cabeza o con una cuenta). */
export const POTENCIAS: [number, number][] = [
  [2, 2], [2, 3], [2, 4], [2, 5], [3, 2], [3, 3], [3, 4], [4, 2], [4, 3], [5, 2], [5, 3], [6, 2], [7, 2], [8, 2], [9, 2],
  [10, 2], [10, 3], [10, 4], [6, 3], [1, 5], [12, 2], [11, 2],
]
export const RAICES = [4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144, 1]

/** Productos y cocientes de potencias de la misma base. Los «apuntes» son los de su cuaderno (91 y 93, solo naturales). */
export const MISMA_BASE: ItemPot[] = [
  { tipo: 'producto', base: 2, exps: [5, 3, 4], origen: 'apuntes' },
  { tipo: 'producto', base: 3, exps: [4, 7, 1], origen: 'apuntes' },
  { tipo: 'producto', base: 10, exps: [3, 4, 1], origen: 'apuntes' },
  { tipo: 'producto', base: 3, exps: [2, 2, 2, 2], origen: 'apuntes' },
  { tipo: 'producto', base: 2, exps: [2, 3, 1], origen: 'apuntes' },
  { tipo: 'cociente', base: 2, a: 25, b: 5, origen: 'apuntes' },
  { tipo: 'cociente', base: 3, a: 16, b: 8, origen: 'apuntes' },
  { tipo: 'cociente', base: 9, a: 9, b: 3, origen: 'apuntes' },
  { tipo: 'cociente', base: 2, a: 8, b: 2, origen: 'apuntes' },
  { tipo: 'cociente', base: 10, a: 6, b: 1, origen: 'apuntes' },
  { tipo: 'producto', base: 5, exps: [2, 6] },
  { tipo: 'producto', base: 7, exps: [3, 3, 2] },
  { tipo: 'cociente', base: 5, a: 12, b: 4 },
  { tipo: 'cociente', base: 6, a: 10, b: 5 },
  { tipo: 'cociente', base: 4, a: 9, b: 3 },
  { tipo: 'cociente', base: 7, a: 8, b: 4 },
]

// ---------- problemas ----------
export interface PasoProblema {
  /** lo que se calcula en este paso */
  pregunta: string
  /** la cuenta buena y otras dos que confunden */
  cuenta: string
  otras: string[]
  resultado: number
  unidad: string
}
export interface Solucion { texto: string; respuesta: number; unidad: string }
export interface ProblemaNat {
  id: string
  origen: 'hoja' | 'nuevo'
  texto: string
  /** como los apuntaría en la columna de Datos */
  datos: string[]
  pasos: PasoProblema[]
  soluciones: Solucion[]
}

export const PROBLEMAS_NAT: ProblemaNat[] = [
  {
    id: 'hoja-1', origen: 'hoja',
    texto: 'En un vivero tienen 18 cajas de 50 rosas preparadas para la venta. ¿Cuántas cajas, iguales a las anteriores, les faltan para cubrir un pedido de 100 docenas de rosas?',
    datos: ['18 cajas de 50 rosas', 'Pedido: 100 docenas', '1 docena = 12'],
    pasos: [
      { pregunta: '¿Cuántas rosas son 100 docenas?', cuenta: '100·12', otras: ['100:12', '100+12'], resultado: 1200, unidad: 'rosas' },
      { pregunta: '¿Cuántas rosas tienen ya en las cajas?', cuenta: '18·50', otras: ['18+50', '50:18'], resultado: 900, unidad: 'rosas' },
      { pregunta: '¿Cuántas rosas les faltan?', cuenta: '1200−900', otras: ['1200+900', '1200:900'], resultado: 300, unidad: 'rosas' },
      { pregunta: '¿Cuántas cajas de 50 son esas rosas?', cuenta: '300:50', otras: ['300·50', '300−50'], resultado: 6, unidad: 'cajas' },
    ],
    soluciones: [{ texto: '¿Cuántas cajas les faltan?', respuesta: 6, unidad: 'cajas' }],
  },
  {
    id: 'hoja-2', origen: 'hoja',
    texto: 'Rafael y Marisa cobran 140 € por un trabajo de buzoneo de propaganda. Rafael ha repartido 3 paquetes de folletos y Marisa 4 paquetes. ¿Cuánto dinero le corresponde a cada uno?',
    datos: ['Cobran 140 € entre los dos', 'Rafael: 3 paquetes', 'Marisa: 4 paquetes'],
    pasos: [
      { pregunta: '¿Cuántos paquetes han repartido entre los dos?', cuenta: '3+4', otras: ['3·4', '4−3'], resultado: 7, unidad: 'paquetes' },
      { pregunta: '¿Cuánto se paga por cada paquete?', cuenta: '140:7', otras: ['140·7', '140−7'], resultado: 20, unidad: '€' },
      { pregunta: '¿Cuánto le toca a Rafael (3 paquetes)?', cuenta: '3·20', otras: ['140:3', '20+3'], resultado: 60, unidad: '€' },
      { pregunta: '¿Cuánto le toca a Marisa (4 paquetes)?', cuenta: '4·20', otras: ['140:4', '20+4'], resultado: 80, unidad: '€' },
    ],
    soluciones: [
      { texto: '¿Cuánto le corresponde a Rafael?', respuesta: 60, unidad: '€' },
      { texto: '¿Y a Marisa?', respuesta: 80, unidad: '€' },
    ],
  },
  {
    id: 'hoja-3', origen: 'hoja',
    texto: 'Un camión cisterna destinado al riego de un parque ha transportado 50 400 litros de agua en 14 viajes. ¿Cuántos litros llevará en 5 viajes?',
    datos: ['50 400 litros en 14 viajes', '¿Litros en 5 viajes?'],
    pasos: [
      { pregunta: '¿Cuántos litros lleva en cada viaje?', cuenta: '50400:14', otras: ['50400·14', '50400−14'], resultado: 3600, unidad: 'litros' },
      { pregunta: '¿Cuántos litros llevará en 5 viajes?', cuenta: '3600·5', otras: ['3600:5', '3600+5'], resultado: 18000, unidad: 'litros' },
    ],
    soluciones: [{ texto: '¿Cuántos litros llevará en 5 viajes?', respuesta: 18000, unidad: 'litros' }],
  },
  {
    id: 'n-1', origen: 'nuevo',
    texto: 'Un pastelero tiene 15 bandejas de 20 pasteles. Le encargan 40 docenas de pasteles. ¿Cuántas bandejas como esas le faltan?',
    datos: ['15 bandejas de 20 pasteles', 'Encargo: 40 docenas', '1 docena = 12'],
    pasos: [
      { pregunta: '¿Cuántos pasteles son 40 docenas?', cuenta: '40·12', otras: ['40+12', '40:12'], resultado: 480, unidad: 'pasteles' },
      { pregunta: '¿Cuántos pasteles tiene ya?', cuenta: '15·20', otras: ['15+20', '20:15'], resultado: 300, unidad: 'pasteles' },
      { pregunta: '¿Cuántos pasteles le faltan?', cuenta: '480−300', otras: ['480+300', '480:300'], resultado: 180, unidad: 'pasteles' },
      { pregunta: '¿Cuántas bandejas de 20 son?', cuenta: '180:20', otras: ['180·20', '180−20'], resultado: 9, unidad: 'bandejas' },
    ],
    soluciones: [{ texto: '¿Cuántas bandejas le faltan?', respuesta: 9, unidad: 'bandejas' }],
  },
  {
    id: 'n-2', origen: 'nuevo',
    texto: 'En una granja guardan los huevos en cajas de 30. Tienen 12 cajas llenas y les piden 50 docenas de huevos. ¿Cuántas cajas les faltan?',
    datos: ['12 cajas de 30 huevos', 'Pedido: 50 docenas', '1 docena = 12'],
    pasos: [
      { pregunta: '¿Cuántos huevos son 50 docenas?', cuenta: '50·12', otras: ['50+12', '50:12'], resultado: 600, unidad: 'huevos' },
      { pregunta: '¿Cuántos huevos tienen ya?', cuenta: '12·30', otras: ['12+30', '30:12'], resultado: 360, unidad: 'huevos' },
      { pregunta: '¿Cuántos huevos les faltan?', cuenta: '600−360', otras: ['600+360', '600:360'], resultado: 240, unidad: 'huevos' },
      { pregunta: '¿Cuántas cajas de 30 son?', cuenta: '240:30', otras: ['240·30', '240−30'], resultado: 8, unidad: 'cajas' },
    ],
    soluciones: [{ texto: '¿Cuántas cajas les faltan?', respuesta: 8, unidad: 'cajas' }],
  },
  {
    id: 'n-3', origen: 'nuevo',
    texto: 'Lucía y Pablo cobran 225 € por cuidar un jardín. Lucía ha trabajado 4 tardes y Pablo 5 tardes. ¿Cuánto dinero le corresponde a cada uno?',
    datos: ['Cobran 225 € entre los dos', 'Lucía: 4 tardes', 'Pablo: 5 tardes'],
    pasos: [
      { pregunta: '¿Cuántas tardes han trabajado entre los dos?', cuenta: '4+5', otras: ['4·5', '5−4'], resultado: 9, unidad: 'tardes' },
      { pregunta: '¿Cuánto se paga por cada tarde?', cuenta: '225:9', otras: ['225·9', '225−9'], resultado: 25, unidad: '€' },
      { pregunta: '¿Cuánto le toca a Lucía (4 tardes)?', cuenta: '4·25', otras: ['225:4', '25+4'], resultado: 100, unidad: '€' },
      { pregunta: '¿Cuánto le toca a Pablo (5 tardes)?', cuenta: '5·25', otras: ['225:5', '25+5'], resultado: 125, unidad: '€' },
    ],
    soluciones: [
      { texto: '¿Cuánto le corresponde a Lucía?', respuesta: 100, unidad: '€' },
      { texto: '¿Y a Pablo?', respuesta: 125, unidad: '€' },
    ],
  },
  {
    id: 'n-4', origen: 'nuevo',
    texto: 'Tres amigas venden pulseras en el mercadillo del colegio y ganan 96 €. Ana ha hecho 5 pulseras, Eva 4 y Sara 3. Si reparten según las pulseras de cada una, ¿cuánto le corresponde a cada una?',
    datos: ['Ganan 96 € entre las tres', 'Ana: 5 · Eva: 4 · Sara: 3 pulseras'],
    pasos: [
      { pregunta: '¿Cuántas pulseras han hecho entre las tres?', cuenta: '5+4+3', otras: ['5·4·3', '96:3'], resultado: 12, unidad: 'pulseras' },
      { pregunta: '¿Cuánto vale cada pulsera?', cuenta: '96:12', otras: ['96·12', '96−12'], resultado: 8, unidad: '€' },
      { pregunta: '¿Cuánto le toca a Ana (5 pulseras)?', cuenta: '5·8', otras: ['96:5', '8+5'], resultado: 40, unidad: '€' },
      { pregunta: '¿Cuánto le toca a Eva (4 pulseras)?', cuenta: '4·8', otras: ['96:4', '8+4'], resultado: 32, unidad: '€' },
      { pregunta: '¿Cuánto le toca a Sara (3 pulseras)?', cuenta: '3·8', otras: ['96:3', '8+3'], resultado: 24, unidad: '€' },
    ],
    soluciones: [
      { texto: '¿Cuánto le corresponde a Ana?', respuesta: 40, unidad: '€' },
      { texto: '¿Y a Eva?', respuesta: 32, unidad: '€' },
      { texto: '¿Y a Sara?', respuesta: 24, unidad: '€' },
    ],
  },
  {
    id: 'n-5', origen: 'nuevo',
    texto: 'Un autobús gasta 210 litros de gasóleo en 6 viajes iguales. ¿Cuántos litros gastará en 9 viajes?',
    datos: ['210 litros en 6 viajes', '¿Litros en 9 viajes?'],
    pasos: [
      { pregunta: '¿Cuántos litros gasta en cada viaje?', cuenta: '210:6', otras: ['210·6', '210−6'], resultado: 35, unidad: 'litros' },
      { pregunta: '¿Cuántos litros gastará en 9 viajes?', cuenta: '35·9', otras: ['35:9', '35+9'], resultado: 315, unidad: 'litros' },
    ],
    soluciones: [{ texto: '¿Cuántos litros gastará en 9 viajes?', respuesta: 315, unidad: 'litros' }],
  },
  {
    id: 'n-6', origen: 'nuevo',
    texto: 'Una máquina llena 4800 botellas en 8 horas. ¿Cuántas botellas llenará en 3 horas?',
    datos: ['4800 botellas en 8 horas', '¿Botellas en 3 horas?'],
    pasos: [
      { pregunta: '¿Cuántas botellas llena en una hora?', cuenta: '4800:8', otras: ['4800·8', '4800−8'], resultado: 600, unidad: 'botellas' },
      { pregunta: '¿Cuántas llenará en 3 horas?', cuenta: '600·3', otras: ['600:3', '600+3'], resultado: 1800, unidad: 'botellas' },
    ],
    soluciones: [{ texto: '¿Cuántas botellas llenará en 3 horas?', respuesta: 1800, unidad: 'botellas' }],
  },
  {
    id: 'n-7', origen: 'nuevo',
    texto: 'Un grifo echa 1500 litros de agua en 12 minutos, siempre al mismo ritmo. ¿Cuántos litros echará en 7 minutos?',
    datos: ['1500 litros en 12 minutos', '¿Litros en 7 minutos?'],
    pasos: [
      { pregunta: '¿Cuántos litros echa en un minuto?', cuenta: '1500:12', otras: ['1500·12', '1500−12'], resultado: 125, unidad: 'litros' },
      { pregunta: '¿Cuántos litros echará en 7 minutos?', cuenta: '125·7', otras: ['125:7', '125+7'], resultado: 875, unidad: 'litros' },
    ],
    soluciones: [{ texto: '¿Cuántos litros echará en 7 minutos?', respuesta: 875, unidad: 'litros' }],
  },
]
