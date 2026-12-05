import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { eliminarArticulo, listarArticulos } from '../../api/blogApi'
import { mensajeDeError } from '../../api/cliente'
import Boton from '../../componentes/atomos/Boton'
import BotonEnlace from '../../componentes/atomos/BotonEnlace'
import Imagen from '../../componentes/atomos/Imagen'
import Insignia from '../../componentes/atomos/Insignia'
import Aviso from '../../componentes/moleculas/Aviso'
import EncabezadoPagina from '../../componentes/moleculas/EncabezadoPagina'
import EstadoCarga from '../../componentes/moleculas/EstadoCarga'
import { REFRESCO, useCargar } from '../../hooks/useCargar'
import type { Novedad } from '../../tipos'
import { formatearFecha } from '../../utilidades/formato'

// CRUD de artículos con /api/blog/articulos (ms-blog), solo administrador
function BlogAdmin() {
  const location = useLocation()
  const { datos, cargando, error, recargar } = useCargar(() => listarArticulos(true), { refrescarCada: REFRESCO.normal })
  const articulos = datos ?? []
  const [porEliminar, setPorEliminar] = useState<number | null>(null)
  const [aviso, setAviso] = useState<{ tipo: string; mensaje: string } | null>(() => {
    const mensaje = (location.state as { aviso?: string } | null)?.aviso
    return mensaje ? { tipo: 'success', mensaje } : null
  })

  async function eliminar(articulo: Novedad) {
    try {
      await eliminarArticulo(articulo.id)
      setAviso({ tipo: 'success', mensaje: `Artículo "${articulo.titulo}" eliminado` })
      recargar()
    } catch (problema) {
      setAviso({ tipo: 'danger', mensaje: mensajeDeError(problema) })
    } finally {
      setPorEliminar(null)
    }
  }

  return (
    <div>
      <EncabezadoPagina
        titulo="Blog"
        descripcion="Artículos y consejos que se publican en la tienda"
        acciones={<BotonEnlace a="/admin/blog/nuevo" texto="Nuevo artículo" />}
      />

      <Aviso mensaje={aviso?.mensaje} tipo={aviso?.tipo} onCerrar={() => setAviso(null)} />
      <EstadoCarga cargando={cargando} error={error} onReintentar={recargar} />

      {datos && articulos.length === 0 && <p className="alert alert-info">Todavía no hay artículos.</p>}

      {articulos.length > 0 && (
        <div className="table-responsive bg-white rounded shadow-sm">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                <th scope="col">Imagen</th>
                <th scope="col">Título</th>
                <th scope="col">Autor</th>
                <th scope="col">Fecha</th>
                <th scope="col">Estado</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {articulos.map((articulo) => (
                <tr key={articulo.id}>
                  <td>
                    <Imagen src={articulo.imagen} alt="" className="miniatura rounded border" />
                  </td>
                  <td>
                    <div className="fw-semibold">{articulo.titulo}</div>
                    <div className="small text-muted text-truncate" style={{ maxWidth: 360 }}>
                      {articulo.resumen}
                    </div>
                  </td>
                  <td className="small">{articulo.autor}</td>
                  <td className="small text-nowrap">{formatearFecha(articulo.fecha)}</td>
                  <td>
                    {articulo.publicado ? (
                      <Insignia texto="Publicado" color="success" />
                    ) : (
                      <Insignia texto="Borrador" color="secondary" />
                    )}
                  </td>
                  <td>
                    <div className="d-flex flex-wrap gap-1">
                      {articulo.publicado && (
                        <BotonEnlace a={`/blog/${articulo.id}`} texto="Ver" variante="outline-secondary" tamano="sm" />
                      )}
                      <BotonEnlace
                        a={`/admin/blog/${articulo.id}/editar`}
                        texto="Editar"
                        variante="outline-primary"
                        tamano="sm"
                      />
                      {porEliminar === articulo.id ? (
                        <>
                          <Boton texto="Confirmar" variante="danger" tamano="sm" onClick={() => eliminar(articulo)} />
                          <Boton texto="No" variante="outline-secondary" tamano="sm" onClick={() => setPorEliminar(null)} />
                        </>
                      ) : (
                        <Boton
                          texto="Eliminar"
                          variante="outline-danger"
                          tamano="sm"
                          onClick={() => setPorEliminar(articulo.id)}
                        />
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default BlogAdmin
