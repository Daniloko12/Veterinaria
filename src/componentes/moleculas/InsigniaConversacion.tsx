import type { EstadoConversacion } from '../../tipos'
import Insignia from '../atomos/Insignia'

export type VistaMensajes = 'cliente' | 'personal'

// El mismo estado se explica distinto según quién mira la conversación
const TEXTOS: Record<VistaMensajes, Record<EstadoConversacion, string>> = {
  cliente: { pendiente: 'En revisión', respondida: 'Respondida', cerrada: 'Cerrada' },
  personal: { pendiente: 'Sin responder', respondida: 'Respondida', cerrada: 'Cerrada' },
}
const COLORES: Record<EstadoConversacion, string> = {
  pendiente: 'warning',
  respondida: 'success',
  cerrada: 'secondary',
}

interface InsigniaConversacionProps {
  estado: EstadoConversacion
  vista: VistaMensajes
}

function InsigniaConversacion({ estado, vista }: InsigniaConversacionProps) {
  return <Insignia texto={TEXTOS[vista][estado]} color={COLORES[estado]} />
}

export default InsigniaConversacion
