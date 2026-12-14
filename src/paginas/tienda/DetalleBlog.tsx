import { Link, useParams } from 'react-router-dom'
import { listarArticulos, obtenerArticulo } from '../../api/blogApi'
import BotonEnlace from '../../componentes/atomos/BotonEnlace'
import Imagen from '../../componentes/atomos/Imagen'
import EstadoCarga from '../../componentes/moleculas/EstadoCarga'
import RutaNavegacion from '../../componentes/moleculas/RutaNavegacion'
import { REFRESCO, useCargar } from '../../hooks/useCargar'
import { useTituloPagina } from '../../hooks/useTituloPagina'
import { formatearFecha } from '../../utilidades/formato'

async function cargarArticulo(id: number) {
  const [novedad, todas] = await Promise.all([obtenerArticulo(id), listarArticulos()])
  return { novedad, otras: todas.filter((item) => item.id !== id).slice(0, 3) }
}

function DetalleBlog() {
  const { id } = useParams()
  // GET /api/blog/articulos/{id} (ms-blog)
  const { datos, cargando, error, recargar } = useCargar(() => cargarArticulo(Number(id)), {
    refrescarCada: REFRESCO.normal,
  })
  useTituloPagina(datos?.novedad.titulo)

  if (!cargando && !datos && error.includes('No existe')) {
    return (
      <div className="container text-center py-5">
        <h1 className="h3">Publicación no encontrada</h1>
        <BotonEnlace a="/blog" texto="Volver al blog" />
      </div>
    )
  }

  return (
    <div className="container">
      <EstadoCarga cargando={cargando} error={error} onReintentar={recargar} />
      {datos && (
        <article className="mx-auto contenedor-angosto">
          <RutaNavegacion pasos={[{ texto: 'Blog', a: '/blog' }, { texto: datos.novedad.titulo }]} />
          <p className="small text-muted mb-1">
            {formatearFecha(datos.novedad.fecha)} · {datos.novedad.autor}
          </p>
          <h1 className="h2">{datos.novedad.titulo}</h1>
          <p className="lead">{datos.novedad.resumen}</p>
          <Imagen src={datos.novedad.imagen} alt={datos.novedad.titulo} className="img-fluid rounded mb-4 imagen-articulo" />
          {datos.novedad.contenido.map((parrafo, indice) => (
            <p key={indice}>{parrafo}</p>
          ))}

          <BotonEnlace a="/blog" texto="Volver al blog" variante="outline-secondary" />

          {datos.otras.length > 0 && (
            <aside className="mt-5">
              <h2 className="h5">Otras publicaciones</h2>
              <ul>
                {datos.otras.map((item) => (
                  <li key={item.id}>
                    <Link to={`/blog/${item.id}`}>{item.titulo}</Link>
                  </li>
                ))}
              </ul>
            </aside>
          )}
        </article>
      )}
    </div>
  )
}

export default DetalleBlog
