import Icono from './Icono'

interface BotonTemaProps {
  oscuro: boolean
  onAlternar: () => void
}

// Átomo: botón redondo para cambiar entre modo claro y modo oscuro
function BotonTema({ oscuro, onAlternar }: BotonTemaProps) {
  const texto = oscuro ? 'Activar modo claro' : 'Activar modo oscuro'
  return (
    <button
      type="button"
      className="btn btn-outline-secondary btn-sm boton-tema"
      onClick={onAlternar}
      aria-label={texto}
      title={texto}
    >
      <Icono nombre={oscuro ? 'sol' : 'luna'} tamano={18} />
    </button>
  )
}

export default BotonTema
