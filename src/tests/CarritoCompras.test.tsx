// Carrito: cambiar cantidades, respetar el stock, eliminar y guardarlo en la cuenta al iniciar sesión (ms-carrito)
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Carrito from "../paginas/tienda/Carrito";
import { CUENTAS, iniciarSesionComo, prepararCarrito, renderConProveedores } from "./ayudantes";

const correa = { productoId: 3, nombre: "Correa para perros", precio: 7990, cantidad: 1, imagen: "/img/correa-perro.jpg", stock: 2 };
const alimento = { productoId: 1, nombre: "Alimento para perros", precio: 15990, cantidad: 1, imagen: "/img/alimento-perro.webp", stock: 20 };

function resumen() {
  return within(screen.getByRole("heading", { name: "Resumen" }).closest(".card-body") as HTMLElement);
}

describe("Carrito de compras", () => {
  it("suma y resta unidades sin pasar el stock y recalcula el total", () => {
    prepararCarrito([correa]);
    renderConProveedores(<Carrito />);

    const aumentar = screen.getByRole("button", { name: "Aumentar cantidad de Correa para perros" });
    fireEvent.click(aumentar);
    expect(resumen().getByText("$15.980")).toBeInTheDocument();

    // Stock = 2: no se puede agregar una tercera unidad
    fireEvent.click(aumentar);
    expect(resumen().getByText("$15.980")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Disminuir cantidad de Correa para perros" }));
    expect(resumen().getByText("$7.990")).toBeInTheDocument();
  });

  it("eliminar un producto lo saca del carrito", () => {
    prepararCarrito([correa, alimento]);
    renderConProveedores(<Carrito />);

    fireEvent.click(screen.getByRole("button", { name: "Eliminar Correa para perros" }));

    expect(screen.queryByRole("button", { name: "Eliminar Correa para perros" })).toBeNull();
    expect(resumen().getByText("$15.990")).toBeInTheDocument();
  });

  it("sin sesión se guarda en el navegador; al iniciar sesión pasa a la cuenta", async () => {
    prepararCarrito([alimento]);
    await iniciarSesionComo(...CUENTAS.cliente);
    renderConProveedores(<Carrito />);

    expect(await screen.findByText(/Tu carrito queda guardado en tu cuenta/)).toBeInTheDocument();
    // El navegador ya no guarda el carrito: ahora lo guarda ms-carrito
    await waitFor(() => expect(fetch).toHaveBeenCalledWith(expect.stringContaining("/api/carrito/fusionar"), expect.anything()));
    expect(screen.getByRole("button", { name: "Eliminar Alimento para perros" })).toBeInTheDocument();
  });
});
