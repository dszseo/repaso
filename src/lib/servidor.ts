// Sube el registro y el tiempo de uso al servidor, para preparar el resumen semanal.
// La dirección y la clave llegan una vez con un enlace «#config=…» (el fragmento no sale del
// navegador) y se quedan solo en este dispositivo. Sin configurar, todo sigue funcionando en local.
import { leeProgreso } from './mecanografia'
import { leeRegistro, type Evento } from './registro'
import { leeTiempos } from './tiempo'

const CONFIG = 'repaso.config'
const SUBIDO = 'repaso.subido'
const PROGRESO_MECA = 'repaso.meca'

interface Config { url: string; clave: string }

function config(): Config | null {
  try {
    const c = JSON.parse(localStorage.getItem(CONFIG) || 'null')
    return c && typeof c.url === 'string' && typeof c.clave === 'string' ? c : null
  } catch { return null }
}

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

export const idDe = (e: Evento) => `${e.t}-${e.modulo}-${e.problema}-${e.tipo}`.replace(/[^A-Za-z0-9_.:~/-]/g, '_').slice(0, 160)

let enMarcha = false

export async function sube(alSalir = false) {
  const c = config()
  if (!c || enMarcha) return
  enMarcha = true
  try {
    const desde = Number(localStorage.getItem(SUBIDO) || 0)
    const eventos = leeRegistro().filter((e) => e.t > desde)
    const tiempos = Object.fromEntries(Object.entries(leeTiempos()).sort().slice(-15))
    const cuerpo = JSON.stringify({
      eventos: eventos.map((e) => ({ id: idDe(e), ...e })),
      tiempos,
      estado: { meca: leeProgreso() },
    })
    const r = await fetch(c.url + '/subir', {
      method: 'POST', headers: { 'X-Clave': c.clave, 'Content-Type': 'application/json' }, body: cuerpo,
      keepalive: alSalir && cuerpo.length < 60000,
    })
    if (r.ok && eventos.length) localStorage.setItem(SUBIDO, String(Math.max(...eventos.map((e) => e.t))))
  } catch { /* sin conexión: ya subirá la próxima vez */ } finally { enMarcha = false }
}

/** Si en este navegador no hay progreso de mecanografía (se borró), lo recupera del servidor. */
async function recuperaProgreso() {
  const c = config()
  if (!c || leeProgreso().aprobados.length) return
  try {
    const r = await fetch(c.url + '/estado', { headers: { 'X-Clave': c.clave } })
    if (!r.ok) return
    const { estado } = await r.json()
    const ap = estado?.meca?.aprobados
    if (Array.isArray(ap) && ap.length && !leeProgreso().aprobados.length) {
      localStorage.setItem(PROGRESO_MECA, JSON.stringify({ aprobados: ap.filter((x: unknown) => typeof x === 'string') }))
      dispatchEvent(new HashChangeEvent('hashchange'))
    }
  } catch { /* nada */ }
}

export function empiezaSubidas() {
  recuperaProgreso()
  setTimeout(() => sube(), 5000)
  setInterval(() => sube(), 120_000)
  // al terminar (o dejar) un ejercicio, se sube a los pocos segundos
  let espera = 0
  addEventListener('repaso:apuntado', () => { clearTimeout(espera); espera = window.setTimeout(() => sube(), 3000) })
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') sube(true) })
}
