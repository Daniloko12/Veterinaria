import { Link } from 'react-router-dom'
import { contarNoLeidos } from '../../api/contactoApi'
import { listarOrdenes } from '../../api/ordenesApi'
import { listarProductos } from '../../api/productosApi'
import { listarUsuarios } from '../../api/usuariosApi'
import Aviso from '../../componentes/moleculas/Aviso'
import EncabezadoPagina from '../../componentes/moleculas/EncabezadoPagina'
import EstadoCarga from '../../componentes/moleculas/EstadoCarga'
import TarjetaEstadistica from '../../componentes/moleculas/TarjetaEstadistica'
import { REFRESCO, useCargar } from '../../hooks/useCargar'
import { useSesion } from '../../hooks/useSesion'
import type { Rol } from '../../tipos'
import { formatearPrecio } from '../../utilidades/formato'
import { esStockCritico } from '../../utilidades/productos'
import { resumenVentas } from '../../utilidades/reportes'

const ADMIN: Rol[] = ['administrador']
const PERSONAL: Rol[] = ['administrador', 'recepcionista']

const accesos = [
  { a: '/admin/ordenes', titulo: 'Órdenes', descripcion: 'Gestión y seguimiento de todas las órdenes de compra.', roles: PERSONAL },
  { a: '/admin/mensajes', titulo: 'Mensajes', descripcion: 'Responder las consultas que llegan desde Contacto.', roles: PERSONAL },
  { a: '/admin/productos', titulo: 'Productos', descripcion: 'Administrar inventario y detalles de los productos.', roles: ADMIN },
  { a: '/admin/productos/criticos', titulo: 'Stock crítico', descripcion: 'Productos por reponer.', roles: PERSONAL },
  { a: '/admin/categorias', titulo: 'Categorías', descripcion: 'Organizar productos en categorías.', roles: ADMIN },
  { a: '/admin/blog', titulo: 'Blog', descripcion: 'Publicar y editar artículos del blog.', roles: ADMIN },
  { a: '/admin/usuarios', titulo: 'Usuarios', descripcion: 'Gestión de cuentas de usuario y sus roles.', roles: ADMIN },
  { a: '/admin/reportes', titulo: 'Reportes', descripcion: 'Informes de ventas e inventario.', roles: ADMIN },
  { a: '/admin/perfil', titulo: 'Perfil', descripcion: 'Información personal y configuración de la cuenta.', roles: PERSONAL },
  { a: '/', titulo: 'Tienda', descripcion: 'Ver la tienda tal como la ven los clientes.', roles: PERSONAL },
]

function valor<T>(resultado: PromiseSettledResult<T>): T | null {
  return resultado.status === 'fulfilled' ? resultado.value : null
}

/**
 * Cada rol solo pide al backend lo que tiene permiso de ver.
 * Cada dato viene de un microservicio distinto: si uno no responde (por ejemplo, su base de datos
 * está apagada), el resto del panel se sigue mostrando y solo se avisa lo que falta.
 */
async function cargarResumen(esAdmin: boolean) {
  const resultados = await Promise.allSettled([
    listarOrdenes(),
    listarProductos(),
    esAdmin ? listarUsuarios() : Promise.resolve(null),
    contarNoLeidos(),
  ])
  const [ordenes, productos, usuarios, mensajes] = resultados
  const nombres = ['órdenes', 'productos', 'usuarios', 'mensajes']
  const caidos = resultados.flatMap((resultado, indice) => (resultado.status === 'rejected' ? [nombres[indice]] : []))
  // Si no responde nada (por ejemplo, el gateway está apagado) se muestra el error con "Reintentar"
  if (ordenes.status === 'rejected' && productos.status === 'rejected' && mensajes.status === 'rejected') {
    throw ordenes.reason
  }
  return {
    ordenes: valor(ordenes),
    productos: valor(productos),
    usuarios: valor(usuarios),
    mensajes: valor(mensajes),
    caidos,
  }
}

function Dashboard() {
  const { esAdmin, tieneRol } = useSesion()
  const { datos, cargando, error, recargar } = useCargar(() => cargarResumen(esAdmin), { refrescarCada: REFRESCO.normal })

  if (!datos) {
    return (
      <div>
        <EncabezadoPagina titulo="Dashboard" descripcion="Resumen de las actividades de la tienda" />
        <EstadoCarga cargando={cargando} error={error} onReintentar={recargar} />
      </div>
    )
  }

  const { ordenes, productos, usuarios, mensajes, caidos } = datos
  const resumen = ordenes ? resumenVentas(ordenes) : null
  const inventario = productos ? productos.reduce((suma, producto) => suma + producto.stock, 0) : 0
  const criticos = productos ? productos.filter(esStockCritico).length : 0
  const misAccesos = accesos.filter((acceso) => tieneRol(...acceso.roles))

  return (
    <div>
      <EncabezadoPagina titulo="Dashboard" descripcion="Resumen de las actividades de la tienda" />

      {caidos.length > 0 && (
        <Aviso
          tipo="warning"
          mensaje={`No se pudieron cargar los datos de ${caidos.join(', ')}: ese servicio no está disponible. El resto del panel funciona con normalidad.`}
        />
      )}

      <div className="row g-3 mb-4">
        <div className="col-md-6 col-xl-3">
          <TarjetaEstadistica
            titulo="Compras"
            valor={resumen ? resumen.ordenesPagadas : '—'}
            detalle={resumen ? `Total vendido: ${formatearPrecio(resumen.totalVendido)}` : 'Servicio no disponible'}
            color="primary"
          />
        </div>
        <div className="col-md-6 col-xl-3">
          <TarjetaEstadistica
            titulo="Productos"
            valor={productos ? productos.length : '—'}
            detalle={productos ? `Inventario actual: ${inventario} unidades` : 'Servicio no disponible'}
            color="success"
          />
        </div>
        <div className="col-md-6 col-xl-3">
          <Link to="/admin/mensajes" className="text-decoration-none">
            <TarjetaEstadistica
              titulo="Mensajes sin responder"
              valor={mensajes ? mensajes.pendientes : '—'}
              detalle={mensajes ? `Con mensajes nuevos: ${mensajes.noLeidos}` : 'Servicio no disponible'}
              color="info"
            />
          </Link>
        </div>
        <div className="col-md-6 col-xl-3">
          {usuarios ? (
            <TarjetaEstadistica
              titulo="Usuarios"
              valor={usuarios.length}
              detalle={`Clientes registrados: ${usuarios.filter((usuario) => usuario.rol === 'cliente').length}`}
              color="warning"
            />
          ) : (
            <TarjetaEstadistica titulo="Stock crítico" valor={criticos} detalle="Productos por reponer" color="warning" />
          )}
        </div>
      </div>

      {criticos > 0 && (
        <Aviso
          tipo="danger"
          mensaje={`Hay ${criticos} productos con stock crítico. Revisa el listado de productos críticos.`}
        />
      )}

      <div className="row row-cols-1 row-cols-sm-2 row-cols-xl-4 g-3">
        {misAccesos.map((acceso) => (
          <div className="col" key={acceso.a}>
            <Link to={acceso.a} className="card h-100 text-decoration-none shadow-sm acceso-admin">
              <div className="card-body text-center">
                <h2 className="h6 text-primary">{acceso.titulo}</h2>
                <p className="small text-muted mb-0">{acceso.descripcion}</p>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Dashboard
