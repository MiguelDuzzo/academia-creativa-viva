import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SiteHeader } from "@/components/site/SiteLayout";

const authState = vi.hoisted(() => ({ current: null as unknown }));

vi.mock("@/lib/auth", () => ({ useAuth: () => authState.current }));
vi.mock("@/components/site/Brand", () => ({ Logo: () => <div /> }));
vi.mock("@tanstack/react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-router")>();
  return {
    ...actual,
    Link: ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>,
    useRouterState: () => "/",
  };
});

function estadoHeader({ userId = "usuario-actual", profileId = userId, role = "student", cargandoPerfil = false }: {
  userId?: string;
  profileId?: string;
  role?: string;
  cargandoPerfil?: boolean;
} = {}) {
  return {
    session: { user: { id: userId, user_metadata: { role: "admin" } } },
    perfil: { id: profileId, full_name: "Perfil", email: "perfil@example.test", role },
    cargando: false,
    cargandoPerfil,
    errorPerfil: null,
  };
}

afterEach(cleanup);

describe("Session-aware site header", () => {
  it("does not send a new account to administration using a previous admin profile", () => {
    authState.current = estadoHeader({ userId: "alumno-nuevo", profileId: "admin-anterior", role: "admin", cargandoPerfil: true });
    render(<SiteHeader />);
    expect(screen.queryByRole("link", { name: "Mi panel" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Iniciar sesión" })).not.toBeInTheDocument();
  });

  it("uses the matching persisted admin profile for the panel destination", () => {
    authState.current = estadoHeader({ role: "admin" });
    render(<SiteHeader />);
    expect(screen.getAllByRole("link", { name: "Mi panel" })[0]).toHaveAttribute("href", "/admin");
  });

  it("ignores admin metadata when the matching profile is a student", () => {
    authState.current = estadoHeader({ role: "student" });
    render(<SiteHeader />);
    expect(screen.getAllByRole("link", { name: "Mi panel" })[0]).toHaveAttribute("href", "/alumno");
  });
});
