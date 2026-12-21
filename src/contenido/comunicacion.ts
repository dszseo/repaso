// Lengua 1 · La comunicación y las lenguas de España (recuperación de Lengua de la 1.ª evaluación).
// Situaciones y frases de su libro (Radix, págs. 8-23: la receta de los cocineros, el chico del metro,
// la vendedora, el controlador aéreo, la conversación de Inés y su padre, las frases de la actividad 19
// y los vulgarismos de la 20) y otras del mismo tipo. Las funciones del lenguaje, en la versión habitual
// de 1.º ESO (no vienen en su libro).
import type { PreguntaE } from '../componentes/Pregunta'
import {
  type Elemento, type Funcion, type TipoCom, ELEMENTOS, FUNCION, FUNCIONES, NIVELES, PARTES_CONV, QUE_ES_ELEMENTO, QUE_ES_NIVEL, QUE_ES_PARTE, TIPOS_COM,
} from '../lib/comunicacion'

export type ModoCom = 'elementos' | 'funciones' | 'tipos' | 'lenguas' | 'variedades' | 'definiciones'

export interface Pregunta extends PreguntaE { modo: ModoCom; tipo: TipoCom }

const pistaDe = (que: Record<string, string>, palabra = 'es') =>
  Object.fromEntries(Object.entries(que).map(([k, v]) => [k, `${k} ${palabra} ${v}.`]))

// ===================== 1. elementos de la comunicación =====================
interface Situacion { id: string; texto: string; partes: Partial<Record<Elemento, string>> }
const SITUACIONES: Situacion[] = [
  { id: 'receta', texto: 'En la cocina de un restaurante, una cocinera le dice a su compañero: «¡Ganaremos una estrella con esta receta!».',
    partes: { Emisor: 'la cocinera', Receptor: 'su compañero', Mensaje: 'que ganarán una estrella con la receta', Canal: 'el aire, por donde viaja su voz', Código: 'la lengua castellana', Situación: 'la cocina, mientras preparan una receta' } },
  { id: 'metro', texto: 'Un chico le pregunta la hora a una señora en una estación de metro.',
    partes: { Emisor: 'el chico', Receptor: 'la señora', Mensaje: '«¿Qué hora es?»', Canal: 'el aire, por donde viaja su voz', Código: 'el castellano', Situación: 'una estación de metro' } },
  { id: 'aspiradora', texto: 'En una tienda, una vendedora le dice a un comprador cuánto cuesta una aspiradora.',
    partes: { Emisor: 'la vendedora', Receptor: 'el comprador', Mensaje: 'el precio de la aspiradora', Situación: 'una tienda, un cliente que quiere comprar' } },
  { id: 'avion', texto: 'Un controlador aéreo, por la radio, le da al piloto de un avión permiso para entrar en la pista número 2.',
    partes: { Emisor: 'el controlador aéreo', Receptor: 'el piloto', Mensaje: 'que puede entrar en la pista 2', Canal: 'las ondas de la radio', Situación: 'un aeropuerto, un avión a punto de aterrizar' } },
  { id: 'nota', texto: 'Tu madre te deja una nota en la nevera: «Compra pan al volver del instituto».',
    partes: { Emisor: 'tu madre', Receptor: 'tú', Mensaje: 'que compres pan al volver', Canal: 'el papel de la nota', Código: 'el castellano escrito', Situación: 'en casa, por la mañana, antes de irse' } },
  { id: 'arbitro', texto: 'En un partido de fútbol, el árbitro pita y le enseña la tarjeta roja a un jugador.',
    partes: { Emisor: 'el árbitro', Receptor: 'el jugador', Mensaje: 'que está expulsado', Código: 'las reglas del fútbol: el silbato y las tarjetas', Situación: 'un partido de fútbol, justo después de una falta' } },
  { id: 'whatsapp', texto: 'Una amiga te escribe por WhatsApp un sábado: «¿Quedamos a las cinco en el parque?».',
    partes: { Emisor: 'tu amiga', Receptor: 'tú', Mensaje: 'si quedáis a las cinco en el parque', Canal: 'la pantalla del móvil', Código: 'el castellano escrito', Situación: 'un sábado, entre amigas, para quedar' } },
  { id: 'clase', texto: 'En clase de Lengua, la profesora explica a sus alumnos qué es un lexema.',
    partes: { Emisor: 'la profesora', Receptor: 'los alumnos', Mensaje: 'qué es un lexema', Canal: 'el aire, por donde viaja su voz', Código: 'el castellano', Situación: 'una clase de Lengua en el instituto' } },
  { id: 'tiempo', texto: 'En el telediario, una presentadora cuenta a los espectadores que mañana nevará en Cuenca.',
    partes: { Emisor: 'la presentadora', Receptor: 'los espectadores', Mensaje: 'que mañana nevará en Cuenca', Canal: 'la televisión', Código: 'el castellano', Situación: 'el telediario, la sección del tiempo' } },
]
const pistaElem = pistaDe(QUE_ES_ELEMENTO)
const P_ELEMENTOS: Pregunta[] = SITUACIONES.flatMap((s) => (Object.entries(s.partes) as [Elemento, string][]).map(([el, cosa]) => ({
  id: `elem-${s.id}-${el}`, modo: 'elementos' as const, grupo: el, tipo: 'com_elementos' as const,
  enunciado: `En esta situación, ¿qué elemento de la comunicación es «${cosa}»?`, texto: [s.texto],
  opciones: ELEMENTOS, bien: el, porque: `«${cosa}» es el ${el.toLowerCase()}: ${QUE_ES_ELEMENTO[el]}.`, pista: pistaElem,
})))

