import { Link } from 'react-router-dom'
import type { Conversacion } from '../../tipos'
import { formatearMomento } from '../../utilidades/formato'
import Avatar from '../atomos/Avatar'
import InsigniaConversacion, { type VistaMensajes } from '../moleculas/InsigniaConversacion'

interface ListaConversacionesProps {
  conversaciones: Conversacion[]
  vista: VistaMensajes
  /** Ruta base del enlace de cada conversación, por ejemplo /mis-mensajes */
  rutaBase: string
  seleccionada?: number | null
}

/** Bandeja de conversaciones (cliente o personal), la más reciente primero */
function ListaConversaciones({ conversaciones, vista, rutaBase, seleccionada }: ListaConversacionesProps) {
  const autorPropio = vista === 'cliente' ? 'cliente' : 'personal'

  return (
    <div className="list-group list-group-flush" role="list">
      {conversaciones.map((conversacion) => {
        const titulo = vista === 'cliente' ? conversacion.asunto : conversacion.clienteNombre
        const nombreAvatar = vista === 'cliente' ? 'San Marcos' : conversacion.clienteNombre
        const noLeida = conversacion.noLeidos > 0
        const activa = conversacion.id === seleccionada
        return (
          <Link
            key={conversacion.id}
            to={`${rutaBase}/${conversacion.id}`}
            role="listitem"
            className={`list-group-item list-group-item-action item-conversacion d-flex gap-3 ${activa ? 'active' : ''} ${noLeida ? 'no-leida' : ''}`}
            aria-current={activa ? 'true' : undefined}
          >
            <Avatar nombre={nombreAvatar} tono={vista === 'cliente' ? 'verde' : 'gris'} />
            <div className="flex-grow-1 min-w-0">
              <div className="d-flex justify-content-between align-items-baseline gap-2">
                <span className="titulo-conversacion text-truncate">{titulo}</span>
                <small className="momento-conversacion text-nowrap">{formatearMomento(conversacion.actualizadaEn)}</small>
              </div>
              {vista === 'personal' && <div className="small text-truncate">{conversacion.asunto}</div>}
              <div className="d-flex justify-content-between align-items-center gap-2">
                <span className="small vista-previa-conversacion text-truncate">
                  {conversacion.ultimoAutor === autorPropio && 'Tú: '}
                  {conversacion.ultimoMensaje}
                </span>
                {noLeida ? (
                  <span className="badge rounded-pill text-bg-danger" aria-label={`${conversacion.noLeidos} sin leer`}>
                    {conversacion.noLeidos}
                  </span>
                ) : (
                  <InsigniaConversacion estado={conversacion.estado} vista={vista} />
                )}
              </div>
            </div>
          </Link>
        )
      })}
    </div>
  )
}

export default ListaConversaciones
