// Microservicio ms-imagenes (puerto 8086, se llama a través del gateway): fotos de la tienda
import type { ImagenGuardada } from '../tipos'
import { pedir } from './cliente'
import { URL_IMAGENES } from './config'

const IMAGENES = `${URL_IMAGENES}/api/imagenes`

export const TIPOS_ACEPTADOS = 'image/jpeg,image/png,image/webp,image/avif,image/gif'
export const TAMANO_MAXIMO = 5 * 1024 * 1024

/** Sube una foto (solo administrador). Devuelve la url para guardar en el producto, categoría o artículo */
export function subirImagen(archivo: File) {
  const formulario = new FormData()
  formulario.append('archivo', archivo)
  return pedir<ImagenGuardada>(IMAGENES, { metodo: 'POST', cuerpo: formulario, conToken: true })
}

/** Galería de imágenes subidas (administrador y recepcionista) */
export function listarImagenes() {
  return pedir<ImagenGuardada[]>(IMAGENES, { conToken: true })
}

export function eliminarImagen(nombre: string) {
  return pedir<void>(`${IMAGENES}/${encodeURIComponent(nombre)}`, { metodo: 'DELETE', conToken: true })
}