// ===================== 2. funciones del lenguaje =====================
const FRASES_FUNCION: [string, Funcion][] = [
  ['¡Qué miedo he pasado en la película!', 'Expresiva'], ['Estoy contentísima con mi nota.', 'Expresiva'],
  ['¡Ay, cómo me duele la muela!', 'Expresiva'], ['Me encanta el chocolate con churros.', 'Expresiva'], ['¡Qué pena que se acaben las vacaciones!', 'Expresiva'],
  ['Cierra la puerta, por favor.', 'Apelativa'], ['¿Me prestas un boli?', 'Apelativa'], ['No toques eso, que quema.', 'Apelativa'],
  ['Lucía, ven aquí ahora mismo.', 'Apelativa'], ['Deberías abrigarte, que hace frío.', 'Apelativa'],
  ['Madrid es la capital de España.', 'Representativa'], ['El agua hierve a cien grados.', 'Representativa'],
  ['Mañana lloverá en Toledo.', 'Representativa'], ['El vasco es la única lengua de España que no viene del latín.', 'Representativa'], ['El tren sale a las ocho y cuarto.', 'Representativa'],
  ['¿Hola? ¿Me oyes? Se corta…', 'Fática'], ['¿Sigues ahí?', 'Fática'], ['Bueno, pues… eso.', 'Fática'], ['Hola, ¿qué tal?', 'Fática'], ['Vale, vale… sí, sí.', 'Fática'],
  ['«Casa» es un sustantivo.', 'Metalingüística'], ['«Árbol» lleva tilde porque es llana y acaba en ele.', 'Metalingüística'],
  ['«Hierba» se escribe con hache.', 'Metalingüística'], ['En «gatito», el morfema «it» es diminutivo.', 'Metalingüística'], ['«Feliz» e «infeliz» son de la misma familia léxica.', 'Metalingüística'],
  ['Verde que te quiero verde. Verde viento. Verdes ramas.', 'Poética'], ['En abril, aguas mil.', 'Poética'],
  ['Las nubes eran algodón sobre el cielo azul.', 'Poética'], ['Ande yo caliente y ríase la gente.', 'Poética'], ['Tus ojos son dos luceros.', 'Poética'],
]
const nombreFun = (f: Funcion) => `${f}${FUNCION[f].otroNombre ? ' ' + FUNCION[f].otroNombre : ''}`
const elementoFun = (f: Funcion) => (FUNCION[f].elemento === 'Contexto' ? 'el contexto, la realidad de la que se habla' : 'el ' + FUNCION[f].elemento.toLowerCase())
const P_FUNCIONES: Pregunta[] = FRASES_FUNCION.map(([frase, f], i) => ({
  id: `fun-${i}`, modo: 'funciones', grupo: f, tipo: 'com_funciones', enunciado: '¿Qué función del lenguaje predomina en esta frase?',
  texto: [frase], opciones: FUNCIONES, bien: f,
  porque: `Función ${nombreFun(f).toLowerCase()}: ${FUNCION[f].que}. Se centra en ${elementoFun(f)}.`,
  pista: Object.fromEntries(FUNCIONES.map((g) => [g, `En la ${g.toLowerCase()}, ${FUNCION[g].que}. ¿Es eso lo que hace esta frase?`])),
}))

