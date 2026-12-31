// Lo que le conviene repetir y lo que le falta de su hoja de recuperación, sacado del registro de los
// dos portátiles. Sale arriba en la portada y en el plan (lo pidió el usuario el 31/12).
import { COMBINADAS_ENT, PROBLEMAS_ENT } from '../contenido/enteros'
import { COMBINADAS_FR, PROBLEMAS_FR } from '../contenido/fracciones'
import { PROBLEMAS_MCM } from '../contenido/mcm-problemas'
import { COMBINADAS, PROBLEMAS_NAT } from '../contenido/naturales'
import { EXAMEN, SEMANAS, hoyISO } from '../contenido/recuperacion'
import type { TipoNat } from './combinadas'
import type { TipoFr } from './fracciones'
import { hechoDe } from './hechos'
import { DE_CLASE, type TipoMcm } from './mcm'
import type { Evento } from './registro'
import { idBase, loQueMasFalla } from './repaso-final'

export const TEMA_DE: Record<string, string> = { mcm: 'mcm y MCD', naturales: 'Números naturales', enteros: 'Números enteros', fracciones: 'Fracciones' }
const MODULOS = Object.keys(TEMA_DE)

/** En qué fijarse la próxima vez, según el fallo. */
export const CONSEJOS: Record<TipoMcm | TipoNat | TipoFr, string> = {
  uno: 'en la raya no se divide entre 1',
  no_primo: 'en la raya solo van números primos (2, 3, 5, 7, 11…)',
  no_divide: 'elige un primo que divida exacto',
  cociente: 'las divisiones de la raya: repásalas antes de seguir',
  exponente: 'cuenta cuántas veces sale cada primo: ese es el exponente',
  mcd_no_comun: 'en el MCD solo entran los factores comunes a todos',
  mcd_falta_comun: 'en el MCD entran todos los factores comunes',
  mcd_exponente: 'en el MCD, los comunes con el menor exponente',
  mcm_falta: 'en el mcm entran todos los factores, aunque solo estén en un número',
  mcm_exponente: 'en el mcm, cada factor con el mayor exponente',
  multiplicar: 'calcula primero las potencias y luego multiplica',
  sin_ayuda_mcd: 'en el MCD, los comunes con el menor exponente',
  sin_ayuda_mcm: 'en el mcm, todos con el mayor exponente',
  problema_tipo: 'piensa si te piden un divisor (MCD) o un múltiplo (mcm)',
  problema_datos: 'saca bien los números del enunciado',
  problema_resultado: 'repasa la cuenta del mcm o del MCD',
  problema_pregunta: 'vuelve a leer la pregunta antes de contestar',
  orden_parentesis: 'primero, lo de dentro del paréntesis',
  orden_potencia: 'las potencias y raíces van antes que las demás cuentas',
  orden_suma_antes: 'multiplicaciones y divisiones, antes que sumas y restas',
  orden_izquierda: 'de izquierda a derecha',
  calculo_suma: 'repasa las sumas',
  calculo_resta: 'repasa las restas',
  calculo_mult: 'repasa las multiplicaciones',
  calculo_div: 'repasa las divisiones',
  potencia_por_exponente: '3² es 3·3, no 3·2',
  calculo_potencia: 'escribe la potencia como multiplicación',
  raiz_entre_dos: 'la raíz no es la mitad: busca qué número por sí mismo lo da',
  calculo_raiz: 'busca qué número por sí mismo lo da',
  misma_base_producto: 'al multiplicar con la misma base, se suman los exponentes',
  misma_base_cociente_divide: 'al dividir con la misma base, se restan los exponentes',
  misma_base_cociente_suma: 'al dividir con la misma base, se restan los exponentes',
  misma_base_otro: 'misma base: al multiplicar se suman los exponentes y al dividir se restan',
  sin_ayuda: 'hazlo línea a línea, sin saltarte pasos',
  problema_operacion: 'piensa qué te preguntan antes de elegir la cuenta',
  problema_cuenta: 'la cuenta elegida está bien: calcúlala con calma',
  problema_solucion: 'repasa cada paso del problema',
  dobles_signos: '− (−) es + y + (−) es −',
  signo_suma: 'el signo: si restas más de lo que tienes, sale negativo',
  signo_producto: 'la regla de los signos: − por − da +, + por − da −',
  signo_potencia: 'un negativo con exponente par da +; con impar, −',
  fr_mcm: 'el mcm de los denominadores',
  fr_mcm_producto: 'el denominador común es el mcm, no la multiplicación de todos',
  fr_no_multiplica: 'al cambiar el denominador, cambia también el numerador',
  fr_divide_numerador: 'mcm entre el denominador y por el numerador',
  fr_equivalente: 'mcm entre el denominador y por el numerador',
  fr_numeradores: 'la suma o la resta de los numeradores',
  fr_signo: 'el signo del resultado',
  fr_mult: 'numerador por numerador y denominador por denominador',
  fr_mult_cruz: 'multiplicar es en línea; en cruz se divide',
  fr_div_recta: 'dividir es en cruz',
  fr_div_al_reves: 'al dividir en cruz, empieza por el numerador de la primera',
  fr_div: 'dividir es en cruz',
  fr_simplifica: 'para simplificar, divide los dos entre el mismo número',
  fr_sin_simplificar: 'simplifica el resultado al final',
  fr_sin_ayuda: 'hazlo línea a línea, sin saltarte pasos',
  fr_de_cantidad: 'divide entre el denominador y multiplica por el numerador',
}

