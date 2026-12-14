import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { mensajeDeError } from '../../api/cliente'
import {
  cambiarEstadoConversacion,
  eliminarConversacion,
  marcarConversacionLeida,
  obtenerConversacion,
  responderConversacion,
} from '../../api/contactoApi'
import { REFRESCO, useCargar } from '../../hooks/useCargar'
import type { MensajeContacto } from '../../tipos'
import { formatearDiaRelativo, formatearFechaHora } from '../../utilidades/formato'
import Avatar from '../atomos/Avatar'
import Boton from '../atomos/Boton'
import Aviso from '../moleculas/Aviso'
import BurbujaMensaje from '../moleculas/BurbujaMensaje'
import EstadoCarga from '../moleculas/EstadoCarga'
import InsigniaConversacion, { type VistaMensajes } from '../moleculas/InsigniaConversacion'

const LARGO_MAXIMO = 2000

interface HiloConversacionProps {
  id: number
  vista: VistaMensajes
  /** Ruta de la bandeja (para el botón Volver en celulares) */
  rutaBase: string
  /** Se llama cuando algo cambió (para actualizar la lista de la izquierda) */
  onCambio?: () => void
  puedeEliminar?: boolean
  onEliminada?: () => void
  /** Frases frecuentes que el personal puede insertar con un clic */
  respuestasRapidas?: string[]
}

/**
 * Una conversación abierta: mensajes agrupados por día, respuesta y acciones.
 * Se actualiza sola cada pocos segundos, así la respuesta del otro lado aparece sin recargar.
 */