// ===================== 3. tipos de comunicación y la conversación =====================
const QUE_ES_TIPO: Record<string, string> = {
  'Verbal oral': 'con palabras habladas', 'Verbal escrita': 'con palabras escritas',
  'No verbal: gestos': 'sin palabras, con el cuerpo: gestos, la cara, la postura', 'No verbal: imágenes': 'sin palabras, con dibujos, fotos, señales o símbolos',
}
const NOMBRE_TIPO: Record<string, string> = { 'Verbal oral': 'verbal oral', 'Verbal escrita': 'verbal escrita', 'No verbal: gestos': 'no verbal gestual', 'No verbal: imágenes': 'no verbal mediante imágenes' }
const EJ_TIPOS: [string, (typeof TIPOS_COM)[number]][] = [
  ['Llamas a tu abuela por teléfono.', 'Verbal oral'], ['La profesora explica la lección en voz alta.', 'Verbal oral'], ['Escuchas un pódcast.', 'Verbal oral'],
  ['Le escribes una carta a una amiga.', 'Verbal escrita'], ['Lees un mensaje de WhatsApp.', 'Verbal escrita'], ['Lees un cartel que dice «Prohibido el paso».', 'Verbal escrita'],
  ['Un amigo te guiña un ojo.', 'No verbal: gestos'], ['Alguien encoge los hombros para decir «no lo sé».', 'No verbal: gestos'], ['El público aplaude al final de la obra.', 'No verbal: gestos'],
  ['Una señal con un cigarro tachado.', 'No verbal: imágenes'], ['El dibujo de un muñeco en la puerta del baño.', 'No verbal: imágenes'], ['Un plano del metro con líneas de colores.', 'No verbal: imágenes'],
]
const EJ_CONV: [string, 'Espontánea o coloquial' | 'Planificada'][] = [
  ['Charlas con tus amigas en el recreo.', 'Espontánea o coloquial'], ['Hablas con tu familia durante la cena.', 'Espontánea o coloquial'],
  ['Te encuentras a un vecino en el ascensor y habláis del tiempo.', 'Espontánea o coloquial'],
  ['Un periodista entrevista a un político: han pactado antes los temas y las preguntas.', 'Planificada'],
  ['Un debate en clase con turnos de palabra y un tema fijado.', 'Planificada'], ['Una entrevista de trabajo.', 'Planificada'],
]
// diálogos para la estructura: [línea, parte]
export const DIALOGOS: { id: string; lineas: [string, (typeof PARTES_CONV)[number]][] }[] = [
  { id: 'ines', lineas: [ // de su libro, pág. 9
    ['Inés: ¡Hola, papá!', 'Apertura'], ['Juan: ¿Qué pasa, hija?', 'Apertura'], ['Inés: Necesito diez euros.', 'Presentación'],
    ['Juan: ¿Para qué los necesitas?', 'Desarrollo'], ['Inés: Es el cumpleaños de Jorge y quiero hacerle un regalo.', 'Desarrollo'], ['Juan: Toma, y felicítalo de mi parte.', 'Desarrollo'],
    ['Inés: Gracias, papá. Nos vemos esta noche.', 'Cierre'], ['Juan: Hasta luego, hija.', 'Cierre'],
  ] },
  { id: 'deberes', lineas: [
    ['Marta: ¡Hola, Pablo!', 'Apertura'], ['Pablo: ¡Hola! ¿Qué tal?', 'Apertura'], ['Marta: Oye, ¿tú has hecho los deberes de Mates?', 'Presentación'],
    ['Pablo: Sí. ¿Cuál te falta?', 'Desarrollo'], ['Marta: El cinco, no me sale.', 'Desarrollo'], ['Pablo: Tienes que sacar primero el mcm.', 'Desarrollo'],
    ['Marta: ¡Ah, vale! Gracias, mañana te cuento.', 'Cierre'], ['Pablo: Venga, ¡adiós!', 'Cierre'],
  ] },
]
const P_TIPOS: Pregunta[] = [
  ...EJ_TIPOS.map(([t, b], i): Pregunta => ({
    id: `tipo-${i}`, modo: 'tipos', grupo: 'tipo', tipo: 'com_tipos', enunciado: '¿Qué tipo de comunicación es?', texto: [t], opciones: TIPOS_COM, bien: b,
    porque: `Es comunicación ${NOMBRE_TIPO[b]}: ${QUE_ES_TIPO[b]}.`, pista: pistaDe(QUE_ES_TIPO),
  })),
  ...EJ_CONV.map(([t, b], i): Pregunta => ({
    id: `conv-${i}`, modo: 'tipos', grupo: 'conversacion', tipo: 'com_conversacion', enunciado: '¿Qué clase de conversación es?', texto: [t],
    opciones: ['Espontánea o coloquial', 'Planificada'], bien: b,
    porque: b === 'Planificada' ? 'Es planificada: hay un plan previo, los temas están decididos y se respetan los turnos.' : 'Es espontánea o coloquial: se improvisa, no hay plan previo y los temas salen solos.',
  })),
  ...DIALOGOS.flatMap((d) => d.lineas.map(([, parte], i): Pregunta => ({
    id: `estr-${d.id}-${i}`, modo: 'tipos', grupo: 'estructura', tipo: 'com_estructura', enunciado: '¿A qué parte de la conversación pertenece lo que está en amarillo?',
    texto: d.lineas.map(([l], j) => (j === i ? `⟦${l}⟧` : l)), opciones: PARTES_CONV, bien: parte,
    porque: `Es la ${parte.toLowerCase()}: ${QUE_ES_PARTE[parte]}.`, pista: pistaDe(QUE_ES_PARTE),
  }))),
]

