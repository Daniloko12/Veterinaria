import type { ItemCarrito } from '../../tipos'
import { calcularSubtotal } from '../../utilidades/carrito'
import { formatearPrecio } from '../../utilidades/formato'
import Imagen from '../atomos/Imagen'

interface FilaCarritoProps {
  item: ItemCarrito
  onCambiarCantidad: (productoId: number, cantidad: number) => void
  onQuitar: (productoId: number) => void
}

function FilaCarrito({ item, onCambiarCantidad, onQuitar }: FilaCarritoProps) {
  return (
    <tr>
      <td>
        <Imagen src={item.imagen} alt="" className="miniatura" />
      </td>
      <td>
        {item.nombre}
        {item.disponible === false && (
          <div className="small text-danger">
            {item.stock === 0 ? 'Agotado' : `Solo quedan ${item.stock ?? 0} unidades`}
          </div>
        )}
      </td>
      <td>
        {item.descuento ? (
          <>
            <span className="text-decoration-line-through text-muted small d-block">
              {formatearPrecio(item.precioNormal ?? item.precio)}
            </span>
            {formatearPrecio(item.precio)}
          </>
        ) : (
          formatearPrecio(item.precio)
        )}
      </td>
      <td>
        <div className="d-flex align-items-center gap-1">
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={() => onCambiarCantidad(item.productoId, item.cantidad - 1)}
            aria-label={`Disminuir cantidad de ${item.nombre}`}
          >
            −
          </button>
          <span className="px-2" data-testid={`cantidad-${item.productoId}`}>
            {item.cantidad}
          </span>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={() => onCambiarCantidad(item.productoId, item.cantidad + 1)}
            disabled={item.stock !== undefined && item.cantidad >= item.stock}
            aria-label={`Aumentar cantidad de ${item.nombre}`}
          >
            +
          </button>
        </div>
      </td>
      <td>{formatearPrecio(calcularSubtotal(item))}</td>
      <td>
        <button
          type="button"
          className="btn btn-danger btn-sm"
          onClick={() => onQuitar(item.productoId)}
          aria-label={`Eliminar ${item.nombre}`}
        >
          Eliminar
        </button>
      </td>
    </tr>
  )
}

export default FilaCarrito
