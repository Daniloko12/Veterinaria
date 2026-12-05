import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { crearArticulo, type DatosArticulo } from '../../api/blogApi'
import { erroresDeFormulario } from '../../api/cliente'
import Aviso from '../../componentes/moleculas/Aviso'
import EncabezadoPagina from '../../componentes/moleculas/EncabezadoPagina'
import FormularioArticulo from '../../componentes/organismos/FormularioArticulo'
import type { Errores } from '../../tipos'
import type { DatosArticuloFormulario } from '../../utilidades/validaciones'

const CAMPOS: (keyof DatosArticuloFormulario)[] = ['titulo', 'resumen', 'contenido', 'imagen', 'autor']

// POST /api/blog/articulos (solo administrador). La imagen debe existir en ms-imagenes.
function NuevoArticulo() {
  const navigate = useNavigate()
  const [errorGeneral, setErrorGeneral] = useState('')

  async function guardar(datos: DatosArticulo): Promise<Errores<DatosArticuloFormulario>> {
    setErrorGeneral('')
    try {
      const nuevo = await crearArticulo(datos)
      navigate('/admin/blog', { state: { aviso: `Artículo "${nuevo.titulo}" creado correctamente` } })
      return {}
    } catch (problema) {
      const { errores, mensaje } = erroresDeFormulario<DatosArticuloFormulario>(problema, CAMPOS)
      setErrorGeneral(mensaje)
      return errores
    }
  }

  return (
    <div>
      <EncabezadoPagina titulo="Nuevo artículo" />
      <Aviso mensaje={errorGeneral} tipo="danger" onCerrar={() => setErrorGeneral('')} />
      <FormularioArticulo onGuardar={guardar} />
    </div>
  )
}

export default NuevoArticulo
