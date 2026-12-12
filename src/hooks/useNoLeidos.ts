import { useEffect, useState } from 'react'
import { contarNoLeidos, EVENTO_MENSAJES } from '../api/contactoApi'
import type { ResumenNoLeidos } from '../tipos'
import { useSesion } from './useSesion'

const CADA = 10_000
const SIN_AVISOS: ResumenNoLeidos = { noLeidos: 0, pendientes: 0 }

/**
 * Cantidad de mensajes sin leer para los avisos del menú y del panel.
 * Se actualiza cada 10 segundos, al volver a la pestaña y cuando la propia página
 * envía o lee un mensaje (evento "vsm:mensajes").
 */
export function useNoLeidos(): ResumenNoLeidos {
  const { sesion } = useSesion()
  const [resumen, setResumen] = useState<ResumenNoLeidos>(SIN_AVISOS)
  const conSesion = sesion !== null

  useEffect(() => {
    if (!conSesion) return
    let vigente = true
    const actualizar = () => {
      if (document.visibilityState !== 'visible') return
      contarNoLeidos()
        .then((datos) => {
          if (vigente) setResumen(datos)
        })
        // Si ms-contacto no responde, se mantiene el último valor (el resto de la página sigue funcionando)
        .catch(() => undefined)
    }
    actualizar()
    const intervalo = window.setInterval(actualizar, CADA)
    window.addEventListener(EVENTO_MENSAJES, actualizar)
    window.addEventListener('focus', actualizar)
    return () => {
      vigente = false
      window.clearInterval(intervalo)
      window.removeEventListener(EVENTO_MENSAJES, actualizar)
      window.removeEventListener('focus', actualizar)
    }
  }, [conSesion, sesion?.id])

  // Sin sesión no hay avisos (aunque quede guardado el último valor)
  return conSesion ? resumen : SIN_AVISOS
}
