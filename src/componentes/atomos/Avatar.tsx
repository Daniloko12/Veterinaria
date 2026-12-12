interface AvatarProps {
  nombre: string
  /** Color de fondo: "verde" para el equipo de la tienda, "gris" para clientes */
  tono?: 'verde' | 'gris'
  tamano?: number
}

/** Círculo con las iniciales de una persona */
function Avatar({ nombre, tono = 'gris', tamano = 40 }: AvatarProps) {
  const iniciales = nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte.charAt(0).toUpperCase())
    .join('')
  return (
    <span
      className={`avatar-iniciales avatar-${tono}`}
      style={{ width: tamano, height: tamano, fontSize: tamano * 0.38 }}
      aria-hidden="true"
    >
      {iniciales || '?'}
    </span>
  )
}

export default Avatar
