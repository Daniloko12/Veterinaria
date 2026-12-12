// Seguridad en el frontend: sesión con JWT que sobrevive a la recarga, renovación del token y menú según el rol
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { listarUsuarios } from "../api/usuariosApi";
import { leerSesionGuardada } from "../api/tokens";
import Navbar from "../componentes/organismos/Navbar";
import RutaProtegida from "../componentes/plantillas/RutaProtegida";
import { CUENTAS, iniciarSesionComo, renderConProveedores } from "./ayudantes";

describe("Sesión con JWT", () => {
  it("guarda los tokens en localStorage para que la sesión siga al recargar la página", async () => {
    await iniciarSesionComo(...CUENTAS.cliente);

    const guardada = leerSesionGuardada();
    expect(guardada?.tokenAcceso).toBe("token-de-prueba-cliente");
    expect(guardada?.usuario).toMatchObject({ correo: "cliente@correo.cl", rol: "cliente" });
    expect(guardada?.expiraEn).toBeGreaterThan(Date.now());
  });

  it("si el token de acceso venció, lo renueva solo y repite la petición", async () => {
    await iniciarSesionComo(...CUENTAS.admin);
    // Simulamos que el token ya venció
    const sesion = leerSesionGuardada()!;
    localStorage.setItem("vsm_sesion_jwt", JSON.stringify({ ...sesion, tokenAcceso: "token-vencido", expiraEn: Date.now() - 1000 }));

    await listarUsuarios().catch(() => undefined);

    expect(fetch).toHaveBeenCalledWith(expect.stringContaining("/api/auth/refresh"), expect.objectContaining({ method: "POST" }));
    expect(leerSesionGuardada()?.tokenAcceso).toBe("token-de-prueba-admin");
  });

  it("si la renovación falla, cierra la sesión", async () => {
    await iniciarSesionComo(...CUENTAS.admin);
    const sesion = leerSesionGuardada()!;
    localStorage.setItem(
      "vsm_sesion_jwt",
      JSON.stringify({ ...sesion, tokenAcceso: "token-vencido", tokenRenovacion: "renovacion-anulada", expiraEn: Date.now() - 1000 }),
    );

    await expect(listarUsuarios()).rejects.toThrow("Tu sesión expiró. Inicia sesión nuevamente.");
    expect(leerSesionGuardada()).toBeNull();
  });
});

describe("Menú según el rol", () => {
  it("sin sesión muestra Iniciar sesión y Crear cuenta", () => {
    renderConProveedores(<Navbar />);
    expect(screen.getByRole("link", { name: "Iniciar sesión" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Panel/ })).toBeNull();
  });

  it("el cliente ve Mis compras y Mis mensajes con el aviso de no leídos, pero no el Panel", async () => {
    await iniciarSesionComo(...CUENTAS.cliente);
    renderConProveedores(<Navbar />);

    expect(screen.getByRole("link", { name: "Mis compras" })).toBeInTheDocument();
    expect(await screen.findByRole("link", { name: "Mis mensajes: 1 sin leer" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Panel/ })).toBeNull();
  });

  it("el personal ve el Panel con las consultas pendientes", async () => {
    await iniciarSesionComo(...CUENTAS.recepcionista);
    renderConProveedores(<Navbar />);

    expect(await screen.findByRole("link", { name: "Panel: 1 mensajes sin responder" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Mis mensajes/ })).toBeNull();
  });

  it("cerrar sesión borra los tokens", async () => {
    await iniciarSesionComo(...CUENTAS.cliente);
    renderConProveedores(<Navbar />);

    fireEvent.click(screen.getByRole("button", { name: "Cerrar sesión" }));
    await waitFor(() => expect(leerSesionGuardada()).toBeNull());
    expect(await screen.findByRole("link", { name: "Iniciar sesión" })).toBeInTheDocument();
  });
});

describe("Rutas protegidas por rol", () => {
  it("un cliente que intenta entrar al panel ve acceso denegado", async () => {
    await iniciarSesionComo(...CUENTAS.cliente);
    renderConProveedores(
      <RutaProtegida>
        <h1>Contenido del panel</h1>
      </RutaProtegida>,
      { ruta: "/admin", patron: "/admin" },
    );

    expect(screen.getByRole("heading", { name: "Acceso denegado" })).toBeInTheDocument();
    expect(screen.queryByText("Contenido del panel")).toBeNull();
  });

  it("la recepcionista no entra a una vista solo para administradores", async () => {
    await iniciarSesionComo(...CUENTAS.recepcionista);
    renderConProveedores(
      <RutaProtegida roles={["administrador"]}>
        <h1>Usuarios del sistema</h1>
      </RutaProtegida>,
      { ruta: "/admin/usuarios", patron: "/admin/usuarios" },
    );

    expect(screen.getByText("Tu cuenta (recepcionista) no tiene permiso para ver esta sección.")).toBeInTheDocument();
    expect(screen.queryByText("Usuarios del sistema")).toBeNull();
  });
});
