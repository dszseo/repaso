// Sube el registro y el tiempo de uso al servidor, para preparar el resumen semanal.
// La dirección y la clave llegan una vez con un enlace «#config=…» (el fragmento no sale del
// navegador) y se quedan solo en este dispositivo. Sin configurar, todo sigue funcionando en local.
import { juntaProgreso, leeProgreso } from './mecanografia'
import { leeRegistro, type Evento } from './registro'
import { leeTiempos } from './tiempo'

const CONFIG = 'repaso.config'
const SUBIDO = 'repaso.subido'
const DISPOSITIVO = 'repaso.dispositivo'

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

/** Código al azar de este portátil (usa la app en dos): separa su tiempo de uso del del otro. */
function dispositivo() {
  let d = localStorage.getItem(DISPOSITIVO)
  if (!d || !/^[a-z0-9]{4,24}$/.test(d)) {
    d = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => (b % 36).toString(36)).join('') + Date.now().toString(36).slice(-4)
    localStorage.setItem(DISPOSITIVO, d)
  }
  return d
}

export const idDe = (e: Evento) => `${dispositivo()}-${e.t}-${e.modulo}-${e.problema}-${e.tipo}`.replace(/[^A-Za-z0-9_.:~/-]/g, '_').slice(0, 160)

/** Junta lo superado en el otro portátil con lo de este. */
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
    const eventos = leeRegistro().filter((e) => e.t > desde)
    const tiempos = Object.fromEntries(Object.entries(leeTiempos()).sort().slice(-15))
    const cuerpo = JSON.stringify({
      dispositivo: dispositivo(),
      eventos: eventos.map((e) => ({ id: idDe(e), ...e })),
      tiempos,
      estado: { meca: leeProgreso() },
    })
    const r = await fetch(c.url + '/subir', {
      method: 'POST', headers: { 'X-Clave': c.clave, 'Content-Type': 'application/json' }, body: cuerpo,
      keepalive: alSalir && cuerpo.length < 60000,
    })
    if (!r.ok) return
    if (eventos.length) localStorage.setItem(SUBIDO, String(Math.max(...eventos.map((e) => e.t))))
    if (!alSalir) ponAlDia((await r.json()).estado)
  } catch { /* sin conexión: ya subirá la próxima vez */ } finally { enMarcha = false }
}

/** Al abrir la app, se pone al día con lo hecho en el otro portátil. */
async function recuperaProgreso() {
  const c = config()
  if (!c) return
  try {
    const r = await fetch(c.url + '/estado', { headers: { 'X-Clave': c.clave } })
    if (r.ok) ponAlDia((await r.json()).estado)
  } catch { /* sin conexión: sigue con lo de este portátil */ }
}

export function empiezaSubidas() {
  recuperaProgreso()
  setTimeout(() => sube(), 5000)
  setInterval(() => sube(), 120_000)
  // al terminar (o dejar) un ejercicio, se sube a los pocos segundos
  let espera = 0
  addEventListener('repaso:apuntado', () => { clearTimeout(espera); espera = window.setTimeout(() => sube(), 3000) })
  // al volver a la app (por ejemplo, tras usar el otro portátil) se pone al día
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') sube(true); else recuperaProgreso() })
}
