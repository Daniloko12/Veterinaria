import { Link } from 'react-router-dom'

export interface PasoRuta {
  texto: string
  /** Ruta del enlace. El último paso es la página actual y no lleva enlace. */
  a?: string
}

interface RutaNavegacionProps {
  /** Pasos en orden, desde la sección (por ejemplo, Productos) hasta la página actual */
  pasos: PasoRuta[]
}

// Molécula: ruta de navegación (breadcrumb) que muestra dónde está el usuario y le permite volver atrás
function RutaNavegacion({ pasos }: RutaNavegacionProps) {
  return (
    <nav aria-label="Ruta de navegación" className="ruta-navegacion">
      <ol className="breadcrumb mb-0">
        {pasos.map((paso, indice) => {
          const actual = indice === pasos.length - 1
          return (
            <li
              key={`${paso.texto}-${indice}`}
              className={`breadcrumb-item ${actual ? 'active' : ''}`.trim()}
              aria-current={actual ? 'page' : undefined}
            >
              {paso.a && !actual ? (
                <Link to={paso.a}>{paso.texto}</Link>
              ) : (
                <span className="ruta-actual" title={paso.texto}>
                  {paso.texto}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export default RutaNavegacion
