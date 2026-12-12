interface MapaUbicacionProps {
  direccion: string // Dirección que se busca en Google Maps
  titulo?: string
}

/** Dirección del mapa (no necesita clave de API) */
function urlMapa(direccion: string) {
  return `https://maps.google.com/maps?q=${encodeURIComponent(direccion)}&z=16&output=embed`
}

/** Abre Google Maps con la ruta desde la ubicación actual del usuario hasta la clínica */
function urlComoLlegar(direccion: string) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(direccion)}`
}

/**
 * Mapa interactivo de Google Maps con la ubicación de la clínica y un botón "Cómo llegar".
 * Igual que el video, usa "ratio" de Bootstrap para adaptarse al ancho de la pantalla.
 */
function MapaUbicacion({ direccion, titulo = 'Mapa con la ubicación de la clínica' }: MapaUbicacionProps) {
  return (
    <section aria-label="Ubicación de la clínica">
      <div className="ratio ratio-4x3 rounded overflow-hidden border">
        <iframe src={urlMapa(direccion)} title={titulo} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      </div>
      <a
        className="btn btn-outline-primary btn-sm mt-2 w-100"
        href={urlComoLlegar(direccion)}
        target="_blank"
        rel="noopener noreferrer"
      >
        Cómo llegar
      </a>
    </section>
  )
}

export default MapaUbicacion
