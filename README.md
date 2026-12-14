# Veterinaria San Marcos · Frontend

Tienda en línea de la Veterinaria San Marcos (Rancagua), hecha con **React 19 + TypeScript + Vite** y **Bootstrap 5**.
Proyecto de la asignatura DSY1104 Desarrollo Fullstack II (Duoc UC) · Danilo Poblete y Giovanny Reyes.

El backend (7 microservicios Spring Boot, API Gateway y Eureka) está en
[Veterinaria-backend](https://github.com/Daniloko12/Veterinaria-backend).

## Requisitos

- Node.js 22 LTS (mínimo 20.19) y npm
- El backend encendido: servidores MySQL (`bases-de-datos/iniciar-bases`), Eureka, los 7 microservicios y el API Gateway en el puerto 8080

## Cómo ejecutarlo

```bash
npm install
npm run dev
```

Abre http://localhost:5173.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Inicia la tienda en modo desarrollo |
| `npm run build` | Revisa los tipos y genera la versión de producción en `dist/` |
| `npm run lint` | Revisa el código con ESLint |
| `npm run test` | Ejecuta las pruebas unitarias (Vitest) en modo watch |
| `npx vitest run` | Ejecuta todas las pruebas una vez |
| `npm run coverage` | Pruebas + reporte de cobertura (`coverage/index.html`) |

El frontend solo habla con el API Gateway (`http://localhost:8080`). Para cambiarlo, copia `.env.example` como `.env`
y edita `VITE_API_GATEWAY`.

## Cuentas de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@veterinaria.cl | admin123 |
| Recepcionista | recepcion@veterinaria.cl | recep123 |
| Cliente | cliente@correo.cl | 1234 |

Tarjetas del pago simulado: `4242 4242 4242 4242` (aprobada) y `4000 0000 0000 0002` (rechazada).

## Estructura

```
src/
  api/          un archivo por microservicio + cliente HTTP con JWT (renovación automática)
  componentes/  atomos, moleculas, organismos y plantillas (diseño atómico)
  contexto/     sesión y carrito (estado global)
  hooks/        useCargar (carga y actualización automática), useNoLeidos, useCarrito, useSesion
  paginas/      tienda/ (vistas públicas y del cliente) y admin/ (panel)
  utilidades/   validaciones, precios, carrito, pago simulado, reportes y formato
  tests/        pruebas unitarias y backend simulado (apiSimulada.ts)
```

## Funciones

- Catálogo con fotos reales, búsqueda, categorías, ofertas y detalle
- Carrito (en el navegador sin sesión y guardado en la cuenta con sesión), checkout con pago simulado y boleta con IVA
- Registro e inicio de sesión con JWT; sesión persistente y renovación automática del token
- Contacto con respuestas: Mis mensajes (cliente) y bandeja de Mensajes (personal), con avisos de mensajes nuevos
- Panel por rol: dashboard, productos y fotos, categorías, usuarios, órdenes, stock crítico, mensajes, blog y reportes
- Nosotros con video embebido y Contacto con el mapa de la clínica
- Contacto con lista de motivos frecuentes para el asunto e ilustración animada (SVG y CSS propios)
- Ruta de navegación (Productos › Categoría › Producto) en el detalle de productos y del blog
- Footer con datos de la clínica, franja de beneficios en el inicio y página de preguntas frecuentes
- Tarjetas con zoom, aviso de últimas unidades y monto ahorrado; aviso flotante al añadir al carrito; lupa en la foto del detalle
- Título de la pestaña según la página y botón para volver arriba
- Modo oscuro (Bootstrap 5.3, `data-bs-theme`), que se recuerda en el navegador
- Diseño responsivo para celular, tableta y computador

## Créditos de imágenes

Fotos del carrusel de inicio, de uso libre:

- `atencion-gatos.jpg`: Gustavo Fring, [Pexels](https://www.pexels.com/photo/a-person-examining-cat-s-eye-6816861/)
- `perros-jugando.jpg`: [Unsplash](https://unsplash.com/) (licencia Unsplash)
- `juguetes-gatos.jpg`: Noor Khalafy, [Pexels](https://www.pexels.com/photo/a-cat-resting-on-the-ground-surrounded-by-toys-9174783/)
