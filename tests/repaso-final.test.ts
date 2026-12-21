import { describe, expect, it } from 'vitest'
import { loQueMasFalla } from '../src/lib/repaso-final'
import type { Evento } from '../src/lib/registro'
import { itemDe } from '../src/pantallas/RepasoFinal'
import { COMBINADAS, PROBLEMAS_NAT } from '../src/contenido/naturales'
import { COMBINADAS_ENT, PROBLEMAS_ENT } from '../src/contenido/enteros'
import { COMBINADAS_FR, PROBLEMAS_FR, SUMAS_FR } from '../src/contenido/fracciones'
import { PROBLEMAS_MCM } from '../src/contenido/mcm-problemas'
import { DE_CLASE } from '../src/lib/mcm'

const ev = (t: number, modulo: string, problema: string, tipo: string, fallos?: number): Evento => ({ t, modulo, problema, tipo: tipo as Evento['tipo'], ...(fallos !== undefined ? { fallos } : {}) })
const AHORA = Date.UTC(2027, 0, 11)

describe('lo que más falla', () => {
  it('cuenta los fallos y deja de contar cuando le sale bien', () => {
    const evs = [
      ev(AHORA - 5e6, 'fracciones', 'hoja-14', 'fr_signo'), ev(AHORA - 4e6, 'fracciones', 'hoja-14', 'hecho', 1),
      ev(AHORA - 3e6, 'enteros', 'hoja-e2', 'signo_suma'), ev(AHORA - 3e6, 'enteros', 'hoja-e2', 'signo_suma'), ev(AHORA - 2e6, 'enteros', 's-hoja-e2', 'sin_ayuda'),
      ev(AHORA - 3e6, 'mcm', 'h-24-72-48', 'exponente'), ev(AHORA - 1e6, 'mcm', 'h-24-72-48', 'hecho', 0),
      ev(AHORA - 1e6, 'lengua-palabra', 'x', 'pal_corte'),
    ]
    const r = loQueMasFalla(evs, ['mcm', 'naturales', 'enteros', 'fracciones'], AHORA)
    expect(r.map((x) => x.modulo + ':' + x.id)).toEqual(['enteros:hoja-e2', 'fracciones:hoja-14'])
    expect(r[0].fallos).toBe(3)
  })
  it('lo de hace más de 45 días no cuenta', () => {
    expect(loQueMasFalla([ev(AHORA - 50 * 864e5, 'enteros', 'hoja-e2', 'signo_suma')], ['enteros'], AHORA)).toEqual([])
  })
})

describe('cada ejercicio de Mates se puede volver a hacer', () => {
  it('todos los ids de los temas se convierten en su ejercicio', () => {
    for (const c of COMBINADAS) expect(itemDe('naturales', c.id), c.id).not.toBeNull()
    for (const p of PROBLEMAS_NAT) expect(itemDe('naturales', p.id), p.id).not.toBeNull()
    for (const c of COMBINADAS_ENT) expect(itemDe('enteros', c.id), c.id).not.toBeNull()
    for (const p of PROBLEMAS_ENT) expect(itemDe('enteros', p.id), p.id).not.toBeNull()
    for (const c of COMBINADAS_FR) expect(itemDe('fracciones', c.id), c.id).not.toBeNull()
    for (const p of PROBLEMAS_FR) expect(itemDe('fracciones', p.id), p.id).not.toBeNull()
    for (const s of SUMAS_FR) expect(itemDe('fracciones', 'c-' + s.expr), s.expr).toMatchObject({ k: 'cuenta' })
    for (const p of PROBLEMAS_MCM) expect(itemDe('mcm', p.id), p.id).toMatchObject({ k: 'prob' })
    for (const g of DE_CLASE) expect(itemDe('mcm', g.id), g.id).toMatchObject({ k: 'grupo', nums: g.nums })
    expect(itemDe('mcm', 'n-24-36')).toMatchObject({ nums: [24, 36] })
    expect(itemDe('mcm', 'd-120')).toBeNull()
  })
})