// ===================== 4. las lenguas de España =====================
const CLASE_LENGUA = ['Lengua oficial en todo el Estado', 'Lengua cooficial', 'Lengua histórica', 'Dialecto del castellano'] as const
const QUE_ES_CLASE: Record<(typeof CLASE_LENGUA)[number], string> = {
  'Lengua oficial en todo el Estado': 'solo el castellano o español',
  'Lengua cooficial': 'oficial junto al castellano en su comunidad: gallego, catalán (en la Comunidad Valenciana, valenciano), vasco y aranés',
  'Lengua histórica': 'de origen medieval, protegida pero sin reconocimiento oficial: asturiano o bable y aragonés',
  'Dialecto del castellano': 'una variedad geográfica del castellano: andaluz, murciano, extremeño, canario, español de América',
}
const LENGUAS: [string, (typeof CLASE_LENGUA)[number], string][] = [
  ['el castellano o español', 'Lengua oficial en todo el Estado', 'Es la lengua oficial de todo el Estado.'],
  ['el gallego', 'Lengua cooficial', 'Es cooficial en Galicia.'],
  ['el catalán', 'Lengua cooficial', 'Es cooficial en Cataluña, Baleares y la Comunidad Valenciana.'],
  ['el valenciano', 'Lengua cooficial', 'Es el nombre que da el Estatuto de la Comunidad Valenciana al catalán: cooficial allí.'],
  ['el vasco o euskera', 'Lengua cooficial', 'Es cooficial en el País Vasco y en parte de Navarra.'],
  ['el aranés', 'Lengua cooficial', 'Es cooficial en Cataluña desde 2010; se habla en el Valle de Arán.'],
  ['el asturiano o bable', 'Lengua histórica', 'Es una lengua histórica: protegida, pero sin reconocimiento oficial.'],
  ['el aragonés', 'Lengua histórica', 'Es una lengua histórica: se conserva en el Pirineo de Huesca.'],
  ['el andaluz', 'Dialecto del castellano', 'Es un dialecto meridional del castellano.'],
  ['el canario', 'Dialecto del castellano', 'Es un dialecto meridional del castellano.'],
  ['el extremeño', 'Dialecto del castellano', 'Es un dialecto de transición del castellano.'],
  ['el murciano', 'Dialecto del castellano', 'Es un dialecto de transición del castellano.'],
]
const DONDE: [string, string, string[]][] = [
  ['el gallego', 'Galicia', ['Cataluña y Baleares', 'el País Vasco y parte de Navarra', 'el Valle de Arán']],
  ['el catalán', 'Cataluña, Baleares y la Comunidad Valenciana', ['Galicia', 'el País Vasco y parte de Navarra', 'Asturias']],
  ['el vasco o euskera', 'el País Vasco y parte de Navarra', ['Galicia', 'Cataluña y Baleares', 'el Pirineo de Huesca']],
  ['el aranés', 'el Valle de Arán (Lérida, Cataluña)', ['Galicia', 'el País Vasco', 'Andalucía']],
  ['el asturiano o bable', 'Asturias y zonas de León y Zamora', ['el Pirineo de Huesca', 'Galicia', 'el Valle de Arán']],
  ['el aragonés', 'el Pirineo de Huesca', ['Asturias', 'Cataluña', 'Navarra']],
]
const BIL: [string, 'Bilingüismo' | 'Diglosia'][] = [
  ['En una región se hablan dos lenguas y las dos se usan igual: en casa, en el colegio, en la tele y en el ayuntamiento.', 'Bilingüismo'],
  ['Una persona habla gallego y castellano igual de bien y usa las dos en todas partes.', 'Bilingüismo'],
  ['En un territorio se hablan dos lenguas, pero en el colegio, los periódicos y el ayuntamiento solo se usa una; la otra se habla solo en casa y con los amigos.', 'Diglosia'],
  ['En una isla hay dos lenguas: una tiene prestigio y es la de la cultura; la otra está mal vista y casi solo se usa en familia.', 'Diglosia'],
]
const P_LENGUAS: Pregunta[] = [
  ...LENGUAS.map(([l, c, x], i): Pregunta => ({
    id: `leng-${i}`, modo: 'lenguas', grupo: c === 'Dialecto del castellano' ? 'dialecto' : 'lengua', tipo: 'com_lenguas', enunciado: `¿Qué es ${l} en España?`,
    opciones: CLASE_LENGUA, bien: c, porque: x, pista: pistaDe(QUE_ES_CLASE, '→'),
  })),
  ...DONDE.map(([l, b, otras], i): Pregunta => ({
    id: `donde-${i}`, modo: 'lenguas', grupo: 'donde', tipo: 'com_donde', enunciado: `¿Dónde se habla ${l}?`, opciones: [b, ...otras], mezclar: true, bien: b,
    porque: `${l[0].toUpperCase() + l.slice(1)} se habla en ${b}.`,
  })),
  { id: 'latin', modo: 'lenguas', grupo: 'donde', tipo: 'com_lenguas', enunciado: '¿Qué lengua de España es la única que no viene del latín?',
    opciones: ['El vasco o euskera', 'El gallego', 'El catalán', 'El castellano'], mezclar: true, bien: 'El vasco o euskera',
    porque: 'El vasco es la única lengua española que no proviene del latín. Las demás son lenguas romances.' },
  ...BIL.map(([t, b], i): Pregunta => ({
    id: `bil-${i}`, modo: 'lenguas', grupo: 'bilinguismo', tipo: 'com_bilinguismo', enunciado: '¿Es bilingüismo o diglosia?', texto: [t],
    opciones: ['Bilingüismo', 'Diglosia'], bien: b,
    porque: b === 'Bilingüismo' ? 'Bilingüismo: uso y dominio de dos lenguas por igual.' : 'Diglosia: una lengua domina sobre la otra en el mismo territorio; la otra queda para lo familiar.',
  })),
]

