// Plan de Lengua (recuperación de la 1.ª evaluación, sin fecha: evaluación continua).
// Va DESPUÉS de lo de Mates (que tiene examen el 15/01): 10-15 minutos al día.
// Orden decidido el 20/12: la palabra → literatura → comunicación → narración. El plan acaba el 24/01.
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
  { fecha: '2027-01-09', tema: 'La comunicación', texto: 'Ver la explicación (capítulos 1 y 2)', ruta: 'lengua/comunicacion/explicacion' },
  { fecha: '2027-01-10', tema: 'La comunicación', texto: 'Los elementos de la comunicación', ruta: 'lengua/comunicacion/elementos' },
  { fecha: '2027-01-11', tema: 'La comunicación', texto: 'Las funciones del lenguaje', ruta: 'lengua/comunicacion/funciones' },
  { fecha: '2027-01-12', tema: 'La comunicación', texto: 'Explicación, capítulo 3, y tipos de comunicación', ruta: 'lengua/comunicacion/tipos' },
  { fecha: '2027-01-13', tema: 'La comunicación', texto: 'Explicación, capítulo 4, y las lenguas de España', ruta: 'lengua/comunicacion/lenguas' },
  { fecha: '2027-01-14', tema: 'La comunicación', texto: 'Explicación, capítulo 5, y las variedades de la lengua', ruta: 'lengua/comunicacion/variedades' },
  { fecha: '2027-01-16', tema: 'La comunicación', texto: 'Las definiciones', ruta: 'lengua/comunicacion/definiciones' },
  { fecha: '2027-01-17', tema: 'La comunicación', texto: 'Las funciones del lenguaje, otra vez', ruta: 'lengua/comunicacion/funciones' },
  { fecha: '2027-01-18', tema: 'La narración', texto: 'Ver la explicación (capítulos 1 y 2)', ruta: 'lengua/narracion/explicacion' },
  { fecha: '2027-01-19', tema: 'La narración', texto: 'El narrador', ruta: 'lengua/narracion/narrador' },
  { fecha: '2027-01-20', tema: 'La narración', texto: 'La acción', ruta: 'lengua/narracion/accion' },
  { fecha: '2027-01-21', tema: 'La narración', texto: 'Explicación, capítulo 3, y los personajes', ruta: 'lengua/narracion/personajes' },
  { fecha: '2027-01-22', tema: 'La narración', texto: 'Explicación, capítulo 4, y el espacio y el tiempo', ruta: 'lengua/narracion/espacio' },
  { fecha: '2027-01-23', tema: 'La narración', texto: 'Las definiciones', ruta: 'lengua/narracion/definiciones' },
  { fecha: '2027-01-24', tema: 'La narración', texto: 'El narrador, otra vez', ruta: 'lengua/narracion/narrador' },
]

/** Lo de Lengua para hoy (o null si hoy no toca nada). */
export const lenguaHoy = (hoy = hoyISO()) => PLAN_LENGUA.find((d) => d.fecha === hoy) ?? null
