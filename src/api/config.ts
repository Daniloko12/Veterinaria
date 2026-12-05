// El frontend habla con un solo punto de entrada: el API Gateway (Spring Cloud Gateway, puerto 8080).
// El gateway reenvía cada petición al microservicio que corresponde (lo busca en Eureka):
//   /api/auth/**, /api/usuarios/**         -> ms-usuarios
//   /api/productos/**, /api/categorias/**  -> ms-productos
//   /api/ordenes/**                        -> ms-ordenes
//   /api/contacto/**                       -> ms-contacto
//   /api/blog/**                           -> ms-blog
//   /api/imagenes/**                       -> ms-imagenes
//   /api/carrito/**                        -> ms-carrito
// Se pueden cambiar con un archivo .env (ver .env.example) sin tocar el código.
const GATEWAY = import.meta.env.VITE_API_GATEWAY ?? 'http://localhost:8080'

export const URL_USUARIOS = import.meta.env.VITE_API_USUARIOS ?? GATEWAY
export const URL_PRODUCTOS = import.meta.env.VITE_API_PRODUCTOS ?? GATEWAY
export const URL_ORDENES = import.meta.env.VITE_API_ORDENES ?? GATEWAY
export const URL_CONTACTO = import.meta.env.VITE_API_CONTACTO ?? GATEWAY
export const URL_BLOG = import.meta.env.VITE_API_BLOG ?? GATEWAY
export const URL_IMAGENES = import.meta.env.VITE_API_IMAGENES ?? GATEWAY
export const URL_CARRITO = import.meta.env.VITE_API_CARRITO ?? GATEWAY

/** Imagen que se muestra si una foto no carga (por ejemplo, si ms-imagenes está apagado) */
export const IMAGEN_RESPALDO = '/img/sin-imagen.svg'

/**
 * Convierte la ruta guardada en el backend en una URL que el navegador puede cargar.
 * Las fotos viven en ms-imagenes (/api/imagenes/...) y se piden a través del gateway.
 */
export function urlImagen(ruta: string | null | undefined): string {
  if (!ruta) return IMAGEN_RESPALDO
  if (/^(https?:|data:|blob:)/.test(ruta)) return ruta
  if (ruta.startsWith('/api/')) return `${URL_IMAGENES}${ruta}`
  return ruta
}