// ===================== 5. variedades de la lengua =====================
const RASGOS = ['Seseo', 'Ceceo', 'Aspiración de la s final', '«Ustedes» en vez de «vosotros»'] as const
const QUE_ES_RASGO: Record<(typeof RASGOS)[number], string> = {
  Seseo: 'decir s donde va z o c: «sereza» por cereza', Ceceo: 'decir z donde va s: «zozo» por soso',
  'Aspiración de la s final': 'la s del final suena como una h suave: «lah botah»', '«Ustedes» en vez de «vosotros»': '«ustedes vienen» en lugar de «vosotros venís»',
}
const EJ_RASGOS: [string, (typeof RASGOS)[number]][] = [
  ['«Me he comido una sereza.»', 'Seseo'], ['«La plasa del pueblo.»', 'Seseo'], ['«Hase mucho calor.»', 'Seseo'],
  ['«Esta sopa está muy zoza.»', 'Ceceo'], ['«Zí, zeñor.»', 'Ceceo'], ['«La caza de mi abuela» (por la casa).', 'Ceceo'],
  ['«Lah botah nuevah.»', 'Aspiración de la s final'], ['«Loh niñoh están en el patio.»', 'Aspiración de la s final'],
  ['«¿Ustedes vienen al cine esta tarde?» (hablando con dos amigos).', '«Ustedes» en vez de «vosotros»'],
]
const CLASE_DIAL = ['Meridional', 'De transición', 'Del español de América', 'Histórico'] as const
const QUE_ES_DIAL: Record<(typeof CLASE_DIAL)[number], string> = {
  Meridional: 'del sur: andaluz y canario', 'De transición': 'mezcla rasgos de otras hablas: extremeño y murciano',
  'Del español de América': 'mexicano-centroamericano, caribeño, andino, chileno y rioplatense', Histórico: 'de la Edad Media: mozárabe y sefardí',
}
const DIALECTOS: [string, (typeof CLASE_DIAL)[number], string][] = [
  ['el andaluz', 'Meridional', 'El andaluz es un dialecto meridional (del sur), como el canario.'],
  ['el canario', 'Meridional', 'El canario es un dialecto meridional, como el andaluz.'],
  ['el extremeño', 'De transición', 'El extremeño es de transición: tiene rasgos del andaluz y del asturleonés.'],
  ['el murciano', 'De transición', 'El murciano es de transición: tiene influencia del aragonés, del valenciano y del andaluz.'],
  ['el rioplatense (Argentina y Uruguay)', 'Del español de América', 'Es una de las cinco zonas del español de América.'],
  ['el sefardí', 'Histórico', 'Es un dialecto histórico: el de los judíos expulsados de España en 1492, que ha llegado hasta hoy.'],
  ['el mozárabe', 'Histórico', 'Es un dialecto histórico: el de los cristianos que vivían en territorio musulmán en la Edad Media.'],
]
const EJ_NIVELES: [string, (typeof NIVELES)[number], string][] = [
  ['Me permito disentir. Desde mi punto de vista, un sucedáneo jamás estará a la altura del producto original.', 'Culto', 'Vocabulario rico y preciso («disentir», «sucedáneo»): nivel culto.'],
  ['Considero imprescindible analizar las causas antes de tomar una decisión.', 'Culto', 'Vocabulario elaborado y frases bien construidas: nivel culto.'],
  ['Siempre leo un rato cuando me meto en la cama, justo antes de dormir.', 'Medio o estándar', 'Correcto, claro y sin palabras difíciles: nivel medio o estándar.'],
  ['El Gobierno ha aprobado hoy nuevas ayudas para el transporte público.', 'Medio o estándar', 'Es como hablan los medios de comunicación: nivel medio o estándar.'],
  ['Lo vi entrar en una taberna de mala muerte en la que solo había chusma. ¡Qué escalofríos, chico!', 'Popular', 'Espontáneo, expresivo y con palabras de la calle («de mala muerte», «chusma»): nivel popular.'],
  ['¡Venga, que se nos hace tarde! Coge la chaqueta y vámonos.', 'Popular', 'Es la lengua de la vida diaria, espontánea y natural: nivel popular.'],
  ['Me se ha olvidado el libro.', 'Vulgar (incorrecto)', 'Es un vulgarismo: se dice «se me ha olvidado».'],
  ['Ya me lo dijistes.', 'Vulgar (incorrecto)', 'Es un vulgarismo: se dice «dijiste».'],
  ['En el zoo vimos muchos cocrodilos.', 'Vulgar (incorrecto)', 'Es un vulgarismo: se dice «cocodrilos».'],
  ['Este agua está muy fría.', 'Vulgar (incorrecto)', 'Es un vulgarismo: «agua» es femenina; se dice «esta agua».'],
  ['Pienso de que sí.', 'Vulgar (incorrecto)', 'Es un vulgarismo: se dice «pienso que sí».'],
  ['Contra más me lo pidas, menos caso te haré.', 'Vulgar (incorrecto)', 'Es un vulgarismo: se dice «cuanto más».'],
  ['Le insultó delante mía.', 'Vulgar (incorrecto)', 'Es un vulgarismo: se dice «delante de mí».'],
]
const EJ_REGISTRO: [string, 'Formal' | 'Informal (coloquial)'][] = [
  ['Me dirijo a ustedes con el objetivo de solicitar una entrevista. Atentamente, Juan González.', 'Formal'],
  ['Le ruego que disculpe mi retraso, señora directora.', 'Formal'],
  ['Se comunica a los vecinos que el jueves se cortará el agua de 9 a 12 h.', 'Formal'],
  ['¡Perdona, tía, que llego tarde! Ahora te cuento.', 'Informal (coloquial)'],
  ['Mamá, ¿me haces un bocata para el recreo?', 'Informal (coloquial)'],
  ['Jo, qué rollo de película, ¿no?', 'Informal (coloquial)'],
]
const EJ_JERGA: [string, string][] = [
  ['«Molón, flipante, mazo, insti, finde, buen rollo.»', 'Una jerga: la de los jóvenes'],
  ['«El paciente presenta una fractura de tibia; hay que hacerle una radiografía.»', 'Una jerga: la de los médicos'],
  ['«El demandado no se presentó a la vista y el juez dictó sentencia.»', 'Una jerga: la de los abogados'],
]
const P_VARIEDADES: Pregunta[] = [
  ...EJ_RASGOS.map(([t, b], i): Pregunta => ({
    id: `rasgo-${i}`, modo: 'variedades', grupo: 'rasgos', tipo: 'com_rasgos', enunciado: '¿Qué rasgo de los dialectos del sur aparece aquí?', texto: [t],
    opciones: RASGOS, bien: b, porque: `${b}: ${QUE_ES_RASGO[b]}. Es propio del andaluz y del canario.`, pista: pistaDe(QUE_ES_RASGO, 'es'),
  })),
  ...DIALECTOS.map(([d, b, x], i): Pregunta => ({
    id: `dial-${i}`, modo: 'variedades', grupo: 'dialectos', tipo: 'com_dialectos', enunciado: `¿Qué clase de dialecto es ${d}?`,
    opciones: CLASE_DIAL, bien: b, porque: x, pista: pistaDe(QUE_ES_DIAL, '→'),
  })),
  ...EJ_NIVELES.map(([t, b, x], i): Pregunta => ({
    id: `nivel-${i}`, modo: 'variedades', grupo: b === 'Vulgar (incorrecto)' ? 'vulgar' : 'niveles', tipo: 'com_niveles', enunciado: '¿A qué nivel de uso pertenece?', texto: [t],
    opciones: NIVELES, bien: b, porque: x, pista: pistaDe(QUE_ES_NIVEL, 'es'),
  })),
  ...EJ_REGISTRO.map(([t, b], i): Pregunta => ({
    id: `reg-${i}`, modo: 'variedades', grupo: 'registro', tipo: 'com_registro', enunciado: '¿Qué registro es: formal o informal?', texto: [t],
    opciones: ['Formal', 'Informal (coloquial)'], bien: b,
    porque: b === 'Formal' ? 'Registro formal: se habla con cuidado y respeto (usted, fórmulas de cortesía), con alguien a quien no se trata con confianza o en una situación seria.' : 'Registro informal o coloquial: con confianza, frases cortas, palabras de la calle, exclamaciones.',
  })),
  ...EJ_JERGA.map(([t, b], i): Pregunta => ({
    id: `jerga-${i}`, modo: 'variedades', grupo: 'jerga', tipo: 'com_jerga', enunciado: '¿Qué variedad de la lengua es esto?', texto: [t],
    opciones: [b, 'Un dialecto: el de una zona', 'Un vulgarismo', 'El registro formal'], mezclar: true, bien: b,
    porque: 'Es una jerga: el vocabulario propio de un grupo social (los jóvenes, los raperos…) o profesional (médicos, abogados…).',
  })),
]

