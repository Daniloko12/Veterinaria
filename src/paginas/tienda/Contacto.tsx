import { useState } from 'react'
import { Link } from 'react-router-dom'
import { enviarMensajeContacto } from '../../api/contactoApi'
import BotonEnlace from '../../componentes/atomos/BotonEnlace'
import IlustracionMascotas from '../../componentes/moleculas/IlustracionMascotas'
import MapaUbicacion from '../../componentes/moleculas/MapaUbicacion'
import FormularioContacto from '../../componentes/organismos/FormularioContacto'
import { CLINICA } from '../../datos/clinica'
import { useSesion } from '../../hooks/useSesion'
import type { Conversacion } from '../../tipos'
import type { DatosContacto } from '../../utilidades/validaciones'

const DATOS_TIENDA = [
  { titulo: 'Dirección', texto: CLINICA.direccion },
  { titulo: 'Teléfono', texto: CLINICA.telefono },
  { titulo: 'Correo', texto: CLINICA.correo },
  { titulo: 'Horario', texto: CLINICA.horario },
]

/**
 * Contacto: el mensaje se guarda en ms-contacto (POST /api/contacto/conversaciones).
 * Con sesión iniciada queda en "Mis mensajes", donde el cliente ve la respuesta y puede seguir conversando.
 */
function Contacto() {
  const { sesion, esPersonal } = useSesion()
  const [enviada, setEnviada] = useState<Conversacion | null>(null)

  async function enviar(datos: DatosContacto) {
    setEnviada(await enviarMensajeContacto(datos))
  }

  return (
    <div className="container">
      <div className="row g-4">
        <div className="col-lg-4">
          <h1 className="h2">Contacto</h1>
          <p className="text-muted">
            ¿Tienes dudas sobre un producto, un pedido o quieres agendar una atención? Escríbenos y nuestro equipo te
            responderá.
          </p>
          <p className="small">
            ¿Una duda rápida? Revisa las <Link to="/preguntas-frecuentes">preguntas frecuentes</Link>.
          </p>
          <div className="card card-body shadow-sm">
            <dl className="mb-0 datos-tienda">
              {DATOS_TIENDA.map((dato) => (
                <div key={dato.titulo} className="mb-3">
                  <dt className="small text-uppercase text-muted">{dato.titulo}</dt>
                  <dd className="mb-0">{dato.texto}</dd>
                </div>
              ))}
            </dl>
            <div className="alert alert-success small mb-0">
              <strong>¿Cómo te respondemos?</strong> Si tienes cuenta, verás la respuesta en{' '}
              <em>Mis mensajes</em> y podrás seguir la conversación desde ahí.
            </div>
          </div>
          <div className="card card-body shadow-sm mt-3">
            <h2 className="h6 mb-2">Cómo llegar a la clínica</h2>
            <MapaUbicacion direccion={CLINICA.direccion} />
          </div>
        </div>

        <div className="col-lg-8 d-flex flex-column gap-3">
          <div className="card card-body shadow-sm p-4 flex-grow-0">
            {enviada ? (
              <div className="text-center py-4" role="status">
                <div className="icono-exito mx-auto mb-3" aria-hidden="true">
                  ✓
                </div>
                <h2 className="h4">¡Mensaje enviado!</h2>
                <p className="mb-1">
                  Tu número de caso es <strong>{enviada.numero}</strong>.
                </p>
                {sesion ? (
                  <>
                    <p className="text-muted">Te avisaremos en el menú cuando el equipo te responda.</p>
                    <div className="d-flex justify-content-center flex-wrap gap-2">
                      <BotonEnlace a={`/mis-mensajes/${enviada.id}`} texto="Ver la conversación" />
                      <button type="button" className="btn btn-outline-secondary" onClick={() => setEnviada(null)}>
                        Enviar otro mensaje
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-muted">
                      Te responderemos pronto. Si creas una cuenta con el correo <strong>{enviada.clienteCorreo}</strong>,
                      verás la respuesta y podrás seguir conversando en <em>Mis mensajes</em>.
                    </p>
                    <div className="d-flex justify-content-center flex-wrap gap-2">
                      <BotonEnlace a="/registro" texto="Crear cuenta" />
                      <BotonEnlace a="/login" texto="Ya tengo cuenta" variante="outline-primary" />
                      <button type="button" className="btn btn-outline-secondary" onClick={() => setEnviada(null)}>
                        Enviar otro mensaje
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <>
                <h2 className="h5 mb-3">Escríbenos</h2>
                {sesion ? (
                  <p className="small text-muted">
                    Escribes como <strong>{`${sesion.nombre} ${sesion.apellidos}`.trim()}</strong> ({sesion.correo}).{' '}
                    {!esPersonal && (
                      <>
                        Revisa tus consultas anteriores en <Link to="/mis-mensajes">Mis mensajes</Link>.
                      </>
                    )}
                  </p>
                ) : (
                  <p className="small text-muted">
                    ¿Tienes cuenta? <Link to="/login">Inicia sesión</Link> para seguir la conversación en línea.
                  </p>
                )}
                <FormularioContacto
                  key={sesion?.id ?? 'invitado'}
                  onEnviar={enviar}
                  datosIniciales={
                    sesion ? { nombre: `${sesion.nombre} ${sesion.apellidos}`.trim().slice(0, 100), correo: sesion.correo } : {}
                  }
                  identidadFija={sesion !== null}
                />
              </>
            )}
          </div>
          {/* Decoración: ocupa el espacio que queda junto al mapa (solo en pantallas grandes) */}
          <div className="card card-body shadow-sm flex-grow-1 d-none d-lg-flex justify-content-center">
            <IlustracionMascotas />
          </div>
        </div>
      </div>
    </div>
  )
}

export default Contacto
