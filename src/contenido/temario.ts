// Asignaturas y módulos. Cada módulo sale de lo que han dado en clase.
/** trimestre: en el que lo dieron en clase (la portada y el buscador los agrupan así). */
export interface Modulo { id: string; titulo: string; texto: string; listo: boolean; trimestre: 1 | 2 | 3 }
export interface Asignatura { id: string; nombre: string; modulos: Modulo[] }

export const TEMARIO: Asignatura[] = [
  {
    id: 'mates', nombre: 'Matemáticas',
    modulos: [
      { id: 'recuperacion', titulo: 'Recuperación del 15 de enero', texto: 'El plan día a día: mcm y MCD, naturales, enteros y fracciones.', listo: true, trimestre: 1 },
      { id: 'mcm', titulo: 'mcm y MCD', texto: 'Descomponer con la raya, MCD, mcm y problemas.', listo: true, trimestre: 1 },
      { id: 'naturales', titulo: 'Números naturales', texto: 'Operaciones combinadas, potencias, raíces y problemas.', listo: true, trimestre: 1 },
      { id: 'enteros', titulo: 'Números enteros', texto: 'Signos, paréntesis y orden de las operaciones.', listo: true, trimestre: 1 },
      { id: 'fracciones', titulo: 'Fracciones', texto: 'Simplificar, común denominador con el mcm, multiplicar, dividir en cruz y problemas.', listo: true, trimestre: 1 },
      { id: 'final', titulo: 'Repaso final y simulacro', texto: 'Lo que más te falla, todo mezclado y un examen de prueba.', listo: true, trimestre: 1 },
      { id: 'division', titulo: 'Divisiones con decimales', texto: 'Mover la coma, la coma en el cociente y cuándo añadir ceros.', listo: true, trimestre: 1 },
    ],
  },
  {
    id: 'ingles', nombre: 'Inglés',
    modulos: [
      { id: 'apuntes', titulo: 'Corrige tus apuntes', texto: 'Tus apuntes tienen errores: cómo estaba, cómo es y por qué. Empieza por aquí.', listo: true, trimestre: 1 },
      { id: 'modulo1', titulo: 'Module 1 · My life', texto: 'Describir personas, rutinas, tiempo libre, to be, have got y Present Simple.', listo: true, trimestre: 1 },
      { id: 'modulo2', titulo: 'Module 2 · Fun and games', texto: 'La casa, la ciudad, there is / there are y Present Continuous.', listo: true, trimestre: 1 },
      { id: 'modulo3', titulo: 'Module 3 · The weather', texto: 'El tiempo que hace: vocabulario, listening y reading.', listo: true, trimestre: 2 },
    ],
  },
  {
    // Recuperación de la 1.ª evaluación (medida de refuerzo): Lengua 1 y 2 y Literatura 1 y 2 de su libro (Radix).
    id: 'lengua', nombre: 'Lengua',
    modulos: [
      { id: 'palabra', titulo: 'La palabra', texto: 'Lexema y morfemas, simples, derivadas y compuestas, familia léxica y compuestos cultos.', listo: true, trimestre: 1 },
      { id: 'comunicacion', titulo: 'La comunicación y las lenguas de España', texto: 'Elementos y funciones del lenguaje, la conversación, las lenguas de España y las variedades.', listo: true, trimestre: 1 },
      { id: 'literatura', titulo: 'Qué es la literatura', texto: 'Medir versos, rima y estrofas, géneros y subgéneros y figuras literarias.', listo: true, trimestre: 1 },
      { id: 'narracion', titulo: 'La narración', texto: 'El narrador, la acción, los personajes, el espacio y el tiempo.', listo: true, trimestre: 1 },
    ],
  },
]

/** Webs de fuera para practicar, las que manda el profesorado. Salen al final de su asignatura. */
export const ENLACES: Record<string, { titulo: string; texto: string; url: string }[]> = {
  ingles: [
    { titulo: 'Burlington English', texto: 'La plataforma de tu libro. Entra con tu usuario y tu contraseña de clase.', url: 'https://app.burlingtonenglish.com/account/login' },
    { titulo: 'British Council · Listening A2', texto: 'Audios cortos con ejercicios para entrenar el oído.', url: 'https://learnenglish.britishcouncil.org/free-resources/listening/a2' },
    { titulo: 'BBC Learning English', texto: 'Vídeos, audios y ejercicios de la BBC.', url: 'https://www.bbc.co.uk/learningenglish/' },
  ],
}

export const NOMBRE_TRIMESTRE = { 1: '1.er trimestre', 2: '2.º trimestre', 3: '3.er trimestre' } as const

/** El trimestre del curso según la fecha (sep-dic, ene-mar, abr-jun). */
export function trimestreDe(fecha = new Date()): 1 | 2 | 3 {
  const m = fecha.getMonth() + 1
  return m >= 9 ? 1 : m <= 3 ? 2 : 3
}

/** El trimestre que sale abierto: el de ahora si ya tiene temas; si no, el último que tenga. */
export function trimestreAbierto(a: Asignatura, fecha = new Date()): number {
  const con = [...new Set(a.modulos.filter((m) => m.listo).map((m) => m.trimestre))].sort()
  const ahora = trimestreDe(fecha)
  if (con.includes(ahora)) return ahora
  return con.filter((t) => t <= ahora).pop() ?? con[con.length - 1] ?? ahora
}
