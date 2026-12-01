import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  BarraCompra,
  BarraProgreso,
  Boton,
  Campo,
  MensajeError,
  TemarioLeccion,
  type ModuloTemario,
} from "@/components/sistema";
import {
  coloresMarca,
  combinacionesDescartadas,
  combinacionesUsadas,
  contraste,
  cumpleAA,
} from "@/components/sistema/tokens";

describe("Design system colour tokens", () => {
  it("keeps the five brand colours with their reference hex values", () => {
    expect(coloresMarca.map((c) => [c.nombre, c.hex])).toEqual([
      ["Marfil", "#F8F5EF"],
      ["Tinta", "#252746"],
      ["Coral", "#F47A67"],
      ["Lavanda", "#DDD4FA"],
      ["Piedra", "#ECEAE5"],
    ]);
  });

  it("computes WCAG contrast ratios", () => {
    expect(contraste("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
    expect(contraste("#252746", "#F8F5EF")).toBeGreaterThan(13);
  });

  it("only uses combinations that meet WCAG AA", () => {
    for (const c of combinacionesUsadas) expect(cumpleAA(c), c.descripcion).toBe(true);
  });

  it("documents discarded combinations that fail WCAG AA", () => {
    for (const c of combinacionesDescartadas) expect(cumpleAA(c), c.descripcion).toBe(false);
  });
});

describe("Design system components", () => {
  it("blocks clicks while a button is loading without looking disabled", () => {
    const onClick = vi.fn();
    render(
      <Boton cargando textoCargando="Procesando…" onClick={onClick}>
        Comprar
      </Boton>,
    );
    const boton = screen.getByRole("button", { name: /Procesando/ });
    expect(boton).toHaveAttribute("aria-busy", "true");
    expect(boton).toHaveAttribute("aria-disabled", "true");
    expect(boton).not.toBeDisabled();
    fireEvent.click(boton);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("links field errors to the input and shows them as text", () => {
    render(<Campo id="telefono" etiqueta="Teléfono" error="Introduce un teléfono válido." />);
    const campo = screen.getByLabelText("Teléfono");
    expect(campo).toHaveAttribute("aria-invalid", "true");
    expect(campo).toHaveAttribute("aria-describedby", "telefono-error");
    expect(screen.getByText("Introduce un teléfono válido.")).toBeInTheDocument();
  });

  it("shows completion with text, not only colour", () => {
    render(<BarraProgreso valor={100} etiqueta="Progreso de prueba" />);
    expect(screen.getByRole("progressbar", { name: "Progreso de prueba" })).toHaveAttribute(
      "aria-valuenow",
      "100",
    );
    expect(screen.getByText("Completado")).toBeInTheDocument();
  });

  it("announces errors and offers a retry", () => {
    const reintentar = vi.fn();
    render(
      <MensajeError titulo="Error de prueba" descripcion="Detalle." onReintentar={reintentar} />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Error de prueba");
    fireEvent.click(screen.getByRole("button", { name: /Reintentar/ }));
    expect(reintentar).toHaveBeenCalledTimes(1);
  });
});

describe("Lesson syllabus", () => {
  const modulos: ModuloTemario[] = [
    {
      titulo: "Módulo 1",
      lecciones: [
        { id: "a", titulo: "Primera", completada: true },
        { id: "b", titulo: "Segunda", completada: false },
      ],
    },
  ];

  it("marks the current lesson and announces completed ones as text", () => {
    render(<TemarioLeccion modulos={modulos} actual="b" onSeleccionar={() => {}} />);
    expect(screen.getByRole("button", { name: /Segunda/ })).toHaveAttribute("aria-current", "step");
    expect(screen.getByRole("button", { name: /Primera/ })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("button", { name: "Primera (completada)" })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Módulo 1" })).toBeInTheDocument();
  });

  it("reports the selected lesson", () => {
    const onSeleccionar = vi.fn();
    render(<TemarioLeccion modulos={modulos} actual="b" onSeleccionar={onSeleccionar} />);
    fireEvent.click(screen.getByRole("button", { name: /Primera/ }));
    expect(onSeleccionar).toHaveBeenCalledWith("a");
  });

  it("keeps completion readable on the dark panel", () => {
    render(<BarraProgreso valor={100} etiqueta="Progreso oscuro" sobreOscuro />);
    expect(screen.getByText("Completado")).toHaveClass("text-lavanda-300");
  });
});

describe("Mobile purchase bar", () => {
  it("is inert while hidden so it cannot take focus", () => {
    const { container } = render(
      <BarraCompra precio="189 €" visible={false} onComprar={() => {}} />,
    );
    expect(container.firstElementChild).toHaveAttribute("inert");
  });

  it("shows the price and opens the purchase when visible", () => {
    const onComprar = vi.fn();
    const { container } = render(<BarraCompra precio="189 €" visible onComprar={onComprar} />);
    expect(container.firstElementChild).not.toHaveAttribute("inert");
    expect(screen.getByText("189 €")).toHaveClass("font-display");
    fireEvent.click(screen.getByRole("button", { name: "Comprar curso" }));
    expect(onComprar).toHaveBeenCalledTimes(1);
  });
});
