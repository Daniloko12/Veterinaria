// Panel de administración: dashboard por rol, mantenedor de productos (CRUD) y subida de fotos a ms-imagenes
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import FormularioProducto from "../componentes/organismos/FormularioProducto";
import Dashboard from "../paginas/admin/Dashboard";
import ProductosAdmin from "../paginas/admin/ProductosAdmin";
import { categoriasIniciales } from "./datosPrueba";
import { CUENTAS, escribir, iniciarSesionComo, renderConProveedores } from "./ayudantes";

// Tarjetas de métricas del dashboard (su título tiene la clase card-title)
function tarjetas(titulo: string) {
  return screen.queryAllByRole("heading", { name: titulo }).filter((titulo) => titulo.classList.contains("card-title"));
}

function tarjeta(titulo: string) {
  return tarjetas(titulo)[0].closest(".card-body") as HTMLElement;
}

describe("Dashboard", () => {
  it("el administrador ve compras, productos, mensajes y usuarios", async () => {
    await iniciarSesionComo(...CUENTAS.admin);
    renderConProveedores(<Dashboard />);

    await waitFor(() => expect(tarjetas("Usuarios")).toHaveLength(1));
    expect(within(tarjeta("Usuarios")).getByText("3")).toBeInTheDocument();
    expect(within(tarjeta("Mensajes sin responder")).getByText("1")).toBeInTheDocument();
    expect(within(tarjeta("Compras")).getByText(/Total vendido/)).toBeInTheDocument();
  });

  it("la recepcionista no ve los usuarios del sistema: ve el stock crítico", async () => {
    await iniciarSesionComo(...CUENTAS.recepcionista);
    renderConProveedores(<Dashboard />);

    await waitFor(() => expect(tarjetas("Stock crítico")).toHaveLength(1));
    expect(tarjetas("Usuarios")).toHaveLength(0);
  });
});

describe("Mantenedor de productos", () => {
  it("lista los productos y elimina uno después de confirmar", async () => {
    await iniciarSesionComo(...CUENTAS.admin);
    vi.stubGlobal("confirm", vi.fn(() => true));
    renderConProveedores(<ProductosAdmin />);

    const fila = (await screen.findByText("Correa para perros")).closest("tr") as HTMLElement;
    fireEvent.click(within(fila).getByRole("button", { name: "Eliminar Correa para perros" }));

    await waitFor(() => expect(screen.queryByText("Correa para perros")).toBeNull());
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining("/api/productos/3"), expect.objectContaining({ method: "DELETE" }));
  });

  it("el formulario valida los campos y no deja guardar sin imagen", async () => {
    const onGuardar = vi.fn();
    renderConProveedores(<FormularioProducto categorias={categoriasIniciales} onGuardar={onGuardar} rutaCancelar="/admin/productos" />);

    escribir("Código", "");
    escribir("Stock", "-1");
    fireEvent.click(screen.getByRole("button", { name: "Crear producto" }));

    expect(await screen.findByText("El código es obligatorio")).toBeInTheDocument();
    expect(screen.getByText("El stock debe ser mayor o igual a 0")).toBeInTheDocument();
    expect(screen.getByText("Seleccione una imagen")).toBeInTheDocument();
    expect(onGuardar).not.toHaveBeenCalled();
  });

  it("sube una foto a ms-imagenes y guarda el producto con números", async () => {
    await iniciarSesionComo(...CUENTAS.admin);
    const onGuardar = vi.fn().mockResolvedValue({});
    const { container } = renderConProveedores(
      <FormularioProducto categorias={categoriasIniciales} onGuardar={onGuardar} rutaCancelar="/admin/productos" />,
    );

    escribir("Código", "ALI-010");
    escribir("Nombre", "Alimento para cachorros");
    escribir("Precio", "9990");
    escribir("Descuento (%)", "10");
    escribir("Stock", "12");
    escribir("Stock crítico", "3");
    escribir("Categoría", "1");

    // Una foto de más de 5 MB se rechaza antes de enviarla
    const entrada = container.querySelector('input[type="file"]') as HTMLInputElement;
    const grande = new File(["x"], "grande.png", { type: "image/png" });
    Object.defineProperty(grande, "size", { value: 6 * 1024 * 1024 });
    fireEvent.change(entrada, { target: { files: [grande] } });
    expect(screen.getByText("La imagen no puede superar 5 MB")).toBeInTheDocument();

    fireEvent.change(entrada, { target: { files: [new File(["png"], "cachorro.png", { type: "image/png" })] } });
    await waitFor(() => expect(screen.getByAltText("Vista previa de la imagen")).toHaveAttribute("src", expect.stringContaining("/api/imagenes/foto-2.png")));

    fireEvent.click(screen.getByRole("button", { name: "Crear producto" }));
    await waitFor(() => expect(onGuardar).toHaveBeenCalledTimes(1));
    expect(onGuardar.mock.calls[0][0]).toMatchObject({ codigo: "ALI-010", precio: 9990, descuento: 10, stock: 12, categoriaId: 1 });
  });
});
