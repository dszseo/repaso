// Sonido suave de tecla para mecanografía, generado en el momento (sin ficheros). Se puede quitar.
const CLAVE = 'repaso.meca.sonido'
let ctx: AudioContext | null = null
let ruido: AudioBuffer | null = null

export const sonidoActivo = () => localStorage.getItem(CLAVE) !== 'no'
export const ponSonido = (si: boolean) => localStorage.setItem(CLAVE, si ? 'si' : 'no')

/** Un «clac» corto de tecla: ruido filtrado con caída rápida, con algo de variación para que no canse. */
export function clic() {
  if (!sonidoActivo()) return
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    if (!ruido) {
      ruido = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.04), ctx.sampleRate)
      const d = ruido.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (d.length / 6))
    }
    const t = ctx.currentTime
    const src = ctx.createBufferSource()
    src.buffer = ruido
    src.playbackRate.value = 0.9 + Math.random() * 0.2
    const filtro = ctx.createBiquadFilter()
    filtro.type = 'bandpass'
    filtro.frequency.value = 2200 + Math.random() * 600
    filtro.Q.value = 0.9
    const vol = ctx.createGain()
    vol.gain.setValueAtTime(0.35, t)
    vol.gain.exponentialRampToValueAtTime(0.001, t + 0.05)
    src.connect(filtro).connect(vol).connect(ctx.destination)
    src.start(t)
  } catch { /* sin audio en este navegador: no pasa nada */ }
}
