import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Logo } from "./Brand";
import { useAuth } from "@/lib/auth";
import { destinoPorRol } from "@/lib/auth-helpers";
import { NavPublica, type CuentaNavegacion } from "@/components/sistema";
import { cn } from "@/lib/utils";

// La cabecera conserva la lógica de sesión: solo el perfil persistido de la sesión actual
// decide el destino de «Mi panel». La presentación la pone NavPublica (sistema de diseño).
export function SiteHeader() {
  const { session, perfil, cargando, cargandoPerfil, errorPerfil } = useAuth();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const slug = pathname.startsWith("/cursos/") ? pathname.split("/")[2] : undefined;
  const accesoSearch = slug ? { curso: slug } : {};
  const perfilActual = session && perfil?.id === session.user.id ? perfil : null;
  const destino = perfilActual ? destinoPorRol(perfilActual.role) : "/alumno";
  const cargandoCuenta =
    cargando || cargandoPerfil || Boolean(session && !perfilActual && !errorPerfil);
  const cuenta: CuentaNavegacion = cargandoCuenta
    ? { estado: "cargando" }
    : session
      ? { estado: "conectada", destino }
      : { estado: "invitado" };
  return (
    <NavPublica
      rutaActual={pathname}
      cuenta={cuenta}
      busquedaAcceso={accesoSearch}
      // Pantallas con su propia acción principal única: «Comprar curso» en la ficha,
      // «Entrar» y «Crear cuenta» en el acceso.
      ctaSecundario={Boolean(slug) || pathname === "/login" || pathname === "/registro"}
      className="sticky top-0 z-40 bg-fondo/90 backdrop-blur-md"
    />
  );
}

type RutaPie = "/cursos" | "/sobre" | "/alumno" | "/admin";

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-tinta-900 text-marfil-100 md:mt-24">
      <div className="container-ed grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo light className="min-h-11 items-center" />
          <p className="max-w-xs text-14 text-marfil-100/80">
            Academia online de diseño, ilustración y branding. Hecha en España, para gente creativa
            de cualquier lugar.
          </p>
        </div>
        <ColumnaPie
          titulo="Aprender"
          enlaces={[
            { to: "/cursos", texto: "Todos los cursos" },
            { to: "/sobre", texto: "Metodología" },
          ]}
        />
        <ColumnaPie
          titulo="Academia"
          enlaces={[
            { to: "/sobre", texto: "Sobre nosotras" },
            { to: "/alumno", texto: "Área de alumno (demo)" },
          ]}
        />
        <ColumnaPie titulo="Equipo" enlaces={[{ to: "/admin", texto: "Panel de gestión (demo)" }]} />
      </div>
      <div className="border-t border-marfil-100/15">
        <div className="container-ed flex flex-col gap-2 py-6 text-14 text-marfil-100/70 md:flex-row md:justify-between">
          <span>© 2026 Academia Creativa · Prototipo visual, identidad conceptual no aprobada.</span>
          <span>Acceso con cuenta · Cursos, compras y progreso en demostración.</span>
        </div>
      </div>
    </footer>
  );
}

function ColumnaPie({ titulo, enlaces }: { titulo: string; enlaces: { to: RutaPie; texto: string }[] }) {
  return (
    <div className="space-y-2">
      {/* Rótulo en marfil sobre tinta; el coral es solo un acento decorativo. */}
      <p className="eyebrow acento text-marfil-100">{titulo}</p>
      <ul>
        {enlaces.map((enlace) => (
          <li key={enlace.texto}>
            <Link
              to={enlace.to}
              className="inline-flex min-h-11 items-center text-14 text-marfil-100/80 underline-offset-4 hover:text-marfil-100 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marfil-100"
            >
              {enlace.texto}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteShell({
  children,
  espacioBarraInferior = false,
}: {
  children: ReactNode;
  /** Reserva al final, en el móvil, el alto de una barra fija inferior (p. ej. BarraCompra). */
  espacioBarraInferior?: boolean;
}) {
  return (
    <div
      className={cn(
        "min-h-screen",
        espacioBarraInferior && "pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0",
      )}
    >
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}
