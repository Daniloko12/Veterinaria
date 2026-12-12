// Microservicio ms-carrito (puerto 8087, se llama a través del gateway):
// carrito guardado en el servidor para el usuario conectado
import type { ItemCarrito } from '../tipos'
import { pedir } from './cliente'
import { URL_CARRITO } from './config'

const CARRITO = `${URL_CARRITO}/api/carrito`

export interface CarritoServidor {
  items: (ItemCarrito & { subtotal: number })[]
  total: number
  cantidadTotal: number
  /** false si ms-productos no respondió y se muestran los últimos precios guardados */
  preciosActualizados: boolean
  /** Cambios que el cliente debe saber: precio distinto, poco stock, producto eliminado */
  avisos: string[]
}

export function obtenerCarritoServidor() {
  return pedir<CarritoServidor>(CARRITO, { conToken: true })
}

export function agregarAlCarritoServidor(productoId: number, cantidad: number) {
  return pedir<CarritoServidor>(`${CARRITO}/items`, { metodo: 'POST', cuerpo: { productoId, cantidad }, conToken: true })
}

export function cambiarCantidadServidor(productoId: number, cantidad: number) {
  return pedir<CarritoServidor>(`${CARRITO}/items/${productoId}`, { metodo: 'PUT', cuerpo: { cantidad }, conToken: true })
}

export function quitarDelCarritoServidor(productoId: number) {
  return pedir<CarritoServidor>(`${CARRITO}/items/${productoId}`, { metodo: 'DELETE', conToken: true })
}

export function vaciarCarritoServidor() {
  return pedir<void>(CARRITO, { metodo: 'DELETE', conToken: true })
}

/** Al iniciar sesión se junta lo que el usuario agregó sin cuenta con su carrito guardado */
export function fusionarCarrito(items: { productoId: number; cantidad: number }[]) {
  return pedir<CarritoServidor>(`${CARRITO}/fusionar`, { metodo: 'POST', cuerpo: { items }, conToken: true })
}
