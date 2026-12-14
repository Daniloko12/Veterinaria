import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import type { AvisoCarrito } from '../../hooks/useAgregarAlCarrito'
import Imagen from '../atomos/Imagen'

/** Milisegundos que el aviso queda en pantalla antes de cerrarse solo */
const DURACION = 4500

interface AvisoCarritoFlotanteProps {
  aviso: AvisoCarrito | null
  onCerrar: () => void
}

// Molécula: aviso flotante (abajo a la derecha) que confirma que un producto se añadió al carrito
function AvisoCarritoFlotante({ aviso, onCerrar }: AvisoCarritoFlotanteProps) {
  useEffect(() => {
    if (!aviso) return
    const temporizador = window.setTimeout(onCerrar, DURACION)
    return () => window.clearTimeout(temporizador)
  }, [aviso, onCerrar])

  if (!aviso) return null
  const exito = aviso.tipo === 'success'

  return (
    <div className={`aviso-flotante ${exito ? '' : 'aviso-flotante-alerta'}`.trim()} role="status" aria-live="polite">
      {aviso.producto && <Imagen src={aviso.producto.imagen} alt="" className="aviso-flotante-foto" />}
      <div className="flex-grow-1 min-w-0">
        <p className="aviso-flotante-titulo">{exito ? '✓ Se añadió al carrito' : 'No hay stock suficiente'}</p>
        <p className="aviso-flotante-nombre" title={aviso.mensaje}>
          {aviso.producto?.nombre ?? aviso.mensaje}
        </p>
        <div className="d-flex gap-2 mt-2">
          <Link to="/carrito" className="btn btn-success btn-sm text-nowrap" onClick={onCerrar}>
            Ver carrito
          </Link>
          <button type="button" className="btn btn-outline-secondary btn-sm text-nowrap" onClick={onCerrar}>
            Seguir comprando
          </button>
        </div>
      </div>
      <button type="button" className="btn-close" aria-label="Cerrar aviso" onClick={onCerrar} />
    </div>
  )
}

export default AvisoCarritoFlotante
