// @vitest-environment jsdom
import { test, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

import FormularioContacto from "../componentes/organismos/FormularioContacto";

// Prueba 7 (validación): no deja enviar el formulario vacío
test("muestra un mensaje cuando el nombre está vacío", () => {
  // Función simulada para saber si el formulario se envió
  const alEnviar = vi.fn();

  // Mostramos el formulario
  render(<FormularioContacto onEnviar={alEnviar} />);

  // Simulamos que el usuario presiona Enviar sin completar nada
  fireEvent.click(screen.getByRole("button", { name: "Enviar mensaje" }));

  // Comprobamos el mensaje de validación y que no se envió
  expect(screen.getByText("El nombre es obligatorio")).toBeInTheDocument();
  expect(alEnviar).not.toHaveBeenCalled();
});

// Prueba 8: con todos los datos válidos se envían nombre, correo, asunto y mensaje
test("envía los datos cuando el formulario está completo", async () => {
  const alEnviar = vi.fn();
  render(<FormularioContacto onEnviar={alEnviar} />);

  fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Ana Rojas" } });
  fireEvent.change(screen.getByLabelText("Correo"), { target: { value: "ana@correo.cl" } });
  // El asunto se elige de la lista de motivos frecuentes
  fireEvent.change(screen.getByLabelText("Asunto"), { target: { value: "Estado de mi pedido o despacho" } });
  fireEvent.change(screen.getByLabelText("Mensaje"), { target: { value: "¿Hacen despacho a Machalí?" } });
  fireEvent.click(screen.getByRole("button", { name: "Enviar mensaje" }));

  await waitFor(() =>
    expect(alEnviar).toHaveBeenCalledWith({
      nombre: "Ana Rojas",
      correo: "ana@correo.cl",
      asunto: "Estado de mi pedido o despacho",
      mensaje: "¿Hacen despacho a Machalí?",
    }),
  );
});
