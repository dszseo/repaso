// Literatura 2 · La narración (recuperación de Lengua de la 1.ª evaluación, libro Radix, mapa de la pág. 232).
// Fragmentos escritos para la app (salvo el comienzo del Lazarillo, anónimo de 1554) y personajes de
// cuentos populares (Caperucita, Cenicienta, Blancanieves), que todo el mundo conoce.
import type { PreguntaE } from '../componentes/Pregunta'
import { type TipoNar, NARRADORES, ORDENES, QUE_ES_NARRADOR, QUE_ES_ORDEN } from '../lib/narracion'

export type ModoNar = 'narrador' | 'accion' | 'personajes' | 'espacio' | 'definiciones'
export interface PreguntaNar extends PreguntaE { modo: ModoNar; tipo: TipoNar }

const mayus = (s: string) => s[0].toUpperCase() + s.slice(1)

// ===================== 1. el narrador =====================
type Narrador = (typeof NARRADORES)[number]
const FRAG_NARRADOR: [string, Narrador, string][] = [
  ['Aquella mañana me desperté antes que nadie. Cogí la mochila, salí sin hacer ruido y eché a correr hacia la estación: por fin iba a conocer el mar.', 'Interno protagonista', 'Habla en 1.ª persona (me desperté, cogí) y cuenta lo que le pasa a ella misma.'],
  ['Pues sepa vuestra merced, ante todas cosas, que a mí llaman Lázaro de Tormes, hijo de Tomé González y de Antona Pérez, naturales de Tejares, aldea de Salamanca.', 'Interno protagonista', 'Es el comienzo del Lazarillo: Lázaro cuenta en 1.ª persona su propia vida.'],
  ['Nunca olvidaré mi primer día de instituto. Me perdí tres veces buscando el aula y, cuando por fin la encontré, la clase ya había empezado.', 'Interno protagonista', '1.ª persona (me perdí, encontré): cuenta su propia historia.'],
  ['Mi hermano Leo siempre fue el valiente de la familia. Aquel verano decidió cruzar el río a nado; yo le sujetaba la ropa en la orilla y le gritaba que tuviera cuidado.', 'Interno secundario', 'Habla en 1.ª persona y participa (le sujetaba la ropa, le gritaba), pero el protagonista es su hermano.'],
  ['Yo era la mejor amiga de Clara, así que la acompañé al concurso. Ella subió al escenario temblando; yo le sostenía el abrigo entre bastidores y rezaba para que no se le olvidara la letra.', 'Interno secundario', '1.ª persona y participa en la historia, pero la protagonista es Clara.'],
  ['Yo estaba sentada en el banco de enfrente y lo vi todo: el chico se acercó a la fuente, miró a los lados y tiró algo brillante al agua.', 'Interno testigo', 'Habla en 1.ª persona, pero no participa: solo cuenta lo que vio.'],
  ['Desde mi ventana veía cada tarde a la vecina del tercero regar sus geranios. Aquel martes no salió al balcón, y supe que algo iba mal.', 'Interno testigo', '1.ª persona, pero no participa en lo que pasa: lo mira desde su ventana.'],
  ['La mujer entró en la cafetería, se sentó junto a la ventana y pidió un café. Miró el reloj dos veces. Cuando el camarero volvió, la mesa estaba vacía.', 'Externo observador', '3.ª persona y solo cuenta lo que se ve: no sabemos qué piensa la mujer.'],
  ['El tren se detuvo. Bajaron un hombre con sombrero y una niña con una maleta roja. Nadie los esperaba en el andén.', 'Externo observador', '3.ª persona y solo lo que se ve, como una cámara.'],
  ['Marta sonrió, pero por dentro estaba furiosa: sabía que su amiga le había mentido y pensaba descubrir por qué.', 'Externo omnisciente', '3.ª persona y sabe lo que Marta siente y piensa por dentro.'],
  ['El viejo pescador miraba el horizonte. Recordaba los años en que el mar se lo daba todo y temía que aquel invierno fuera el último.', 'Externo omnisciente', '3.ª persona y sabe lo que recuerda y lo que teme el pescador.'],
  ['Pablo no dijo nada, aunque tenía ganas de llorar. Pensaba que nadie en el mundo entendía lo que sentía.', 'Externo omnisciente', '3.ª persona y conoce los pensamientos de Pablo.'],
]
const P_NARRADOR: PreguntaNar[] = FRAG_NARRADOR.map(([t, n, x], i) => ({
  id: `narr-${i}`, modo: 'narrador', grupo: n.startsWith('Interno') ? (n === 'Interno protagonista' ? 'int-prota' : 'int-otro') : 'externo',
  tipo: 'nar_narrador', enunciado: '¿Qué tipo de narrador cuenta esto?', texto: [t], opciones: NARRADORES, bien: n,
  porque: `${x} Narrador ${n.toLowerCase()}: ${QUE_ES_NARRADOR[n]}.`,
  pista: Object.fromEntries(NARRADORES.map((o) => [o, `El narrador ${o.toLowerCase()} ${QUE_ES_NARRADOR[o]}.`])),
}))

