// Tiempo de uso por día y por módulo. Cuenta solo mientras la app está a la vista y se usa
// (alguna tecla, clic o toque en el último minuto y medio), para no sumar ratos con la app olvidada.
const CLAVE = 'repaso.tiempo'
const PASO = 15_000
const INACTIVO = 90_000

export type Tiempos = Record<string, Record<string, number>> // día → módulo → ms

export function leeTiempos(): Tiempos {
  try { return JSON.parse(localStorage.getItem(CLAVE) || '{}') } catch { return {} }
}

export const dia = (t = Date.now()) => {
  const d = new Date(t)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Módulo a partir de la ruta: «mates/division», «meca», «inicio»… */
export const moduloDeRuta = (hash: string) => {
  const r = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  if (!r.length) return 'inicio'
  return r[0] === 'meca' ? 'meca' : r.slice(0, 2).join('/')
}

export function empiezaTiempo() {
  let ultimo = Date.now()
  const activo = () => { ultimo = Date.now() }
  for (const ev of ['keydown', 'pointerdown', 'touchstart', 'wheel']) addEventListener(ev, activo, { passive: true })
  setInterval(() => {
    if (document.visibilityState !== 'visible' || Date.now() - ultimo > INACTIVO) return
    const t = leeTiempos()
    const d = dia(), m = moduloDeRuta(location.hash)
    t[d] = t[d] || {}
    t[d][m] = (t[d][m] || 0) + PASO
    localStorage.setItem(CLAVE, JSON.stringify(t))
  }, PASO)
}
