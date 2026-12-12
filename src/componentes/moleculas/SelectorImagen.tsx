import { useState, type ChangeEvent } from 'react'
import { mensajeDeError } from '../../api/cliente'
import { listarImagenes, subirImagen, TAMANO_MAXIMO, TIPOS_ACEPTADOS } from '../../api/imagenesApi'
import type { ImagenGuardada } from '../../tipos'
import Imagen from '../atomos/Imagen'
import MensajeError from '../atomos/MensajeError'

interface SelectorImagenProps {
  id: string
  etiqueta?: string
  /** URL guardada en el backend: /api/imagenes/{nombre} */
  valor: string
  alCambiar: (url: string) => void
  error?: string
}

/**
 * Elige la foto de un producto, categoría o artículo.
 * - "Subir foto": la envía a ms-imagenes (POST /api/imagenes) y usa la URL que devuelve.
 * - "Elegir de la galería": muestra las fotos que ya están en ms-imagenes.
 */
function SelectorImagen({ id, etiqueta = 'Imagen', valor, alCambiar, error }: SelectorImagenProps) {
  const [subiendo, setSubiendo] = useState(false)
  const [errorSubida, setErrorSubida] = useState('')
  const [galeria, setGaleria] = useState<ImagenGuardada[] | null>(null)
  const [cargandoGaleria, setCargandoGaleria] = useState(false)

  async function elegirArchivo(evento: ChangeEvent<HTMLInputElement>) {
    const archivo = evento.target.files?.[0]
    evento.target.value = ''
    if (!archivo) return
    if (archivo.size > TAMANO_MAXIMO) {
      setErrorSubida('La imagen no puede superar 5 MB')
      return
    }
    setErrorSubida('')
    setSubiendo(true)
    try {
      const imagen = await subirImagen(archivo)
      alCambiar(imagen.url)
      setGaleria((actual) => (actual ? [imagen, ...actual] : actual))
    } catch (falla) {
      setErrorSubida(mensajeDeError(falla))
    } finally {
      setSubiendo(false)
    }
  }

  async function alternarGaleria() {
    if (galeria) {
      setGaleria(null)
      return
    }
    setCargandoGaleria(true)
    setErrorSubida('')
    try {
      setGaleria(await listarImagenes())
    } catch (falla) {
      setErrorSubida(mensajeDeError(falla))
    } finally {
      setCargandoGaleria(false)
    }
  }

  const mensaje = errorSubida || error

  return (
    <div className="mb-3">
      <span className="form-label d-block requerido" id={`${id}-etiqueta`}>
        {etiqueta}
      </span>
      <div className="d-flex gap-3 align-items-start flex-wrap" aria-labelledby={`${id}-etiqueta`}>
        <Imagen src={valor || null} alt="Vista previa de la imagen" className="vista-previa border rounded bg-white" />
        <div className="d-flex flex-column gap-2">
          <label className={`btn btn-outline-primary btn-sm mb-0 ${subiendo ? 'disabled' : ''}`.trim()} htmlFor={id}>
            {subiendo ? 'Subiendo foto…' : 'Subir foto desde el computador'}
          </label>
          <input id={id} type="file" accept={TIPOS_ACEPTADOS} className="d-none" onChange={elegirArchivo} disabled={subiendo} />
          <button type="button" className="btn btn-outline-secondary btn-sm" onClick={alternarGaleria}>
            {cargandoGaleria ? 'Cargando galería…' : galeria ? 'Cerrar galería' : 'Elegir de la galería'}
          </button>
          <small className="text-muted">JPG, PNG, WEBP o AVIF de hasta 5 MB.</small>
        </div>
      </div>
      {mensaje && <MensajeError id={`${id}-error`} mensaje={mensaje} />}

      {galeria && (
        <div className="galeria-imagenes border rounded p-2 mt-2" role="listbox" aria-label="Galería de imágenes">
          {galeria.length === 0 && <p className="small text-muted mb-0">Todavía no hay imágenes subidas.</p>}
          {galeria.map((imagen) => (
            <button
              key={imagen.nombre}
              type="button"
              role="option"
              aria-selected={imagen.url === valor}
              title={imagen.nombreOriginal || imagen.nombre}
              className={`galeria-opcion ${imagen.url === valor ? 'seleccionada' : ''}`.trim()}
              onClick={() => alCambiar(imagen.url)}
            >
              <Imagen src={imagen.url} alt={imagen.nombreOriginal || imagen.nombre} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default SelectorImagen