export interface Recomendado { modulo: string; id: string; titulo: string; consejo?: string }

const HOJA: Record<string, string[]> = {
  mcm: [...DE_CLASE, ...PROBLEMAS_MCM].filter((x) => x.origen === 'hoja').map((x) => x.id),
  naturales: [...COMBINADAS, ...PROBLEMAS_NAT].filter((x) => x.origen === 'hoja').map((x) => x.id),
  enteros: [...COMBINADAS_ENT, ...PROBLEMAS_ENT].filter((x) => x.origen === 'hoja').map((x) => x.id),
  fracciones: [...COMBINADAS_FR, ...PROBLEMAS_FR].filter((x) => x.origen === 'hoja').map((x) => x.id),
}
const esDeHoja = (m: string, id: string) => HOJA[m].includes(id)

function ficha(modulo: string, id: string, consejo?: string): Recomendado | null {
  const h = hechoDe({ t: 0, modulo, problema: id, tipo: 'hecho' })
  return h.pasos ? { modulo, id, titulo: h.enun ?? h.titulo, consejo } : null
}

/** Ejercicios con fallos que aún no le han salido bien; los de su hoja, primero. Lo tocado hoy descansa hasta mañana. */
export function paraRepetir(evs: Evento[], ahora = Date.now()): Recomendado[] {
  const hoy = hoyISO(new Date(ahora))
  if (hoy > EXAMEN) return []
  const pend = loQueMasFalla(evs, MODULOS, ahora).filter((p) => hoyISO(new Date(p.visto)) !== hoy)
  return [...pend.filter((p) => esDeHoja(p.modulo, p.id)), ...pend.filter((p) => !esDeHoja(p.modulo, p.id))]
    .flatMap((p) => ficha(p.modulo, p.id, CONSEJOS[p.tipo as keyof typeof CONSEJOS]) ?? [])
}

/** Los de su hoja que no ha hecho nunca, de los temas ya empezados y que el plan no tiene puestos para hoy o más adelante. */
export function faltanDeHoja(evs: Evento[], ahora = Date.now()): Recomendado[] {
  const hoy = hoyISO(new Date(ahora))
  if (hoy > EXAMEN) return []
  const hechos = new Set(evs.filter((e) => e.tipo === 'hecho').map((e) => e.modulo + '|' + idBase(e.problema)))
  return SEMANAS.flatMap((s) => {
    const modulo = s.ruta.split('/')[1]
    const yaSaldran = s.dias?.some((d) => d.fecha >= hoy && /\/(hoja|clase)$/.test(d.ruta))
    if (!HOJA[modulo] || s.desde > hoy || yaSaldran) return []
    const problemasLuego = s.dias?.some((d) => d.fecha >= hoy && d.ruta.endsWith('/problemas'))
    const problemas = new Set([...PROBLEMAS_MCM, ...PROBLEMAS_NAT, ...PROBLEMAS_ENT, ...PROBLEMAS_FR].map((p) => p.id))
    return HOJA[modulo].filter((id) => !hechos.has(modulo + '|' + id) && !(problemasLuego && problemas.has(id))).flatMap((id) => ficha(modulo, id) ?? [])
  })
}
