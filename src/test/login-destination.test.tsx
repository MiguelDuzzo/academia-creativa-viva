import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthAccessForm } from "@/components/site/AuthAccessForm";
import { supabase } from "@/integrations/supabase/client";
import { obtenerPerfil } from "@/lib/auth";

const navigate = vi.hoisted(() => vi.fn());

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { signInWithPassword: vi.fn(), signUp: vi.fn() } },
}));
vi.mock("@/lib/auth", () => ({ obtenerPerfil: vi.fn() }));
vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));
vi.mock("@/components/site/SiteLayout", () => ({
  SiteShell: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/site/Brand", () => ({
  DemoTag: ({ children }: { children: ReactNode }) => <span>{children}</span>,
}));
vi.mock("@tanstack/react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-router")>();
  return {
    ...actual,
    Link: ({ children }: { children: ReactNode }) => <a>{children}</a>,
    useNavigate: () => navigate,
  };
});

const ficticio = { email: "persona@example.test", password: "valor-ficticio" };

function perfil(role: string) {
  return { id: "usuario-ficticio", full_name: "Persona ficticia", email: ficticio.email, role };
}

function loginCorrecto() {
  vi.mocked(supabase.auth.signInWithPassword).mockResolvedValue({
    // Metadatos manipulados: nunca deben decidir el destino.
    data: { user: { id: "usuario-ficticio", user_metadata: { role: "admin" } }, session: {} },
    error: null,
  } as never);
}

function enviarLogin() {
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: ficticio.email } });
  fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: ficticio.password } });
  fireEvent.click(screen.getByRole("button", { name: /Entrar/ }));
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

describe("Destination after login", () => {
  it("returns to the requested lesson after loading the persisted profile", async () => {
    loginCorrecto();
    vi.mocked(obtenerPerfil).mockResolvedValue(perfil("student"));
    render(<AuthAccessForm curso="identidad-visual" destino="leccion" />);
    enviarLogin();
    await waitFor(() => expect(navigate).toHaveBeenCalledTimes(1));
    expect(obtenerPerfil).toHaveBeenCalledWith("usuario-ficticio");
    expect(navigate).toHaveBeenCalledWith({
      to: "/alumno/leccion",
      search: { curso: "identidad-visual" },
      replace: true,
    });
  });

  it("returns an administrator to the requested lesson as well", async () => {
    loginCorrecto();
    vi.mocked(obtenerPerfil).mockResolvedValue(perfil("admin"));
    render(<AuthAccessForm curso="packaging-creativo" destino="leccion" />);
    enviarLogin();
    await waitFor(() => expect(navigate).toHaveBeenCalledTimes(1));
    expect(navigate).toHaveBeenCalledWith({
      to: "/alumno/leccion",
      search: { curso: "packaging-creativo" },
      replace: true,
    });
  });

  it.each([
    ["student", "/alumno"],
    ["admin", "/admin"],
  ])("keeps the role destination for a %s without a lesson destination", async (role, destino) => {
    loginCorrecto();
    vi.mocked(obtenerPerfil).mockResolvedValue(perfil(role));
    render(<AuthAccessForm curso="identidad-visual" />);
    enviarLogin();
    await waitFor(() => expect(navigate).toHaveBeenCalledTimes(1));
    expect(navigate).toHaveBeenCalledWith({ to: destino });
  });

  it("ignores a lesson destination without a known course", async () => {
    loginCorrecto();
    vi.mocked(obtenerPerfil).mockResolvedValue(perfil("student"));
    render(<AuthAccessForm curso="no-existe" destino="leccion" />);
    enviarLogin();
    await waitFor(() => expect(navigate).toHaveBeenCalledTimes(1));
    expect(navigate).toHaveBeenCalledWith({ to: "/alumno" });
  });

  it("does not navigate when the credentials are rejected", async () => {
    vi.mocked(supabase.auth.signInWithPassword).mockResolvedValue({
      data: { user: null, session: null },
      error: { code: "invalid_credentials", message: "Invalid login credentials" },
    } as never);
    render(<AuthAccessForm curso="identidad-visual" destino="leccion" />);
    enviarLogin();
    expect(
      await screen.findByText("El email o la contraseña no son correctos."),
    ).toBeInTheDocument();
    expect(obtenerPerfil).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
  });

  it("does not navigate when the persisted profile is unavailable", async () => {
    loginCorrecto();
    vi.mocked(obtenerPerfil).mockRejectedValue(new Error("perfil no disponible"));
    render(<AuthAccessForm curso="identidad-visual" destino="leccion" />);
    enviarLogin();
    await waitFor(() => expect(obtenerPerfil).toHaveBeenCalled());
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(navigate).not.toHaveBeenCalled();
  });

  it("keeps the role destination after registration even with a lesson destination", async () => {
    // El checkbox de Radix necesita ResizeObserver, que jsdom no incluye.
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    vi.mocked(supabase.auth.signUp).mockResolvedValue({
      data: { user: { id: "usuario-ficticio", identities: [{}] }, session: {} },
      error: null,
    } as never);
    vi.mocked(obtenerPerfil).mockResolvedValue(perfil("student"));
    render(<AuthAccessForm registro curso="identidad-visual" destino="leccion" />);
    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Persona ficticia" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: ficticio.email } });
    fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: ficticio.password } });
    fireEvent.change(screen.getByLabelText("Confirmar contraseña"), {
      target: { value: ficticio.password },
    });
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: /Crear cuenta/ }));
    await waitFor(() => expect(navigate).toHaveBeenCalledTimes(1));
    expect(navigate).toHaveBeenCalledWith({ to: "/alumno" });
  });
});
