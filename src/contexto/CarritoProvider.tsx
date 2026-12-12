import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  agregarAlCarritoServidor,
  cambiarCantidadServidor,
  fusionarCarrito,
  obtenerCarritoServidor,
  quitarDelCarritoServidor,
  vaciarCarritoServidor,
  type CarritoServidor,
} from '../api/carritoApi'
import { mensajeDeError } from '../api/cliente'
import { guardarCarrito, obtenerCarrito } from '../datos/almacenamiento'
import { useSesion } from '../hooks/useSesion'
import type { ItemCarrito, Producto } from '../tipos'
import { calcularTotal, contarUnidades } from '../utilidades/carrito'
import { precioFinal } from '../utilidades/productos'
import { CarritoContexto } from './CarritoContexto'

interface CarritoProviderProps {
  children: ReactNode
}

/** Cada cuánto se revisan precios y stock del carrito guardado en la cuenta */
const REVISAR_CADA = 15_000

function aItems(carrito: CarritoServidor): ItemCarrito[] {
  return carrito.items.map((item) => ({
    productoId: item.productoId,
    nombre: item.nombre,
    precio: item.precio,
    cantidad: item.cantidad,
    imagen: item.imagen,
    stock: item.stock,
    precioNormal: item.precioNormal,
    descuento: item.descuento,
    disponible: item.disponible,
  }))
}

/**
 * Estado global del carrito.
 * - Sin sesión: se guarda en el navegador (localStorage).
 * - Con sesión: se guarda en ms-carrito, con los precios actuales de ms-productos.
 *   Al iniciar sesión, lo que se agregó sin cuenta se junta con el carrito guardado.
 * - Si ms-carrito no responde, el carrito sigue funcionando en el navegador.
 */
