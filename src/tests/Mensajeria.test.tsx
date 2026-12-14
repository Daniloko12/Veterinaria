// Mensajería de Contacto (ms-contacto): el cliente ve la respuesta y contesta; el personal responde desde la bandeja
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Mensajes from "../paginas/admin/Mensajes";
import Contacto from "../paginas/tienda/Contacto";
import MisMensajes from "../paginas/tienda/MisMensajes";
import { CUENTAS, escribir, iniciarSesionComo, renderConProveedores } from "./ayudantes";

describe("Contacto y Mis mensajes (cliente)", () => {
  it("un invitado envía su consulta y recibe el número de caso", async () => {
    renderConProveedores(<Contacto />);

    escribir("Nombre", "Ana Rojas");
    escribir("Correo", "ana.rojas@gmail.com");
    // "Otra consulta" muestra un campo para escribir el asunto
    escribir("Asunto", "Otra consulta");
    escribir("Escribe el asunto", "¿Venden arena para gatos?");
    escribir("Mensaje", "Quiero saber si tienen la de 1,8 kg.");
    fireEvent.click(screen.getByRole("button", { name: /Enviar/ }));

    expect(await screen.findByText("¡Mensaje enviado!")).toBeInTheDocument();
    expect(screen.getByText("CON-00003")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Crear cuenta" })).toBeInTheDocument();
  });

  it("el cliente ve la respuesta de la tienda y puede contestar", async () => {
    await iniciarSesionComo(...CUENTAS.cliente);
    renderConProveedores(<MisMensajes />, { ruta: "/mis-mensajes/1", patron: "/mis-mensajes/:id" });

    const hilo = await screen.findByRole("region", { name: /¿Tienen stock del alimento para perros\?/ });
    expect(within(hilo).getByText("Hola, sí: nos quedan 20 bolsas.")).toBeInTheDocument();
    // Dar el caso por resuelto es tarea del personal: el cliente no ve ese botón
    expect(within(hilo).queryByRole("button", { name: "Marcar como resuelta" })).not.toBeInTheDocument();

    fireEvent.change(within(hilo).getByLabelText("Escribe tu respuesta"), { target: { value: "¡Gracias! Paso mañana." } });
    fireEvent.click(within(hilo).getByRole("button", { name: "Enviar" }));

    expect(await within(hilo).findByText("¡Gracias! Paso mañana.")).toBeInTheDocument();
    // Al abrirla se marcó como leída en el servidor
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining("/api/contacto/conversaciones/1/leida"), expect.anything());
  });

  it("el cliente no puede abrir la conversación de otra persona", async () => {
    await iniciarSesionComo(...CUENTAS.cliente);
    renderConProveedores(<MisMensajes />, { ruta: "/mis-mensajes/2", patron: "/mis-mensajes/:id" });

    expect(await screen.findByText("Esta conversación pertenece a otra persona")).toBeInTheDocument();
  });
});

describe("Bandeja de mensajes (personal)", () => {
  it("la recepcionista filtra las consultas sin responder y contesta", async () => {
    await iniciarSesionComo(...CUENTAS.recepcionista);
    renderConProveedores(<Mensajes />, { ruta: "/admin/mensajes/2", patron: "/admin/mensajes/:id" });

    fireEvent.click(await screen.findByRole("button", { name: "Sin responder" }));
    await waitFor(() =>
      expect(fetch).toHaveBeenCalledWith(expect.stringContaining("/api/contacto/conversaciones?estado=pendiente"), expect.anything()),
    );

    const hilo = await screen.findByRole("region", { name: /Horario de atención/ });
    fireEvent.change(within(hilo).getByLabelText("Escribe tu respuesta"), {
      target: { value: "Sí, los sábados de 10:00 a 14:00." },
    });
    fireEvent.click(within(hilo).getByRole("button", { name: "Enviar" }));

    expect(await within(hilo).findByText("Sí, los sábados de 10:00 a 14:00.")).toBeInTheDocument();
    // Solo el administrador puede eliminar conversaciones
    expect(within(hilo).queryByRole("button", { name: "Eliminar" })).toBeNull();
  });
});
