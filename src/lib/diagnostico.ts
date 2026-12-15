// Qué ha fallado en cada paso de la división y cómo se le explica.
import { type Cuenta, type Dec, fmt, iguales, leeDec, por10, quitaComa } from './division'

export type Tipo =
  | 'formato'
  | 'mover_divisor' | 'mover_solo_divisor' | 'mover_ceros' | 'mover_distinto'
  | 'grupo_corto' | 'grupo_largo' | 'grupo_nocabe' | 'grupo_caso_cero'
  | 'coma_falta' | 'coma_pronto'
  | 'cociente_grande' | 'cociente_pequeno'
  | 'cero_olvidado' | 'bajar_sin_dividir'
  | 'multiplicacion' | 'resta'
  | 'terminar_pronto' | 'falta_cero' | 'cero_sobra' | 'bajar_nada'

/** Para el resumen de fallos */
export const ETIQUETAS: Record<Tipo, string> = {
  formato: 'Escribe el número de forma que no se entiende',
  mover_divisor: 'Quita mal la coma del divisor',
  mover_solo_divisor: 'Quita la coma del divisor pero NO mueve la del dividendo',
  mover_ceros: 'No añade ceros al dividendo cuando le faltan cifras',
  mover_distinto: 'Mueve la coma del dividendo un número de lugares distinto',
  grupo_corto: 'Coge pocas cifras al empezar (no cabe)',
  grupo_largo: 'Coge cifras de más al empezar',
  grupo_nocabe: 'Cree que no cabe cuando sí cabe',
  grupo_caso_cero: 'No ve que el cociente empieza por «0,»',
  coma_falta: 'Olvida poner la coma en el cociente',
  coma_pronto: 'Pone la coma del cociente antes de tiempo',
  cociente_grande: 'Cifra del cociente demasiado grande (tablas o estimación)',
  cociente_pequeno: 'Cifra del cociente demasiado pequeña (tablas o estimación)',
  cero_olvidado: 'Se salta el 0 del cociente cuando no cabe',
  bajar_sin_dividir: 'Baja otra cifra cuando ya cabía',
  multiplicacion: 'Falla la multiplicación (tablas)',
  resta: 'Falla la resta',
  terminar_pronto: 'Termina cuando aún quedan cifras',
  falta_cero: 'Termina con resto en vez de añadir un 0',
  cero_sobra: 'Añade un 0 cuando no toca',
  bajar_nada: 'Quiere bajar cifra cuando ya no quedan',
}

export interface Fallo { tipo: Tipo; texto: string }

const lugares = (k: number) => (k === 1 ? 'un lugar' : `${k} lugares`)
const cifrasTxt = (k: number) => (k === 1 ? 'una cifra' : `${k} cifras`)

export type ResMover = { ok: true; nota?: string } | { ok: false; fallo: Fallo }

export function diagMover(a: Dec, b: Dec, txtD: string, txtd: string): ResMover {
  const D = leeDec(txtD), d = leeDec(txtd)
  if (!D || !d) return { ok: false, fallo: { tipo: 'formato', texto: 'Escribe los dos números con cifras (la coma vale con «,» o con «.»).' } }
  const mv = quitaComa(a, b)
  if (iguales(D, mv.D) && iguales(d, { m: mv.d, s: 0 })) return { ok: true }
  // ¿lo ha movido más de la cuenta pero bien en los dos? Vale, con una nota.
  for (let j = mv.k + 1; j <= mv.k + 3; j++) {
    if (iguales(D, por10(a, j)) && iguales(d, por10(b, j))) {
      return { ok: true, nota: `Está bien, pero basta con mover la coma ${lugares(mv.k)}: ${fmt(mv.D)} : ${mv.d}. Seguimos con esa.` }
    }
  }
  if (!iguales(d, { m: mv.d, s: 0 })) {
    return { ok: false, fallo: { tipo: 'mover_divisor', texto: `El divisor tiene que quedarse sin coma. ${fmt(b)} tiene ${cifrasTxt(mv.k)} detrás de la coma, así que la coma se mueve ${lugares(mv.k)} a la derecha y queda ${mv.d}.` } }
  }
  if (iguales(D, a)) {
    return { ok: false, fallo: { tipo: 'mover_solo_divisor', texto: `El divisor está bien, pero el dividendo se ha quedado igual. Lo que hagas en el divisor lo tienes que hacer también en el dividendo: su coma se mueve ${lugares(mv.k)} a la derecha.` } }
  }
  if (mv.ceros > 0 && iguales(D, por10(a, a.s))) {
    return { ok: false, fallo: { tipo: 'mover_ceros', texto: `Casi. Al mover la coma ${lugares(mv.k)}, a ${fmt(a)} le faltan cifras. Cuando faltan, se rellenan con ceros.` } }
  }
  return { ok: false, fallo: { tipo: 'mover_distinto', texto: `La coma del dividendo se mueve los mismos lugares que la del divisor: ${lugares(mv.k)} a la derecha.` } }
}

