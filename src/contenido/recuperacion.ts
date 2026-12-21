// Plan para la recuperación de Mates de la 1.ª evaluación (examen el 15 de enero).
// 20-30 minutos al día. Lo de cada día sale en «Para hoy» de la portada.
export const EXAMEN = '2027-01-15'

export interface Dia { fecha: string; texto: string; ruta: string }
export interface Semana { desde: string; hasta: string; tema: string; ruta: string; listo: boolean; dias?: Dia[] }

export const SEMANAS: Semana[] = [
  {
    desde: '2026-12-17', hasta: '2026-12-23', tema: 'mcm y MCD', ruta: 'mates/mcm', listo: true,
    dias: [
      { fecha: '2026-12-17', texto: 'Ver la explicación y descomponer en factores primos', ruta: 'mates/mcm/explicacion' },
      { fecha: '2026-12-18', texto: 'MCD y mcm de dos números', ruta: 'mates/mcm/dos' },
      { fecha: '2026-12-19', texto: 'Los de tu hoja y tus apuntes', ruta: 'mates/mcm/clase' },
      { fecha: '2026-12-20', texto: 'Problemas de mcm y MCD', ruta: 'mates/mcm/problemas' },
      { fecha: '2026-12-21', texto: 'Los de tu hoja y tus apuntes, otra vez', ruta: 'mates/mcm/clase' },
      { fecha: '2026-12-22', texto: 'Sin ayudas, como en el examen', ruta: 'mates/mcm/sin-ayuda' },
      { fecha: '2026-12-23', texto: 'Problemas y luego sin ayudas', ruta: 'mates/mcm/problemas' },
    ],
  },
  {
    desde: '2026-12-24', hasta: '2026-12-30', tema: 'Números naturales: operaciones combinadas, potencias, raíces y problemas', ruta: 'mates/naturales', listo: true,
    dias: [
      { fecha: '2026-12-24', texto: 'Ver la explicación (el orden y los corchetes)', ruta: 'mates/naturales/explicacion' },
      { fecha: '2026-12-25', texto: 'Potencias y raíces', ruta: 'mates/naturales/potencias' },
      { fecha: '2026-12-26', texto: 'Operaciones combinadas, paso a paso', ruta: 'mates/naturales/paso-a-paso' },
      { fecha: '2026-12-27', texto: 'Las de tu hoja', ruta: 'mates/naturales/hoja' },
      { fecha: '2026-12-28', texto: 'Problemas', ruta: 'mates/naturales/problemas' },
      { fecha: '2026-12-29', texto: 'Potencias de la misma base y las de tu hoja otra vez', ruta: 'mates/naturales/misma-base' },
      { fecha: '2026-12-30', texto: 'Sin ayudas, como en el examen', ruta: 'mates/naturales/sin-ayuda' },
    ],
  },
  {
    desde: '2026-12-31', hasta: '2027-01-06', tema: 'Números enteros: signos, operaciones combinadas y problemas', ruta: 'mates/enteros', listo: true,
    dias: [
      { fecha: '2026-12-31', texto: 'Ver la explicación y sumar y restar con signos', ruta: 'mates/enteros/explicacion' },
      { fecha: '2027-01-01', texto: 'Multiplicar, dividir y potencias con signos', ruta: 'mates/enteros/productos' },
      { fecha: '2027-01-02', texto: 'Operaciones combinadas, paso a paso (tu ficha «más, menos»)', ruta: 'mates/enteros/paso-a-paso' },
      { fecha: '2027-01-03', texto: 'Las de tu hoja', ruta: 'mates/enteros/hoja' },
      { fecha: '2027-01-04', texto: 'Problemas', ruta: 'mates/enteros/problemas' },
      { fecha: '2027-01-05', texto: 'Las de tu hoja otra vez', ruta: 'mates/enteros/hoja' },
      { fecha: '2027-01-06', texto: 'Sin ayudas, como en el examen', ruta: 'mates/enteros/sin-ayuda' },
    ],
  },
  {
    desde: '2027-01-07', hasta: '2027-01-10', tema: 'Fracciones: común denominador, operaciones y problemas', ruta: 'mates/fracciones', listo: true,
    dias: [
      { fecha: '2027-01-07', texto: 'Ver la explicación y sumar y restar fracciones', ruta: 'mates/fracciones/explicacion' },
      { fecha: '2027-01-08', texto: 'Multiplicar y dividir (en cruz) y luego sumar y restar otra vez', ruta: 'mates/fracciones/productos' },
      { fecha: '2027-01-09', texto: 'Operaciones combinadas paso a paso y las de tu hoja', ruta: 'mates/fracciones/paso-a-paso' },
      { fecha: '2027-01-10', texto: 'Problemas y, si te da tiempo, las de tu hoja', ruta: 'mates/fracciones/problemas' },
    ],
  },
  {
    desde: '2027-01-11', hasta: '2027-01-14', tema: 'Todo mezclado, lo que más falla y simulacro de examen', ruta: 'mates/final', listo: true,
    dias: [
      { fecha: '2027-01-11', texto: 'Lo que más te falla', ruta: 'mates/final/falla' },
      { fecha: '2027-01-12', texto: 'Todo mezclado', ruta: 'mates/final/mezcla' },
      { fecha: '2027-01-13', texto: 'Simulacro de examen', ruta: 'mates/final/simulacro' },
      { fecha: '2027-01-14', texto: 'Lo que más te falla, con lo del simulacro', ruta: 'mates/final/falla' },
    ],
  },
]

export const hoyISO = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Lo que toca hoy (antes del 17/12, lo del primer día; después del examen, nada). */
export function paraHoy(hoy = hoyISO()): { semana: Semana; dia?: Dia } | null {
  if (hoy > EXAMEN) return null
  const s = SEMANAS.find((x) => hoy >= x.desde && hoy <= x.hasta) ?? (hoy < SEMANAS[0].desde ? SEMANAS[0] : null)
  if (!s) return null
  const dia = s.dias?.find((d) => d.fecha === hoy) ?? (hoy < s.desde ? s.dias?.[0] : undefined)
  return { semana: s, dia }
}

export const fechaCorta = (iso: string) => { const [, m, d] = iso.split('-'); return `${Number(d)}/${Number(m)}` }
