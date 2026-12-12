// Tipos compartidos por toda la aplicacion (modelo de datos)

export type Rol = 'administrador' | 'recepcionista' | 'cliente'

export interface Categoria {
  id: number
  nombre: string
  descripcion: string
  imagen: string
  /** Lo calcula el backend (ms-productos) al listar categorías */
  cantidadProductos?: number
}

export interface Producto {
  id: number
  codigo: string
  nombre: string
  descripcion: string
  precio: number
  /** Porcentaje de descuento (0 = sin oferta) */
  descuento: number
  stock: number
  stockCritico: number
  categoriaId: number
  imagen: string
  /** Nombre de la categoría, lo agrega el backend */
  categoriaNombre?: string
}

/** Artículo del blog (ms-blog) */
export interface Novedad {
  id: number
  titulo: string
  resumen: string
  /** Párrafos del artículo */
  contenido: string[]
  imagen: string
  fecha: string
  autor: string
  /** false = borrador (solo lo ve el administrador) */
  publicado: boolean
}

export interface Usuario {
  id: number
  run: string
  nombre: string
  apellidos: string
  correo: string
  /** Solo se envía al crear o cambiar la contraseña; el backend nunca la devuelve */
  clave?: string
  fechaNacimiento: string
  rol: Rol
  region: string
  comuna: string
  direccion: string
  activo: boolean
}

/** Datos minimos del usuario que se guardan al iniciar sesion */
export interface Sesion {
  id: number
  nombre: string
  apellidos: string
  correo: string
  rol: Rol
}

export interface ItemCarrito {
  productoId: number
  nombre: string
  /** Precio unitario final (ya con descuento) */
  precio: number
  cantidad: number
  imagen: string
  /** Stock disponible (para no superar el máximo) */
  stock?: number
  /** Precio sin descuento y porcentaje de descuento (los entrega ms-carrito) */
  precioNormal?: number
  descuento?: number
  /** false si ya no hay stock suficiente para la cantidad pedida */
  disponible?: boolean
}

export interface DatosCliente {
  nombre: string
  apellidos: string
  correo: string
}

export interface DireccionEntrega {
  calle: string
  departamento: string
  region: string
  comuna: string
  indicaciones: string
}

/** Datos que el cliente escribe en el formulario de pago (nunca se guardan completos) */
export interface DatosTarjeta {
  numero: string
  titular: string
  vencimiento: string
  cvv: string
}

/** Datos del pago que sí se guardan en la orden (sin número completo ni CVV) */
export interface PagoTarjeta {
  marca: string
  ultimos4: string
  titular: string
  /** Código entregado por el "banco" cuando el pago se aprueba ('' si fue rechazado) */
  codigoAutorizacion: string
}

/** pagada → enviada → entregada. Una orden rechazada no cambia de estado. */
export type EstadoOrden = 'pagada' | 'enviada' | 'entregada' | 'rechazada'

export interface Orden {
  id: number
  numero: string
  fecha: string
  cliente: DatosCliente
  direccion: DireccionEntrega
  items: ItemCarrito[]
  total: number
  estado: EstadoOrden
  motivoRechazo: string
  usuarioId: number | null
  pago: PagoTarjeta | null
}

export interface Region {
  nombre: string
  comunas: string[]
}

/** Mapa de errores de un formulario: un mensaje por campo */
export type Errores<T> = Partial<Record<keyof T, string>>

// ---------- Contacto (ms-contacto) ----------

/** pendiente: espera respuesta del personal · respondida: le toca al cliente · cerrada: caso resuelto */
export type EstadoConversacion = 'pendiente' | 'respondida' | 'cerrada'

export interface MensajeContacto {
  id: number
  autor: 'cliente' | 'personal'
  autorNombre: string
  contenido: string
  enviadoEn: string
}

export interface Conversacion {
  id: number
  /** Número del caso, por ejemplo CON-00003 */
  numero: string
  asunto: string
  clienteNombre: string
  clienteCorreo: string
  /** true si el cliente tiene cuenta en la tienda */
  clienteRegistrado: boolean
  estado: EstadoConversacion
  /** Mensajes sin leer para quien consulta (cliente o personal) */
  noLeidos: number
  ultimoMensaje: string
  ultimoAutor: 'cliente' | 'personal' | ''
  cantidadMensajes: number
  creadaEn: string
  actualizadaEn: string
  /** Solo viene al abrir una conversación */
  mensajes: MensajeContacto[] | null
}

export interface ResumenNoLeidos {
  noLeidos: number
  pendientes: number
}

// ---------- Imágenes (ms-imagenes) ----------

export interface ImagenGuardada {
  nombre: string
  /** Lo que se guarda en el campo imagen: /api/imagenes/{nombre} */
  url: string
  nombreOriginal: string
  tipo: string
  tamano: number
  creadaEn: string
}
