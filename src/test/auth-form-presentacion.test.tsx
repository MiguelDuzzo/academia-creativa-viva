import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthAccessForm } from "@/components/site/AuthAccessForm";
import { supabase } from "@/integrations/supabase/client";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { signInWithPassword: vi.fn(), signUp: vi.fn() } },
}));
vi.mock("@/lib/auth", () => ({ obtenerPerfil: vi.fn() }));
vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));
vi.mock("@/components/site/SiteLayout", () => ({
  SiteShell: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
vi.mock("@tanstack/react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-router")>();
  return {
    ...actual,
    Link: ({ children, className }: { children: ReactNode; className?: string }) => (
      <a className={className}>{children}</a>
    ),
    useNavigate: () => vi.fn(),
  };
});

// La casilla de Radix (registro) usa ResizeObserver, que jsdom no trae.
vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("Access forms with the design system", () => {
  it("shows field errors below the field, with icon, linked to the input", async () => {
    render(<AuthAccessForm />);
    fireEvent.click(screen.getByRole("button", { name: /Entrar/ }));
    const email = screen.getByLabelText("Email");
    await waitFor(() => expect(email).toHaveAttribute("aria-invalid", "true"));
    expect(email).toHaveAttribute("aria-describedby", "email-error");
    const error = document.getElementById("email-error")!;
    expect(error).toHaveTextContent("Introduce tu email.");
    expect(error.querySelector("svg")).not.toBeNull();
    expect(screen.getByRole("alert")).toHaveTextContent("Revisa los campos indicados");
  });

  it("keeps the registration password hint linked until there is an error", () => {
    render(<AuthAccessForm registro />);
    expect(screen.getByLabelText("Contraseña")).toHaveAttribute(
      "aria-describedby",
      "password-ayuda",
    );
    expect(screen.getByText("Al menos 8 caracteres.")).toBeInTheDocument();
  });

  it("toggles password visibility with a 44px button and a stable name", () => {
    render(<AuthAccessForm />);
    const boton = screen.getByRole("button", { name: "Mostrar contraseña" });
    expect(boton).toHaveClass("w-11", "min-h-11");
    expect(boton).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(boton);
    expect(screen.getByRole("button", { name: "Mostrar contraseña" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByLabelText("Contraseña")).toHaveAttribute("type", "text");
  });

  it("shows a loading state on the single primary button while submitting", async () => {
    vi.mocked(supabase.auth.signInWithPassword).mockReturnValue(new Promise(() => {}) as never);
    render(<AuthAccessForm />);
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "persona@example.test" },
    });
    fireEvent.change(screen.getByLabelText("Contraseña"), {
      target: { value: "valor-ficticio-123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Entrar/ }));
    const boton = await screen.findByRole("button", { name: /Entrando…/ });
    expect(boton).toHaveAttribute("aria-busy", "true");
    expect(boton).not.toBeDisabled();
    expect(screen.getByLabelText("Email")).toBeDisabled();
    // El resto de enlaces de la pantalla no son botones principales.
    expect(document.querySelectorAll(".shadow-firma")).toHaveLength(1);
  });

  it("gives the small links a 44px touch target", () => {
    render(<AuthAccessForm registro />);
    for (const enlace of [screen.getByText("Volver a cursos"), screen.getByText("Iniciar sesión")])
      expect(enlace.closest("a")).toHaveClass("min-h-11");
  });
});
