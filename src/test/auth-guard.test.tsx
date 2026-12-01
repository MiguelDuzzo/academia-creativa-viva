import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EnlacePanel, RequireAuth, RequireLessonAccess } from "@/components/site/AuthGuard";
import { comprobarAccesoLeccion } from "@/lib/lesson-access";

const authState = vi.hoisted(() => ({ current: null as unknown }));

vi.mock("@/lib/auth", () => ({ useAuth: () => authState.current }));
vi.mock("@/lib/lesson-access", () => ({ comprobarAccesoLeccion: vi.fn() }));
vi.mock("@/components/site/SiteLayout", () => ({
  SiteShell: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
vi.mock("@tanstack/react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-router")>();
  return {
    ...actual,
    Link: ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>,
    Navigate: ({ to, search }: { to: string; search?: unknown }) => (
      <div data-testid="redirect" data-search={JSON.stringify(search ?? {})}>
        {to}
      </div>
    ),
  };
});

function estadoAuth({
  userId = "usuario-actual",
  profileId = userId,
  role = "student",
  cargando = false,
  cargandoPerfil = false,
  errorPerfil = null,
}: {
  userId?: string;
  profileId?: string;
  role?: string;
  cargando?: boolean;
  cargandoPerfil?: boolean;
  errorPerfil?: string | null;
} = {}) {
  return {
    session: { user: { id: userId } },
    user: { id: userId },
    perfil: { id: profileId, full_name: "Perfil", email: "perfil@example.test", role },
    cargando,
    cargandoPerfil,
    errorPerfil,
    refrescarPerfil: vi.fn(),
  };
}

function renderWithQuery(children: ReactNode) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={queryClient}>{children}</QueryClientProvider>);
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("RequireAuth", () => {
  it("does not render protected content while the session is loading", () => {
    authState.current = { ...estadoAuth(), session: null, user: null, perfil: null, cargando: true };
    render(<RequireAuth><div data-testid="protegido" /></RequireAuth>);
    expect(screen.queryByTestId("protegido")).not.toBeInTheDocument();
  });

  it("does not trust a cached profile belonging to another account", () => {
    authState.current = estadoAuth({ userId: "alumno-nuevo", profileId: "admin-anterior", role: "admin" });
    render(<RequireAuth adminOnly><div data-testid="protegido" /></RequireAuth>);
    expect(screen.queryByTestId("protegido")).not.toBeInTheDocument();
  });

  it("does not allow a student profile into administration", () => {
    authState.current = estadoAuth({ role: "student" });
    render(<RequireAuth adminOnly><div data-testid="protegido" /></RequireAuth>);
    expect(screen.queryByTestId("protegido")).not.toBeInTheDocument();
  });

  it("ignores an admin role injected into browser user metadata", () => {
    authState.current = {
      ...estadoAuth({ role: "student" }),
      user: { id: "usuario-actual", user_metadata: { role: "admin" } },
    };
    render(<RequireAuth adminOnly><div data-testid="protegido" /></RequireAuth>);
    expect(screen.queryByTestId("protegido")).not.toBeInTheDocument();
  });

  it("renders protected content only for the matching admin profile", () => {
    authState.current = estadoAuth({ role: "admin" });
    render(<RequireAuth adminOnly><div data-testid="protegido" /></RequireAuth>);
    expect(screen.getByTestId("protegido")).toBeInTheDocument();
  });

  it("asks to return to the requested lesson after login without a session", () => {
    authState.current = { ...estadoAuth(), session: null, user: null, perfil: null };
    render(
      <RequireAuth curso="identidad-visual">
        <div data-testid="protegido" />
      </RequireAuth>,
    );
    const redirect = screen.getByTestId("redirect");
    expect(redirect).toHaveTextContent("/login");
    expect(JSON.parse(redirect.dataset["search"] ?? "")).toEqual({
      curso: "identidad-visual",
      destino: "leccion",
    });
    expect(screen.queryByTestId("protegido")).not.toBeInTheDocument();
  });

  it("redirects panel routes to login without any destination", () => {
    authState.current = { ...estadoAuth(), session: null, user: null, perfil: null };
    render(
      <RequireAuth adminOnly>
        <div data-testid="protegido" />
      </RequireAuth>,
    );
    expect(JSON.parse(screen.getByTestId("redirect").dataset["search"] ?? "")).toEqual({});
  });
});

