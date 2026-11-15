import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RequireAuth, RequireLessonAccess } from "@/components/site/AuthGuard";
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
    Link: ({ children }: { children: ReactNode }) => <span>{children}</span>,
    Navigate: ({ to }: { to: string }) => <div data-testid="redirect">{to}</div>,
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

  it("does not use a previous admin profile to authorize a different account", () => {
    authState.current = estadoAuth({ userId: "alumno-nuevo", profileId: "admin-anterior", role: "admin" });
    renderWithQuery(<RequireLessonAccess slug="identidad-visual"><div data-testid="leccion" /></RequireLessonAccess>);
    expect(comprobarAccesoLeccion).not.toHaveBeenCalled();
    expect(screen.queryByTestId("leccion")).not.toBeInTheDocument();
  });
});
