import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { renderToString } from "react-dom/server";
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

// Valores ficticios; las aserciones nunca imprimen la contraseña.
const FICTICIO = {
  nombre: "Persona Ficticia",
  email: "persona@example.test",
  password: "valor-ficticio-123",
};

/** HTML tal como lo entrega el servidor, antes de que React hidrate. */
function htmlServidor(registro: boolean) {
  const contenedor = document.createElement("div");
  contenedor.innerHTML = renderToString(
    <AuthAccessForm registro={registro} curso="identidad-visual" />,
  );
  return contenedor;
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

describe("Credential forms before hydration (server HTML)", () => {
  it.each([
    ["login", false, ["email", "password"]],
    ["registration", true, ["nombre", "email", "password", "confirmacion"]],
  ])("%s renders a disabled submit button and unnamed credential fields", (_f, registro, ids) => {
    const doc = htmlServidor(registro);
    const form = doc.querySelector("form");
    expect(form).not.toBeNull();
    expect(form!.querySelector('button[type="submit"]')).toHaveAttribute("disabled");
    // Ningún control del formulario puede serializarse en un envío nativo.
    expect(form!.querySelectorAll("[name]")).toHaveLength(0);
    for (const id of ids) expect(form!.querySelector(`#${id}`)).not.toBeNull();
  });

  it("keeps autocomplete hints for password managers", () => {
    const login = htmlServidor(false);
    expect(login.querySelector("#email")).toHaveAttribute("autocomplete", "email");
    expect(login.querySelector("#email")).toHaveAttribute("type", "email");
    expect(login.querySelector("#password")).toHaveAttribute("autocomplete", "current-password");
    expect(login.querySelector("#password")).toHaveAttribute("type", "password");
    const registro = htmlServidor(true);
    expect(registro.querySelector("#nombre")).toHaveAttribute("autocomplete", "name");
    expect(registro.querySelector("#password")).toHaveAttribute("autocomplete", "new-password");
    expect(registro.querySelector("#confirmacion")).toHaveAttribute("autocomplete", "new-password");
  });
});

describe("Credential forms after hydration", () => {
  it("serializes no credentials even when filled", () => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    render(<AuthAccessForm registro curso="identidad-visual" />);
    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: FICTICIO.nombre } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: FICTICIO.email } });
    fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: FICTICIO.password } });
    fireEvent.change(screen.getByLabelText("Confirmar contraseña"), {
      target: { value: FICTICIO.password },
    });
    const form = screen.getByRole("button", { name: /Crear cuenta/ }).closest("form")!;
    expect([...new FormData(form).keys()]).toEqual([]);
  });

  it("enables the submit button once React is ready", () => {
    render(<AuthAccessForm />);
    expect(screen.getByRole("button", { name: /Entrar/ })).toBeEnabled();
  });

  it("reads login credentials by id when submitted with the button", async () => {
    vi.mocked(supabase.auth.signInWithPassword).mockResolvedValue({
      data: { user: { id: "usuario-ficticio" }, session: {} },
      error: null,
    } as never);
    vi.mocked(obtenerPerfil).mockResolvedValue({
      id: "usuario-ficticio",
      full_name: FICTICIO.nombre,
      email: FICTICIO.email,
      role: "student",
    });
    render(<AuthAccessForm curso="identidad-visual" destino="leccion" />);
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: FICTICIO.email } });
    fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: FICTICIO.password } });
    fireEvent.click(screen.getByRole("button", { name: /Entrar/ }));
    await waitFor(() => expect(supabase.auth.signInWithPassword).toHaveBeenCalledTimes(1));
    const enviado = vi.mocked(supabase.auth.signInWithPassword).mock.calls[0]![0] as {
      email: string;
      password: string;
    };
    expect(enviado.email).toBe(FICTICIO.email);
    expect(enviado.password === FICTICIO.password).toBe(true);
    await waitFor(() =>
      expect(navigate).toHaveBeenCalledWith({
        to: "/alumno/leccion",
        search: { curso: "identidad-visual" },
        replace: true,
      }),
    );
  });

  it("reads registration fields by id when the form is submitted", async () => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    vi.mocked(supabase.auth.signUp).mockResolvedValue({
      data: { user: { id: "usuario-ficticio", identities: [{}] }, session: null },
      error: null,
    } as never);
    render(<AuthAccessForm registro />);
    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: FICTICIO.nombre } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: FICTICIO.email } });
    fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: FICTICIO.password } });
    fireEvent.change(screen.getByLabelText("Confirmar contraseña"), {
      target: { value: FICTICIO.password },
    });
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.submit(screen.getByRole("button", { name: /Crear cuenta/ }).closest("form")!);
    await waitFor(() => expect(supabase.auth.signUp).toHaveBeenCalledTimes(1));
    const enviado = vi.mocked(supabase.auth.signUp).mock.calls[0]![0] as {
      email: string;
      password: string;
      options: { data: { full_name: string } };
    };
    expect(enviado.email).toBe(FICTICIO.email);
    expect(enviado.password === FICTICIO.password).toBe(true);
    expect(enviado.options.data.full_name).toBe(FICTICIO.nombre);
  });

  it("still validates empty fields read by id", async () => {
    render(<AuthAccessForm />);
    fireEvent.click(screen.getByRole("button", { name: /Entrar/ }));
    expect(await screen.findByText("Introduce tu email.")).toBeInTheDocument();
    expect(screen.getByText("Introduce tu contraseña.")).toBeInTheDocument();
    expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled();
  });

  it("rejects mismatched registration passwords read by id", async () => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    render(<AuthAccessForm registro />);
    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: FICTICIO.nombre } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: FICTICIO.email } });
    fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: FICTICIO.password } });
    fireEvent.change(screen.getByLabelText("Confirmar contraseña"), {
      target: { value: "otro-valor-ficticio" },
    });
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: /Crear cuenta/ }));
    expect(await screen.findByText("Las contraseñas no coinciden.")).toBeInTheDocument();
    expect(supabase.auth.signUp).not.toHaveBeenCalled();
  });
});
