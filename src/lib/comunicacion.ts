// Lengua 1 · La comunicación y las lenguas de España: tipos de fallo y lo que es cada cosa
// (con las palabras del mapa de ideas de su libro, Radix pág. 24, y las págs. 8-23).
// Las funciones del lenguaje NO están en su libro: van en la versión habitual de 1.º ESO
// (decisión del usuario del 20/12); si aparecen sus apuntes, contrastarlas.

export type TipoCom =
  | 'com_elementos' | 'com_funciones' | 'com_tipos' | 'com_conversacion' | 'com_estructura'
  | 'com_lenguas' | 'com_donde' | 'com_bilinguismo' | 'com_rasgos' | 'com_dialectos'
  | 'com_niveles' | 'com_registro' | 'com_jerga' | 'com_definicion'

export const ETIQUETAS_COMUNICACION: Record<TipoCom, string> = {
  com_elementos: 'Confunde los elementos de la comunicación (emisor, receptor, mensaje, canal, código, situación)',
  com_funciones: 'No reconoce la función del lenguaje de una frase',
  com_tipos: 'Confunde comunicación verbal (oral o escrita) y no verbal (gestos o imágenes)',
  com_conversacion: 'Confunde conversación espontánea y planificada',
  com_estructura: 'No reconoce la parte de la conversación (apertura, presentación, desarrollo, cierre)',
  com_lenguas: 'Confunde lengua oficial, cooficial, histórica y dialecto',
  com_donde: 'No recuerda dónde se habla una lengua de España',
  com_bilinguismo: 'Confunde bilingüismo y diglosia',
  com_rasgos: 'Confunde seseo, ceceo y aspiración de la s',
  com_dialectos: 'No recuerda qué clase de dialecto es (meridional, de transición, histórico)',
  com_niveles: 'Confunde los niveles de uso (culto, medio, popular, vulgar)',
  com_registro: 'Confunde registro formal e informal',
  com_jerga: 'No reconoce una jerga',
  com_definicion: 'No recuerda una definición del tema de la comunicación',
}

/** Los seis elementos, con la definición de su libro. */
export const ELEMENTOS = ['Emisor', 'Receptor', 'Mensaje', 'Canal', 'Código', 'Situación'] as const
export type Elemento = (typeof ELEMENTOS)[number]
export const QUE_ES_ELEMENTO: Record<Elemento, string> = {
  Emisor: 'quien elabora y transmite el mensaje',
  Receptor: 'quien recibe e interpreta el mensaje',
  Mensaje: 'la información que se transmite',
  Canal: 'el medio físico por el que circula el mensaje',
  Código: 'el sistema de signos y reglas para cifrar el mensaje (una lengua, por ejemplo)',
  Situación: 'las circunstancias presentes en el acto de comunicación (dónde, cuándo, qué está pasando)',
}

/** Funciones del lenguaje (versión habitual de 1.º ESO) y el elemento en el que se centra cada una. */
export const FUNCIONES = ['Expresiva', 'Apelativa', 'Representativa', 'Fática', 'Metalingüística', 'Poética'] as const
export type Funcion = (typeof FUNCIONES)[number]
export const FUNCION: Record<Funcion, { otroNombre: string; elemento: Elemento | 'Contexto'; que: string }> = {
  Expresiva: { otroNombre: 'o emotiva', elemento: 'Emisor', que: 'el emisor expresa lo que siente, lo que le pasa o lo que opina' },
  Apelativa: { otroNombre: 'o conativa', elemento: 'Receptor', que: 'el emisor quiere que el receptor haga algo: le ordena, le pide, le pregunta o le aconseja' },
  Representativa: { otroNombre: 'o referencial', elemento: 'Contexto', que: 'se informa de algo de forma objetiva, sin dar sentimientos ni opiniones' },
  Fática: { otroNombre: '', elemento: 'Canal', que: 'sirve para abrir, mantener, comprobar o cerrar la comunicación' },
  Metalingüística: { otroNombre: '', elemento: 'Código', que: 'se usa la lengua para hablar de la propia lengua' },
  Poética: { otroNombre: '', elemento: 'Mensaje', que: 'se cuida la forma del mensaje para que sea bonito o llame la atención' },
}

export const TIPOS_COM = ['Verbal oral', 'Verbal escrita', 'No verbal: gestos', 'No verbal: imágenes'] as const
export const PARTES_CONV = ['Apertura', 'Presentación', 'Desarrollo', 'Cierre'] as const
export const QUE_ES_PARTE: Record<(typeof PARTES_CONV)[number], string> = {
  Apertura: 'el saludo inicial, la toma de contacto',
  Presentación: 'la introducción del tema',
  Desarrollo: 'el intercambio de mensajes en torno al tema',
  Cierre: 'la despedida, el fin de la comunicación',
}
export const NIVELES = ['Culto', 'Medio o estándar', 'Popular', 'Vulgar (incorrecto)'] as const
export const QUE_ES_NIVEL: Record<(typeof NIVELES)[number], string> = {
  Culto: 'el de hablantes instruidos que manejan el idioma con soltura y lo adaptan a cada situación',
  'Medio o estándar': 'el que se usa en los medios de comunicación: correcto y sin palabras difíciles',
  Popular: 'el de la vida diaria: espontáneo y natural',
  'Vulgar (incorrecto)': 'el que tiene errores por falta de formación («cocreta», «vinistes», «contra más»)',
}
