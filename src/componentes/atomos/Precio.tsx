import { formatearPrecio } from '../../utilidades/formato'
import { aplicarDescuento } from '../../utilidades/productos'

interface PrecioProps {
  precio: number
  descuento?: number
  /** Muestra debajo cuánto se ahorra con la oferta (en tarjetas y en el detalle) */
  mostrarAhorro?: boolean
}

// Muestra el precio y, si hay oferta, el precio anterior tachado
function Precio({ precio, descuento = 0, mostrarAhorro = false }: PrecioProps) {
  if (descuento <= 0) {
    return <span className="fw-bold">{formatearPrecio(precio)}</span>
  }

  const conDescuento = aplicarDescuento(precio, descuento)
  return (
    <span>
      <del className="text-muted me-2">{formatearPrecio(precio)}</del>
      <span className="fw-bold text-danger">{formatearPrecio(conDescuento)}</span>
      {mostrarAhorro && <span className="precio-ahorro">Ahorras {formatearPrecio(precio - conDescuento)}</span>}
    </span>
  )
}

export default Precio
