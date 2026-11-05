import { describe, expect, it } from "vitest";
import { cursos, cursosPublicados, getCurso, getLecciones, getRelacionados, validarCursoLeccion } from "@/data/mock";
import { progresoDe, toggleLeccion } from "@/lib/demo-store";

describe("Course demo data", () => {
  it("preserves the six demo courses with distinct identifiers and content", () => {
    expect(cursos).toHaveLength(6);
    expect(new Set(cursos.map((c) => c.id)).size).toBe(6);
    expect(new Set(cursos.map((c) => c.slug)).size).toBe(6);
    expect(new Set(cursos.map((c) => c.docente.nombre)).size).toBe(6);
    expect(new Set(cursos.map((c) => JSON.stringify(c.objetivos))).size).toBe(6);
    expect(new Set(cursos.map((c) => JSON.stringify(c.modulos))).size).toBe(6);
  });

  it.each(cursos)("derives $slug lesson totals from its curriculum", (curso) => {
    expect(curso.lecciones).toBe(curso.modulos.reduce((n, m) => n + m.lecciones.length, 0));
    expect(curso.lecciones).toBeGreaterThan(0);
    expect(getLecciones(curso)).toHaveLength(curso.lecciones);
    expect(curso.duracion.endsWith(` · ${curso.lecciones} lecciones`)).toBe(true);
  });

  it("excludes drafts from public lists and recommendations but retains their data", () => {
    expect(getCurso("acuarela-botanica")?.estado).toBe("Borrador");
    expect(cursosPublicados).toHaveLength(5);
    expect(cursosPublicados.every((c) => c.estado === "Publicado")).toBe(true);
    for (const curso of cursos) {
      const relacionados = getRelacionados(curso.slug);
      expect(relacionados).toHaveLength(3);
      expect(relacionados.every((c) => c.estado === "Publicado" && c.slug !== curso.slug)).toBe(true);
      expect(relacionados.every((c) => getCurso(c.slug)?.id === c.id)).toBe(true);
    }
  });

  it("preserves the old lesson URL and accepts a specific course without silently replacing unknown slugs", () => {
    expect(validarCursoLeccion({})).toEqual({ curso: "identidad-visual" });
    expect(validarCursoLeccion({ curso: "ilustracion-personajes" })).toEqual({ curso: "ilustracion-personajes" });
    expect(getCurso(validarCursoLeccion({ curso: "no-existe" }).curso)).toBeUndefined();
  });

  it("keeps lesson IDs and progress isolated across disciplines", () => {
    const branding = getCurso("identidad-visual");
    const ilustracion = getCurso("ilustracion-personajes");
    if (!branding || !ilustracion) throw new Error("Faltan cursos de ejemplo");
    const lecciones = getLecciones(branding);
    const first = lecciones[0];
    if (!first) throw new Error("Falta la primera lección");
    const completadas = new Set([first.id, "id-invalido"]);
    expect(progresoDe(completadas, branding)).toBe(8);
    expect(progresoDe(completadas, ilustracion)).toBe(0);
    expect(progresoDe(new Set(lecciones.map((l) => l.id)), branding)).toBe(100);
    // Invalid IDs must never throw or become part of the store.
    expect(() => toggleLeccion("id-invalido")).not.toThrow();
  });
});