// ===================== 2. la acción: motivos y estructura =====================
const MOTIVOS: [string, 'Dinámicos' | 'Estáticos', string][] = [
  ['Saltó la valla, cruzó la calle corriendo y se escondió detrás de un coche.', 'Dinámicos', 'Verbos de acción en pretérito perfecto simple (saltó, cruzó, se escondió): la acción avanza rápido.'],
  ['Abrió la carta, la leyó, la rompió en pedazos y salió dando un portazo.', 'Dinámicos', 'Muchos verbos de acción seguidos (abrió, leyó, rompió, salió): ritmo rápido.'],
  ['Llegó, vio el humo, llamó a los bomberos y sacó al perro de la casa.', 'Dinámicos', 'Verbos de acción en pretérito perfecto simple: la historia avanza.'],
  ['Pasaron tres años. Un día de lluvia, volvió al pueblo y llamó a la puerta de su madre.', 'Dinámicos', '«Pasaron tres años» es una elipsis: se salta un tiempo para avanzar rápido. Y luego, verbos de acción.'],
  ['La casa era vieja y grande, con ventanas estrechas y un jardín lleno de rosales secos.', 'Estáticos', 'Es una descripción: sustantivos, adjetivos, el verbo «era» y el pretérito imperfecto. La acción se para.'],
  ['Hacía frío. Las calles estaban vacías y las farolas daban una luz amarillenta.', 'Estáticos', 'Describe el ambiente con verbos en pretérito imperfecto (hacía, estaban, daban): no pasa nada nuevo.'],
  ['La abuela era una mujer pequeña, de manos arrugadas y ojos muy vivos, que siempre olía a canela.', 'Estáticos', 'Describe a un personaje con adjetivos y el verbo «era»: la acción se ralentiza.'],
  ['—¿Vienes al cine? —preguntó Ana.\n—Todavía no lo sé —respondió él—. Tengo que acabar los deberes.', 'Estáticos', 'Es un diálogo: los diálogos, como las descripciones, ralentizan la acción.'],
]
const ESTRUCTURA: { id: string; partes: [string, 'Planteamiento' | 'Nudo' | 'Desenlace'][] }[] = [
  { id: 'abuela', partes: [
    ['Había una vez una niña que vivía con su abuela en una casa junto al bosque.', 'Planteamiento'],
    ['Una noche de invierno, la abuela enfermó y la niña tuvo que cruzar sola el bosque nevado para buscar al médico.', 'Nudo'],
    ['Al amanecer llegaron los dos a la casa, y la abuela se curó.', 'Desenlace'],
  ] },
  { id: 'perro', partes: [
    ['Leo era un niño de diez años que soñaba con tener un perro.', 'Planteamiento'],
    ['Un día encontró uno abandonado en el parque, pero sus padres le dijeron que en casa no había sitio para él.', 'Nudo'],
    ['Al final, al ver cómo lo cuidaba, sus padres cambiaron de opinión y el perro se quedó con ellos.', 'Desenlace'],
  ] },
  { id: 'concurso', partes: [
    ['Sara tocaba el violín en la banda del pueblo y se presentó a un concurso en la capital.', 'Planteamiento'],
    ['El día del concurso, en mitad de la pieza, se le rompió una cuerda.', 'Nudo'],
    ['Siguió tocando con las tres que le quedaban y el jurado le dio un premio especial.', 'Desenlace'],
  ] },
]
const QUE_ES_PARTE = { Planteamiento: 'presenta a los personajes y la situación', Nudo: 'aparece el problema o conflicto', Desenlace: 'se resuelve el problema y termina la historia' }
const P_ACCION: PreguntaNar[] = [
  ...MOTIVOS.map(([t, m, x], i): PreguntaNar => ({
    id: `mot-${i}`, modo: 'accion', grupo: 'motivos', tipo: 'nar_motivos', enunciado: '¿Qué motivos hay en este fragmento?', texto: t.split('\n'),
    opciones: ['Dinámicos', 'Estáticos'], bien: m, porque: `Motivos ${m.toLowerCase()}. ${x}`,
  })),
  ...ESTRUCTURA.flatMap((h) => h.partes.map(([, parte], i): PreguntaNar => ({
    id: `est-${h.id}-${i}`, modo: 'accion', grupo: 'estructura', tipo: 'nar_estructura', enunciado: '¿Qué parte de la historia es lo que está en amarillo?',
    texto: h.partes.map(([l], j) => (j === i ? `⟦${l}⟧` : l)), opciones: ['Planteamiento', 'Nudo', 'Desenlace'], bien: parte,
    porque: `Es el ${parte.toLowerCase()}: ${QUE_ES_PARTE[parte]}.`,
    pista: { Planteamiento: 'El planteamiento presenta a los personajes y la situación.', Nudo: 'En el nudo aparece el problema o conflicto.', Desenlace: 'En el desenlace se resuelve el problema y termina la historia.' },
  }))),
]

