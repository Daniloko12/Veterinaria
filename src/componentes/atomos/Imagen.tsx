import { useState, type ImgHTMLAttributes } from 'react'
import { IMAGEN_RESPALDO, urlImagen } from '../../api/config'

interface ImagenProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  /** Ruta guardada en el backend (/api/imagenes/...) o URL completa */
  src: string | null | undefined
}

/**
 * Imagen que nunca queda rota: si la foto no carga (no existe o ms-imagenes no responde),
 * muestra una ilustración de respaldo.
 */
function Imagen({ src, alt = '', loading = 'lazy', ...resto }: ImagenProps) {
  const url = urlImagen(src)
  const [fallida, setFallida] = useState<string | null>(null)

  return (
    <img
      {...resto}
      src={fallida === url ? IMAGEN_RESPALDO : url}
      alt={alt}
      loading={loading}
      onError={() => {
        if (fallida !== url) setFallida(url)
      }}
    />
  )
}

export default Imagen
