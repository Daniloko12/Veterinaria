interface VideoEmbebidoProps {
  idVideo: string // Identificador del video en YouTube (lo que va después de "watch?v=")
  titulo: string // Describe el video para lectores de pantalla
  descripcion?: string
}

/**
 * Video de YouTube insertado con <iframe>.
 * La clase "ratio ratio-16x9" de Bootstrap lo hace responsivo: mantiene la proporción en cualquier pantalla.
 * Se usa youtube-nocookie.com para no guardar cookies hasta que el usuario reproduce el video.
 */
function VideoEmbebido({ idVideo, titulo, descripcion }: VideoEmbebidoProps) {
  return (
    <figure className="mb-0">
      <div className="ratio ratio-16x9 rounded overflow-hidden shadow-sm">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${idVideo}`}
          title={titulo}
          loading="lazy"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
      {descripcion && <figcaption className="small text-muted mt-2">{descripcion}</figcaption>}
    </figure>
  )
}

export default VideoEmbebido
