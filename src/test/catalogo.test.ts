import { describe, expect, it } from "vitest";
import { textoResultado } from "@/lib/catalogo";

describe("contador del catálogo", () => {
  it("sin filtro muestra el total", () => {
    expect(textoResultado(5, "Todos")).toBe("Mostrando 5 cursos");
  });

  it("con filtro nombra la categoría en minúscula", () => {
    expect(textoResultado(2, "Ilustración")).toBe("Mostrando 2 cursos de ilustración");
  });

  it("usa singular con un curso", () => {
    expect(textoResultado(1, "Diseño")).toBe("Mostrando 1 curso de diseño");
  });

  it("también cuenta cero resultados", () => {
    expect(textoResultado(0, "Branding")).toBe("Mostrando 0 cursos de branding");
  });
});
