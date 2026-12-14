// @vitest-environment jsdom
// Mejoras de la tienda: tarjetas, aviso flotante del carrito, preguntas frecuentes y modo oscuro
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import BotonTema from "../componentes/atomos/BotonTema";
import AvisoCarritoFlotante from "../componentes/moleculas/AvisoCarritoFlotante";
import CardProducto from "../componentes/moleculas/CardProducto";
import { useTema } from "../hooks/useTema";
import PreguntasFrecuentes from "../paginas/tienda/PreguntasFrecuentes";
import type { Producto } from "../tipos";

const producto: Producto = {
  id: 10,
  codigo: "ALI-003",
  nombre: "Snack dental para perros",
  descripcion: "Bolsa de 7 unidades",
  precio: 4590,
  descuento: 25,
  stock: 3,
  stockCritico: 5,
  categoriaId: 1,
  imagen: "/img/snack.webp",
};

// Componente de prueba: usa el hook del tema igual que el menú
function MenuConTema() {
  const { tema, alternarTema } = useTema();
  return <BotonTema oscuro={tema === "oscuro"} onAlternar={alternarTema} />;
}

describe("mejoras de la tienda", () => {
  // Prueba 1 (props): con pocas unidades y oferta, la tarjeta avisa y muestra cuánto se ahorra
  it("la tarjeta muestra Últimas unidades y el monto ahorrado", () => {
    render(
      <MemoryRouter>
        <CardProducto producto={producto} />
      </MemoryRouter>,
    );
    expect(screen.getByText("Últimas unidades")).toBeInTheDocument();
    // $4.590 con 25% de descuento = $3.443, se ahorran $1.147
    expect(screen.getByText("Ahorras $1.147")).toBeInTheDocument();
  });

  // Prueba 2 (eventos): el aviso flotante muestra el producto y se cierra con Seguir comprando
  it("el aviso flotante muestra el producto añadido y se puede cerrar", () => {
    const alCerrar = vi.fn();
    render(
      <MemoryRouter>
        <AvisoCarritoFlotante aviso={{ tipo: "success", mensaje: "ok", producto }} onCerrar={alCerrar} />
      </MemoryRouter>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Se añadió al carrito");
    expect(screen.getByText("Snack dental para perros")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver carrito" })).toHaveAttribute("href", "/carrito");
    fireEvent.click(screen.getByRole("button", { name: "Seguir comprando" }));
    expect(alCerrar).toHaveBeenCalledTimes(1);
  });

  // Prueba 3 (renderizado): las preguntas frecuentes se despliegan al hacer clic
  it("las preguntas frecuentes muestran la respuesta al abrirlas", () => {
    const { container } = render(
      <MemoryRouter>
        <PreguntasFrecuentes />
      </MemoryRouter>,
    );
    const preguntas = container.querySelectorAll("details");
    expect(preguntas).toHaveLength(6);
    fireEvent.click(screen.getByText("¿Qué medios de pago aceptan?"));
    expect(preguntas[1]).toHaveAttribute("open");
  });

  // Prueba 4 (estado): el botón de tema activa el modo oscuro y lo recuerda en el navegador
  it("el botón de tema cambia a modo oscuro y lo guarda", () => {
    render(<MenuConTema />);
    expect(document.documentElement).toHaveAttribute("data-bs-theme", "light");
    fireEvent.click(screen.getByRole("button", { name: "Activar modo oscuro" }));
    expect(document.documentElement).toHaveAttribute("data-bs-theme", "dark");
    expect(localStorage.getItem("vsm_tema")).toBe("oscuro");
    expect(screen.getByRole("button", { name: "Activar modo claro" })).toBeInTheDocument();
  });
});
