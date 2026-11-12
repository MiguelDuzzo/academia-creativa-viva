import { describe, expect, it } from "vitest";
import { matricularCursoDemo, obtenerMatriculasDemo, obtenerCompletadasDemo, progresoDe, toggleLeccion } from "@/lib/demo-store";
import { getCurso, getLecciones } from "@/data/mock";

describe("Student demo coherence", () => {
  it("enrols the selected published course ID once without changing others", () => {
    const curso = getCurso("packaging-creativo");
    if (!curso) throw new Error("Falta packaging");
    const anteriores = [...obtenerMatriculasDemo()];
    expect(matricularCursoDemo(curso.id)).toBe(true);
    expect(obtenerMatriculasDemo()).toEqual([...anteriores, curso.id]);
    expect(matricularCursoDemo(curso.id)).toBe(false);
    expect(obtenerMatriculasDemo().filter((id) => id === curso.id)).toHaveLength(1);
  });
  it("ignores unknown IDs and drafts", () => {
    const anteriores = obtenerMatriculasDemo();
    expect(matricularCursoDemo("no-existe")).toBe(false);
    expect(matricularCursoDemo("curso-acuarela-botanica")).toBe(false);
    expect(obtenerMatriculasDemo()).toBe(anteriores);
  });
  it("marking and unmarking updates only the selected course", () => {
    const branding = getCurso("identidad-visual");
    const ilustracion = getCurso("ilustracion-personajes");
    if (!branding || !ilustracion) throw new Error("Faltan cursos");
    const leccion = getLecciones(branding)[9];
    if (!leccion) throw new Error("Falta lección");
    expect(progresoDe(obtenerCompletadasDemo(), branding)).toBe(65);
    expect(progresoDe(obtenerCompletadasDemo(), ilustracion)).toBe(100);
    toggleLeccion(leccion.id);
    try {
      expect(progresoDe(obtenerCompletadasDemo(), branding)).toBe(72);
      expect(progresoDe(obtenerCompletadasDemo(), ilustracion)).toBe(100);
    } finally {
      toggleLeccion(leccion.id);
    }
    expect(progresoDe(obtenerCompletadasDemo(), branding)).toBe(65);
  });
});