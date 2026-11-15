import { Link, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "./Brand";
import { useAuth } from "@/lib/auth";
import { destinoPorRol } from "@/lib/auth-helpers";

const nav = [
  { to: "/", label: "Inicio" },
  { to: "/cursos", label: "Cursos" },
  { to: "/sobre", label: "Sobre la academia" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { session, perfil, cargando, cargandoPerfil, errorPerfil } = useAuth();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const slug = pathname.startsWith("/cursos/") ? pathname.split("/")[2] : undefined;
  const accesoSearch = slug ? { curso: slug } : {};
  const perfilActual = session && perfil?.id === session.user.id ? perfil : null;
  const destino = perfilActual ? destinoPorRol(perfilActual.role) : "/alumno";
  const cargandoCuenta = cargando || cargandoPerfil || Boolean(session && !perfilActual && !errorPerfil);
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
      <div className="container-ed flex h-18 items-center justify-between py-4">
        <Logo />
        <nav className="hidden items-center gap-8 md:flex" aria-label="Principal">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              className="relative text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-foreground data-[status=active]:after:absolute data-[status=active]:after:-bottom-1.5 data-[status=active]:after:left-0 data-[status=active]:after:h-0.5 data-[status=active]:after:w-full data-[status=active]:after:bg-coral"
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {cargandoCuenta ? <Button variant="ghost" disabled>Cargando cuenta…</Button> : <Button variant="ghost" asChild>
            {session ? <Link to={destino}>Mi panel</Link> : <Link to="/login" search={accesoSearch}>Iniciar sesión</Link>}
          </Button>}
          <Button asChild>
            <Link to="/cursos">Explorar cursos</Link>
          </Button>
        </div>
        <button className="rounded-full p-2 md:hidden" onClick={() => setOpen(!open)} aria-label={open ? "Cerrar menú" : "Abrir menú"} aria-expanded={open}>
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
      {open && (
        <div className="container-ed animate-rise flex flex-col gap-1 pb-6 md:hidden">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="font-display border-b py-3 text-2xl">
              {n.label}
            </Link>
          ))}
          <div className="mt-4 grid grid-cols-2 gap-2">
            {cargandoCuenta ? <Button variant="outline" disabled>Cargando…</Button> : <Button variant="outline" asChild>
              {session ? <Link to={destino} onClick={() => setOpen(false)}>Mi panel</Link> : <Link to="/login" search={accesoSearch} onClick={() => setOpen(false)}>Iniciar sesión</Link>}
            </Button>}
            <Button asChild><Link to="/cursos">Explorar</Link></Button>
          </div>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-primary text-primary-foreground">
      <div className="container-ed grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo light />
          <p className="max-w-xs text-sm text-primary-foreground/70">
            Academia online de diseño, ilustración y branding. Hecha en España, para gente creativa de cualquier lugar.
          </p>
        </div>
        <FooterCol title="Aprender" links={[{ to: "/cursos", l: "Todos los cursos" }, { to: "/sobre", l: "Metodología" }]} />
        <FooterCol title="Academia" links={[{ to: "/sobre", l: "Sobre nosotras" }, { to: "/alumno", l: "Área de alumno (demo)" }]} />
        <FooterCol title="Equipo" links={[{ to: "/admin", l: "Panel de gestión (demo)" }]} />
      </div>
      <div className="border-t border-primary-foreground/15">
        <div className="container-ed flex flex-col gap-2 py-6 text-xs text-primary-foreground/60 md:flex-row md:justify-between">
          <span>© 2026 Academia Creativa · Prototipo visual, identidad conceptual no aprobada.</span>
          <span>Acceso con cuenta · Cursos, compras y progreso en demostración.</span>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { to: "/cursos" | "/sobre" | "/alumno" | "/admin"; l: string }[] }) {
  return (
    <div className="space-y-3">
      <p className="eyebrow text-coral">{title}</p>
      <ul className="space-y-2 text-sm">
        {links.map((x) => (
          <li key={x.l}>
            <Link to={x.to} className="text-primary-foreground/80 hover:text-primary-foreground hover:underline underline-offset-4">
              {x.l}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}