// ===================== 3. los personajes =====================
const VEROSIMIL: [string, 'Realista' | 'Fantástico'][] = [
  ['Un dragón que habla y guarda un tesoro en su cueva.', 'Fantástico'], ['Una panadera que se levanta a las cinco para hacer el pan.', 'Realista'],
  ['Un superhéroe que vuela y levanta camiones con una mano.', 'Fantástico'], ['Un niño al que le dan miedo los exámenes.', 'Realista'],
  ['Zeus, el dios del rayo.', 'Fantástico'], ['Un abuelo que cuida su huerto y cuenta historias de la guerra.', 'Realista'],
]
const IMPORTANCIA: [string, string, 'Protagonista' | 'Antagonista' | 'Secundario'][] = [
  ['Caperucita Roja', 'Caperucita', 'Protagonista'], ['Caperucita Roja', 'el lobo', 'Antagonista'], ['Caperucita Roja', 'el cazador', 'Secundario'],
  ['Cenicienta', 'Cenicienta', 'Protagonista'], ['Cenicienta', 'la madrastra', 'Antagonista'], ['Cenicienta', 'el hada madrina', 'Secundario'],
  ['Blancanieves', 'Blancanieves', 'Protagonista'], ['Blancanieves', 'la reina malvada', 'Antagonista'], ['Blancanieves', 'el espejo mágico', 'Secundario'],
]
const QUE_ES_IMP = { Protagonista: 'el personaje principal, al que le pasa la historia', Antagonista: 'el personaje principal que se opone al protagonista', Secundario: 'un personaje que ayuda o acompaña, pero la historia no gira en torno a él' }
const PROFUNDIDAD: [string, 'Plano' | 'Redondo'][] = [
  ['Un villano que es malo de principio a fin y nunca cambia.', 'Plano'],
  ['Un chico egoísta que, después de perderlo todo, aprende a compartir.', 'Redondo'],
  ['Una princesa siempre buena y dulce, sin ninguna duda ni defecto.', 'Plano'],
  ['Una chica tímida que, poco a poco, se atreve a hablar en público y cambia su forma de ser.', 'Redondo'],
  ['Un guardia que solo aparece para decir «¡Alto, no se puede pasar!».', 'Plano'],
]
const RETRATO: [string, 'Prosopografía' | 'Etopeya' | 'Biografía o semblanza'][] = [
  ['Era alto y delgado, con el pelo rizado y una cicatriz en la frente.', 'Prosopografía'],
  ['Llevaba un abrigo verde, una bufanda de lana y unas botas viejas.', 'Prosopografía'],
  ['Tenía los ojos grises y las manos grandes, de trabajar en el campo.', 'Prosopografía'],
  ['Era generosa, algo despistada y le encantaba la música.', 'Etopeya'],
  ['Era un hombre honrado y valiente, aunque muy cabezota.', 'Etopeya'],
  ['Se llamaba Tomás, tenía cuarenta años, era carpintero y había nacido en un pueblo de Soria.', 'Biografía o semblanza'],
  ['Lucía, de doce años, era hija de un pescador y la menor de cinco hermanos.', 'Biografía o semblanza'],
]
const QUE_ES_RETRATO = { Prosopografía: 'describe el físico: rasgos, cuerpo, ropa', Etopeya: 'describe el carácter: rasgos psíquicos, morales, gustos', 'Biografía o semblanza': 'da sus datos: nombre, edad, oficio, familia, origen' }
const ESTILO: [string, 'Estilo directo' | 'Estilo indirecto', string][] = [
  ['Ana dijo: «Mañana no voy al cine».', 'Estilo directo', 'Verbo de lengua (dijo), dos puntos y comillas: copia sus palabras tal cual.'],
  ['—Tengo hambre —dijo Luis.', 'Estilo directo', 'Guion de diálogo: son las palabras exactas de Luis.'],
  ['El profesor preguntó: «¿Quién ha terminado?».', 'Estilo directo', 'Dos puntos y comillas: reproduce lo que dijo.'],
  ['Ana dijo que al día siguiente no iba al cine.', 'Estilo indirecto', 'Verbo de lengua + «que»: el narrador cuenta lo que dijo con sus palabras.'],
  ['Luis dijo que tenía hambre.', 'Estilo indirecto', 'Dijo + «que»: no copia sus palabras, las cuenta.'],
  ['La profesora nos explicó que el examen sería el lunes.', 'Estilo indirecto', 'Explicó + «que»: cuenta lo que dijo, sin comillas.'],
]
const P_PERSONAJES: PreguntaNar[] = [
  ...VEROSIMIL.map(([t, b], i): PreguntaNar => ({
    id: `ver-${i}`, modo: 'personajes', grupo: 'verosimilitud', tipo: 'nar_verosimilitud', enunciado: 'Por su verosimilitud, ¿qué personaje es?', texto: [t],
    opciones: ['Realista', 'Fantástico'], bien: b,
    porque: b === 'Realista' ? 'Realista: tiene cualidades y defectos humanos; podría existir.' : 'Fantástico: dioses, héroes con superpoderes, seres que no existen.',
  })),
  ...IMPORTANCIA.map(([cuento, quien, b], i): PreguntaNar => ({
    id: `imp-${i}`, modo: 'personajes', grupo: 'importancia', tipo: 'nar_importancia', enunciado: `En el cuento de ${cuento}, ¿qué es ${quien}?`,
    opciones: ['Protagonista', 'Antagonista', 'Secundario'], bien: b, porque: `${mayus(quien)} es ${b.toLowerCase()}: ${QUE_ES_IMP[b]}.`,
    pista: Object.fromEntries(Object.entries(QUE_ES_IMP).map(([k, v]) => [k, `${k}: ${v}.`])),
  })),
  ...PROFUNDIDAD.map(([t, b], i): PreguntaNar => ({
    id: `prof-${i}`, modo: 'personajes', grupo: 'profundidad', tipo: 'nar_profundidad', enunciado: 'Por su profundidad psicológica, ¿qué personaje es?', texto: [t],
    opciones: ['Plano', 'Redondo'], bien: b,
    porque: b === 'Plano' ? 'Plano: simple, superficial, no cambia en toda la historia.' : 'Redondo: dinámico, evoluciona con lo que le pasa.',
  })),
  ...RETRATO.map(([t, b], i): PreguntaNar => ({
    id: `ret-${i}`, modo: 'personajes', grupo: 'retrato', tipo: 'nar_retrato', enunciado: '¿Qué se describe del personaje?', texto: [t],
    opciones: ['Prosopografía', 'Etopeya', 'Biografía o semblanza'], bien: b, porque: `${b}: ${QUE_ES_RETRATO[b]}.`,
    pista: Object.fromEntries(Object.entries(QUE_ES_RETRATO).map(([k, v]) => [k, `La ${k.toLowerCase()} ${v}.`])),
  })),
  ...ESTILO.map(([t, b, x], i): PreguntaNar => ({
    id: `estilo-${i}`, modo: 'personajes', grupo: 'estilo', tipo: 'nar_estilo', enunciado: '¿Cómo habla el personaje?', texto: [t],
    opciones: ['Estilo directo', 'Estilo indirecto'], bien: b, porque: `${b}. ${x}`,
  })),
]

