// Títulos de la pestaña del navegador según la página
import { describe, expect, it } from "vitest";
import { formatearTitulo, tituloDeRuta } from "../utilidades/titulos";

describe("títulos de la pestaña", () => {
  it("pone el nombre de la tienda después del nombre de la página", () => {
    expect(formatearTitulo("Productos")).toBe("Productos · Veterinaria San Marcos");
    expect(formatearTitulo()).toBe("Veterinaria San Marcos");
  });

  it("reconoce las páginas de la tienda, también las que llevan un id", () => {
    expect(tituloDeRuta("/")).toBe("Veterinaria San Marcos · Productos y cuidados para tu mascota");
    expect(tituloDeRuta("/preguntas-frecuentes")).toBe("Preguntas frecuentes · Veterinaria San Marcos");
    expect(tituloDeRuta("/productos/")).toBe("Productos · Veterinaria San Marcos");
    expect(tituloDeRuta("/mis-compras/5")).toBe("Detalle de compra · Veterinaria San Marcos");
    expect(tituloDeRuta("/no-existe")).toBe("Página no encontrada · Veterinaria San Marcos");
  });

  it("deja que el detalle de un producto o de un artículo ponga su propio título", () => {
    expect(tituloDeRuta("/producto/10")).toBeNull();
    expect(tituloDeRuta("/blog/3")).toBeNull();
  });

  it("marca las páginas del panel de administración", () => {
    expect(tituloDeRuta("/admin")).toBe("Panel de administración · Veterinaria San Marcos");
    expect(tituloDeRuta("/admin/productos/4/editar")).toBe("Editar producto · Panel · Veterinaria San Marcos");
    expect(tituloDeRuta("/admin/usuarios/2")).toBe("Detalle de usuario · Panel · Veterinaria San Marcos");
  });
});
