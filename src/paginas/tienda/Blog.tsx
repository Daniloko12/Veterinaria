import { listarArticulos } from '../../api/blogApi'
import CardNovedad from '../../componentes/moleculas/CardNovedad'
import EstadoCarga from '../../componentes/moleculas/EstadoCarga'
import { REFRESCO, useCargar } from '../../hooks/useCargar'

function Blog() {
  // GET /api/blog/articulos (ms-blog): solo los publicados, del más nuevo al más antiguo
  const { datos: novedades, cargando, error, recargar } = useCargar(() => listarArticulos(), {
    refrescarCada: REFRESCO.normal,
  })

  return (
    <div className="container">
      <h1 className="h2">Blog</h1>
      <p className="text-muted">Consejos y publicaciones relacionadas con el cuidado de mascotas.</p>

      <EstadoCarga cargando={cargando} error={error} onReintentar={recargar} />

      {novedades && novedades.length === 0 && <p className="text-muted">Todavía no hay publicaciones.</p>}
      {novedades && (
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          {novedades.map((novedad) => (
            <div className="col" key={novedad.id}>
              <CardNovedad novedad={novedad} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Blog