// ===================== 4. el espacio y el tiempo =====================
const ESPACIOS: [string, string[], string, string][] = [
  ['La cocina era pequeña y olía a pan recién hecho; sobre la mesa había un mantel de cuadros.', ['Interior', 'Exterior'], 'Interior', 'Pasa dentro de un sitio cerrado: una cocina.'],
  ['La tormenta los pilló en mitad de la playa, sin un sitio donde refugiarse.', ['Interior', 'Exterior'], 'Exterior', 'Pasa al aire libre: en la playa.'],
  ['Entre los olivos y las tierras de cultivo se veía la torre de la iglesia del pueblo.', ['Rural', 'Urbano'], 'Rural', 'Es el campo: olivos, tierras de cultivo, un pueblo.'],
  ['Los coches pitaban en el atasco y la gente cruzaba deprisa entre los rascacielos.', ['Rural', 'Urbano'], 'Urbano', 'Es una ciudad: coches, atascos, rascacielos.'],
  ['Era un prado verde junto a un arroyo de agua clara; los pájaros cantaban entre las flores.', ['Locus amoenus (ameno)', 'Locus terribilis (siniestro)'], 'Locus amoenus (ameno)', 'Un lugar agradable y bello: locus amoenus.'],
  ['El bosque era oscuro, de árboles retorcidos; aullaban los lobos y no se veía la luna.', ['Locus amoenus (ameno)', 'Locus terribilis (siniestro)'], 'Locus terribilis (siniestro)', 'Un lugar que da miedo: locus terribilis.'],
  ['El castillo, en ruinas, asomaba entre la niebla; en sus torres anidaban los cuervos.', ['Locus amoenus (ameno)', 'Locus terribilis (siniestro)'], 'Locus terribilis (siniestro)', 'Un lugar siniestro: locus terribilis.'],
  ['La nave aterrizó en un planeta de arena morada con tres soles en el cielo.', ['Realista', 'Fantástico'], 'Fantástico', 'Un lugar que no existe: espacio fantástico.'],
  ['La historia pasa en un barrio de Toledo, entre la plaza de Zocodover y el río Tajo.', ['Realista', 'Fantástico'], 'Realista', 'Lugares que existen: espacio realista (y con topónimos: Toledo, Zocodover, Tajo).'],
]
type Orden = (typeof ORDENES)[number]
const ORDEN: [string, Orden][] = [
  ['Un día, Juan salió de casa. Por la tarde llegó a la ciudad. Al día siguiente encontró trabajo y, un año después, se casó.', 'Lineal'],
  ['Nació en un pueblo de Cuenca. A los dieciocho años se fue a estudiar a Madrid y allí conoció a su mejor amiga.', 'Lineal'],
  ['—¡Corre, que nos alcanzan! —gritó Leo mientras saltaban la valla. Ninguno de los dos entendía aún cómo habían llegado hasta allí.', 'In media res'],
  ['La puerta se cerró de golpe detrás de ella. Estaba sola, a oscuras y con la llave equivocada en la mano. Todo había empezado tres días antes…', 'In media res'],
  ['Mientras miraba la foto, Elena recordó aquel verano de hacía veinte años, cuando vivía en casa de su abuela.', 'Flashback'],
  ['Cerró los ojos y volvió a verse con ocho años, en el patio del colegio, el día que conoció a Pablo.', 'Flashback'],
  ['Años después, cuando ya era médica, Lucía recordaría aquella tarde en que decidió estudiar.', 'Flashforward'],
  ['Todavía no lo sabía, pero aquel perro le iba a salvar la vida tres años más tarde.', 'Flashforward'],
]
const TIEMPO: [string, 'Tiempo interno' | 'Tiempo externo'][] = [
  ['La historia dura tres días.', 'Tiempo interno'], ['Los hechos ocurren a lo largo de un verano.', 'Tiempo interno'],
  ['La novela cuenta toda la vida del protagonista, de niño a viejo.', 'Tiempo interno'],
  ['La novela transcurre en la Edad Media.', 'Tiempo externo'], ['La acción pasa en España, en los años sesenta.', 'Tiempo externo'],
  ['El cuento se sitúa en la época de los romanos.', 'Tiempo externo'],
]
const P_ESPACIO: PreguntaNar[] = [
  ...ESPACIOS.map(([t, ops, b, x], i): PreguntaNar => ({
    id: `esp-${i}`, modo: 'espacio', grupo: 'espacio', tipo: 'nar_espacio', enunciado: '¿Qué tipo de espacio es?', texto: [t], opciones: ops, bien: b, porque: x,
  })),
  ...ORDEN.map(([t, b], i): PreguntaNar => ({
    id: `ord-${i}`, modo: 'espacio', grupo: 'orden', tipo: 'nar_orden', enunciado: '¿Cómo está ordenado el tiempo en este fragmento?', texto: [t],
    opciones: ORDENES, bien: b, porque: `${b}: ${QUE_ES_ORDEN[b]}.${b === 'Lineal' ? '' : ' Es una estructura no lineal (con saltos temporales).'}`,
    pista: Object.fromEntries(ORDENES.map((o) => [o, `${o}: ${QUE_ES_ORDEN[o]}.`])),
  })),
  ...TIEMPO.map(([t, b], i): PreguntaNar => ({
    id: `tiem-${i}`, modo: 'espacio', grupo: 'tiempo', tipo: 'nar_tiempo', enunciado: '¿De qué tiempo habla: interno o externo?', texto: [t],
    opciones: ['Tiempo interno', 'Tiempo externo'], bien: b,
    porque: b === 'Tiempo interno' ? 'Tiempo interno: la duración de los sucesos (días, años…) y su orden.' : 'Tiempo externo: el periodo histórico en el que se desarrolla la acción.',
  })),
]

