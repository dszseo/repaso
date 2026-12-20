// Plan de Lengua (recuperación de la 1.ª evaluación, sin fecha: evaluación continua).
// Va DESPUÉS de lo de Mates (que tiene examen el 15/01): 10-15 minutos al día.
// Al terminar un tema se pone el siguiente (comunicación, literatura, narración).
import { hoyISO } from './recuperacion'

export interface DiaLengua { fecha: string; texto: string; ruta: string; tema: string }

export const PLAN_LENGUA: DiaLengua[] = [
  { fecha: '2026-12-21', tema: 'La palabra', texto: 'Ver la explicación (capítulos 1 y 2)', ruta: 'lengua/palabra/explicacion' },
  { fecha: '2026-12-22', tema: 'La palabra', texto: 'Explicación, capítulo 3, y lexema y morfemas', ruta: 'lengua/palabra/separar' },
  { fecha: '2026-12-23', tema: 'La palabra', texto: '¿Qué morfema es?', ruta: 'lengua/palabra/morfemas' },
  { fecha: '2026-12-24', tema: 'La palabra', texto: 'Explicación, capítulo 4, y simple, derivada o compuesta', ruta: 'lengua/palabra/clases' },
  { fecha: '2026-12-26', tema: 'La palabra', texto: 'Familia léxica', ruta: 'lengua/palabra/familia' },
  { fecha: '2026-12-27', tema: 'La palabra', texto: 'Compuestos cultos', ruta: 'lengua/palabra/cultos' },
  { fecha: '2026-12-28', tema: 'La palabra', texto: 'Las definiciones', ruta: 'lengua/palabra/definiciones' },
  { fecha: '2026-12-29', tema: 'La palabra', texto: 'Lexema y morfemas, otra vez', ruta: 'lengua/palabra/separar' },
  { fecha: '2026-12-30', tema: 'Literatura', texto: 'Ver la explicación (capítulos 1 y 2)', ruta: 'lengua/literatura/explicacion' },
  { fecha: '2026-12-31', tema: 'Literatura', texto: 'Medir versos', ruta: 'lengua/literatura/medir' },
  { fecha: '2027-01-02', tema: 'Literatura', texto: 'Explicación, capítulo 3, y la rima', ruta: 'lengua/literatura/rima' },
  { fecha: '2027-01-03', tema: 'Literatura', texto: 'Las estrofas', ruta: 'lengua/literatura/estrofas' },
  { fecha: '2027-01-04', tema: 'Literatura', texto: 'Explicación, capítulo 4, y géneros y subgéneros', ruta: 'lengua/literatura/generos' },
  { fecha: '2027-01-05', tema: 'Literatura', texto: 'Explicación, capítulo 5, y figuras literarias', ruta: 'lengua/literatura/figuras' },
  { fecha: '2027-01-07', tema: 'Literatura', texto: 'Las definiciones', ruta: 'lengua/literatura/conceptos' },
  { fecha: '2027-01-08', tema: 'Literatura', texto: 'Medir versos, otra vez', ruta: 'lengua/literatura/medir' },
]

/** Lo de Lengua para hoy (o null si hoy no toca nada). */
export const lenguaHoy = (hoy = hoyISO()) => PLAN_LENGUA.find((d) => d.fecha === hoy) ?? null