function HiloConversacion({
  id,
  vista,
  rutaBase,
  onCambio,
  puedeEliminar = false,
  onEliminada,
  respuestasRapidas = [],
}: HiloConversacionProps) {
  const { datos: conversacion, cargando, error, recargar, establecer } = useCargar(() => obtenerConversacion(id), {
    refrescarCada: REFRESCO.chat,
  })
  const [texto, setTexto] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [errorAccion, setErrorAccion] = useState('')
  const [confirmarEliminar, setConfirmarEliminar] = useState(false)
  const contenedor = useRef<HTMLDivElement>(null)
  const avisoCambio = useRef(onCambio)
  useEffect(() => {
    avisoCambio.current = onCambio
  })

  const mensajes = useMemo(() => conversacion?.mensajes ?? [], [conversacion])
  const noLeidos = conversacion?.noLeidos ?? 0

  // Al abrirla (o si llegan mensajes nuevos mientras está abierta) queda como leída
  useEffect(() => {
    if (noLeidos > 0) {
      marcarConversacionLeida(id)
        .then(() => avisoCambio.current?.())
        .catch(() => undefined)
    }
  }, [id, noLeidos])

  // Siempre se ve el último mensaje
  useEffect(() => {
    const caja = contenedor.current
    if (caja) caja.scrollTop = caja.scrollHeight
  }, [mensajes.length])

  const grupos = useMemo(() => {
    const porDia: { dia: string; mensajes: MensajeContacto[] }[] = []
    for (const mensaje of mensajes) {
      const dia = formatearDiaRelativo(mensaje.enviadoEn)
      const ultimo = porDia[porDia.length - 1]
      if (ultimo && ultimo.dia === dia) ultimo.mensajes.push(mensaje)
      else porDia.push({ dia, mensajes: [mensaje] })
    }
    return porDia
  }, [mensajes])

  if (!conversacion) {
    return (
      <div className="p-4">
        <EstadoCarga cargando={cargando} error={error} onReintentar={recargar} />
      </div>
    )
  }

  const autorPropio = vista === 'cliente' ? 'cliente' : 'personal'
  const cerrada = conversacion.estado === 'cerrada'
  const nombreCliente = conversacion.clienteNombre

  function remitente(mensaje: MensajeContacto): string {
    if (mensaje.autor === 'cliente') return vista === 'cliente' ? 'Tú' : nombreCliente
    return `${mensaje.autorNombre} · Equipo San Marcos`
  }

  async function enviar() {
    const contenido = texto.trim()
    if (!contenido || enviando) return
    setEnviando(true)
    setErrorAccion('')
    try {
      establecer(await responderConversacion(id, contenido))
      setTexto('')
      onCambio?.()
    } catch (problema) {
      setErrorAccion(mensajeDeError(problema))
    } finally {
      setEnviando(false)
    }
  }

  function alPresionarTecla(evento: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter envía; Shift + Enter hace un salto de línea
    if (evento.key === 'Enter' && !evento.shiftKey) {
      evento.preventDefault()
      void enviar()
    }
  }

  async function cambiarEstado(estado: 'cerrada' | 'abierta') {
    setErrorAccion('')
    try {
      establecer(await cambiarEstadoConversacion(id, estado))
      onCambio?.()
    } catch (problema) {
      setErrorAccion(mensajeDeError(problema))
    }
  }

  async function eliminar() {
    setErrorAccion('')
    try {
      await eliminarConversacion(id)
      onEliminada?.()
    } catch (problema) {
      setErrorAccion(mensajeDeError(problema))
      setConfirmarEliminar(false)
    }
  }

  return (
    <section className="hilo" aria-label={`Conversación: ${conversacion.asunto}`}>
      <header className="hilo-encabezado">
        <Link to={rutaBase} className="btn btn-sm btn-link px-0 d-md-none">
          ← Volver a los mensajes
        </Link>
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
          <div className="min-w-0">
            <h2 className="h5 mb-1 text-break">{conversacion.asunto}</h2>
            <div className="small text-muted">
              Caso {conversacion.numero} · iniciado el {formatearFechaHora(conversacion.creadaEn)}
            </div>
          </div>
          <div className="d-flex flex-wrap align-items-center gap-2">
            <InsigniaConversacion estado={conversacion.estado} vista={vista} />
            {/* Dar el caso por resuelto o reabrirlo es tarea del personal; el cliente solo conversa */}
            {vista === 'personal' &&
              (cerrada ? (
                <Boton texto="Reabrir" variante="outline-secondary" tamano="sm" onClick={() => cambiarEstado('abierta')} />
              ) : (
                <Boton
                  texto="Marcar como resuelta"
                  variante="outline-success"
                  tamano="sm"
                  onClick={() => cambiarEstado('cerrada')}
                />
              ))}
            {puedeEliminar &&
              (confirmarEliminar ? (
                <span className="d-inline-flex align-items-center gap-1 small">
                  ¿Eliminar?
                  <Boton texto="Sí, eliminar" variante="danger" tamano="sm" onClick={eliminar} />
                  <Boton texto="No" variante="outline-secondary" tamano="sm" onClick={() => setConfirmarEliminar(false)} />
                </span>
              ) : (
                <Boton texto="Eliminar" variante="outline-danger" tamano="sm" onClick={() => setConfirmarEliminar(true)} />
              ))}
          </div>
        </div>

        {vista === 'personal' && (
          <div className="ficha-cliente d-flex align-items-center gap-2 mt-3">
            <Avatar nombre={conversacion.clienteNombre} tamano={34} />
            <div className="small min-w-0">
              <div className="fw-semibold text-truncate">{conversacion.clienteNombre}</div>
              <a href={`mailto:${conversacion.clienteCorreo}`} className="text-truncate d-block">
                {conversacion.clienteCorreo}
              </a>
            </div>
            <span className={`badge ms-auto ${conversacion.clienteRegistrado ? 'text-bg-primary' : 'text-bg-light border'}`}>
              {conversacion.clienteRegistrado ? 'Cliente registrado' : 'Invitado (sin cuenta)'}
            </span>
          </div>
        )}
      </header>

      <div className="hilo-mensajes" ref={contenedor} aria-live="polite">
        {grupos.map((grupo) => (
          <div key={grupo.dia} className="d-flex flex-column gap-2">
            <div className="separador-dia">
              <span>{grupo.dia}</span>
            </div>
            {grupo.mensajes.map((mensaje) => (
              <BurbujaMensaje
                key={mensaje.id}
                mensaje={mensaje}
                propio={mensaje.autor === autorPropio}
                remitente={remitente(mensaje)}
              />
            ))}
          </div>
        ))}
      </div>

      <footer className="hilo-redactar">
        <Aviso mensaje={errorAccion} tipo="danger" onCerrar={() => setErrorAccion('')} />
        {cerrada && (
          <p className="small text-muted mb-2">
            {vista === 'cliente'
              ? 'La tienda dio esta consulta por resuelta. Si necesitas algo más, escribe y se vuelve a abrir.'
              : 'Esta conversación está cerrada. Si el cliente o tú escriben un mensaje, se vuelve a abrir.'}
          </p>
        )}
        {vista === 'personal' && respuestasRapidas.length > 0 && (
          <div className="d-flex flex-wrap gap-1 mb-2" aria-label="Respuestas rápidas">
            {respuestasRapidas.map((frase) => (
              <button
                key={frase}
                type="button"
                className="btn btn-sm btn-light border rounded-pill respuesta-rapida"
                onClick={() => setTexto((actual) => (actual ? `${actual} ${frase}` : frase))}
              >
                {frase}
              </button>
            ))}
          </div>
        )}
        <div className="d-flex gap-2 align-items-end">
          <label htmlFor={`respuesta-${id}`} className="visually-hidden">
            Escribe tu respuesta
          </label>
          <textarea
            id={`respuesta-${id}`}
            className="form-control"
            rows={2}
            maxLength={LARGO_MAXIMO}
            placeholder={vista === 'cliente' ? 'Escribe tu mensaje…' : `Responder a ${conversacion.clienteNombre}…`}
            value={texto}
            onChange={(evento) => setTexto(evento.target.value)}
            onKeyDown={alPresionarTecla}
            disabled={enviando}
          />
          <Boton texto={enviando ? 'Enviando…' : 'Enviar'} deshabilitado={enviando || !texto.trim()} onClick={enviar} />
        </div>
        <div className="d-flex justify-content-between small text-muted mt-1">
          <span>Enter para enviar · Shift + Enter para un salto de línea</span>
          <span>
            {texto.length}/{LARGO_MAXIMO}
          </span>
        </div>
      </footer>
    </section>
  )
}

export default HiloConversacion
