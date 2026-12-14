// Backend simulado para las pruebas: reemplaza fetch y responde igual que los microservicios.
// Así las pruebas no necesitan tener Spring Boot ni MySQL encendidos.
import { vi } from 'vitest'
import type { ItemCarrito, MensajeContacto, Orden, Producto, Usuario } from '../tipos'
import { detectarMarca, generarCodigoAutorizacion, tarjetaRechazada, ultimosCuatro } from '../utilidades/pago'
import { aplicarDescuento } from '../utilidades/productos'
import {
  categoriasIniciales,
  conversacionesIniciales,
  ordenesIniciales,
  productosIniciales,
  usuariosIniciales,
  type ConversacionSimulada,
} from './datosPrueba'

interface RespuestaSimulada {
  status: number
  ok: boolean
  text: () => Promise<string>
  json: () => Promise<unknown>
}

function responder(estado: number, cuerpo?: unknown): RespuestaSimulada {
  const texto = cuerpo === undefined ? '' : JSON.stringify(cuerpo)
  return {
    status: estado,
    ok: estado >= 200 && estado < 300,
    text: async () => texto,
    json: async () => JSON.parse(texto),
  }
}

function error(estado: number, mensaje: string) {
  return responder(estado, { estado, mensaje, errores: {} })
}

const TOKEN_ADMIN = 'token-de-prueba-admin'

/** Cada usuario de prueba tiene su propio token (así el backend simulado sabe quién llama y con qué rol) */
export function tokenDe(usuario: Pick<Usuario, 'rol'>) {
  return usuario.rol === 'administrador' ? TOKEN_ADMIN : `token-de-prueba-${usuario.rol}`
}

/** El backend nunca devuelve la contraseña */
function sinClave(usuario: Usuario) {
  return Object.fromEntries(Object.entries(usuario).filter(([campo]) => campo !== 'clave'))
}

function respuestaTokens(usuario: Usuario) {
  const { id, nombre, apellidos, correo, rol } = usuario
  return {
    tokenAcceso: tokenDe(usuario),
    tokenRenovacion: `renovacion-de-prueba-${id}`,
    tipo: 'Bearer',
    expiraEnSegundos: 900,
    usuario: { id, nombre, apellidos, correo, rol },
  }
}

