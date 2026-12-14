import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import BotonEnlace from '../../componentes/atomos/BotonEnlace'
import { CLINICA } from '../../datos/clinica'

interface Pregunta {
  pregunta: string
  respuesta: ReactNode
}

const PREGUNTAS: Pregunta[] = [
  {
    pregunta: '¿Hacen despacho a domicilio?',
    respuesta: (
      <>
        Sí. Al pagar ingresas la dirección de entrega (calle, región y comuna). La boleta queda guardada en{' '}
        <Link to="/mis-compras">Mis compras</Link>.
      </>
    ),
  },
  {
    pregunta: '¿Qué medios de pago aceptan?',
    respuesta: 'Tarjetas de débito y de crédito. Si el pago es rechazado, puedes volver a intentarlo sin perder tu carrito.',
  },
  {
    pregunta: '¿Dónde veo la respuesta a mi mensaje?',
    respuesta: (
      <>
        Si tienes cuenta, en <Link to="/mis-mensajes">Mis mensajes</Link>: cuando te respondemos aparece un número rojo en
        el menú. Si escribiste sin cuenta, crea una con el mismo correo y verás la conversación.
      </>
    ),
  },
  {
    pregunta: '¿Puedo cambiar o devolver un producto?',
    respuesta: (
      <>
        Escríbenos desde <Link to="/contacto">Contacto</Link> eligiendo el motivo «Cambios y devoluciones» e indica el
        número de tu boleta. Te respondemos con los pasos a seguir.
      </>
    ),
  },
  {
    pregunta: '¿Cómo agendo una atención para mi mascota?',
    respuesta: (
      <>
        Escríbenos desde <Link to="/contacto">Contacto</Link> con el motivo «Agendar una atención veterinaria» o llámanos
        al {CLINICA.telefono}.
      </>
    ),
  },
  {
    pregunta: '¿Dónde están y cuál es su horario?',
    respuesta: (
      <>
        Estamos en {CLINICA.direccion}. Atendemos de {CLINICA.horario.charAt(0).toLowerCase() + CLINICA.horario.slice(1)}.
        En <Link to="/contacto">Contacto</Link> está el mapa con el botón Cómo llegar.
      </>
    ),
  },
]

// Página de preguntas frecuentes: cada pregunta se despliega al hacer clic (elementos <details>)
function PreguntasFrecuentes() {
  return (
    <div className="container">
      <div className="mx-auto contenedor-angosto">
        <h1 className="h2">Preguntas frecuentes</h1>
        <p className="text-muted">Las dudas que más nos hacen. Haz clic en una pregunta para ver la respuesta.</p>

        <div className="preguntas">
          {PREGUNTAS.map((item) => (
            <details className="pregunta" key={item.pregunta}>
              <summary>{item.pregunta}</summary>
              <div className="pregunta-respuesta">{item.respuesta}</div>
            </details>
          ))}
        </div>

        <div className="card card-body shadow-sm mt-4 d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2">
          <div>
            <h2 className="h6 mb-1">¿No encontraste tu respuesta?</h2>
            <p className="small text-muted mb-0">Escríbenos y te respondemos en menos de 24 horas hábiles.</p>
          </div>
          <BotonEnlace a="/contacto" texto="Ir a Contacto" />
        </div>
      </div>
    </div>
  )
}

export default PreguntasFrecuentes
