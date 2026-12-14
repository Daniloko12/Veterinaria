import Icono, { type NombreIcono } from '../atomos/Icono'

const BENEFICIOS: { icono: NombreIcono; titulo: string; texto: string }[] = [
  { icono: 'camion', titulo: 'Despacho a domicilio', texto: 'Recibe tu compra en casa' },
  { icono: 'candado', titulo: 'Pago seguro', texto: 'Con débito o crédito' },
  { icono: 'cruz', titulo: 'Atención veterinaria', texto: 'Consultas y vacunas' },
  { icono: 'mensaje', titulo: 'Respuesta rápida', texto: 'En menos de 24 h hábiles' },
]

// Molécula: franja con los beneficios de comprar en la tienda (debajo del carrusel)
function FranjaBeneficios() {
  return (
    <section className="franja-beneficios" aria-label="Beneficios de comprar en Veterinaria San Marcos">
      <ul className="row row-cols-2 row-cols-lg-4 g-0 list-unstyled mb-0">
        {BENEFICIOS.map((beneficio) => (
          <li className="col" key={beneficio.titulo}>
            <div className="beneficio">
              <span className="beneficio-icono">
                <Icono nombre={beneficio.icono} tamano={22} />
              </span>
              <div>
                <p className="beneficio-titulo">{beneficio.titulo}</p>
                <p className="beneficio-texto">{beneficio.texto}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default FranjaBeneficios
