// Formularios de inicio de sesión y registro: mensajes de error, selects dependientes y envío de datos
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import FormularioLogin from "../componentes/organismos/FormularioLogin";
import FormularioRegistro from "../componentes/organismos/FormularioRegistro";
import { escribir, renderConProveedores } from "./ayudantes";

describe("FormularioLogin", () => {
  it("con datos inválidos muestra los errores y no envía", () => {
    const onIngresar = vi.fn();
    render(<FormularioLogin onIngresar={onIngresar} />);

    escribir("Correo", "cliente@");
    escribir("Contraseña", "12");
    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));

    expect(screen.getByText("Ingrese un correo válido")).toBeInTheDocument();
    expect(screen.getByText("La contraseña debe tener entre 4 y 10 caracteres")).toBeInTheDocument();
    expect(onIngresar).not.toHaveBeenCalled();
  });

  it("con datos válidos envía el correo sin espacios", () => {
    const onIngresar = vi.fn();
    render(<FormularioLogin onIngresar={onIngresar} />);

    escribir("Correo", "  cliente@correo.cl ");
    escribir("Contraseña", "1234");
    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));

    expect(onIngresar).toHaveBeenCalledWith({ correo: "cliente@correo.cl", clave: "1234" });
  });

  it("usa autocompletar del navegador y muestra el error del servidor", () => {
    render(<FormularioLogin onIngresar={vi.fn()} errorGeneral="Correo o contraseña incorrectos" procesando />);

    expect(screen.getByLabelText("Correo")).toHaveAttribute("autocomplete", "email");
    expect(screen.getByLabelText("Contraseña")).toHaveAttribute("autocomplete", "current-password");
    expect(screen.getByText("Correo o contraseña incorrectos")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ingresando…" })).toBeDisabled();
  });
});

describe("FormularioRegistro", () => {
  it("las comunas cambian según la región elegida", () => {
    renderConProveedores(<FormularioRegistro onRegistrar={vi.fn()} />);

    escribir("Región", "O'Higgins");
    const comunas = screen.getByLabelText("Comuna");
    expect(comunas).toContainHTML("Rancagua");
    expect(comunas).not.toContainHTML("Valdivia");

    escribir("Región", "Los Ríos");
    expect(screen.getByLabelText("Comuna")).toContainHTML("Valdivia");
  });

  it("valida el RUN y las contraseñas antes de enviar", async () => {
    const onRegistrar = vi.fn();
    renderConProveedores(<FormularioRegistro onRegistrar={onRegistrar} />);

    escribir("RUN", "190110221");
    escribir("Contraseña", "clave1");
    escribir("Confirmar contraseña", "clave2");
    fireEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));

    expect(await screen.findByText("El RUN no es válido")).toBeInTheDocument();
    expect(screen.getByText("Las contraseñas no coinciden")).toBeInTheDocument();
    expect(onRegistrar).not.toHaveBeenCalled();
  });

  it("con todo correcto envía los datos al registrar", async () => {
    const onRegistrar = vi.fn().mockResolvedValue({});
    renderConProveedores(<FormularioRegistro onRegistrar={onRegistrar} />);

    escribir("RUN", "20000003K");
    escribir("Nombre", "Ana");
    escribir("Apellidos", "Rojas Soto");
    escribir("Correo", "ana.rojas@gmail.com");
    escribir("Contraseña", "clave1");
    escribir("Confirmar contraseña", "clave1");
    escribir("Región", "O'Higgins");
    escribir("Comuna", "Rancagua");
    escribir("Dirección", "Av. Brasil 123");
    fireEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));

    await waitFor(() => expect(onRegistrar).toHaveBeenCalledTimes(1));
    expect(onRegistrar.mock.calls[0][0]).toMatchObject({ run: "20000003K", comuna: "Rancagua" });
  });
});
