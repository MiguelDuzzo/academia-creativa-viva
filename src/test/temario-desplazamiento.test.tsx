import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TemarioLeccion, type ModuloTemario } from "@/components/sistema";

const modulos: ModuloTemario[] = [
  {
    titulo: "Módulo 1",
    lecciones: Array.from({ length: 12 }, (_, i) => ({
      id: `l${i}`,
      titulo: `Lección ${i}`,
      completada: false,
    })),
  },
];

function caja(top: number, height: number) {
  return {
    top,
    height,
    bottom: top + height,
    left: 0,
    right: 0,
    width: 0,
    x: 0,
    y: top,
  } as DOMRect;
}

function montar({ reducir = false, visible = true } = {}) {
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query: string) => ({ matches: reducir && query.includes("reduce") }) as MediaQueryList,
  );
  const scrollVentana = vi.spyOn(window, "scrollTo");
  render(
    <div data-testid="contenedor" style={{ overflowY: "auto" }}>
      <TemarioLeccion modulos={modulos} actual="l9" onSeleccionar={() => {}} />
    </div>,
  );
  const contenedor = screen.getByTestId("contenedor");
  const fila = screen.getByRole("button", { name: /Lección 9/ });
  contenedor.getBoundingClientRect = () => caja(0, 200);
  fila.getBoundingClientRect = () => caja(500, 44);
  fila.getClientRects = () => (visible ? [caja(500, 44)] : []) as unknown as DOMRectList;
  const scrollContenedor = vi.fn();
  contenedor.scrollTo = scrollContenedor as typeof contenedor.scrollTo;
  return { scrollContenedor, scrollVentana };
}

async function esperarFotograma() {
  await act(() => new Promise((r) => requestAnimationFrame(() => r(undefined))));
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Lesson syllabus auto-scroll", () => {
  it("centres the current lesson inside its own container with smooth scrolling", async () => {
    const { scrollContenedor, scrollVentana } = montar();
    const foco = document.activeElement;
    await esperarFotograma();
    // 500 - (200 - 44) / 2 = 422
    expect(scrollContenedor).toHaveBeenCalledWith({ top: 422, behavior: "smooth" });
    expect(scrollVentana).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(foco);
  });

  it("jumps instantly when the user prefers reduced motion", async () => {
    const { scrollContenedor } = montar({ reducir: true });
    await esperarFotograma();
    expect(scrollContenedor).toHaveBeenCalledWith({ top: 422, behavior: "auto" });
  });

  it("does nothing while the syllabus is not rendered (hidden sidebar)", async () => {
    const { scrollContenedor } = montar({ visible: false });
    await esperarFotograma();
    expect(scrollContenedor).not.toHaveBeenCalled();
  });
});
