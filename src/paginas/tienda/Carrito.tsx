import { useNavigate } from 'react-router-dom'
import { listarProductos } from '../../api/productosApi'
import Boton from '../../componentes/atomos/Boton'
import BotonEnlace from '../../componentes/atomos/BotonEnlace'
import Aviso from '../../componentes/moleculas/Aviso'
import ListaProductos from '../../componentes/organismos/ListaProductos'
import TablaCarrito from '../../componentes/organismos/TablaCarrito'
import { useAgregarAlCarrito } from '../../hooks/useAgregarAlCarrito'
import { useCargar } from '../../hooks/useCargar'
import { useCarrito } from '../../hooks/useCarrito'
import { formatearPrecio } from '../../utilidades/formato'

function Carrito() {
  const {
    items,
    total,
    cantidadTotal,
    guardadoEnCuenta,
    preciosActualizados,
    avisos,
    descartarAvisos,
    cambiarCantidad,
    quitarProducto,
    vaciarCarrito,
  } = useCarrito()
  const sinStock = items.filter((item) => item.disponible === false)
  const { aviso, agregar, cerrarAviso } = useAgregarAlCarrito()
  // Sugerencias: si la API no responde, simplemente no se muestran
  const { datos: productos } = useCargar(listarProductos)
  const navigate = useNavigate()

  const sugeridos = (productos ?? [])
    .filter((producto) => producto.stock > 0 && !items.some((item) => item.productoId === producto.id))
    .slice(0, 4)

  return (
    <div className="container">
      <h1 className="h2 mb-1">Carrito de compras</h1>
      <p className="text-muted small mb-3">
        {guardadoEnCuenta
          ? 'Tu carrito queda guardado en tu cuenta: lo verás desde cualquier computador. Los precios se revisan solos.'
          : 'Tu carrito se guarda en este navegador. Inicia sesión para guardarlo en tu cuenta.'}
      </p>

      {avisos.length > 0 && (
        <div className="alert alert-warning d-flex justify-content-between align-items-start gap-2" role="status">
          <ul className="mb-0 ps-3">
            {avisos.map((texto) => (
              <li key={texto}>{texto}</li>
            ))}
          </ul>
          <button type="button" className="btn-close" aria-label="Cerrar avisos" onClick={descartarAvisos} />
        </div>
      )}
      {!preciosActualizados && avisos.length === 0 && (
        <p className="alert alert-warning small">
          No pudimos confirmar los precios porque el catálogo no responde. Se muestran los últimos guardados.
        </p>
      )}

      <div className="row g-4">
        <div className="col-lg-8">
          <TablaCarrito items={items} onCambiarCantidad={cambiarCantidad} onQuitar={quitarProducto} />
        </div>

        <div className="col-lg-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h2 className="h5">Resumen</h2>
              <p className="d-flex justify-content-between mb-1">
                <span>Productos</span>
                <span>{cantidadTotal}</span>
              </p>
              <p className="d-flex justify-content-between fs-5">
                <span>Total</span>
                <strong>{formatearPrecio(total)}</strong>
              </p>
              <div className="d-grid gap-2">
                {sinStock.length > 0 && (
                  <p className="small text-danger mb-0">
                    Ajusta la cantidad de los productos sin stock suficiente para poder comprar.
                  </p>
                )}
                <Boton
                  texto="Comprar ahora"
                  variante="success"
                  deshabilitado={items.length === 0 || sinStock.length > 0}
                  onClick={() => navigate('/checkout')}
                />
                <Boton
                  texto="Limpiar carrito"
                  variante="outline-secondary"
                  deshabilitado={items.length === 0}
                  onClick={vaciarCarrito}
                />
                <BotonEnlace a="/productos" texto="Seguir comprando" variante="link" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {sugeridos.length > 0 && (
        <section className="mt-5">
          <h2 className="h4 mb-3">También te puede interesar</h2>
          <Aviso mensaje={aviso?.mensaje} tipo={aviso?.tipo} onCerrar={cerrarAviso} />
          <ListaProductos productos={sugeridos} onAgregar={agregar} />
        </section>
      )}
    </div>
  )
}

export default Carrito
