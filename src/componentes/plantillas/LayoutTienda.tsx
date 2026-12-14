import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useTituloSegunRuta } from '../../hooks/useTituloPagina'
import BotonVolverArriba from '../moleculas/BotonVolverArriba'
import Footer from '../organismos/Footer'
import Navbar from '../organismos/Navbar'

// Estructura comun de todas las vistas publicas de la tienda
function LayoutTienda() {
  const { pathname } = useLocation()
  useTituloSegunRuta()

  // Al cambiar de página se parte desde arriba
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <main className="flex-grow-1 py-4">
        <Outlet />
      </main>
      <Footer />
      <BotonVolverArriba />
    </div>
  )
}

export default LayoutTienda
