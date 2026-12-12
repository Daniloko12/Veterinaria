import { createContext } from 'react'
import type { ItemCarrito, Producto } from '../tipos'

export interface ValorCarrito {
  items: ItemCarrito[]
  total: number
  cantidadTotal: number
  /** true = con sesión iniciada, el carrito se guarda en ms-carrito (se recupera desde cualquier computador) */
  guardadoEnCuenta: boolean
  /** false = ms-productos no respondió y se muestran los últimos precios guardados */
  preciosActualizados: boolean
  /** Cambios que el cliente debe saber: precio distinto, poco stock, producto que ya no existe */
  avisos: string[]
  descartarAvisos: () => void
  /** Devuelve false si no hay stock suficiente para agregar */
  agregarProducto: (producto: Producto, cantidad?: number) => boolean
  cambiarCantidad: (productoId: number, cantidad: number) => void
  quitarProducto: (productoId: number) => void
  vaciarCarrito: () => void
}

export const CarritoContexto = createContext<ValorCarrito | null>(null)
