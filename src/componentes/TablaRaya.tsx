// La descomposición como en su cuaderno: el número a la izquierda de la raya, el primo a la derecha,
// el resultado debajo, hasta llegar a 1.
import type { ComponentChildren } from 'preact'

export interface FilaRaya { n: number | ComponentChildren; p?: number | ComponentChildren; marca?: boolean }

export function TablaRaya({ filas, pequena = false, cuenta = false }: { filas: FilaRaya[]; pequena?: boolean; cuenta?: boolean }) {
  return (
    <div class={'raya' + (pequena ? ' pequena' : '') + (cuenta ? ' cuenta' : '')}>
      {filas.map((f, i) => (
        <div class={'raya-fila' + (f.marca ? ' marca' : '')} key={i}>
          <span class="raya-n">{f.n}</span>
          <span class={'raya-p' + (i === filas.length - 1 && f.p == null ? ' ultima' : '')}>{f.p ?? ''}</span>
        </div>
      ))}
    </div>
  )
}
