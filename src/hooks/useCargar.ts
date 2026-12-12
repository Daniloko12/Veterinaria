import { useCallback, useEffect, useRef, useState } from 'react'
import { mensajeDeError } from '../api/cliente'

interface EstadoCarga<T> {
  datos: T | null
  cargando: boolean
  error: string
}

interface OpcionesCarga {
  /**
   * Milisegundos entre cada actualización automática (por ejemplo 5000).
   * Así un cambio hecho en otro lugar (Swagger, el panel u otro computador)
   * aparece solo, sin apretar F5. También se actualiza al volver a la pestaña.
   */
  refrescarCada?: number
}

/**
 * Carga datos desde la API cuando se monta el componente.
 * Devuelve los datos, si está cargando, el mensaje de error y una función para recargar.
 */
export function useCargar<T>(cargar: () => Promise<T>, { refrescarCada }: OpcionesCarga = {}) {
  const [estado, setEstado] = useState<EstadoCarga<T>>({ datos: null, cargando: true, error: '' })
  const [version, setVersion] = useState(0)
  // Siempre se usa la última versión de la función de carga
  const cargarActual = useRef(cargar)
  useEffect(() => {
    cargarActual.current = cargar
  })
  // Cada vez que se reemplazan los datos a mano, las cargas que ya estaban en camino se ignoran
  const generacion = useRef(0)

  useEffect(() => {
    let vigente = true
    const miGeneracion = generacion.current
    const sigueVigente = () => vigente && miGeneracion === generacion.current
    cargarActual.current()
      .then((datos) => {
        if (sigueVigente()) setEstado({ datos, cargando: false, error: '' })
      })
      .catch((error: unknown) => {
        // Si ya había datos en pantalla se mantienen y solo se muestra el aviso del error
        if (sigueVigente()) setEstado((actual) => ({ datos: actual.datos, cargando: false, error: mensajeDeError(error) }))
      })
    return () => {
      vigente = false
    }
  }, [version])

  /** Reemplaza los datos en pantalla (por ejemplo, con lo que respondió el backend al guardar) */
  const establecer = useCallback((datos: T) => {
    generacion.current += 1
    setEstado({ datos, cargando: false, error: '' })
  }, [])

  // Si ya hay datos en pantalla se mantienen mientras llegan los nuevos (sin parpadeo)
  const recargar = useCallback(() => {
    setEstado((actual) => (actual.datos ? actual : { ...actual, cargando: true, error: '' }))
    setVersion((actual) => actual + 1)
  }, [])

  // Actualización automática: cada cierto tiempo mientras la pestaña está visible y al volver a ella
  useEffect(() => {
    if (!refrescarCada) return
    const actualizar = () => {
      if (document.visibilityState === 'visible') setVersion((actual) => actual + 1)
    }
    const intervalo = window.setInterval(actualizar, refrescarCada)
    window.addEventListener('focus', actualizar)
    document.addEventListener('visibilitychange', actualizar)
    return () => {
      window.clearInterval(intervalo)
      window.removeEventListener('focus', actualizar)
      document.removeEventListener('visibilitychange', actualizar)
    }
  }, [refrescarCada])

  return { ...estado, recargar, establecer }
}

/** Intervalos de actualización usados en la tienda */
export const REFRESCO = {
  /** Catálogo, blog, órdenes y listas del panel */
  normal: 5000,
  /** Conversación abierta en el chat de contacto */
  chat: 3000,
} as const
