import { useEffect, useState } from 'react'
import Icono from '../atomos/Icono'

/** Distancia desde arriba (en píxeles) a partir de la cual aparece el botón */
const DESDE = 500

// Molécula: botón flotante que lleva al inicio de la página en las páginas largas
function BotonVolverArriba() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const revisar = () => setVisible(window.scrollY > DESDE)
    revisar()
    window.addEventListener('scroll', revisar, { passive: true })
    return () => window.removeEventListener('scroll', revisar)
  }, [])

  function subir() {
    const sinAnimacion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: sinAnimacion ? 'auto' : 'smooth' })
  }

  return (
    <button
      type="button"
      className={`boton-volver-arriba ${visible ? 'visible' : ''}`.trim()}
      onClick={subir}
      aria-label="Volver arriba"
      tabIndex={visible ? 0 : -1}
    >
      <Icono nombre="flechaArriba" tamano={22} />
    </button>
  )
}

export default BotonVolverArriba
