import { describe, expect, it } from "vitest";
import { emailBienvenida, emailCompra, emailRecordatorio } from "@/lib/emails-plantillas";

describe("plantillas de email", () => {
  it("la bienvenida saluda al alumno por su nombre", () => {
    const e = emailBienvenida("Lucía Gómez", "https://ejemplo.test/cursos");
    expect(e.asunto).toContain("Lucía");
    expect(e.html).toContain("Hola, Lucía");
    expect(e.html).toContain("https://ejemplo.test/cursos");
  });

  it("la confirmación de compra lleva el curso en el asunto y un enlace directo", () => {
    const e = emailCompra(
      "Pablo",
      "Packaging creativo",
      "https://ejemplo.test/cursos/packaging-creativo",
      "https://ejemplo.test/alumno/leccion?curso=packaging-creativo",
    );
    expect(e.asunto).toContain("Packaging creativo");
    expect(e.html).toContain('href="https://ejemplo.test/cursos/packaging-creativo"');
    expect(e.texto).toContain("https://ejemplo.test/cursos/packaging-creativo");
  });

  it("el recordatorio nombra el curso", () => {
    expect(emailRecordatorio("Ana", "Acuarela", "https://x.test").asunto).toContain("Acuarela");
  });

  it("escapa el HTML de los datos del alumno", () => {
    const e = emailBienvenida("<script>", "https://ejemplo.test");
    expect(e.html).not.toContain("<script>");
  });
});