function CarritoProvider({ children }: CarritoProviderProps) {
  const { sesion } = useSesion()
  const usuarioId = sesion?.id ?? null
  const [items, setItems] = useState<ItemCarrito[]>(() => obtenerCarrito())
  const [guardadoEnCuenta, setGuardadoEnCuenta] = useState(false)
  const [preciosActualizados, setPreciosActualizados] = useState(true)
  const [avisos, setAvisos] = useState<string[]>([])

  const usuarioActual = useRef(usuarioId)
  const sincronizadoPara = useRef<number | null>(null)
  // Cada cambio hecho por el usuario invalida las revisiones automáticas que ya estaban en camino
  const generacion = useRef(0)

  const aplicar = useCallback((carrito: CarritoServidor) => {
    setItems(aItems(carrito))
    setPreciosActualizados(carrito.preciosActualizados)
    if (carrito.avisos.length > 0) setAvisos(carrito.avisos)
  }, [])

  // Sin cuenta (o si ms-carrito no responde) el carrito se guarda en el navegador
  useEffect(() => {
    if (!guardadoEnCuenta) guardarCarrito(items)
  }, [items, guardadoEnCuenta])

  // Al iniciar sesión se trae el carrito de la cuenta; al cerrarla, se limpia la pantalla
  useEffect(() => {
    usuarioActual.current = usuarioId
    if (usuarioId === null) {
      if (sincronizadoPara.current !== null) {
        sincronizadoPara.current = null
        setGuardadoEnCuenta(false)
        setItems([])
        setAvisos([])
      }
      return
    }
    if (sincronizadoPara.current === usuarioId) return
    sincronizadoPara.current = usuarioId

    const locales = obtenerCarrito()
    // Lo que estaba en el navegador pasa a la cuenta (se borra antes para no sumarlo dos veces)
    guardarCarrito([])
    const pedido =
      locales.length > 0
        ? fusionarCarrito(locales.map((item) => ({ productoId: item.productoId, cantidad: item.cantidad })))
        : obtenerCarritoServidor()
    pedido
      .then((carrito) => {
        if (usuarioActual.current !== usuarioId) return
        generacion.current += 1
        aplicar(carrito)
        setGuardadoEnCuenta(true)
      })
      .catch(() => {
        if (usuarioActual.current !== usuarioId) return
        sincronizadoPara.current = null
        guardarCarrito(locales)
        setItems(locales)
        setGuardadoEnCuenta(false)
        setAvisos(['No pudimos conectar con tu carrito guardado. Por ahora se guarda en este navegador.'])
      })
  }, [usuarioId, aplicar])

  // Con el carrito en la cuenta, los precios y el stock se revisan solos (y al volver a la pestaña)
  useEffect(() => {
    if (!guardadoEnCuenta) return
    const revisar = () => {
      if (document.visibilityState !== 'visible') return
      const miGeneracion = generacion.current
      obtenerCarritoServidor()
        .then((carrito) => {
          if (miGeneracion === generacion.current) aplicar(carrito)
        })
        .catch(() => setPreciosActualizados(false))
    }
    const intervalo = window.setInterval(revisar, REVISAR_CADA)
    window.addEventListener('focus', revisar)
    return () => {
      window.clearInterval(intervalo)
      window.removeEventListener('focus', revisar)
    }
  }, [guardadoEnCuenta, aplicar])

  /** Envía el cambio a ms-carrito; la respuesta del servidor reemplaza lo que se mostró de inmediato */
  function sincronizar(peticion: Promise<CarritoServidor>) {
    generacion.current += 1
    const miGeneracion = generacion.current
    peticion
      .then((carrito) => {
        if (miGeneracion === generacion.current) aplicar(carrito)
      })
      .catch(async (problema: unknown) => {
        setAvisos([mensajeDeError(problema)])
        try {
          aplicar(await obtenerCarritoServidor())
        } catch {
          setPreciosActualizados(false)
        }
      })
  }

  function agregarProducto(producto: Producto, cantidad = 1): boolean {
    const existente = items.find((item) => item.productoId === producto.id)
    const cantidadActual = existente?.cantidad ?? 0

    if (cantidad <= 0 || cantidadActual + cantidad > producto.stock) {
      return false
    }

    if (existente) {
      setItems(
        items.map((item) =>
          item.productoId === producto.id ? { ...item, cantidad: item.cantidad + cantidad, stock: producto.stock } : item,
        ),
      )
    } else {
      setItems([
        ...items,
        {
          productoId: producto.id,
          nombre: producto.nombre,
          precio: precioFinal(producto),
          cantidad,
          imagen: producto.imagen,
          stock: producto.stock,
          precioNormal: producto.precio,
          descuento: producto.descuento,
          disponible: true,
        },
      ])
    }
    if (guardadoEnCuenta) sincronizar(agregarAlCarritoServidor(producto.id, cantidad))
    return true
  }

  function cambiarCantidad(productoId: number, cantidad: number) {
    if (cantidad <= 0) {
      quitarProducto(productoId)
      return
    }
    const item = items.find((actual) => actual.productoId === productoId)
    if (!item) return
    // No se puede pedir más que el stock conocido (el backend lo vuelve a revisar)
    const nueva = Math.min(cantidad, item.stock ?? cantidad)
    setItems((actuales) => actuales.map((actual) => (actual.productoId === productoId ? { ...actual, cantidad: nueva } : actual)))
    if (guardadoEnCuenta) sincronizar(cambiarCantidadServidor(productoId, nueva))
  }

  function quitarProducto(productoId: number) {
    setItems((actuales) => actuales.filter((item) => item.productoId !== productoId))
    if (guardadoEnCuenta) sincronizar(quitarDelCarritoServidor(productoId))
  }

  function vaciarCarrito() {
    generacion.current += 1
    setItems([])
    setAvisos([])
    if (guardadoEnCuenta) {
      vaciarCarritoServidor().catch(() => undefined)
    }
  }

  return (
    <CarritoContexto.Provider
      value={{
        items,
        total: calcularTotal(items),
        cantidadTotal: contarUnidades(items),
        guardadoEnCuenta,
        preciosActualizados,
        avisos,
        descartarAvisos: () => setAvisos([]),
        agregarProducto,
        cambiarCantidad,
        quitarProducto,
        vaciarCarrito,
      }}
    >
      {children}
    </CarritoContexto.Provider>
  )
}

export default CarritoProvider
