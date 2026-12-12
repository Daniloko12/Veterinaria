import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { listarBandeja } from '../../api/contactoApi'
import EncabezadoPagina from '../../componentes/moleculas/EncabezadoPagina'
import EstadoCarga from '../../componentes/moleculas/EstadoCarga'
import HiloConversacion from '../../componentes/organismos/HiloConversacion'
import ListaConversaciones from '../../componentes/organismos/ListaConversaciones'
import { REFRESCO, useCargar } from '../../hooks/useCargar'
import { useNoLeidos } from '../../hooks/useNoLeidos'
import { useSesion } from '../../hooks/useSesion'
import type { EstadoConversacion } from '../../tipos'

type Filtro = EstadoConversacion | 'todas'

const FILTROS: { valor: Filtro; texto: string }[] = [
  { valor: 'pendiente', texto: 'Sin responder' },
  { valor: 'respondida', texto: 'Respondidas' },
  { valor: 'cerrada', texto: 'Cerradas' },
  { valor: 'todas', texto: 'Todas' },
]

const RESPUESTAS_RAPIDAS = [
  '¡Hola! Gracias por escribirnos.',
  '¿Nos indicas tu número de pedido (ORD-…)?',
  'Tu pedido ya fue despachado y llega en 2 a 3 días hábiles.',
  'Quedamos atentos a cualquier otra consulta.',
]

/**
 * Bandeja de mensajes del personal (administrador y recepcionista).
 * GET /api/contacto/conversaciones con filtro por estado y búsqueda.
 */
function Mensajes() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { esAdmin } = useSesion()
  const { pendientes } = useNoLeidos()
  const seleccionada = id ? Number(id) : null
  const [filtro, setFiltro] = useState<Filtro>('todas')
  const [buscar, setBuscar] = useState('')

  const { datos: conversaciones, cargando, error, recargar } = useCargar(() => listarBandeja(filtro, buscar), {
    refrescarCada: REFRESCO.normal,
  })

  // Al cambiar el filtro o el texto se vuelve a pedir la bandeja (el texto espera a que se deje de escribir)
  const primeraVez = useRef(true)
  useEffect(() => {
    if (primeraVez.current) {
      primeraVez.current = false
      return
    }
    const espera = window.setTimeout(recargar, 300)
    return () => window.clearTimeout(espera)
  }, [filtro, buscar, recargar])

  return (
    <>
      <EncabezadoPagina
        titulo="Mensajes de clientes"
        descripcion="Consultas enviadas desde la página Contacto. Responde y el cliente lo verá en Mis mensajes."
      />

      <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
        <div className="btn-group btn-group-sm" role="group" aria-label="Filtrar por estado">
          {FILTROS.map((opcion) => (
            <button
              key={opcion.valor}
              type="button"
              className={`btn ${filtro === opcion.valor ? 'btn-dark' : 'btn-outline-dark'}`}
              aria-pressed={filtro === opcion.valor}
              onClick={() => setFiltro(opcion.valor)}
            >
              {opcion.texto}
              {opcion.valor === 'pendiente' && pendientes > 0 && (
                <span className="badge text-bg-warning ms-1">{pendientes}</span>
              )}
            </button>
          ))}
        </div>
        <form
          className="ms-md-auto"
          role="search"
          onSubmit={(evento) => {
            evento.preventDefault()
            recargar()
          }}
        >
          <label htmlFor="buscar-mensajes" className="visually-hidden">
            Buscar por nombre, correo o asunto
          </label>
          <input
            id="buscar-mensajes"
            type="search"
            className="form-control form-control-sm"
            placeholder="Buscar por nombre, correo o asunto"
            value={buscar}
            onChange={(evento) => setBuscar(evento.target.value)}
          />
        </form>
      </div>

      {!conversaciones && <EstadoCarga cargando={cargando} error={error} onReintentar={recargar} />}

      {conversaciones && (
        <div className="panel-mensajes card shadow-sm">
          <div className={`panel-mensajes-lista ${seleccionada ? 'd-none d-md-block' : ''}`}>
            {error && <div className="alert alert-warning small m-2 mb-0">{error}</div>}
            {conversaciones.length === 0 ? (
              <p className="text-muted small p-3 mb-0">No hay conversaciones con este filtro.</p>
            ) : (
              <ListaConversaciones
                conversaciones={conversaciones}
                vista="personal"
                rutaBase="/admin/mensajes"
                seleccionada={seleccionada}
              />
            )}
          </div>
          <div className={`panel-mensajes-hilo ${seleccionada ? '' : 'd-none d-md-flex'}`}>
            {seleccionada ? (
              <HiloConversacion
                key={seleccionada}
                id={seleccionada}
                vista="personal"
                rutaBase="/admin/mensajes"
                onCambio={recargar}
                puedeEliminar={esAdmin}
                onEliminada={() => {
                  recargar()
                  navigate('/admin/mensajes')
                }}
                respuestasRapidas={RESPUESTAS_RAPIDAS}
              />
            ) : (
              <div className="hilo-vacio">
                <p className="mb-1 fw-semibold">Selecciona una conversación</p>
                <p className="small text-muted mb-0">
                  {pendientes > 0
                    ? `Tienes ${pendientes} conversación(es) esperando respuesta.`
                    : 'No hay mensajes esperando respuesta.'}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}

export default Mensajes
