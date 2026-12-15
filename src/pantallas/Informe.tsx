// Resumen de fallos (para revisar el plan; no está enlazado en la app).
import { ETIQUETAS, type Tipo } from '../lib/diagnostico'
import { leeRegistro } from '../lib/registro'

export function Informe() {
  const ev = leeRegistro()
  const hechos = ev.filter((e) => e.tipo === 'hecho')
  const fallos = ev.filter((e) => e.tipo !== 'hecho' && e.tipo !== 'bien')
  const cuenta = new Map<string, number>()
  fallos.forEach((e) => cuenta.set(e.tipo, (cuenta.get(e.tipo) || 0) + 1))
  const orden = [...cuenta.entries()].sort((a, b) => b[1] - a[1])
  const descargar = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(ev, null, 1)], { type: 'application/json' }))
    const a = document.createElement('a'); a.href = url; a.download = `repaso-${new Date().toISOString().slice(0, 10)}.json`; a.click()
  }
  return (
    <div>
      <h2>Resumen</h2>
      <p>{hechos.length} ejercicios terminados · {hechos.filter((h) => !h.fallos).length} sin fallos · {fallos.length} fallos apuntados</p>
      <table class="tabla">
        <thead><tr><th>Dónde falla</th><th>Veces</th></tr></thead>
        <tbody>{orden.map(([t, n]) => <tr key={t}><td>{ETIQUETAS[t as Tipo] ?? t}</td><td>{n}</td></tr>)}</tbody>
      </table>
      <h3>Últimos ejercicios</h3>
      <ul class="lista-simple">
        {hechos.slice(-15).reverse().map((h) => <li key={h.t}>{new Date(h.t).toLocaleString('es-ES')} · {h.problema} · {h.fallos ? `${h.fallos} fallos` : 'sin fallos'}</li>)}
      </ul>
      <button onClick={descargar}>Descargar todo (JSON)</button>
    </div>
  )
}
