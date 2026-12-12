import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { actualizarArticulo, obtenerArticulo, type DatosArticulo } from '../../api/blogApi'
import { ErrorApi, erroresDeFormulario } from '../../api/cliente'
import BotonEnlace from '../../componentes/atomos/BotonEnlace'
import Aviso from '../../componentes/moleculas/Aviso'
import EncabezadoPagina from '../../componentes/moleculas/EncabezadoPagina'
import EstadoCarga from '../../componentes/moleculas/EstadoCarga'
import FormularioArticulo from '../../componentes/organismos/FormularioArticulo'
import { useCargar } from '../../hooks/useCargar'
import type { Errores } from '../../tipos'
import type { DatosArticuloFormulario } from '../../utilidades/validaciones'

const CAMPOS: (keyof DatosArticuloFormulario)[] = ['titulo', 'resumen', 'contenido', 'imagen', 'autor']

async function cargarArticulo(id: number) {
  try {
    return await obtenerArticulo(id, true)
  } catch (error) {
    if (error instanceof ErrorApi && error.estado === 404) return null
    throw error
  }
}

// PUT /api/blog/articulos/{id} (solo administrador)
function EditarArticulo() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { datos: articulo, cargando, error, recargar } = useCargar(() => cargarArticulo(Number(id)))
  const [errorGeneral, setErrorGeneral] = useState('')

  if (cargando || error) {
    return <EstadoCarga cargando={cargando} error={error} onReintentar={recargar} />
  }

  if (!articulo) {
    return (
      <div>
        <p className="alert alert-warning">El artículo no existe.</p>
        <BotonEnlace a="/admin/blog" texto="Volver al blog" variante="outline-secondary" />
      </div>
    )
  }

  async function guardar(datos: DatosArticulo): Promise<Errores<DatosArticuloFormulario>> {
    if (!articulo) return {}
    setErrorGeneral('')
    try {
      await actualizarArticulo(articulo.id, datos)
      navigate('/admin/blog', { state: { aviso: 'Artículo actualizado correctamente' } })
      return {}
    } catch (problema) {
      const { errores, mensaje } = erroresDeFormulario<DatosArticuloFormulario>(problema, CAMPOS)
      setErrorGeneral(mensaje)
      return errores
    }
  }

  return (
    <div>
      <EncabezadoPagina titulo={`Editar artículo: ${articulo.titulo}`} />
      <Aviso mensaje={errorGeneral} tipo="danger" onCerrar={() => setErrorGeneral('')} />
      <FormularioArticulo articulo={articulo} onGuardar={guardar} />
    </div>
  )
}

export default EditarArticulo
