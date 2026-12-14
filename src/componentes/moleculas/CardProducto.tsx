import type { Producto } from '../../tipos'
import Boton from '../atomos/Boton'
import BotonEnlace from '../atomos/BotonEnlace'
import Insignia from '../atomos/Insignia'
import Precio from '../atomos/Precio'
import Imagen from '../atomos/Imagen'

interface CardProductoProps {
  producto: Producto
  /** Nombre de la categoria (opcional) */
  categoria?: string
  /** Si se entrega, se muestra el boton para agregar al carrito */
  onAgregar?: (producto: Producto) => void
}

/** Con esta cantidad o menos se avisa "Últimas unidades" */
export const POCAS_UNIDADES = 5

function CardProducto({ producto, categoria, onAgregar }: CardProductoProps) {
  const sinStock = producto.stock <= 0
  const quedanPocas = !sinStock && producto.stock <= POCAS_UNIDADES

  return (
    <article className="card h-100 shadow-sm card-producto">
      {producto.descuento > 0 && (
        <Insignia texto={`-${producto.descuento}%`} color="danger" clase="position-absolute top-0 start-0 m-2" />
      )}

      {quedanPocas && (
        <Insignia texto="Últimas unidades" color="warning" clase="position-absolute top-0 end-0 m-2" />
      )}

      {/* La foto va dentro de un marco para que el zoom al pasar el mouse no se salga de la tarjeta */}
      <div className="card-producto-foto">
        <Imagen src={producto.imagen} className="card-img-top" alt={producto.nombre} />
      </div>

      <div className="card-body d-flex flex-column">
        {categoria && <small className="text-muted text-uppercase">{categoria}</small>}
        <h3 className="card-title h6">{producto.nombre}</h3>
        <p className="card-text mb-1">
          <Precio precio={producto.precio} descuento={producto.descuento} mostrarAhorro />
        </p>
        <p className="card-text small text-muted">
          {sinStock ? 'Sin stock' : `Stock disponible: ${producto.stock}`}
        </p>

        <div className="mt-auto d-grid gap-2">
          <BotonEnlace a={`/producto/${producto.id}`} texto="Ver detalle" variante="outline-primary" tamano="sm" />
          {onAgregar && (
            <Boton
              texto={sinStock ? 'Sin stock' : 'Añadir al carrito'}
              variante="success"
              tamano="sm"
              deshabilitado={sinStock}
              onClick={() => onAgregar(producto)}
            />
          )}
        </div>
      </div>
    </article>
  )
}

export default CardProducto
