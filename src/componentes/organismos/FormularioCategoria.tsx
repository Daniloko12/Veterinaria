import { useState, type FormEvent } from 'react'
import type { Categoria, Errores } from '../../tipos'
import { tieneErrores, validarCategoria, type DatosCategoriaFormulario } from '../../utilidades/validaciones'
import Boton from '../atomos/Boton'
import BotonEnlace from '../atomos/BotonEnlace'
import CampoFormulario from '../moleculas/CampoFormulario'
import SelectorImagen from '../moleculas/SelectorImagen'

interface FormularioCategoriaProps {
  categoria?: Categoria
  onGuardar: (datos: Omit<Categoria, 'id'>) => Promise<Errores<DatosCategoriaFormulario>>
}

function FormularioCategoria({ categoria, onGuardar }: FormularioCategoriaProps) {
  const [datos, setDatos] = useState<DatosCategoriaFormulario>({
    nombre: categoria?.nombre ?? '',
    descripcion: categoria?.descripcion ?? '',
    imagen: categoria?.imagen ?? '',
  })
  const [errores, setErrores] = useState<Errores<DatosCategoriaFormulario>>({})
  const [enviando, setEnviando] = useState(false)

  function actualizar(campo: keyof DatosCategoriaFormulario, valor: string) {
    setDatos((actuales) => ({ ...actuales, [campo]: valor }))
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const erroresFormulario = validarCategoria(datos)
    if (tieneErrores(erroresFormulario)) {
      setErrores(erroresFormulario)
      return
    }
    setEnviando(true)
    const resultado = await onGuardar({
      nombre: datos.nombre.trim(),
      descripcion: datos.descripcion.trim(),
      imagen: datos.imagen,
    })
    setEnviando(false)
    setErrores(resultado)
  }

  return (
    <form className="card card-body shadow-sm" onSubmit={enviar} noValidate>
      <CampoFormulario
        id="categoria-nombre"
        etiqueta="Nombre"
        valor={datos.nombre}
        alCambiar={(valor) => actualizar('nombre', valor)}
        error={errores.nombre}
        maxLength={50}
        requerido
      />
      <CampoFormulario
        id="categoria-descripcion"
        etiqueta="Descripción"
        valor={datos.descripcion}
        alCambiar={(valor) => actualizar('descripcion', valor)}
        error={errores.descripcion}
        maxLength={200}
        multilinea
        requerido
      />
      <SelectorImagen
        id="categoria-imagen"
        valor={datos.imagen}
        alCambiar={(valor) => actualizar('imagen', valor)}
        error={errores.imagen}
      />
      <div className="d-flex gap-2">
        <Boton
          texto={enviando ? 'Guardando…' : categoria ? 'Guardar cambios' : 'Crear categoría'}
          tipo="submit"
          deshabilitado={enviando}
        />
        <BotonEnlace a="/admin/categorias" texto="Cancelar" variante="outline-secondary" />
      </div>
    </form>
  )
}

export default FormularioCategoria
