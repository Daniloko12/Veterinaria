// Funciones de apoyo: precios, ofertas, carrito, pago simulado, estados de órdenes y reportes
import { describe, expect, it } from "vitest";
import type { Orden, Producto } from "../tipos";
import { calcularTotal, contarUnidades } from "../utilidades/carrito";
import { formatearDiaRelativo, formatearFecha, formatearMomento, formatearPrecio } from "../utilidades/formato";
import { siguienteEstado } from "../utilidades/ordenes";
import { calcularIva, detectarMarca, formatearNumeroTarjeta, formatearVencimiento, tarjetaRechazada } from "../utilidades/pago";
import { aplicarDescuento, esStockCritico, filtrarProductos, filtrosVacios } from "../utilidades/productos";
import { inventarioPorCategoria, productosMasVendidos, resumenVentas } from "../utilidades/reportes";
import { categoriasIniciales, productosIniciales } from "./datosPrueba";

function orden(id: number, estado: Orden["estado"], items: Orden["items"]): Orden {
  return {
    id,
    numero: `ORD-${id}`,
    fecha: "2026-12-01T12:00:00.000Z",
    cliente: { nombre: "Ana", apellidos: "Rojas", correo: "ana@gmail.com" },
    direccion: { calle: "Av. Brasil 123", departamento: "", region: "O'Higgins", comuna: "Rancagua", indicaciones: "" },
    items,
    total: items.reduce((suma, item) => suma + item.precio * item.cantidad, 0),
    estado,
    motivoRechazo: "",
    usuarioId: null,
    pago: { marca: "Visa", ultimos4: "4242", titular: "ANA ROJAS", codigoAutorizacion: "123456" },
  } as Orden;
}

describe("precios y formato", () => {
  it("formatea pesos chilenos con punto de miles", () => {
    expect(formatearPrecio(15990)).toBe("$15.990");
    expect(formatearPrecio(1234567)).toBe("$1.234.567");
    expect(formatearPrecio(0)).toBe("$0");
  });

  it("aplica el descuento de la oferta y redondea", () => {
    expect(aplicarDescuento(2990, 20)).toBe(2392);
    expect(aplicarDescuento(7990, 0)).toBe(7990);
  });

  it("separa el IVA (19 %) de un total que ya lo incluye", () => {
    expect(calcularIva(11900)).toEqual({ neto: 10000, iva: 1900 });
  });

  it("muestra Hoy, Ayer o la fecha en el chat", () => {
    const ahora = new Date(2026, 11, 9, 15, 0);
    expect(formatearDiaRelativo(new Date(2026, 11, 9, 9, 0).toISOString(), ahora)).toBe("Hoy");
    expect(formatearDiaRelativo(new Date(2026, 11, 8, 9, 0).toISOString(), ahora)).toBe("Ayer");
    expect(formatearMomento(new Date(2026, 11, 9, 9, 5).toISOString(), ahora)).toBe("09:05");
    expect(formatearFecha(new Date(2026, 10, 3).toISOString())).toBe("03-11-2026");
  });
});

describe("catálogo", () => {
  it("marca stock crítico cuando el stock es igual o menor al mínimo", () => {
    const producto = productosIniciales[0];
    expect(esStockCritico({ ...producto, stock: 5, stockCritico: 5 })).toBe(true);
    expect(esStockCritico({ ...producto, stock: 6, stockCritico: 5 })).toBe(false);
  });

  it("busca sin importar tildes ni mayúsculas, filtra ofertas y ordena por precio", () => {
    const encontrados = filtrarProductos(productosIniciales, { ...filtrosVacios, texto: "PELÓTA" });
    expect(encontrados.map((p: Producto) => p.nombre)).toEqual(["Pelota de goma para perros"]);

    const ofertas = filtrarProductos(productosIniciales, { ...filtrosVacios, soloOfertas: true });
    expect(ofertas.every((p) => p.descuento > 0)).toBe(true);

    const baratos = filtrarProductos(productosIniciales, { ...filtrosVacios, orden: "precio-asc" });
    expect(aplicarDescuento(baratos[0].precio, baratos[0].descuento)).toBeLessThanOrEqual(
      aplicarDescuento(baratos[1].precio, baratos[1].descuento),
    );
  });
});

describe("carrito y pago simulado", () => {
  const items = [
    { productoId: 1, nombre: "Alimento", precio: 15990, cantidad: 2, imagen: "" },
    { productoId: 2, nombre: "Juguete", precio: 2392, cantidad: 1, imagen: "" },
  ];

  it("calcula el total y las unidades", () => {
    expect(calcularTotal(items)).toBe(34372);
    expect(contarUnidades(items)).toBe(3);
  });

  it("formatea la tarjeta mientras se escribe y detecta la marca", () => {
    expect(formatearNumeroTarjeta("4242424242424242")).toBe("4242 4242 4242 4242");
    expect(formatearVencimiento("1230")).toBe("12/30");
    expect(detectarMarca("5555 5555 5555 4444")).toBe("Mastercard");
    expect(detectarMarca("4242")).toBe("Visa");
  });

  it("la tarjeta 4000 0000 0000 0002 siempre es rechazada", () => {
    expect(tarjetaRechazada("4000 0000 0000 0002")).toBe(true);
    expect(tarjetaRechazada("4242 4242 4242 4242")).toBe(false);
  });
});

describe("órdenes y reportes", () => {
  it("el despacho avanza pagada → enviada → entregada", () => {
    expect(siguienteEstado("pagada")).toBe("enviada");
    expect(siguienteEstado("enviada")).toBe("entregada");
    expect(siguienteEstado("entregada")).toBeNull();
  });

  it("los reportes solo cuentan las órdenes pagadas", () => {
    const ordenes = [
      orden(1, "pagada", [{ productoId: 1, nombre: "Alimento", precio: 10000, cantidad: 2, imagen: "" }]),
      orden(2, "entregada", [{ productoId: 2, nombre: "Juguete", precio: 3000, cantidad: 3, imagen: "" }]),
      orden(3, "rechazada", [{ productoId: 2, nombre: "Juguete", precio: 3000, cantidad: 10, imagen: "" }]),
    ];

    expect(resumenVentas(ordenes)).toEqual({
      totalVendido: 29000,
      ordenesPagadas: 2,
      ordenesRechazadas: 1,
      ticketPromedio: 14500,
      unidadesVendidas: 5,
    });
    expect(productosMasVendidos(ordenes)[0]).toMatchObject({ nombre: "Juguete", unidades: 3 });
  });

  it("calcula el inventario valorizado por categoría", () => {
    const inventario = inventarioPorCategoria(productosIniciales, categoriasIniciales);
    expect(inventario).toHaveLength(categoriasIniciales.length);
    const alimentos = inventario.find((fila) => fila.categoria === "Alimentos");
    expect(alimentos?.productos).toBeGreaterThan(0);
  });
});
