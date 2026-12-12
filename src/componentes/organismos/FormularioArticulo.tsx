import { useState, type FormEvent } from 'react'
import { contenidoComoTexto, type DatosArticulo } from '../../api/blogApi'
import type { Errores, Novedad } from '../../tipos'
import { tieneErrores, validarArticulo, type DatosArticuloFormulario } from '../../utilidades/validaciones'
import Boton from '../atomos/Boton'
import BotonEnlace from '../atomos/BotonEnlace'
import CampoFormulario from '../moleculas/CampoFormulario'
import SelectorImagen from '../moleculas/SelectorImagen'

interface FormularioArticuloProps {
  articulo?: Novedad
  autorPorDefecto?: string
  onGuardar: (datos: DatosArticulo) => Promise<Errores<DatosArticuloFormulario>>
}

/** Crear o editar un artículo del blog (ms-blog) */
function FormularioArticulo({ articulo, autorPorDefecto = 'Equipo Veterinaria San Marcos', onGuardar }: FormularioArticuloProps) {
  const [datos, setDatos] = useState<DatosArticuloFormulario>({
    titulo: articulo?.titulo ?? '',
    resumen: articulo?.resumen ?? '',
    contenido: articulo ? contenidoComoTexto(articulo) : '',
    imagen: articulo?.imagen ?? '',
    autor: articulo?.autor ?? autorPorDefecto,
  })
  const [publicado, setPublicado] = useState(articulo?.publicado ?? true)
  const [errores, setErrores] = useState<Errores<DatosArticuloFormulario>>({})
  const [enviando, setEnviando] = useState(false)

  function actualizar(campo: keyof DatosArticuloFormulario, valor: string) {
    setDatos((actuales) => ({ ...actuales, [campo]: valor }))
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const erroresFormulario = validarArticulo(datos)
    if (tieneErrores(erroresFormulario)) {
      setErrores(erroresFormulario)
      return
    }
    setEnviando(true)
    const resultado = await onGuardar({
      titulo: datos.titulo.trim(),
      resumen: datos.resumen.trim(),
      contenido: datos.contenido.trim(),
      imagen: datos.imagen,
      autor: datos.autor.trim(),
      publicado,
    })
    setEnviando(false)
    setErrores(resultado)
  }

  return (
    <form className="card card-body shadow-sm" onSubmit={enviar} noValidate>
      <CampoFormulario
        id="articulo-titulo"
        etiqueta="Título"
        valor={datos.titulo}
        alCambiar={(valor) => actualizar('titulo', valor)}
        error={errores.titulo}
        maxLength={150}
        requerido
      />
      <CampoFormulario
        id="articulo-resumen"
        etiqueta="Resumen"
        valor={datos.resumen}
        alCambiar={(valor) => actualizar('resumen', valor)}
        error={errores.resumen}
        maxLength={300}
        ayuda="Se muestra en la lista del blog y en el inicio."
        multilinea
        requerido
      />
      <CampoFormulario
        id="articulo-contenido"
        etiqueta="Contenido"
        valor={datos.contenido}
        alCambiar={(valor) => actualizar('contenido', valor)}
        error={errores.contenido}
        maxLength={10000}
        ayuda="Separa los párrafos con una línea en blanco."
        multilinea
        requerido
      />
      <div className="row">
        <div className="col-md-6">
          <CampoFormulario
            id="articulo-autor"
            etiqueta="Autor"
            valor={datos.autor}
            alCambiar={(valor) => actualizar('autor', valor)}
            error={errores.autor}
            maxLength={100}
          />
        </div>
        <div className="col-md-6 d-flex align-items-center">
          <div className="form-check form-switch mt-md-3">
            <input
              id="articulo-publicado"
              className="form-check-input"
              type="checkbox"
              role="switch"
              checked={publicado}
              onChange={(evento) => setPublicado(evento.target.checked)}
            />
            <label className="form-check-label" htmlFor="articulo-publicado">
              {publicado ? 'Publicado (visible en la tienda)' : 'Borrador (solo lo ve el administrador)'}
            </label>
          </div>
        </div>
      </div>
      <SelectorImagen
        id="articulo-imagen"
        valor={datos.imagen}
        alCambiar={(valor) => actualizar('imagen', valor)}
        error={errores.imagen}
      />
      <div className="d-flex gap-2">
        <Boton
          texto={enviando ? 'Guardando…' : articulo ? 'Guardar cambios' : 'Crear artículo'}
          tipo="submit"
          deshabilitado={enviando}
        />
        <BotonEnlace a="/admin/blog" texto="Cancelar" variante="outline-secondary" />
      </div>
    </form>
  )
}

export default FormularioArticulo
