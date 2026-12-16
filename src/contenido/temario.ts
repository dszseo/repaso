// Asignaturas y módulos. Cada módulo sale de lo que han dado en clase.
export interface Modulo { id: string; titulo: string; texto: string; listo: boolean }
export interface Asignatura { id: string; nombre: string; modulos: Modulo[] }

export const TEMARIO: Asignatura[] = [
  {
    id: 'mates', nombre: 'Matemáticas',
    modulos: [
      { id: 'division', titulo: 'Divisiones con decimales', texto: 'Mover la coma, la coma en el cociente y cuándo añadir ceros.', listo: true },
      { id: 'naturales', titulo: 'Números naturales', texto: 'Operaciones y problemas.', listo: false },
      { id: 'enteros', titulo: 'Números enteros', texto: 'Signos, paréntesis y orden de las operaciones.', listo: false },
      { id: 'fracciones', titulo: 'Fracciones', texto: 'Equivalentes, común denominador y operaciones.', listo: false },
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
    // Los temas se añaden según los vaya dando en clase.
    id: 'lengua', nombre: 'Lengua',
    modulos: [],
  },
]
