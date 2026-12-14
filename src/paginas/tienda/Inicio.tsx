import { listarArticulos } from '../../api/blogApi'
import { listarCategorias, listarProductos } from '../../api/productosApi'
import BotonEnlace from '../../componentes/atomos/BotonEnlace'
import AvisoCarritoFlotante from '../../componentes/moleculas/AvisoCarritoFlotante'
import CardCategoria from '../../componentes/moleculas/CardCategoria'
import CardNovedad from '../../componentes/moleculas/CardNovedad'
import EstadoCarga from '../../componentes/moleculas/EstadoCarga'
import FranjaBeneficios from '../../componentes/moleculas/FranjaBeneficios'
import Carrusel, { type Diapositiva } from '../../componentes/organismos/Carrusel'
import ListaProductos from '../../componentes/organismos/ListaProductos'
import { useAgregarAlCarrito } from '../../hooks/useAgregarAlCarrito'
import { REFRESCO, useCargar } from '../../hooks/useCargar'

const diapositivas: Diapositiva[] = [
  {
    imagen: '/img/cuidados-animales.jpg',
    titulo: 'Cuidamos a tu mascota',
    descripcion: 'Atención veterinaria simple y cercana en Rancagua.',
  },
  {
    imagen: '/img/importancia-vacunas.jpg',
    titulo: 'Vacunación al día',
    descripcion: 'Control de vacunas y seguimiento preventivo.',
  },
  {
    imagen: '/img/atencion-gatos.jpg',
    titulo: 'Atención para gatos',
    descripcion: 'Consultas tranquilas y sin apuros, pensadas para ellos.',
  },
  {
    imagen: '/img/correa-perro.jpg',
    titulo: 'Ofertas en accesorios',
    descripcion: 'Descubre los productos con descuento de esta semana.',
  },
  {
    imagen: '/img/perros-jugando.jpg',
    titulo: 'Perros sanos y activos',
    descripcion: 'Alimentos y controles para cada etapa de su vida.',
    posicion: 'center 40%',
  },
  {
    imagen: '/img/juguetes-gatos.jpg',
    titulo: 'Juguetes para jugar en casa',
    descripcion: 'Pelotas, ratones y plumas para gatos curiosos.',
    posicion: 'center 25%',
  },
]

const servicios = [
  { titulo: 'Consulta general', descripcion: 'Revisión general y orientación para el cuidado de tu mascota.' },
  { titulo: 'Vacunación', descripcion: 'Control de vacunas y seguimiento preventivo.' },
  { titulo: 'Desparasitación', descripcion: 'Apoyo para el control preventivo de parásitos.' },
]

function Inicio() {
  // Catálogo (ms-productos) y últimas publicaciones (ms-blog). Si el blog no responde, la página igual se muestra.
  const { datos, cargando, error, recargar } = useCargar(() => Promise.all([listarProductos(), listarCategorias()]), {
    refrescarCada: REFRESCO.normal,
  })
  const { datos: articulos } = useCargar(() => listarArticulos(), { refrescarCada: REFRESCO.normal })
  const novedades = (articulos ?? []).slice(0, 3)
  const { aviso, agregar, cerrarAviso } = useAgregarAlCarrito()

  const [productos, categorias] = datos ?? [[], []]
  const destacados = productos.filter((producto) => producto.descuento > 0).slice(0, 4)

  return (
    <div className="container">
      <Carrusel diapositivas={diapositivas} />
      <FranjaBeneficios />

      <section className="text-center my-5">
        <h1 className="display-6 fw-semibold">Veterinaria San Marcos</h1>
        <p className="lead text-muted">Productos y servicios para el bienestar de perros, gatos, conejos y aves.</p>
        <div className="d-flex justify-content-center gap-2">
          <BotonEnlace a="/productos" texto="Ver productos" />
          <BotonEnlace a="/contacto" texto="Contactar" variante="outline-secondary" />
        </div>
      </section>

      <section className="mb-5">
        <h2 className="h4 mb-3">Servicios destacados</h2>
        <div className="row row-cols-1 row-cols-md-3 g-3">
          {servicios.map((servicio) => (
            <div className="col" key={servicio.titulo}>
              <article className="card h-100 border-0 shadow-sm">
                <div className="card-body">
                  <h3 className="h6">{servicio.titulo}</h3>
                  <p className="mb-0 text-muted">{servicio.descripcion}</p>
                </div>
              </article>
            </div>
          ))}
        </div>
      </section>

      <EstadoCarga cargando={cargando} error={error} onReintentar={recargar} />

      <section className="mb-5">
        <h2 className="h4 mb-3">Categorías</h2>
        <div className="row row-cols-2 row-cols-md-3 row-cols-lg-5 g-3">
          {categorias.map((categoria) => (
            <div className="col" key={categoria.id}>
              <CardCategoria
                categoria={categoria}
                cantidadProductos={productos.filter((producto) => producto.categoriaId === categoria.id).length}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="mb-5">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h4 mb-0">Ofertas destacadas</h2>
          <BotonEnlace a="/ofertas" texto="Ver todas" variante="link" />
        </div>
        <AvisoCarritoFlotante aviso={aviso} onCerrar={cerrarAviso} />
        <ListaProductos productos={destacados} categorias={categorias} onAgregar={agregar} />
      </section>

      {novedades.length > 0 && (
      <section className="mb-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h4 mb-0">Novedades del blog</h2>
          <BotonEnlace a="/blog" texto="Ver todas" variante="link" />
        </div>
        <div className="row row-cols-1 row-cols-md-3 g-4">
          {novedades.map((novedad) => (
            <div className="col" key={novedad.id}>
              <CardNovedad novedad={novedad} />
            </div>
          ))}
        </div>
      </section>
      )}
    </div>
  )
}

export default Inicio
