// Pruebas del video embebido (Nosotros) y del mapa de la clínica (Contacto)
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import MapaUbicacion from "../componentes/moleculas/MapaUbicacion";
import VideoEmbebido from "../componentes/moleculas/VideoEmbebido";
import Nosotros from "../paginas/tienda/Nosotros";
import { renderConProveedores } from "./ayudantes";

describe("VideoEmbebido", () => {
  it("inserta el video de YouTube que recibe por props, con su título", () => {
    render(<VideoEmbebido idVideo="abc123" titulo="Video de prueba" descripcion="Fuente del video" />);

    const video = screen.getByTitle("Video de prueba");
    expect(video.tagName).toBe("IFRAME");
    expect(video).toHaveAttribute("src", "https://www.youtube-nocookie.com/embed/abc123");
    expect(video).toHaveAttribute("allowfullscreen");
    expect(screen.getByText("Fuente del video")).toBeInTheDocument();
  });

  it("la página Nosotros muestra el video de tenencia responsable", () => {
    renderConProveedores(<Nosotros />);
    expect(screen.getByRole("heading", { name: "Tenencia responsable" })).toBeInTheDocument();
    expect(screen.getByTitle(/tenencia responsable de mascotas/i)).toHaveAttribute(
      "src",
      expect.stringContaining("youtube-nocookie.com/embed/"),
    );
  });
});

describe("MapaUbicacion", () => {
  it("muestra el mapa de la dirección y el enlace Cómo llegar", () => {
    render(<MapaUbicacion direccion="Av. Brasil 123, Rancagua" />);

    const mapa = screen.getByTitle("Mapa con la ubicación de la clínica");
    expect(mapa).toHaveAttribute("src", expect.stringContaining("q=Av.%20Brasil%20123%2C%20Rancagua"));

    const enlace = screen.getByRole("link", { name: "Cómo llegar" });
    expect(enlace).toHaveAttribute("href", expect.stringContaining("destination=Av.%20Brasil%20123%2C%20Rancagua"));
    expect(enlace).toHaveAttribute("target", "_blank");
  });
});
