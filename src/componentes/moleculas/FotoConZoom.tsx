import { useState, type CSSProperties, type MouseEvent } from 'react'
import Imagen from '../atomos/Imagen'

interface FotoConZoomProps {
  src: string
  alt: string
  /** Cuánto se agranda la foto bajo el puntero */
  aumento?: number
}

// Molécula: foto que se agranda donde está el puntero, como una lupa (detalle del producto)
function FotoConZoom({ src, alt, aumento = 2 }: FotoConZoomProps) {
  const [punto, setPunto] = useState<{ x: number; y: number } | null>(null)

  function mover(evento: MouseEvent<HTMLDivElement>) {
    const caja = evento.currentTarget.getBoundingClientRect()
    setPunto({
      x: ((evento.clientX - caja.left) / caja.width) * 100,
      y: ((evento.clientY - caja.top) / caja.height) * 100,
    })
  }

  const estilo = punto
    ? ({ '--zoom-x': `${punto.x}%`, '--zoom-y': `${punto.y}%`, '--zoom-aumento': aumento } as CSSProperties)
    : undefined

  return (
    <figure className="mb-0">
      <div
        className={`foto-zoom ${punto ? 'activa' : ''}`.trim()}
        onMouseMove={mover}
        onMouseLeave={() => setPunto(null)}
        style={estilo}
      >
        <Imagen src={src} alt={alt} className="imagen-detalle" />
      </div>
      <figcaption className="foto-zoom-ayuda small text-muted mt-2">
        Pasa el mouse sobre la foto para verla de cerca.
      </figcaption>
    </figure>
  )
}

export default FotoConZoom
