// Muestra de la voz británica (no enlazada en la app).
import { useState } from 'preact/hooks'
import m from '../contenido/muestra-ingles.json'

export function MuestraIngles() {
  const [despacio, setDespacio] = useState(false)
  const tocar = (id: string) => {
    const a = new Audio(`${import.meta.env.BASE_URL}audio/ingles/${id}.mp3`)
    a.playbackRate = despacio ? 0.8 : 1
    a.play()
  }
  return (
    <div>
      <h2>Muestra de la voz en inglés</h2>
      <p class="suave">Solo para oír el acento. Los ejercicios de verdad saldrán de su libro.</p>
      {m.frases.map((f) => (
        <div class="tarjeta fila" key={f.id}>
          <span>{f.texto}</span>
          <button class="principal" onClick={() => tocar(f.id)}>▶ Escuchar</button>
        </div>
      ))}
      <label><input type="checkbox" checked={despacio} onChange={(e) => setDespacio((e.target as HTMLInputElement).checked)} /> Más despacio</label>
    </div>
  )
}
