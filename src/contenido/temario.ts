// Asignaturas y módulos. Cada módulo sale de lo que han dado en clase.
export interface Modulo { id: string; titulo: string; texto: string; listo: boolean }
export interface Asignatura { id: string; nombre: string; modulos: Modulo[] }

export const TEMARIO: Asignatura[] = [
  {
    id: 'mates', nombre: 'Matemáticas',
    modulos: [
      { id: 'recuperacion', titulo: 'Recuperación del 15 de enero', texto: 'El plan día a día: mcm y MCD, naturales, enteros y fracciones.', listo: true },
      { id: 'mcm', titulo: 'mcm y MCD', texto: 'Descomponer con la raya, MCD, mcm y problemas.', listo: true },
      { id: 'naturales', titulo: 'Números naturales', texto: 'Operaciones combinadas, potencias, raíces y problemas.', listo: true },
      { id: 'enteros', titulo: 'Números enteros', texto: 'Signos, paréntesis y orden de las operaciones.', listo: true },
      { id: 'fracciones', titulo: 'Fracciones', texto: 'Simplificar, común denominador con el mcm, multiplicar, dividir en cruz y problemas.', listo: true },
      { id: 'final', titulo: 'Repaso final y simulacro', texto: 'Lo que más te falla, todo mezclado y un examen de prueba.', listo: true },
      { id: 'division', titulo: 'Divisiones con decimales', texto: 'Mover la coma, la coma en el cociente y cuándo añadir ceros.', listo: true },
    ],
  },
  {
    id: 'ingles', nombre: 'Inglés',
    modulos: [
      { id: 'unit1', titulo: 'Grammar & Vocabulary 1', texto: '', listo: false },
      { id: 'unit2', titulo: 'Grammar & Vocabulary 2', texto: '', listo: false },
      { id: 'reading', titulo: 'Reading', texto: '', listo: false },
      { id: 'listening', titulo: 'Listening', texto: '', listo: false },
    ],
  },
  {
    // Recuperación de la 1.ª evaluación (medida de refuerzo): Lengua 1 y 2 y Literatura 1 y 2 de su libro (Radix).
    id: 'lengua', nombre: 'Lengua',
    modulos: [
      { id: 'palabra', titulo: 'La palabra', texto: 'Lexema y morfemas, simples, derivadas y compuestas, familia léxica y compuestos cultos.', listo: true },
      { id: 'comunicacion', titulo: 'La comunicación y las lenguas de España', texto: 'Elementos y funciones del lenguaje, la conversación, las lenguas de España y las variedades.', listo: true },
      { id: 'literatura', titulo: 'Qué es la literatura', texto: 'Medir versos, rima y estrofas, géneros y subgéneros y figuras literarias.', listo: true },
      { id: 'narracion', titulo: 'La narración', texto: 'El narrador, la acción, los personajes, el espacio y el tiempo.', listo: true },
    ],
  },
]
