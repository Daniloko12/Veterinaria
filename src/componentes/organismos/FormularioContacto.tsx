import { useState, type FormEvent } from 'react'
import { erroresDeFormulario } from '../../api/cliente'
import type { Errores } from '../../tipos'
import { tieneErrores, validarContacto, type DatosContacto } from '../../utilidades/validaciones'
import Boton from '../atomos/Boton'
import Aviso from '../moleculas/Aviso'
import CampoFormulario from '../moleculas/CampoFormulario'

interface FormularioContactoProps {
  /**
   * Se llama con los datos válidos al enviar. Si devuelve una promesa, el botón muestra
   * "Enviando…" y, si falla, el error del backend aparece en el formulario.
   */
  onEnviar?: (datos: DatosContacto) => Promise<void> | void
  /** Nombre y correo de la cuenta cuando hay sesión iniciada */
  datosIniciales?: Partial<DatosContacto>
  /** true = el nombre y el correo vienen de la cuenta y no se pueden cambiar */
  identidadFija?: boolean
}

const LARGO_MENSAJE = 2000

function FormularioContacto({ onEnviar, datosIniciales = {}, identidadFija = false }: FormularioContactoProps) {
  const vacios: DatosContacto = { nombre: '', correo: '', asunto: '', mensaje: '', ...datosIniciales }
  const [datos, setDatos] = useState<DatosContacto>(vacios)
  const [errores, setErrores] = useState<Errores<DatosContacto>>({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [enviando, setEnviando] = useState(false)

  function actualizar(campo: keyof DatosContacto, valor: string) {
    setDatos((actuales) => ({ ...actuales, [campo]: valor }))
    setErrores((actuales) => ({ ...actuales, [campo]: undefined }))
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const nuevosErrores = validarContacto(datos)
    setErrores(nuevosErrores)
    setErrorGeneral('')
    if (tieneErrores(nuevosErrores) || enviando) {
      return
    }

    setEnviando(true)
    try {
      await onEnviar?.({
        nombre: datos.nombre.trim(),
        correo: datos.correo.trim(),
        asunto: datos.asunto.trim(),
        mensaje: datos.mensaje.trim(),
      })
      setDatos({ ...vacios, nombre: datos.nombre, correo: datos.correo })
    } catch (error) {
      // Errores por campo que devuelve el backend (400) o un mensaje general (por ejemplo, 503)
      const resultado = erroresDeFormulario<DatosContacto>(error, ['nombre', 'correo', 'asunto', 'mensaje'])
      setErrores(resultado.errores)
      setErrorGeneral(resultado.mensaje)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={enviar} noValidate aria-label="Formulario de contacto">
      <Aviso mensaje={errorGeneral} tipo="danger" onCerrar={() => setErrorGeneral('')} />

      <div className="row g-0 gx-3">
        <div className="col-md-6">
          <CampoFormulario
            id="contacto-nombre"
            etiqueta="Nombre"
            valor={datos.nombre}
            alCambiar={(valor) => actualizar('nombre', valor)}
            error={errores.nombre}
            maxLength={100}
            placeholder="Ejemplo: Juan Pérez"
            autoComplete="name"
            deshabilitado={identidadFija}
            requerido
          />
        </div>
        <div className="col-md-6">
          <CampoFormulario
            id="contacto-correo"
            etiqueta="Correo"
            tipo="email"
            valor={datos.correo}
            alCambiar={(valor) => actualizar('correo', valor)}
            error={errores.correo}
            maxLength={100}
            placeholder="Ejemplo: usuario@correo.cl"
            autoComplete="email"
            deshabilitado={identidadFija}
            requerido
          />
        </div>
      </div>
      <CampoFormulario
        id="contacto-asunto"
        etiqueta="Asunto"
        valor={datos.asunto}
        alCambiar={(valor) => actualizar('asunto', valor)}
        error={errores.asunto}
        maxLength={120}
        placeholder="Ejemplo: Consulta por un pedido"
        requerido
      />
      <CampoFormulario
        id="contacto-mensaje"
        etiqueta="Mensaje"
        valor={datos.mensaje}
        alCambiar={(valor) => actualizar('mensaje', valor)}
        error={errores.mensaje}
        maxLength={LARGO_MENSAJE}
        placeholder="Cuéntanos en qué te podemos ayudar"
        ayuda={`${datos.mensaje.length}/${LARGO_MENSAJE} caracteres`}
        multilinea
        requerido
      />

      <div className="d-flex align-items-center gap-3">
        <Boton texto={enviando ? 'Enviando…' : 'Enviar mensaje'} tipo="submit" deshabilitado={enviando} />
        <small className="text-muted">Respondemos en menos de 24 horas hábiles.</small>
      </div>
    </form>
  )
}

export default FormularioContacto
