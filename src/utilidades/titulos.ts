/** Nombre que va al final del título de cada pestaña */
export const NOMBRE_SITIO = 'Veterinaria San Marcos'

/** "Productos" → "Productos · Veterinaria San Marcos" */
export function formatearTitulo(titulo?: string | null): string {
  return titulo ? `${titulo} · ${NOMBRE_SITIO}` : NOMBRE_SITIO
}

// Rutas fijas de la tienda y del panel
const TIENDA: Record<string, string> = {
  '/productos': 'Productos',
  '/categorias': 'Categorías',
  '/ofertas': 'Ofertas',
  '/carrito': 'Carrito',
  '/checkout': 'Pago',
  '/nosotros': 'Nosotros',
  '/blog': 'Blog',
  '/contacto': 'Contacto',
  '/preguntas-frecuentes': 'Preguntas frecuentes',
  '/registro': 'Crear cuenta',
  '/login': 'Iniciar sesión',
  '/mis-compras': 'Mis compras',
  '/mis-mensajes': 'Mis mensajes',
}

const PANEL: Record<string, string> = {
  '/ordenes': 'Órdenes',
  '/productos': 'Productos',
  '/productos/nuevo': 'Nuevo producto',
  '/productos/criticos': 'Productos críticos',
  '/productos/reportes': 'Reportes de productos',
  '/categorias': 'Categorías',
  '/categorias/nueva': 'Nueva categoría',
  '/blog': 'Blog',
  '/blog/nuevo': 'Nuevo artículo',
  '/usuarios': 'Usuarios',
  '/usuarios/nuevo': 'Nuevo usuario',
  '/reportes': 'Reportes',
  '/mensajes': 'Mensajes',
  '/perfil': 'Mi perfil',
}

// Rutas con un id: el título no depende del dato
const CON_ID: [RegExp, string][] = [
  [/^\/categorias\/[^/]+$/, 'Categorías'],
  [/^\/compra\/exitosa\/[^/]+$/, 'Compra exitosa'],
  [/^\/compra\/fallida\/[^/]+$/, 'Pago rechazado'],
  [/^\/mis-compras\/[^/]+$/, 'Detalle de compra'],
  [/^\/mis-mensajes\/[^/]+$/, 'Mis mensajes'],
]

const PANEL_CON_ID: [RegExp, string][] = [
  [/^\/ordenes\/[^/]+$/, 'Detalle de orden'],
  [/^\/productos\/[^/]+\/editar$/, 'Editar producto'],
  [/^\/productos\/[^/]+$/, 'Detalle de producto'],
  [/^\/categorias\/[^/]+\/editar$/, 'Editar categoría'],
  [/^\/blog\/[^/]+\/editar$/, 'Editar artículo'],
  [/^\/usuarios\/[^/]+\/editar$/, 'Editar usuario'],
  [/^\/usuarios\/[^/]+$/, 'Detalle de usuario'],
  [/^\/mensajes\/[^/]+$/, 'Mensajes'],
]

/**
 * Título de la pestaña según la ruta. Devuelve null en el detalle de un producto o de un
 * artículo del blog, porque esas páginas ponen el nombre del producto o del artículo.
 */
export function tituloDeRuta(ruta: string): string | null {
  const limpia = ruta.length > 1 ? ruta.replace(/\/+$/, '') : ruta
  if (limpia === '/') return `${NOMBRE_SITIO} · Productos y cuidados para tu mascota`
  if (/^\/producto\/[^/]+$/.test(limpia) || /^\/blog\/[^/]+$/.test(limpia)) return null

  if (limpia === '/admin') return `Panel de administración · ${NOMBRE_SITIO}`
  if (limpia.startsWith('/admin/')) {
    const resto = limpia.slice('/admin'.length)
    const nombre = PANEL[resto] ?? PANEL_CON_ID.find(([patron]) => patron.test(resto))?.[1] ?? 'Página no encontrada'
    return `${nombre} · Panel · ${NOMBRE_SITIO}`
  }

  const nombre = TIENDA[limpia] ?? CON_ID.find(([patron]) => patron.test(limpia))?.[1] ?? 'Página no encontrada'
  return formatearTitulo(nombre)
}
