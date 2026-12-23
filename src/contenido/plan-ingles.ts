// Plan de Inglés (repaso de la 1.ª evaluación, sin examen): 10 minutos al día, después de Mates y Lengua. El 14 y el 15/01, nada (examen de Mates).
import { hoyISO } from './recuperacion'
import type { DiaLengua } from './plan-lengua'

const M1 = 'Module 1 · My life', M2 = 'Module 2 · Fun and games', M3 = 'Module 3 · The weather'
export const PLAN_INGLES: DiaLengua[] = [
  { fecha: '2026-12-24', tema: 'Corrige tus apuntes', texto: 'Corrige los errores de tus apuntes', ruta: 'ingles/apuntes' },
  { fecha: '2026-12-26', tema: M1, texto: 'Explicación, capítulos 1 y 2, y to be y have got', ruta: 'ingles/modulo1/explicacion' },
  { fecha: '2026-12-27', tema: M1, texto: 'Adjetivos para describir', ruta: 'ingles/modulo1/describir' },
  { fecha: '2026-12-28', tema: M1, texto: 'Explicación, capítulo 3, y Present Simple: la -s', ruta: 'ingles/modulo1/simple' },
  { fecha: '2026-12-29', tema: M1, texto: 'Rutinas y tiempo libre', ruta: 'ingles/modulo1/rutinas' },
  { fecha: '2026-12-30', tema: M1, texto: 'Explicación, capítulo 4, y negativa y preguntas', ruta: 'ingles/modulo1/simple-neg' },
  { fecha: '2026-12-31', tema: M1, texto: 'Listening', ruta: 'ingles/modulo1/listening' },
  { fecha: '2027-01-02', tema: M1, texto: 'Explicación, capítulo 5, y always, never, at, on, in', ruta: 'ingles/modulo1/frecuencia' },
  { fecha: '2027-01-03', tema: M1, texto: 'Rutinas y tiempo libre, otra vez', ruta: 'ingles/modulo1/rutinas' },
  { fecha: '2027-01-04', tema: M1, texto: 'Reading', ruta: 'ingles/modulo1/reading' },
  { fecha: '2027-01-05', tema: M1, texto: 'Corregir y traducir frases', ruta: 'ingles/modulo1/frases' },
  { fecha: '2027-01-07', tema: M1, texto: 'Lo que más te falla', ruta: 'ingles/modulo1/falla' },
  { fecha: '2027-01-08', tema: M1, texto: 'Examen de prueba del módulo 1', ruta: 'ingles/modulo1/examen' },
  { fecha: '2027-01-09', tema: M2, texto: 'La casa', ruta: 'ingles/modulo2/casa' },
  { fecha: '2027-01-10', tema: M2, texto: 'Explicación, capítulo 1, y there is, there are', ruta: 'ingles/modulo2/hay' },
  { fecha: '2027-01-11', tema: M2, texto: 'Sitios de la ciudad', ruta: 'ingles/modulo2/ciudad' },
  { fecha: '2027-01-12', tema: M2, texto: 'Explicación, capítulos 3 y 4, y Present Continuous', ruta: 'ingles/modulo2/continuous' },
  { fecha: '2027-01-13', tema: M2, texto: 'La casa, otra vez', ruta: 'ingles/modulo2/casa' },
  { fecha: '2027-01-16', tema: M2, texto: 'Listening', ruta: 'ingles/modulo2/listening' },
  { fecha: '2027-01-17', tema: M2, texto: 'Explicación, capítulo 5, y Present Simple o Continuous', ruta: 'ingles/modulo2/simple-continuous' },
  { fecha: '2027-01-18', tema: M2, texto: 'Reading', ruta: 'ingles/modulo2/reading' },
  { fecha: '2027-01-19', tema: M2, texto: 'Explicación, capítulo 2, y much, many, a lot of', ruta: 'ingles/modulo2/cantidad' },
  { fecha: '2027-01-20', tema: M2, texto: 'Corregir y traducir frases', ruta: 'ingles/modulo2/frases' },
  { fecha: '2027-01-21', tema: M2, texto: 'Lo que más te falla', ruta: 'ingles/modulo2/falla' },
  { fecha: '2027-01-22', tema: M2, texto: 'Examen de prueba del módulo 2', ruta: 'ingles/modulo2/examen' },
  { fecha: '2027-01-23', tema: M3, texto: 'El tiempo', ruta: 'ingles/modulo3/tiempo' },
  { fecha: '2027-01-24', tema: M3, texto: 'Listening del tiempo', ruta: 'ingles/modulo3/listening' },
]
/** Lo de Inglés para hoy (o null si hoy no toca nada). */
export const inglesHoy = (hoy = hoyISO()) => PLAN_INGLES.find((d) => d.fecha === hoy) ?? null