// ===================== 5. definiciones (mapa de la pág. 232) =====================
export const DEFINICIONES_NAR: { que: string; es: string; grupo: string }[] = [
  { grupo: 'general', que: 'La narración', es: 'Texto en el que se relatan los sucesos que ocurren a unos personajes, en un tiempo y lugar determinados, contados por un narrador.' },
  { grupo: 'general', que: 'El narrador', es: 'Quien cuenta la historia. No hay que confundirlo con el autor.' },
  { grupo: 'general', que: 'La acción', es: 'El conjunto de sucesos (motivos) que forman una historia.' },
  { grupo: 'general', que: 'Los personajes', es: 'No son personas, sino seres de ficción.' },
  { grupo: 'general', que: 'El espacio', es: 'El lugar donde se desarrolla la acción.' },
  { grupo: 'motivos', que: 'Los motivos dinámicos', es: 'Hacen avanzar la acción con ritmo rápido: verbos de acción, pretérito perfecto simple, elipsis.' },
  { grupo: 'motivos', que: 'Los motivos estáticos', es: 'Ralentizan la acción con descripciones y diálogos: sustantivos, adjetivos, pretérito imperfecto.' },
  { grupo: 'narrador', que: 'El narrador interno', es: 'Cuenta en 1.ª persona (yo) y participa en la historia: protagonista, secundario o testigo.' },
  { grupo: 'narrador', que: 'El narrador externo', es: 'Cuenta en 3.ª persona (él, ella) y no participa en la historia: observador u omnisciente.' },
  { grupo: 'personajes', que: 'La prosopografía', es: 'La descripción de los rasgos físicos de un personaje y de su vestimenta.' },
  { grupo: 'personajes', que: 'La etopeya', es: 'La descripción de los rasgos psíquicos y morales de un personaje, sus ideales y sus gustos.' },
  { grupo: 'personajes', que: 'Un personaje plano', es: 'Simple y superficial: no cambia a lo largo de la historia.' },
  { grupo: 'personajes', que: 'Un personaje redondo', es: 'Dinámico: evoluciona con la experiencia.' },
  { grupo: 'personajes', que: 'El estilo directo', es: 'Reproduce las palabras del personaje: verbo de lengua y comillas, guiones o dos puntos.' },
  { grupo: 'personajes', que: 'El estilo indirecto', es: 'Cuenta lo que dijo el personaje: verbo de lengua y la conjunción «que».' },
  { grupo: 'espacio', que: 'La topografía', es: 'La descripción de paisajes y ciudades en una narración.' },
  { grupo: 'espacio', que: 'Los topónimos', es: 'Los nombres de lugares: Sevilla, Madrid, el Duero, los Pirineos…' },
  { grupo: 'espacio', que: 'El locus amoenus', es: 'Un espacio ameno: un lugar agradable y bello.' },
  { grupo: 'espacio', que: 'El locus terribilis', es: 'Un espacio siniestro: un lugar que da miedo.' },
  { grupo: 'tiempo', que: 'El tiempo interno', es: 'La duración de los sucesos (días, años…) y su ordenación en el tiempo.' },
  { grupo: 'tiempo', que: 'El tiempo externo', es: 'El periodo histórico en el que se desarrolla la acción.' },
  { grupo: 'tiempo', que: 'In media res', es: 'Estructura no lineal: la historia empieza por la mitad.' },
  { grupo: 'tiempo', que: 'El flashback', es: 'Salto temporal que regresa al pasado.' },
  { grupo: 'tiempo', que: 'El flashforward', es: 'Salto temporal que adelanta un hecho futuro.' },
]
const P_DEFINICIONES: PreguntaNar[] = DEFINICIONES_NAR.map((d) => {
  const mismos = DEFINICIONES_NAR.filter((x) => x.grupo === d.grupo && x.que !== d.que).map((x) => x.que)
  const otros = DEFINICIONES_NAR.filter((x) => x.grupo !== d.grupo).map((x) => x.que)
  return {
    id: 'def-' + d.que, modo: 'definiciones', grupo: d.grupo, tipo: 'nar_definicion', enunciado: '¿De qué habla esta definición?', texto: [d.es],
    opciones: [d.que, ...[...mismos.slice(0, 3), ...otros].slice(0, 3)], mezclar: true, bien: d.que, porque: `${d.que}: ${d.es[0].toLowerCase() + d.es.slice(1)}`,
    pista: Object.fromEntries(DEFINICIONES_NAR.map((x) => [x.que, `No. ${x.que}: ${x.es[0].toLowerCase() + x.es.slice(1)}`])),
  }
})

export const PREGUNTAS_NAR: PreguntaNar[] = [...P_NARRADOR, ...P_ACCION, ...P_PERSONAJES, ...P_ESPACIO, ...P_DEFINICIONES]

export const CUPOS_NAR: Record<ModoNar, [string, number][]> = {
  narrador: [['int-prota', 2], ['int-otro', 3], ['externo', 3]],
  accion: [['motivos', 5], ['estructura', 3]],
  personajes: [['verosimilitud', 2], ['importancia', 2], ['profundidad', 2], ['retrato', 2], ['estilo', 2]],
  espacio: [['espacio', 4], ['orden', 4], ['tiempo', 2]],
  definiciones: [['general', 2], ['motivos', 1], ['narrador', 1], ['personajes', 2], ['espacio', 1], ['tiempo', 2]],
}