/** Reemplaza fetch por el backend simulado. Cada llamada parte con los datos iniciales. */
export function simularApi() {
  const productos: Producto[] = structuredClone(productosIniciales)
  const ordenes: Orden[] = structuredClone(ordenesIniciales)

  function conCategoria(producto: Producto) {
    const categoria = categoriasIniciales.find((item) => item.id === producto.categoriaId)
    return { ...producto, categoriaNombre: categoria?.nombre }
  }

  const fetchSimulado = vi.fn(async (entrada: RequestInfo | URL, opciones: RequestInit = {}) => {
    const url = new URL(String(entrada))
    const metodo = opciones.method ?? 'GET'
    // Las fotos se envían como FormData (multipart); el resto como JSON
    const cuerpo = typeof opciones.body === 'string' ? JSON.parse(opciones.body) : (opciones.body ?? null)
    const encabezados = (opciones.headers ?? {}) as Record<string, string>
    const conToken = encabezados.Authorization === `Bearer ${TOKEN_ADMIN}`
    const partes = url.pathname.split('/').filter(Boolean) // ej: ['api', 'productos', '3']
    const id = Number(partes[2])

    // ---------- ms-usuarios ----------
    if (url.pathname === '/api/auth/login' && metodo === 'POST') {
      const usuario = usuariosIniciales.find((item) => item.correo === cuerpo.correo && item.clave === cuerpo.clave)
      if (!usuario) return error(401, 'Correo o contraseña incorrectos, o usuario desactivado')
      return responder(200, respuestaTokens(usuario))
    }

    // Renovación: entrega un token de acceso nuevo a cambio del token de renovación
    if (url.pathname === '/api/auth/refresh' && metodo === 'POST') {
      const usuario = usuariosIniciales.find((item) => cuerpo.tokenRenovacion === `renovacion-de-prueba-${item.id}`)
      if (!usuario) return error(401, 'El token de renovación no es válido o ya fue usado')
      return responder(200, respuestaTokens(usuario))
    }

    // Rutas privadas: el token dice quién es el usuario
    const token = (encabezados.Authorization ?? '').replace('Bearer ', '')
    const usuarioToken = usuariosIniciales.find((item) => tokenDe(item) === token) ?? null
    const esPersonal = usuarioToken?.rol === 'administrador' || usuarioToken?.rol === 'recepcionista'

    if (url.pathname === '/api/usuarios' && metodo === 'GET') {
      if (!usuarioToken) return error(401, 'Debes iniciar sesión')
      if (usuarioToken.rol !== 'administrador') return error(403, 'No tienes permiso para realizar esta acción')
      return responder(200, usuariosIniciales.map(sinClave))
    }

    if (url.pathname === '/api/auth/me' && metodo === 'GET') {
      if (!usuarioToken) return error(401, 'Token inválido o vencido')
      return responder(200, sinClave(usuarioToken))
    }

    // ---------- ms-productos ----------
    if (partes[1] === 'categorias' && metodo === 'GET') {
      return responder(
        200,
        categoriasIniciales.map((categoria) => ({
          ...categoria,
          cantidadProductos: productos.filter((producto) => producto.categoriaId === categoria.id).length,
        })),
      )
    }

    if (partes[1] === 'productos') {
      if (metodo === 'GET' && partes.length === 2) {
        return responder(200, productos.map(conCategoria))
      }
      if (metodo === 'GET') {
        const producto = productos.find((item) => item.id === id)
        return producto ? responder(200, conCategoria(producto)) : error(404, `No existe el producto con id ${id}`)
      }
      // Crear, editar y eliminar requieren el token del administrador
      if (!conToken) return error(401, 'Debes iniciar sesión')
      if (metodo === 'POST') {
        const nuevo = { ...cuerpo, id: Math.max(...productos.map((item) => item.id)) + 1 }
        productos.push(nuevo)
        return responder(201, conCategoria(nuevo))
      }
      const indice = productos.findIndex((item) => item.id === id)
      if (indice === -1) return error(404, `No existe el producto con id ${id}`)
      if (metodo === 'PUT') {
        productos[indice] = { ...cuerpo, id }
        return responder(200, conCategoria(productos[indice]))
      }
      if (metodo === 'DELETE') {
        productos.splice(indice, 1)
        return responder(204)
      }
    }

    // ---------- ms-ordenes ----------
    if (url.pathname === '/api/ordenes' && metodo === 'POST') {
      // Igual que el backend: los precios salen del catálogo, no del navegador
      const items = cuerpo.items.map((item: { productoId: number; cantidad: number }) => {
        const producto = productos.find((p) => p.id === item.productoId) as Producto
        return {
          productoId: producto.id,
          nombre: producto.nombre,
          precio: aplicarDescuento(producto.precio, producto.descuento),
          cantidad: item.cantidad,
          imagen: producto.imagen,
        }
      })
      const rechazada = tarjetaRechazada(cuerpo.tarjeta.numero)
      const nuevoId = Math.max(...ordenes.map((orden) => orden.id)) + 1
      const orden: Orden = {
        id: nuevoId,
        numero: `ORD-${String(nuevoId).padStart(5, '0')}`,
        fecha: new Date().toISOString(),
        cliente: cuerpo.cliente,
        direccion: cuerpo.direccion,
        items,
        total: items.reduce((suma: number, item: { precio: number; cantidad: number }) => suma + item.precio * item.cantidad, 0),
        estado: rechazada ? 'rechazada' : 'pagada',
        motivoRechazo: rechazada ? 'La tarjeta fue rechazada por el banco emisor' : '',
        usuarioId: null,
        pago: {
          marca: detectarMarca(cuerpo.tarjeta.numero),
          ultimos4: ultimosCuatro(cuerpo.tarjeta.numero),
          titular: cuerpo.tarjeta.titular.toUpperCase(),
          codigoAutorizacion: rechazada ? '' : generarCodigoAutorizacion(),
        },
      }
      ordenes.push(orden)
      return responder(201, orden)
    }

    // Órdenes del panel (personal) y "Mis compras" (cliente)
    if (url.pathname === '/api/ordenes' && metodo === 'GET') {
      if (!usuarioToken) return error(401, 'Debes iniciar sesión')
      if (!esPersonal) return error(403, 'No tienes permiso para realizar esta acción')
      return responder(200, ordenes)
    }
    if (url.pathname === '/api/ordenes/mis-ordenes' && metodo === 'GET') {
      if (!usuarioToken) return error(401, 'Debes iniciar sesión')
      return responder(200, ordenes.filter((orden) => orden.usuarioId === usuarioToken.id))
    }

    // ---------- ms-imagenes ----------
    if (url.pathname === '/api/imagenes') {
      if (!usuarioToken) return error(401, 'Debes iniciar sesión')
      if (metodo === 'GET') return responder(200, imagenes)
      if (usuarioToken.rol !== 'administrador') return error(403, 'No tienes permiso para realizar esta acción')
      const archivo = (cuerpo as FormData).get('archivo') as File
      if (!archivo.type.startsWith('image/')) return error(400, 'El archivo debe ser una imagen JPG, PNG, WEBP, GIF o AVIF')
      const nueva = {
        nombre: `foto-${imagenes.length + 1}.png`,
        url: `/api/imagenes/foto-${imagenes.length + 1}.png`,
        nombreOriginal: archivo.name,
        tipo: archivo.type,
        tamano: archivo.size,
        creadaEn: new Date().toISOString(),
      }
      imagenes.unshift(nueva)
      return responder(201, nueva)
    }

    // ---------- ms-contacto ----------
    if (partes[1] === 'contacto') {
      return responderContacto(partes, metodo, cuerpo, url.searchParams)
    }

    // ---------- ms-carrito ----------
    if (partes[1] === 'carrito') {
      if (!usuarioToken) return error(401, 'Debes iniciar sesión')
      const carrito = carritos.get(usuarioToken.id) ?? []
      const idProducto = Number(partes[3])
      if (metodo === 'GET') return responder(200, resumenCarrito(carrito))
      if (metodo === 'POST' && partes[2] === 'fusionar') {
        for (const item of cuerpo.items as { productoId: number; cantidad: number }[]) sumarAlCarrito(carrito, item.productoId, item.cantidad)
      } else if (metodo === 'POST') {
        sumarAlCarrito(carrito, cuerpo.productoId, cuerpo.cantidad)
      } else if (metodo === 'PUT') {
        const item = carrito.find((actual) => actual.productoId === idProducto)
        if (item) item.cantidad = cuerpo.cantidad
      } else if (metodo === 'DELETE' && partes[2] === 'items') {
        carrito.splice(carrito.findIndex((actual) => actual.productoId === idProducto), 1)
      } else if (metodo === 'DELETE') {
        carrito.length = 0
        return responder(204)
      }
      carritos.set(usuarioToken.id, carrito)
      return responder(200, resumenCarrito(carrito))
    }

    return error(404, `Ruta no simulada: ${metodo} ${url.pathname}`)

    // ----- Funciones del backend simulado de contacto (mismas reglas que ContactoService) -----
    function responderContacto(partes: string[], metodo: string, cuerpo: Record<string, string>, parametros: URLSearchParams) {
      const idConversacion = Number(partes[3])

      if (partes[2] === 'conversaciones' && partes.length === 3 && metodo === 'POST') {
        const nueva: ConversacionSimulada = {
          id: Math.max(0, ...conversaciones.map((item) => item.id)) + 1,
          numero: '',
          asunto: cuerpo.asunto.trim(),
          clienteNombre: usuarioToken ? `${usuarioToken.nombre} ${usuarioToken.apellidos}` : cuerpo.nombre.trim(),
          clienteCorreo: usuarioToken ? usuarioToken.correo : cuerpo.correo.trim().toLowerCase(),
          usuarioId: usuarioToken?.id ?? null,
          estado: 'pendiente',
          noLeidosCliente: 0,
          noLeidosPersonal: 0,
          creadaEn: new Date().toISOString(),
          actualizadaEn: new Date().toISOString(),
          mensajes: [],
        }
        nueva.numero = `CON-${String(nueva.id).padStart(5, '0')}`
        agregarMensaje(nueva, 'cliente', nueva.clienteNombre, cuerpo.mensaje.trim())
        conversaciones.push(nueva)
        return responder(201, vista(nueva, false, true))
      }

      if (!usuarioToken) return error(401, 'Debes iniciar sesión')

      if (partes[2] === 'no-leidos') {
        if (esPersonal) {
          return responder(200, {
            noLeidos: conversaciones.filter((item) => item.noLeidosPersonal > 0).length,
            pendientes: conversaciones.filter((item) => item.estado === 'pendiente').length,
          })
        }
        const mias = conversaciones.filter((item) => esDueno(item))
        return responder(200, {
          noLeidos: mias.reduce((suma, item) => suma + item.noLeidosCliente, 0),
          pendientes: mias.filter((item) => item.estado === 'pendiente').length,
        })
      }

      if (partes[2] === 'mis-conversaciones') {
        return responder(200, ordenarRecientes(conversaciones.filter((item) => esDueno(item))).map((item) => vista(item, false, false)))
      }

      if (partes[2] === 'conversaciones' && partes.length === 3) {
        if (!esPersonal) return error(403, 'No tienes permiso para realizar esta acción')
        const estado = parametros.get('estado') ?? 'todas'
        const buscar = (parametros.get('buscar') ?? '').toLowerCase()
        return responder(
          200,
          ordenarRecientes(conversaciones)
            .filter((item) => estado === 'todas' || item.estado === estado)
            .filter((item) => !buscar || `${item.asunto} ${item.clienteNombre} ${item.clienteCorreo}`.toLowerCase().includes(buscar))
            .map((item) => vista(item, true, false)),
        )
      }

      const conversacion = conversaciones.find((item) => item.id === idConversacion)
      if (!conversacion) return error(404, `No existe la conversación ${idConversacion}`)
      // El cliente solo puede ver las suyas
      if (!esPersonal && !esDueno(conversacion)) return error(403, 'Esta conversación pertenece a otra persona')
      const comoPersonal = esPersonal && !esDueno(conversacion)

      if (partes.length === 4 && metodo === 'GET') return responder(200, vista(conversacion, comoPersonal, true))
      if (partes.length === 4 && metodo === 'DELETE') {
        if (usuarioToken.rol !== 'administrador') return error(403, 'No tienes permiso para realizar esta acción')
        conversaciones.splice(conversaciones.indexOf(conversacion), 1)
        return responder(204)
      }
      if (partes[4] === 'mensajes' && metodo === 'POST') {
        const nombre = comoPersonal ? usuarioToken.nombre : conversacion.clienteNombre
        agregarMensaje(conversacion, comoPersonal ? 'personal' : 'cliente', nombre, cuerpo.contenido.trim())
        if (comoPersonal) conversacion.noLeidosPersonal = 0
        else conversacion.noLeidosCliente = 0
        return responder(200, vista(conversacion, comoPersonal, true))
      }
      if (partes[4] === 'leida' && metodo === 'PATCH') {
        if (comoPersonal) conversacion.noLeidosPersonal = 0
        else conversacion.noLeidosCliente = 0
        return responder(204)
      }
      if (partes[4] === 'estado' && metodo === 'PATCH') {
        // Igual que ms-contacto: solo el personal cierra o reabre
        if (!esPersonal) return error(403, 'Tu rol no tiene permiso para usar este recurso')
        conversacion.estado = cuerpo.estado === 'cerrada' ? 'cerrada' : ultimoAutor(conversacion) === 'personal' ? 'respondida' : 'pendiente'
        return responder(200, vista(conversacion, comoPersonal, true))
      }
      return error(404, `Ruta no simulada: ${metodo} ${partes.join('/')}`)
    }

    function esDueno(conversacion: ConversacionSimulada) {
      if (!usuarioToken) return false
      if (conversacion.usuarioId !== null) return conversacion.usuarioId === usuarioToken.id
      return conversacion.clienteCorreo.toLowerCase() === usuarioToken.correo.toLowerCase()
    }
  })

  // ----- Estado del backend simulado (se reinicia en cada prueba) -----
  const conversaciones: ConversacionSimulada[] = structuredClone(conversacionesIniciales)
  const carritos = new Map<number, ItemCarrito[]>()
  const imagenes = [
    {
      nombre: 'ali-001-alimento-perro.webp',
      url: '/api/imagenes/ali-001-alimento-perro.webp',
      nombreOriginal: 'alimento-perro.webp',
      tipo: 'image/webp',
      tamano: 48211,
      creadaEn: '2026-12-01T12:00:00.000Z',
    },
  ]

  function sumarAlCarrito(carrito: ItemCarrito[], productoId: number, cantidad: number) {
    const producto = productos.find((item) => item.id === productoId) as Producto
    const existente = carrito.find((item) => item.productoId === productoId)
    if (existente) existente.cantidad = Math.min(existente.cantidad + cantidad, producto.stock)
    else
      carrito.push({
        productoId,
        nombre: producto.nombre,
        precio: aplicarDescuento(producto.precio, producto.descuento),
        precioNormal: producto.precio,
        descuento: producto.descuento,
        cantidad: Math.min(cantidad, producto.stock),
        imagen: producto.imagen,
        stock: producto.stock,
        disponible: true,
      })
  }

  function resumenCarrito(carrito: ItemCarrito[]) {
    const items = carrito.map((item) => ({ ...item, subtotal: item.precio * item.cantidad }))
    return {
      items,
      total: items.reduce((suma, item) => suma + item.subtotal, 0),
      cantidadTotal: items.reduce((suma, item) => suma + item.cantidad, 0),
      preciosActualizados: true,
      avisos: [],
    }
  }

  function agregarMensaje(conversacion: ConversacionSimulada, autor: MensajeContacto['autor'], autorNombre: string, contenido: string) {
    const ahora = new Date().toISOString()
    conversacion.mensajes.push({ id: conversacion.mensajes.length + 1, autor, autorNombre, contenido, enviadoEn: ahora })
    conversacion.actualizadaEn = ahora
    if (conversacion.estado !== 'cerrada' || autor === 'cliente') {
      conversacion.estado = autor === 'personal' ? 'respondida' : 'pendiente'
    }
    if (autor === 'personal') conversacion.noLeidosCliente += 1
    else conversacion.noLeidosPersonal += 1
  }

  function ultimoAutor(conversacion: ConversacionSimulada) {
    return conversacion.mensajes[conversacion.mensajes.length - 1]?.autor ?? ''
  }

  function ordenarRecientes(lista: ConversacionSimulada[]) {
    return [...lista].sort((a, b) => b.actualizadaEn.localeCompare(a.actualizadaEn))
  }

  /** Lo que devuelve la API: cada lado ve su propio contador de no leídos */
  function vista(conversacion: ConversacionSimulada, personal: boolean, conMensajes: boolean) {
    const ultimo = conversacion.mensajes[conversacion.mensajes.length - 1]
    return {
      id: conversacion.id,
      numero: conversacion.numero,
      asunto: conversacion.asunto,
      clienteNombre: conversacion.clienteNombre,
      clienteCorreo: conversacion.clienteCorreo,
      clienteRegistrado: conversacion.usuarioId !== null,
      estado: conversacion.estado,
      noLeidos: personal ? conversacion.noLeidosPersonal : conversacion.noLeidosCliente,
      ultimoMensaje: ultimo?.contenido ?? '',
      ultimoAutor: ultimo?.autor ?? '',
      cantidadMensajes: conversacion.mensajes.length,
      creadaEn: conversacion.creadaEn,
      actualizadaEn: conversacion.actualizadaEn,
      mensajes: conMensajes ? conversacion.mensajes : null,
    }
  }

  vi.stubGlobal('fetch', fetchSimulado)
  return fetchSimulado
}
