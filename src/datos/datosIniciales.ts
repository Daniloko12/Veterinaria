// Datos fijos del frontend: regiones y comunas de Chile.
// Todo lo demás (productos, categorías, usuarios, órdenes, mensajes, blog, imágenes y carrito)
// se guarda en MySQL a través de los microservicios.

import type { Region } from '../tipos'

export const regiones: Region[] = [
  { nombre: 'Arica y Parinacota', comunas: ['Arica', 'Putre'] },
  { nombre: 'Tarapacá', comunas: ['Iquique', 'Alto Hospicio'] },
  { nombre: 'Antofagasta', comunas: ['Antofagasta', 'Calama'] },
  { nombre: 'Atacama', comunas: ['Copiapó', 'Vallenar'] },
  { nombre: 'Coquimbo', comunas: ['La Serena', 'Coquimbo'] },
  { nombre: 'Valparaíso', comunas: ['Valparaíso', 'Viña del Mar', 'Quilpué'] },
  { nombre: 'Metropolitana de Santiago', comunas: ['Santiago', 'Providencia', 'Las Condes'] },
  { nombre: "O'Higgins", comunas: ['Rancagua', 'Machalí', 'San Fernando'] },
  { nombre: 'Maule', comunas: ['Talca', 'Curicó'] },
  { nombre: 'Ñuble', comunas: ['Chillán', 'San Carlos'] },
  { nombre: 'Biobío', comunas: ['Concepción', 'Talcahuano', 'Los Ángeles'] },
  { nombre: 'La Araucanía', comunas: ['Temuco', 'Villarrica'] },
  { nombre: 'Los Ríos', comunas: ['Valdivia', 'La Unión'] },
  { nombre: 'Los Lagos', comunas: ['Puerto Montt', 'Osorno', 'Castro'] },
  { nombre: 'Aysén', comunas: ['Coyhaique', 'Aysén'] },
  { nombre: 'Magallanes y Antártica Chilena', comunas: ['Punta Arenas', 'Puerto Natales'] },
]
