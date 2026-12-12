// Microservicio ms-contacto (puerto 8084, se llama a través del gateway):
// conversaciones entre los clientes y el personal de la tienda
import type { Conversacion, EstadoConversacion, ResumenNoLeidos } from '../tipos'
import { pedir } from './cliente'
import { URL_CONTACTO } from './config'
import { leerSesionGuardada } from './tokens'

const CONTACTO = `${URL_CONTACTO}/api/contacto`

export interface DatosMensajeContacto {
  nombre: string
  correo: string
  asunto: string
  mensaje: string
}

/** Avisa a los contadores de mensajes (menú y panel) que algo cambió */
export const EVENTO_MENSAJES = 'vsm:mensajes'
function avisarCambio() {
  window.dispatchEvent(new Event(EVENTO_MENSAJES))
}

/** Formulario de Contacto. Es público; si hay sesión, la conversación queda en la cuenta */
export async function enviarMensajeContacto(datos: DatosMensajeContacto) {
  const conversacion = await pedir<Conversacion>(`${CONTACTO}/conversaciones`, {
    metodo: 'POST',
    cuerpo: datos,
    conToken: leerSesionGuardada() !== null,
  })
  avisarCambio()
  return conversacion
}

/** Conversaciones del cliente conectado */
export function listarMisConversaciones() {
  return pedir<Conversacion[]>(`${CONTACTO}/mis-conversaciones`, { conToken: true })
}

/** Bandeja del personal (administrador y recepcionista) */
export function listarBandeja(estado: EstadoConversacion | 'todas' = 'todas', buscar = '') {
  const parametros = new URLSearchParams({ estado })
  if (buscar.trim()) parametros.set('buscar', buscar.trim())
  return pedir<Conversacion[]>(`${CONTACTO}/conversaciones?${parametros}`, { conToken: true })
}

export function obtenerConversacion(id: number) {
  return pedir<Conversacion>(`${CONTACTO}/conversaciones/${id}`, { conToken: true })
}

export async function responderConversacion(id: number, contenido: string) {
  const conversacion = await pedir<Conversacion>(`${CONTACTO}/conversaciones/${id}/mensajes`, {
    metodo: 'POST',
    cuerpo: { contenido },
    conToken: true,
  })
  avisarCambio()
  return conversacion
}

export async function marcarConversacionLeida(id: number) {
  await pedir<void>(`${CONTACTO}/conversaciones/${id}/leida`, { metodo: 'PATCH', conToken: true })
  avisarCambio()
}

/** "cerrada" da el caso por resuelto; "abierta" lo reabre */
export async function cambiarEstadoConversacion(id: number, estado: 'cerrada' | 'abierta') {
  const conversacion = await pedir<Conversacion>(`${CONTACTO}/conversaciones/${id}/estado`, {
    metodo: 'PATCH',
    cuerpo: { estado },
    conToken: true,
  })
  avisarCambio()
  return conversacion
}

export async function eliminarConversacion(id: number) {
  await pedir<void>(`${CONTACTO}/conversaciones/${id}`, { metodo: 'DELETE', conToken: true })
  avisarCambio()
}

/** Cantidad de mensajes sin leer (para el aviso del menú) */
export function contarNoLeidos() {
  return pedir<ResumenNoLeidos>(`${CONTACTO}/no-leidos`, { conToken: true })
}
