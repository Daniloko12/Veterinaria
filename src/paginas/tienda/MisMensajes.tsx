import { useNavigate, useParams } from 'react-router-dom'
import { listarMisConversaciones } from '../../api/contactoApi'
import BotonEnlace from '../../componentes/atomos/BotonEnlace'
import EstadoCarga from '../../componentes/moleculas/EstadoCarga'
import HiloConversacion from '../../componentes/organismos/HiloConversacion'
import ListaConversaciones from '../../componentes/organismos/ListaConversaciones'
import { REFRESCO, useCargar } from '../../hooks/useCargar'

/**
 * "Mis mensajes": las conversaciones del cliente con la tienda.
 * A la izquierda la lista y a la derecha la conversación abierta (en celular, una a la vez).
 * GET /api/contacto/mis-conversaciones devuelve solo las del usuario del token.
 */
function MisMensajes() {
  const { id } = useParams()
  const navigate = useNavigate()
  const seleccionada = id ? Number(id) : null
  const { datos: conversaciones, cargando, error, recargar } = useCargar(listarMisConversaciones, {
    refrescarCada: REFRESCO.normal,
  })

  return (
    <div className="container">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h1 className="h2 mb-1">Mis mensajes</h1>
          <p className="text-muted mb-0">Tus consultas a Veterinaria San Marcos y las respuestas de nuestro equipo.</p>
        </div>
        <BotonEnlace a="/contacto" texto="Nueva consulta" />
      </div>

      {!conversaciones && <EstadoCarga cargando={cargando} error={error} onReintentar={recargar} />}

      {conversaciones && conversaciones.length === 0 && (
        <div className="card card-body text-center py-5 shadow-sm">
          <h2 className="h5">Aún no tienes mensajes</h2>
          <p className="text-muted">¿Tienes una duda sobre un producto o un pedido? Escríbenos y te responderemos aquí.</p>
          <div>
            <BotonEnlace a="/contacto" texto="Escribir a la tienda" />
          </div>
        </div>
      )}

      {conversaciones && conversaciones.length > 0 && (
        <div className="panel-mensajes card shadow-sm">
          <div className={`panel-mensajes-lista ${seleccionada ? 'd-none d-md-block' : ''}`}>
            {error && <div className="alert alert-warning small m-2 mb-0">{error}</div>}
            <ListaConversaciones
              conversaciones={conversaciones}
              vista="cliente"
              rutaBase="/mis-mensajes"
              seleccionada={seleccionada}
            />
          </div>
          <div className={`panel-mensajes-hilo ${seleccionada ? '' : 'd-none d-md-flex'}`}>
            {seleccionada ? (
              <HiloConversacion
                key={seleccionada}
                id={seleccionada}
                vista="cliente"
                rutaBase="/mis-mensajes"
                onCambio={recargar}
              />
            ) : (
              <div className="hilo-vacio">
                <p className="mb-1 fw-semibold">Selecciona una conversación</p>
                <p className="small text-muted mb-0">Aquí verás los mensajes y podrás responder.</p>
                <button type="button" className="btn btn-link btn-sm" onClick={() => navigate(`/mis-mensajes/${conversaciones[0].id}`)}>
                  Abrir la más reciente
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default MisMensajes
