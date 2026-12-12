import type { MensajeContacto } from '../../tipos'
import { formatearHora } from '../../utilidades/formato'

interface BurbujaMensajeProps {
  mensaje: MensajeContacto
  /** true = lo escribió quien está mirando (se muestra a la derecha) */
  propio: boolean
  /** Nombre que se muestra sobre el mensaje */
  remitente: string
}

/** Un mensaje del chat de contacto */
function BurbujaMensaje({ mensaje, propio, remitente }: BurbujaMensajeProps) {
  return (
    <div className={`d-flex ${propio ? 'justify-content-end' : 'justify-content-start'}`}>
      <div className={`burbuja ${propio ? 'burbuja-propia' : 'burbuja-ajena'}`}>
        <div className="burbuja-remitente">{remitente}</div>
        <div className="burbuja-texto">{mensaje.contenido}</div>
        <div className="burbuja-hora">{formatearHora(mensaje.enviadoEn)}</div>
      </div>
    </div>
  )
}

export default BurbujaMensaje
