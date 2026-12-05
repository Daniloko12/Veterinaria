// Microservicio ms-blog (puerto 8085, se llama a través del gateway): artículos del blog
import type { Novedad } from '../tipos'
import { pedir } from './cliente'
import { URL_BLOG } from './config'

const ARTICULOS = `${URL_BLOG}/api/blog/articulos`

/** Así responde ms-blog: el contenido viene en un solo texto con los párrafos separados por una línea en blanco */
interface ArticuloApi extends Omit<Novedad, 'contenido'> {
  contenido: string
}

export interface DatosArticulo {
  titulo: string
  resumen: string
  /** Párrafos separados por una línea en blanco */
  contenido: string
  imagen: string
  autor: string
  publicado: boolean
}

function aNovedad(articulo: ArticuloApi): Novedad {
  return {
    ...articulo,
    contenido: articulo.contenido
      .split(/\n\s*\n/)
      .map((parrafo) => parrafo.trim())
      .filter(Boolean),
  }
}

/** Texto del artículo para editarlo en un área de texto */
export function contenidoComoTexto(novedad: Novedad): string {
  return novedad.contenido.join('\n\n')
}

/** Artículos publicados (con borradores = true, también los borradores: solo administrador) */
export async function listarArticulos(borradores = false) {
  const lista = await pedir<ArticuloApi[]>(borradores ? `${ARTICULOS}?borradores=true` : ARTICULOS, {
    conToken: borradores,
  })
  return lista.map(aNovedad)
}

export async function obtenerArticulo(id: number, comoAdministrador = false) {
  return aNovedad(await pedir<ArticuloApi>(`${ARTICULOS}/${id}`, { conToken: comoAdministrador }))
}

export async function crearArticulo(datos: DatosArticulo) {
  return aNovedad(await pedir<ArticuloApi>(ARTICULOS, { metodo: 'POST', cuerpo: datos, conToken: true }))
}

export async function actualizarArticulo(id: number, datos: DatosArticulo) {
  return aNovedad(await pedir<ArticuloApi>(`${ARTICULOS}/${id}`, { metodo: 'PUT', cuerpo: datos, conToken: true }))
}

export function eliminarArticulo(id: number) {
  return pedir<void>(`${ARTICULOS}/${id}`, { metodo: 'DELETE', conToken: true })
}
