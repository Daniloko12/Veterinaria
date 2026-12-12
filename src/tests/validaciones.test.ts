// Reglas de negocio de los formularios (Anexo 1): RUN, correo, contraseña, largos máximos y campos obligatorios
import { describe, expect, it } from "vitest";
import {
  tieneErrores,
  validarArticulo,
  validarCheckout,
  validarClave,
  validarContacto,
  validarCorreo,
  validarLogin,
  validarProducto,
  validarRegistro,
  validarRun,
  validarTarjeta,
  validarUsuario,
} from "../utilidades/validaciones";

const registroValido = {
  run: "20000003K",
  nombre: "Ana",
  apellidos: "Rojas Soto",
  correo: "ana.rojas@gmail.com",
  clave: "clave1",
  confirmarClave: "clave1",
  fechaNacimiento: "",
  region: "O'Higgins",
  comuna: "Rancagua",
  direccion: "Av. Brasil 123",
};

const productoValido = {
  codigo: "ALI-010",
  nombre: "Alimento para cachorros",
  descripcion: "Bolsa de 3 kg",
  precio: "9990",
  descuento: "10",
  stock: "20",
  stockCritico: "5",
  categoriaId: "1",
  imagen: "/api/imagenes/ali-001-alimento-perro.webp",
};

describe("validarRun (dígito verificador módulo 11)", () => {
  it.each(["20000003K", "123456785", "190110222"])("acepta el RUN válido %s", (run) => {
    expect(validarRun(run)).toBe(true);
  });

  it.each([
    ["dígito verificador incorrecto", "190110221"],
    ["muy pocos dígitos", "12345"],
    ["letras", "ABC123456"],
  ])("rechaza un RUN con %s", (_caso, run) => {
    expect(validarRun(run)).toBe(false);
  });
});

describe("correo y contraseña", () => {
  it("valida el formato del correo", () => {
    expect(validarCorreo("cliente@correo.cl")).toBe(true);
    expect(validarCorreo("cliente@")).toBe(false);
    expect(validarCorreo("sin arroba.cl")).toBe(false);
  });

  it("la contraseña debe tener entre 4 y 10 caracteres", () => {
    expect(validarClave("123")).toBe(false);
    expect(validarClave("1234")).toBe(true);
    expect(validarClave("1234567890")).toBe(true);
    expect(validarClave("12345678901")).toBe(false);
  });

  it("login: muestra un mensaje claro por cada campo con error", () => {
    expect(validarLogin({ correo: "", clave: "" })).toEqual({
      correo: "El correo es obligatorio",
      clave: "La contraseña es obligatoria",
    });
    expect(validarLogin({ correo: "cliente@correo.cl", clave: "1234" })).toEqual({});
  });
});

describe("validarRegistro", () => {
  it("no devuelve errores con datos correctos", () => {
    expect(tieneErrores(validarRegistro(registroValido))).toBe(false);
  });

  it("detecta RUN con puntos, contraseñas distintas y comuna sin elegir", () => {
    const errores = validarRegistro({ ...registroValido, run: "20.000.003-K", confirmarClave: "otra", comuna: "" });
    expect(errores.run).toBe("Ingrese el RUN sin puntos ni guion");
    expect(errores.confirmarClave).toBe("Las contraseñas no coinciden");
    expect(errores.comuna).toBe("Seleccione una comuna");
  });

  it("respeta los largos máximos (nombre 50, dirección 300)", () => {
    const errores = validarRegistro({ ...registroValido, nombre: "a".repeat(51), direccion: "b".repeat(301) });
    expect(errores.nombre).toBe("El nombre no puede superar 50 caracteres");
    expect(errores.direccion).toBe("La dirección no puede superar 300 caracteres");
  });
});

describe("validarProducto (mantenedor del administrador)", () => {
  it("acepta un producto completo", () => {
    expect(validarProducto(productoValido)).toEqual({});
  });

  it("el código es obligatorio y tiene al menos 3 caracteres", () => {
    expect(validarProducto({ ...productoValido, codigo: "" }).codigo).toBe("El código es obligatorio");
    expect(validarProducto({ ...productoValido, codigo: "AB" }).codigo).toBe("El código debe tener al menos 3 caracteres");
    expect(validarProducto({ ...productoValido, codigo: "ABC" }).codigo).toBeUndefined();
  });

  it("el stock debe ser entero y el descuento no puede pasar de 90 %", () => {
    const errores = validarProducto({ ...productoValido, stock: "2.5", descuento: "95", categoriaId: "" });
    expect(errores.stock).toBe("El stock debe ser un número entero");
    expect(errores.descuento).toBe("El descuento no puede ser mayor a 90");
    expect(errores.categoriaId).toBe("Seleccione una categoría");
  });
});

describe("otros formularios", () => {
  it("contacto: el mensaje no puede superar 2000 caracteres", () => {
    const errores = validarContacto({ nombre: "Ana", correo: "ana@gmail.com", asunto: "Duda", mensaje: "x".repeat(2001) });
    expect(errores).toEqual({ mensaje: "El mensaje no puede superar 2000 caracteres" });
  });

  it("usuario: al editar, la contraseña vacía mantiene la actual", () => {
    const usuario = { ...registroValido, rol: "cliente", activo: "true", clave: "" };
    expect(validarUsuario(usuario, true).clave).toBeUndefined();
    expect(validarUsuario(usuario, false).clave).toBe("La contraseña es obligatoria");
    expect(validarUsuario({ ...usuario, rol: "" }, true).rol).toBe("Seleccione un rol");
  });

  it("checkout y tarjeta: exige dirección, 16 dígitos, MM/AA y CVV de 3 dígitos", () => {
    const checkout = validarCheckout({
      nombre: "Ana",
      apellidos: "Rojas",
      correo: "ana@gmail.com",
      calle: "",
      departamento: "",
      region: "O'Higgins",
      comuna: "Rancagua",
      indicaciones: "",
    });
    expect(checkout).toEqual({ calle: "La calle es obligatoria" });

    const tarjeta = validarTarjeta({ numero: "4111 1111", titular: "ANA ROJAS", vencimiento: "1228", cvv: "12" });
    expect(tarjeta.numero).toBe("El número de tarjeta debe tener 16 dígitos");
    expect(tarjeta.vencimiento).toBe("Use el formato MM/AA");
    expect(tarjeta.cvv).toBe("El CVV debe tener 3 dígitos");
  });

  it("artículo del blog: título, resumen, contenido e imagen obligatorios", () => {
    const errores = validarArticulo({ titulo: "", resumen: "", contenido: "", imagen: "", autor: "" });
    expect(Object.keys(errores).sort()).toEqual(["contenido", "imagen", "resumen", "titulo"]);
  });
});