describe("EnlacePanel", () => {
  it("links an administrator to administration", () => {
    authState.current = estadoAuth({ role: "admin" });
    render(<EnlacePanel>Volver al panel</EnlacePanel>);
    expect(screen.getByRole("link", { name: "Volver al panel" })).toHaveAttribute("href", "/admin");
  });

  it("links a student to the student dashboard", () => {
    authState.current = estadoAuth({ role: "student" });
    render(<EnlacePanel>Volver al panel</EnlacePanel>);
    expect(screen.getByRole("link", { name: "Volver al panel" })).toHaveAttribute(
      "href",
      "/alumno",
    );
  });

  it("ignores an admin role injected into user metadata", () => {
    authState.current = {
      ...estadoAuth({ role: "student" }),
      session: { user: { id: "usuario-actual", user_metadata: { role: "admin" } } },
      user: { id: "usuario-actual", user_metadata: { role: "admin" } },
    };
    render(<EnlacePanel>Volver al panel</EnlacePanel>);
    expect(screen.getByRole("link", { name: "Volver al panel" })).toHaveAttribute(
      "href",
      "/alumno",
    );
  });

  it.each([
    ["the session is loading", { cargando: true }],
    ["the profile is loading", { cargandoPerfil: true }],
    ["the profile failed", { errorPerfil: "fallo simulado" }],
  ])("does not guess a panel while %s", (_caso, estado) => {
    authState.current = estadoAuth({ role: "admin", ...estado });
    render(<EnlacePanel>Volver al panel</EnlacePanel>);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("does not use a cached profile from another account", () => {
    authState.current = estadoAuth({
      userId: "alumno-nuevo",
      profileId: "admin-anterior",
      role: "admin",
    });
    render(<EnlacePanel>Volver al panel</EnlacePanel>);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("does not render without a session or profile", () => {
    authState.current = { ...estadoAuth(), session: null, user: null, perfil: null };
    render(<EnlacePanel>Volver al panel</EnlacePanel>);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});

describe("RequireLessonAccess", () => {
  it("does not query or mount lesson content without a user and profile", () => {
    authState.current = { ...estadoAuth(), user: null, perfil: null };
    renderWithQuery(<RequireLessonAccess slug="identidad-visual"><div data-testid="leccion" /></RequireLessonAccess>);
    expect(comprobarAccesoLeccion).not.toHaveBeenCalled();
    expect(screen.queryByTestId("leccion")).not.toBeInTheDocument();
  });

  it("does not mount lesson content while enrollment is pending", () => {
    authState.current = estadoAuth();
    vi.mocked(comprobarAccesoLeccion).mockReturnValue(new Promise(() => undefined));
    renderWithQuery(<RequireLessonAccess slug="identidad-visual"><div data-testid="leccion" /></RequireLessonAccess>);
    expect(screen.queryByTestId("leccion")).not.toBeInTheDocument();
  });

  it("does not mount lesson content when enrollment is denied", async () => {
    authState.current = estadoAuth();
    vi.mocked(comprobarAccesoLeccion).mockResolvedValue("denegar");
    renderWithQuery(<RequireLessonAccess slug="identidad-visual"><div data-testid="leccion" /></RequireLessonAccess>);
    await waitFor(() => expect(comprobarAccesoLeccion).toHaveBeenCalled());
    expect(screen.queryByTestId("leccion")).not.toBeInTheDocument();
  });

  it("does not mount lesson content when the access query fails", async () => {
    authState.current = estadoAuth();
    vi.mocked(comprobarAccesoLeccion).mockRejectedValue(new Error("fallo simulado"));
    renderWithQuery(<RequireLessonAccess slug="identidad-visual"><div data-testid="leccion" /></RequireLessonAccess>);
    await waitFor(() => expect(comprobarAccesoLeccion).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
    expect(screen.queryByTestId("leccion")).not.toBeInTheDocument();
  });

  it("mounts lesson content after an explicit allow decision", async () => {
    authState.current = estadoAuth();
    vi.mocked(comprobarAccesoLeccion).mockResolvedValue("permitir");
    renderWithQuery(<RequireLessonAccess slug="identidad-visual"><div data-testid="leccion" /></RequireLessonAccess>);
    expect(await screen.findByTestId("leccion")).toBeInTheDocument();
  });

  it("sends an administrator back to administration from an unavailable course", async () => {
    authState.current = estadoAuth({ role: "admin" });
    vi.mocked(comprobarAccesoLeccion).mockResolvedValue("no-encontrado");
    renderWithQuery(
      <RequireLessonAccess slug="no-existe">
        <div data-testid="leccion" />
      </RequireLessonAccess>,
    );
    expect(await screen.findByRole("link", { name: "Volver al panel" })).toHaveAttribute(
      "href",
      "/admin",
    );
    expect(screen.queryByTestId("leccion")).not.toBeInTheDocument();
  });

  it("sends a student back to the student dashboard when enrollment is denied", async () => {
    authState.current = estadoAuth({ role: "student" });
    vi.mocked(comprobarAccesoLeccion).mockResolvedValue("denegar");
    renderWithQuery(
      <RequireLessonAccess slug="packaging-creativo">
        <div data-testid="leccion" />
      </RequireLessonAccess>,
    );
    expect(await screen.findByRole("link", { name: "Volver al panel" })).toHaveAttribute(
      "href",
      "/alumno",
    );
    expect(screen.queryByTestId("leccion")).not.toBeInTheDocument();
  });

  it("does not use a previous admin profile to authorize a different account", () => {
    authState.current = estadoAuth({ userId: "alumno-nuevo", profileId: "admin-anterior", role: "admin" });
    renderWithQuery(<RequireLessonAccess slug="identidad-visual"><div data-testid="leccion" /></RequireLessonAccess>);
    expect(comprobarAccesoLeccion).not.toHaveBeenCalled();
    expect(screen.queryByTestId("leccion")).not.toBeInTheDocument();
  });
});

describe("Loading and error states (phase 3)", () => {
  it("shows the screen's skeleton while loading, announced as a status", () => {
    authState.current = estadoAuth({ cargando: true });
    render(
      <RequireAuth esqueleto={<div data-testid="esqueleto" />}>
        <div data-testid="contenido" />
      </RequireAuth>,
    );
    expect(screen.getByTestId("esqueleto")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Comprobando tu acceso…");
    expect(screen.queryByTestId("contenido")).not.toBeInTheDocument();
  });

  it("explains a load failure without the technical message and retries", () => {
    const estado = estadoAuth({ profileId: "otro", errorPerfil: "TypeError: Failed to fetch" });
    estado.perfil = null as never;
    estado.refrescarPerfil = vi.fn().mockResolvedValue(undefined);
    authState.current = estado;
    render(
      <RequireAuth tituloError="No hemos podido cargar tu panel">
        <div />
      </RequireAuth>,
    );
    const alerta = screen.getByRole("alert");
    expect(alerta).toHaveTextContent("No hemos podido cargar tu panel");
    expect(alerta).not.toHaveTextContent("Failed to fetch");
    screen.getByRole("button", { name: /Reintentar/ }).click();
    expect(estado.refrescarPerfil).toHaveBeenCalledTimes(1);
  });

  it("retries the enrolment check from the lesson error", async () => {
    authState.current = estadoAuth();
    vi.mocked(comprobarAccesoLeccion).mockRejectedValueOnce(new Error("fallo simulado"));
    renderWithQuery(
      <RequireLessonAccess slug="identidad-visual">
        <div data-testid="leccion" />
      </RequireLessonAccess>,
    );
    const reintentar = await screen.findByRole("button", { name: /Reintentar/ });
    vi.mocked(comprobarAccesoLeccion).mockResolvedValueOnce("permitir");
    reintentar.click();
    expect(await screen.findByTestId("leccion")).toBeInTheDocument();
  });
  it("stops loading and shows the error when the connection is lost", async () => {
    const estado = estadoAuth({ cargandoPerfil: true });
    estado.refrescarPerfil = vi.fn().mockResolvedValue(undefined);
    authState.current = estado;
    render(
      <RequireAuth esqueleto={<div data-testid="esqueleto" />} tituloError="No hemos podido cargar tu panel">
        <div />
      </RequireAuth>,
    );
    expect(screen.getByTestId("esqueleto")).toBeInTheDocument();
    const enLinea = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    window.dispatchEvent(new Event("offline"));
    const alerta = await screen.findByRole("alert");
    expect(alerta).toHaveTextContent("No hemos podido cargar tu panel");
    // Reintentar sin conexión: el error sigue a la vista y no se lanza una carga sin fin.
    screen.getByRole("button", { name: /Reintentar/ }).click();
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(estado.refrescarPerfil).not.toHaveBeenCalled();
    // Con conexión, Reintentar vuelve a pedir el perfil.
    enLinea.mockReturnValue(true);
    screen.getByRole("button", { name: /Reintentar/ }).click();
    expect(estado.refrescarPerfil).toHaveBeenCalledTimes(1);
    enLinea.mockRestore();
  });
});