// ===================== 6. definiciones (palabras de su libro) =====================
export const DEFINICIONES_COM: { que: string; es: string; grupo: string }[] = [
  { grupo: 'lengua', que: 'El lenguaje', es: 'La capacidad humana para comunicarse.' },
  { grupo: 'lengua', que: 'La lengua', es: 'El sistema de signos y reglas usado para la comunicación.' },
  { grupo: 'lengua', que: 'El habla', es: 'La realización concreta de la lengua según la zona geográfica, el estrato social o los individuos.' },
  { grupo: 'lengua', que: 'El dialecto', es: 'La forma que toma una lengua en una zona geográfica: andaluz, canario, murciano…' },
  { grupo: 'lengua', que: 'El signo', es: 'El elemento físico que transmite información.' },
  { grupo: 'lengua', que: 'La comunicación', es: 'La transmisión de información mediante los signos y reglas de la lengua.' },
  ...ELEMENTOS.map((e) => ({ grupo: 'elementos', que: `El ${e.toLowerCase()}`.replace('El situación', 'La situación'), es: QUE_ES_ELEMENTO[e][0].toUpperCase() + QUE_ES_ELEMENTO[e].slice(1) + '.' })),
  { grupo: 'tipos', que: 'La comunicación verbal', es: 'La que se produce mediante signos lingüísticos o palabras. Puede ser hablada o escrita.' },
  { grupo: 'tipos', que: 'La comunicación no verbal', es: 'La que no usa palabras: gestual (lenguaje corporal) o mediante imágenes.' },
  { grupo: 'tipos', que: 'La conversación', es: 'La forma de comunicación oral más característica de los seres humanos.' },
  { grupo: 'tipos', que: 'La conversación espontánea', es: 'La improvisada: sin plan previo; tiene apertura, presentación, desarrollo y cierre.' },
  { grupo: 'tipos', que: 'La conversación planificada', es: 'La que tiene un plan previo y temas predeterminados.' },
  { grupo: 'espana', que: 'El bilingüismo', es: 'El uso y dominio de dos lenguas por igual.' },
  { grupo: 'espana', que: 'La diglosia', es: 'El dominio de una lengua sobre otra hablada en el mismo territorio.' },
  { grupo: 'espana', que: 'Las lenguas cooficiales', es: 'Las que son oficiales, junto al castellano, en cada uno de sus territorios: gallego, catalán, valenciano, vasco y aranés.' },
  { grupo: 'espana', que: 'Las lenguas históricas', es: 'Las de origen medieval, protegidas pero sin reconocimiento oficial: asturiano (bable) y aragonés.' },
  { grupo: 'espana', que: 'La jerga', es: 'El vocabulario propio de un grupo profesional o social.' },
  { grupo: 'espana', que: 'El registro', es: 'La forma de hablar, formal o informal, que elegimos según la situación.' },
  ...FUNCIONES.map((f) => ({ grupo: 'funciones', que: `La función ${nombreFun(f).toLowerCase()}`, es: FUNCION[f].que[0].toUpperCase() + FUNCION[f].que.slice(1) + '.' })),
]
const P_DEFINICIONES: Pregunta[] = DEFINICIONES_COM.map((d) => {
  // las otras opciones, del mismo grupo (para que no sea tan fácil)
  const mismos = DEFINICIONES_COM.filter((x) => x.grupo === d.grupo && x.que !== d.que).map((x) => x.que)
  const otros = DEFINICIONES_COM.filter((x) => x.grupo !== d.grupo).map((x) => x.que)
  const dist = [...mismos.slice(0, 3), ...otros].slice(0, 3)
  return {
    id: 'def-' + d.que, modo: 'definiciones', grupo: d.grupo, tipo: 'com_definicion', enunciado: '¿De qué habla esta definición?', texto: [d.es],
    opciones: [d.que, ...dist], mezclar: true, bien: d.que, porque: `${d.que}: ${d.es[0].toLowerCase() + d.es.slice(1)}`,
    pista: Object.fromEntries(DEFINICIONES_COM.map((x) => [x.que, `No. ${x.que}: ${x.es[0].toLowerCase() + x.es.slice(1)}`])),
  }
})

export const PREGUNTAS_COM: Pregunta[] = [...P_ELEMENTOS, ...P_FUNCIONES, ...P_TIPOS, ...P_LENGUAS, ...P_VARIEDADES, ...P_DEFINICIONES]

/** Cuántas de cada grupo entran en una tanda de cada práctica. */
export const CUPOS: Record<ModoCom, [string, number][]> = {
  elementos: [['Emisor', 2], ['Receptor', 2], ['Mensaje', 2], ['Canal', 1], ['Código', 1], ['Situación', 2]],
  funciones: FUNCIONES.map((f) => [f, f === 'Metalingüística' || f === 'Poética' ? 1 : 2]) as [string, number][],
  tipos: [['tipo', 4], ['conversacion', 3], ['estructura', 3]],
  lenguas: [['lengua', 3], ['dialecto', 1], ['donde', 3], ['bilinguismo', 2]],
  variedades: [['rasgos', 2], ['dialectos', 2], ['niveles', 2], ['vulgar', 1], ['registro', 2], ['jerga', 1]],
  definiciones: [['lengua', 2], ['elementos', 2], ['tipos', 1], ['espana', 2], ['funciones', 1]],
}
