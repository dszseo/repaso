// Sube el registro y el tiempo de uso al servidor, para preparar el resumen semanal.
// La dirección y la clave llegan una vez con un enlace «#config=…» (el fragmento no sale del
// navegador) y se quedan solo en este dispositivo. Sin configurar, todo sigue funcionando en local.
import { juntaProgreso, leeProgreso } from './mecanografia'
import { type Evento, dispositivo, esMio, idDe, juntaRegistro, leeRegistro } from './registro'
import { leeTiempos } from './tiempo'

const CONFIG = 'repaso.config'
const SUBIDO = 'repaso.subido'
const BAJADO = 'repaso.bajado'

interface Config { url: string; clave: string }

function config(): Config | null {
  try {
    const c = JSON.parse(localStorage.getItem(CONFIG) || 'null')
    return c && typeof c.url === 'string' && typeof c.clave === 'string' ? c : null
  } catch { return null }
}

/** ¿Está configurado este ordenador para subir al servidor? */
export const configurado = () => config() !== null

/** ¿Ya está en el servidor? (lo del otro portátil, siempre) */
export const enviado = (e: Evento) => !esMio(e) || e.t <= Number(localStorage.getItem(SUBIDO) || 0)

/** Si la dirección trae «#config=…», la guarda y la quita de la barra. Devuelve true si la ha guardado. */
export function leeConfigDeEnlace(): boolean {
  const m = location.hash.match(/^#config=([A-Za-z0-9_-]+)$/)
  if (!m) return false
  try {
    const json = atob(m[1].replace(/-/g, '+').replace(/_/g, '/'))
    const c = JSON.parse(json)
    if (typeof c.url !== 'string' || !c.url.startsWith('https://') || typeof c.clave !== 'string') return false
    localStorage.setItem(CONFIG, JSON.stringify({ url: c.url.replace(/\/$/, ''), clave: c.clave }))
    history.replaceState(null, '', location.pathname + '#/')
    return true
  } catch { return false }
}

/** Junta lo del otro portátil: lo superado en mecanografía y su registro. */
function ponAlDia(estado: unknown) {
  const ap = (estado as { meca?: { aprobados?: unknown } } | null)?.meca?.aprobados
  if (Array.isArray(ap) && juntaProgreso(ap.filter((x): x is string => typeof x === 'string')))
    dispatchEvent(new Event('repaso:progreso'))
}

let enMarcha = false

export async function sube(alSalir = false) {
  const c = config()
  if (!c || enMarcha) return
  enMarcha = true
  try {
    const desde = Number(localStorage.getItem(SUBIDO) || 0)
    const eventos = leeRegistro().filter((e) => e.t > desde && esMio(e))
    const tiempos = Object.fromEntries(Object.entries(leeTiempos()).sort().slice(-15))
    const cuerpo = JSON.stringify({
      dispositivo: dispositivo(),
      eventos: eventos.map((e) => ({ ...e, id: idDe(e) })),
      tiempos,
      estado: { meca: leeProgreso() },
    })
    const r = await fetch(c.url + '/subir', {
      method: 'POST', headers: { 'X-Clave': c.clave, 'Content-Type': 'application/json' }, body: cuerpo,
      keepalive: alSalir && cuerpo.length < 60000,
    })
    if (!r.ok) return
    if (eventos.length) { localStorage.setItem(SUBIDO, String(Math.max(...eventos.map((e) => e.t)))); dispatchEvent(new Event('repaso:subido')) }
    if (!alSalir) ponAlDia((await r.json()).estado)
  } catch { /* sin conexión: ya subirá la próxima vez */ } finally { enMarcha = false }
}

/** Se trae lo hecho en el otro portátil (avance y resultados de todos los módulos). */
export async function trae() {
  const c = config()
  if (!c) return
  const h = { headers: { 'X-Clave': c.clave } }
  try {
    const r = await fetch(c.url + '/estado', h)
    if (r.ok) ponAlDia((await r.json()).estado)
    const desde = Number(localStorage.getItem(BAJADO) || 0)
    const r2 = await fetch(`${c.url}/eventos?desde=${desde}`, h)
    if (!r2.ok) return
    const { eventos, hasta } = await r2.json()
    if (Array.isArray(eventos) && juntaRegistro(eventos)) dispatchEvent(new Event('repaso:progreso'))
    if (typeof hasta === 'number') localStorage.setItem(BAJADO, String(hasta))
  } catch { /* sin conexión: sigue con lo de este portátil */ }
}

export function empiezaSubidas() {
  trae()
  setTimeout(() => sube(), 5000)
  setInterval(() => sube(), 120_000)
  // al terminar (o dejar) un ejercicio, se sube a los pocos segundos
  let espera = 0
  addEventListener('repaso:apuntado', () => { clearTimeout(espera); espera = window.setTimeout(() => sube(), 3000) })
  setInterval(() => { if (document.visibilityState === 'visible') trae() }, 300_000)
  // al volver a la app (por ejemplo, tras usar el otro portátil) se pone al día
  let ultimaTraida = 0
  const traeSiToca = () => { if (Date.now() - ultimaTraida > 20_000) { ultimaTraida = Date.now(); trae() } }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') sube(true); else traeSiToca() })
  addEventListener('focus', traeSiToca)
}