export function diagGrupo(c: Cuenta, eleccion: number | 'nocabe'): Fallo | null {
  const valor = (fin: number) => Number(c.cifras.slice(0, fin + 1).join(''))
  if (c.empiezaCero) {
    if (eleccion === 'nocabe') return null
    const ent = Number(c.cifras.slice(0, c.enteras).join(''))
    return { tipo: 'grupo_caso_cero', texto: `Toda la parte entera, ${ent}, es más pequeña que ${c.d}: no cabe ni una vez. En este caso el cociente empieza por «0,».` }
  }
  const bien = c.pasos[0].fin
  if (eleccion === 'nocabe') return { tipo: 'grupo_nocabe', texto: `Sí cabe: ${valor(bien)} es mayor que ${c.d}.` }
  if (eleccion === bien) return null
  if (eleccion < bien) return { tipo: 'grupo_corto', texto: `${valor(eleccion)} es más pequeño que ${c.d}: no cabe. Coge una cifra más.` }
  return { tipo: 'grupo_largo', texto: `Con menos cifras ya cabe: en ${valor(bien)} ya cabe el ${c.d}. Se cogen las cifras justas para que quepa.` }
}

/** La cifra del cociente del paso i. comaYa = la coma ya está escrita en el cociente. */
export function diagCociente(c: Cuenta, i: number, q: number, conComa: boolean, comaYa: boolean): Fallo[] {
  const p = c.pasos[i]
  const toca = !c.empiezaCero && i === c.primerDecimal && !comaYa
  const out: Fallo[] = []
  if (toca && !conComa) {
    out.push({ tipo: 'coma_falta', texto: p.anadido
      ? 'Al añadir un cero empiezas a sacar decimales: antes de escribir la cifra, pon la coma en el cociente.'
      : 'Acabas de bajar una cifra que está detrás de la coma del dividendo. Antes de escribir la cifra del cociente, pon la coma.' })
  }
  if (!toca && conComa) {
    out.push({ tipo: 'coma_pronto', texto: comaYa
      ? 'La coma ya está puesta en el cociente; solo va una.'
      : 'Todavía no toca la coma. Se pone en el cociente cuando bajas la primera cifra de detrás de la coma (o el primer cero que añades).' })
  }
  if (q !== p.q) {
    if (q * c.d > p.parcial) out.push({ tipo: 'cociente_grande', texto: `${q} × ${c.d} = ${q * c.d}, y eso es más que ${p.parcial}. Prueba con una cifra más pequeña.` })
    else out.push({ tipo: 'cociente_pequeno', texto: `Con ${q} te sobra ${p.parcial - q * c.d}, y en eso todavía cabe el ${c.d}. Prueba con una cifra más grande.` })
  }
  return out
}

/** Ha pulsado «bajar otra cifra» en vez de escribir la cifra del cociente */
export function diagSaltar(c: Cuenta, i: number): Fallo {
  const p = c.pasos[i]
  if (p.q === 0) return { tipo: 'cero_olvidado', texto: `Bien visto que ${p.parcial} no llega a ${c.d}. Pero antes de bajar otra cifra hay que escribir un 0 en el cociente.` }
  return { tipo: 'bajar_sin_dividir', texto: `Aquí ya cabe: el ${c.d} cabe en el ${p.parcial}. Divide antes de bajar otra cifra.` }
}

export function restoBien(c: Cuenta, i: number, r: number): boolean {
  return c.pasos[i].r === r
}

/** Tras un resto mal, se le pregunta la multiplicación para saber dónde está el fallo */
export function diagProducto(c: Cuenta, i: number, prod: number): Fallo {
  const p = c.pasos[i]
  if (prod !== p.q * c.d) return { tipo: 'multiplicacion', texto: `Ahí está: ${p.q} × ${c.d} = ${p.q * c.d}. Ahora vuelve a hacer la resta.` }
  return { tipo: 'resta', texto: `La multiplicación está bien. El fallo está en la resta: ${p.parcial} − ${p.q * c.d}. Vuelve a intentarlo.` }
}

export type Siguiente = 'bajar' | 'cero' | 'fin'

export function correctoSiguiente(c: Cuenta, i: number): Siguiente {
  const p = c.pasos[i]
  if (p.fin < c.cifras.length - 1) return 'bajar'
  return p.r !== 0 ? 'cero' : 'fin'
}

export function diagSiguiente(c: Cuenta, i: number, e: Siguiente): Fallo | null {
  const bien = correctoSiguiente(c, i)
  if (e === bien) return null
  const r = c.pasos[i].r
  if (bien === 'bajar') {
    if (e === 'fin') return { tipo: 'terminar_pronto', texto: 'Todavía quedan cifras en el dividendo. Hay que bajarlas todas.' }
    return { tipo: 'cero_sobra', texto: 'Antes de añadir ceros, baja las cifras que quedan del dividendo.' }
  }
  if (bien === 'cero') {
    if (e === 'fin') return { tipo: 'falta_cero', texto: `Queda resto (${r}). Cuando ya no hay cifras que bajar pero sí resto, se añade un 0 y se sigue dividiendo.` }
    return { tipo: 'bajar_nada', texto: `Ya no quedan cifras en el dividendo. Como queda resto (${r}), lo que toca es añadir un 0.` }
  }
  if (e === 'cero') return { tipo: 'cero_sobra', texto: 'El resto es 0 y no quedan cifras: la división ya ha terminado.' }
  return { tipo: 'bajar_nada', texto: 'Ya no quedan cifras que bajar y el resto es 0: has terminado.' }
}
