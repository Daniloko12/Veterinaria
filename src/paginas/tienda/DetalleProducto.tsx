import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ErrorApi } from '../../api/cliente'
import { listarProductosDeCategoria, obtenerProducto } from '../../api/productosApi'
import Boton from '../../componentes/atomos/Boton'
import BotonEnlace from '../../componentes/atomos/BotonEnlace'
import Insignia from '../../componentes/atomos/Insignia'
import Precio from '../../componentes/atomos/Precio'
import AvisoCarritoFlotante from '../../componentes/moleculas/AvisoCarritoFlotante'
import EstadoCarga from '../../componentes/moleculas/EstadoCarga'
import FotoConZoom from '../../componentes/moleculas/FotoConZoom'
import RutaNavegacion from '../../componentes/moleculas/RutaNavegacion'
import ListaProductos from '../../componentes/organismos/ListaProductos'
import { useAgregarAlCarrito } from '../../hooks/useAgregarAlCarrito'
import { REFRESCO, useCargar } from '../../hooks/useCargar'
import { useTituloPagina } from '../../hooks/useTituloPagina'

interface VistaDetalleProps {
  id: number
}

// GET /api/productos/{id} y luego los productos de la misma categoría
async function cargarDetalle(id: number) {
  try {
    const producto = await obtenerProducto(id)
    const deLaCategoria = await listarProductosDeCategoria(producto.categoriaId)
    return { producto, deLaCategoria }
  } catch (error) {
    if (error instanceof ErrorApi && error.estado === 404) return { producto: null, deLaCategoria: [] }
    throw error
  }
}

function VistaDetalle({ id }: VistaDetalleProps) {
  const { datos, cargando, error, recargar } = useCargar(() => cargarDetalle(id), { refrescarCada: REFRESCO.normal })
  useTituloPagina(datos?.producto?.nombre)
  const [cantidad, setCantidad] = useState(1)
  const { aviso, agregar, cerrarAviso } = useAgregarAlCarrito()

  if (!datos) {
    return (
      <div className="container">
        <EstadoCarga cargando={cargando} error={error} onReintentar={recargar} />
      </div>
    )
  }

  const { producto, deLaCategoria } = datos
  if (!producto) {
    return (
      <div className="container text-center py-5">
        <h1 className="h3">Producto no encontrado</h1>
        <p className="text-muted">El producto que buscas no existe o fue eliminado.</p>
        <BotonEnlace a="/productos" texto="Volver al catálogo" />
      </div>
    )
  }

  const relacionados = deLaCategoria
    .filter((item) => item.id !== producto.id)
    .slice(0, 4)
  const sinStock = producto.stock <= 0

  return (
    <div className="container">
      <RutaNavegacion
        pasos={[
          { texto: 'Productos', a: '/productos' },
          ...(producto.categoriaNombre
            ? [{ texto: producto.categoriaNombre, a: `/categorias/${producto.categoriaId}` }]
            : []),
          { texto: producto.nombre },
        ]}
      />

      <div className="row g-4 mb-5">
        <div className="col-md-6">
          <FotoConZoom src={producto.imagen} alt={producto.nombre} />
        </div>
        <div className="col-md-6">
          {producto.categoriaNombre && (
            <Link to={`/categorias/${producto.categoriaId}`}>{producto.categoriaNombre}</Link>
          )}
          <h1 className="h2 mt-1">{producto.nombre}</h1>
          <p className="small text-muted">Código: {producto.codigo}</p>
          <p className="fs-4 mb-1">
            <Precio precio={producto.precio} descuento={producto.descuento} mostrarAhorro />
          </p>
          {producto.descuento > 0 && <Insignia texto={`Oferta -${producto.descuento}%`} color="danger" />}
          <p className="mt-3">{producto.descripcion}</p>
          <p className="small text-muted">{sinStock ? 'Sin stock' : `Stock disponible: ${producto.stock}`}</p>

          <div className="d-flex align-items-end gap-2 mb-3">
            <div>
              <label htmlFor="detalle-cantidad" className="form-label">
                Cantidad
              </label>
              <input
                id="detalle-cantidad"
                type="number"
                className="form-control"
                min={1}
                max={producto.stock}
                value={cantidad}
                disabled={sinStock}
                onChange={(evento) =>
                  setCantidad(Math.min(producto.stock, Math.max(1, Number(evento.target.value) || 1)))
                }
                style={{ width: '6rem' }}
              />
            </div>
            <Boton
              texto={sinStock ? 'Sin stock' : 'Añadir al carrito'}
              variante="success"
              deshabilitado={sinStock}
              onClick={() => agregar(producto, cantidad)}
            />
          </div>

          <AvisoCarritoFlotante aviso={aviso} onCerrar={cerrarAviso} />
          <BotonEnlace a="/productos" texto="Volver al catálogo" variante="outline-secondary" />
        </div>
      </div>

      {relacionados.length > 0 && (
        <section>
          <h2 className="h4 mb-3">Productos relacionados</h2>
          <ListaProductos productos={relacionados} onAgregar={(item) => agregar(item)} />
        </section>
      )}
    </div>
  )
}

function DetalleProducto() {
  // Obtenemos el id que viene en la URL (/producto/:id).
  // La key reinicia el estado (cantidad, aviso) al cambiar de producto.
  const { id } = useParams()
  return <VistaDetalle key={id} id={Number(id)} />
}

export default DetalleProducto
