import { Link } from 'react-router-dom'
import { CLINICA } from '../../datos/clinica'
import Icono from '../atomos/Icono'

const TIENDA = [
  { texto: 'Productos', a: '/productos' },
  { texto: 'Ofertas', a: '/ofertas' },
  { texto: 'Categorías', a: '/categorias' },
  { texto: 'Blog', a: '/blog' },
]

const AYUDA = [
  { texto: 'Mis compras', a: '/mis-compras' },
  { texto: 'Mis mensajes', a: '/mis-mensajes' },
  { texto: 'Preguntas frecuentes', a: '/preguntas-frecuentes' },
  { texto: 'Contacto', a: '/contacto' },
  { texto: 'Nosotros', a: '/nosotros' },
]

// Organismo: pie de página de la tienda con enlaces, datos de la clínica y medios de pago
function Footer() {
  return (
    <footer className="footer-tienda mt-auto">
      <div className="container py-5">
        <div className="row g-4">
          <div className="col-lg-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <img src="/img/logo.jpg" alt="" width="44" height="44" className="rounded-circle bg-white" />
              <span className="h5 mb-0 text-white">{CLINICA.nombre}</span>
            </div>
            <p className="small mb-0">
              Atención veterinaria cercana y productos para perros, gatos, conejos y aves en Rancagua.
            </p>
          </div>
          <nav className="col-6 col-lg-2" aria-label="Tienda">
            <h2 className="footer-titulo">Tienda</h2>
            <ul className="list-unstyled small mb-0">
              {TIENDA.map((enlace) => (
                <li key={enlace.a}>
                  <Link to={enlace.a}>{enlace.texto}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav className="col-6 col-lg-2" aria-label="Ayuda">
            <h2 className="footer-titulo">Ayuda</h2>
            <ul className="list-unstyled small mb-0">
              {AYUDA.map((enlace) => (
                <li key={enlace.a}>
                  <Link to={enlace.a}>{enlace.texto}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="col-lg-4">
            <h2 className="footer-titulo">Visítanos</h2>
            <ul className="list-unstyled small mb-0 footer-datos">
              <li>
                <Icono nombre="ubicacion" tamano={18} />
                <span>{CLINICA.direccion}</span>
              </li>
              <li>
                <Icono nombre="telefono" tamano={18} />
                <a href={`tel:${CLINICA.telefono.replaceAll(' ', '')}`}>{CLINICA.telefono}</a>
              </li>
              <li>
                <Icono nombre="correo" tamano={18} />
                <a href={`mailto:${CLINICA.correo}`}>{CLINICA.correo}</a>
              </li>
              <li>
                <Icono nombre="reloj" tamano={18} />
                <span>{CLINICA.horario}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div className="footer-base">
        <div className="container d-flex flex-column flex-md-row justify-content-between align-items-center gap-2 py-3 small">
          <p className="mb-0">&copy; 2026 {CLINICA.nombre} · Proyecto académico DSY1104</p>
          <p className="mb-0 d-flex align-items-center gap-2">
            Pagas con
            <span className="footer-pago">Débito</span>
            <span className="footer-pago">Crédito</span>
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
