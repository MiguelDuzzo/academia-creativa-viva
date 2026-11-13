import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowRight, BookOpen, CheckCircle2, LogOut, PlayCircle, User, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo, DemoTag, Pill, ProgressBar } from "@/components/site/Brand";
import { cursos, getLecciones } from "@/data/mock";
import { progresoDe, useCompletadas, useMatriculasDemo } from "@/lib/demo-store";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { mensajeErrorAuth } from "@/lib/auth-helpers";
import { RequireAuth } from "@/components/site/AuthGuard";

export const Route = createFileRoute("/alumno/")({
  ssr: false,
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Mi aprendizaje — Academia Creativa (demo)" },
      { name: "description", content: "Panel de alumno de demostración: progreso, cursos y lecciones." },
      { property: "og:title", content: "Mi aprendizaje — Academia Creativa" },
      { property: "og:description", content: "Panel de alumno de demostración." },
    ],
  }),
  component: AlumnoRoute,
});

function AlumnoRoute() {
  return <RequireAuth><Alumno /></RequireAuth>;
}

type Vista = "aprendizaje" | "cursos" | "perfil";

function Alumno() {
  const { user, perfil, cargando, cargandoPerfil, errorPerfil, refrescarPerfil, cerrarSesion } = useAuth();
  const nombre = perfil
    ? perfil.full_name.trim() || perfil.email
    : cargando || (user && cargandoPerfil) ? "Cargando perfil…" : user ? "Perfil no disponible" : "Invitado";
  const iniciales = nombre.split(/\s+/).slice(0, 2).map((parte) => parte.charAt(0)).join("").toLocaleUpperCase("es-ES");
  const matriculas = useMatriculasDemo();
  const [vista, setVista] = useState<Vista>("aprendizaje");
  const [saliendo, setSaliendo] = useState(false);
  const navigate = useNavigate();
  const completadas = useCompletadas();
  const misCursos = cursos.filter((curso) => matriculas.includes(curso.id))
    .map((curso) => ({ curso, progreso: progresoDe(completadas, curso) }));
  const destacado = misCursos.find((c) => c.progreso < 100) ?? misCursos[0];
  const progreso = destacado?.progreso ?? 0;
  const lecciones = destacado ? getLecciones(destacado.curso) : [];
  const siguiente = lecciones.find((l) => !completadas.has(l.id)) ?? lecciones[0];
  const completados = misCursos.filter((c) => c.progreso === 100).length;
  const enProgreso = misCursos.filter((c) => c.progreso > 0 && c.progreso < 100).length;

  const menu = [
    { id: "aprendizaje" as const, label: "Mi aprendizaje", icon: Layers },
    { id: "cursos" as const, label: "Mis cursos", icon: BookOpen },
    { id: "perfil" as const, label: "Mi perfil", icon: User },
  ];

  const logout = async () => {
    if (saliendo) return;
    setSaliendo(true);
    try {
      await cerrarSesion();
      toast.success("Sesión cerrada", { description: "Has salido de tu cuenta." });
      await navigate({ to: "/login", replace: true });
    } catch (error) {
      toast.error(mensajeErrorAuth(error, "logout"));
      setSaliendo(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container-ed flex flex-wrap items-center justify-between gap-4 py-4">
          <div className="flex items-center gap-3"><Logo /><DemoTag>Área de alumno</DemoTag></div>
          <div className="flex items-center gap-3">
            <div className="hidden max-w-xs text-right sm:block"><p className="break-words text-sm font-semibold">{nombre}</p><p className="text-xs text-muted-foreground">{cargando ? "Comprobando sesión" : perfil ? (perfil.role === "admin" ? "Administración" : "Alumno") : user ? "Perfil no disponible" : "Vista previa sin sesión"}</p></div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lavender font-display italic">{iniciales}</div>
          </div>
        </div>
        <nav className="container-ed flex gap-1 overflow-x-auto pb-0" aria-label="Área de alumno">
          {menu.map((m) => (
            <button key={m.id} onClick={() => setVista(m.id)} className={cn("inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", vista === m.id ? "border-coral text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}>
              <m.icon className="h-4 w-4" /> {m.label}
            </button>
          ))}
          <Button variant="ghost" onClick={logout} disabled={saliendo} className="ml-auto h-auto shrink-0 px-4 py-3 text-sm text-muted-foreground hover:text-destructive">
            <LogOut className="h-4 w-4" /> {saliendo ? "Cerrando sesión…" : "Cerrar sesión"}
          </Button>
        </nav>
      </header>

      <main className="container-ed space-y-12 py-12">
        {vista === "aprendizaje" && (
          <>
            <section className="animate-rise">
              <p className="eyebrow mb-2 text-coral">Lunes, 26 de octubre</p>
              <h1 className="text-4xl font-light md:text-6xl break-words">Hola, <em>{nombre}</em>. Sigamos creando.</h1>
            </section>

            <section className="grid gap-4 sm:grid-cols-3">
              {[[String(misCursos.length), "cursos adquiridos", "bg-card"], [String(enProgreso), "en progreso", "bg-lavender"], [String(completados), "completado", "bg-coral/25"]].map(([n, l, bg]) => (
                <div key={l} className={cn("rounded-3xl border p-6", bg)}>
                  <p className="font-display text-5xl">{n}</p>
                  <p className="text-sm text-muted-foreground">{l}</p>
                </div>
              ))}
            </section>

            {destacado && siguiente && <section className="grid overflow-hidden rounded-[2rem] border-2 border-primary bg-primary text-primary-foreground md:grid-cols-[1fr_1.1fr]">
              <img src={destacado.curso.imagen} alt="" className="h-56 w-full object-cover md:h-full" />
              <div className="space-y-5 p-8 md:p-10">
                <p className="eyebrow text-coral">Continuar aprendiendo</p>
                <h2 className="text-3xl font-light">{destacado.curso.titulo}</h2>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm"><span>Progreso del curso</span><span className="font-semibold">{progreso} %</span></div>
                  <ProgressBar value={progreso} className="bg-primary-foreground/15" />
                </div>
                <p className="text-sm text-primary-foreground/70">Siguiente lección: <span className="text-primary-foreground">{siguiente.titulo}</span></p>
                <Button variant="coral" size="lg" asChild>
                  <Link to="/alumno/leccion" search={{ curso: destacado.curso.slug }}><PlayCircle /> Continuar lección</Link>
                </Button>
              </div>
            </section>}
          </>
        )}

        {(vista === "aprendizaje" || vista === "cursos") && (
          <section>
            <h2 className="mb-6 text-3xl font-light">Mis cursos</h2>
            <div className="grid gap-6 md:grid-cols-3">
              {misCursos.map(({ curso, progreso: p }) => (
                <article key={curso.slug} className="card-ed lift overflow-hidden">
                  <img src={curso.imagen} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover" />
                  <div className="space-y-4 p-6">
                    <Pill>{curso.categoria}</Pill>
                    <h3 className="text-lg leading-snug">{curso.titulo}</h3>
                    <ProgressBar value={p} />
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{p === 100 ? <span className="inline-flex items-center gap-1 text-success"><CheckCircle2 className="h-4 w-4" /> Completado</span> : `${p} % completado`}</span>
                      <Link to="/alumno/leccion" search={{ curso: curso.slug }} className="inline-flex items-center gap-1 font-semibold hover:underline">{p === 100 ? "Repasar" : "Continuar"} <ArrowRight className="h-4 w-4" /></Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {vista === "perfil" && (
          <section className="card-ed max-w-2xl space-y-6 p-8">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-lavender font-display text-2xl italic">{iniciales}</div>
              <div className="min-w-0"><h1 className="break-words text-3xl">{nombre}</h1><p className="text-sm text-muted-foreground">{perfil ? "Perfil de tu cuenta" : user ? "No se ha podido cargar el perfil" : "Vista previa sin sesión"}</p></div>
            </div>
            <dl className="grid gap-4 sm:grid-cols-2 text-sm">
              <div><dt className="text-muted-foreground">Email</dt><dd className="break-words">{perfil?.email ?? (user ? "No disponible" : "Sin sesión iniciada")}</dd></div>
              <div><dt className="text-muted-foreground">Rol</dt><dd>{perfil ? (perfil.role === "admin" ? "Administración" : "Alumno") : "No disponible"}</dd></div>
            </dl>
            {errorPerfil && <div role="alert" className="space-y-3 text-sm text-destructive"><p>{errorPerfil}</p><Button variant="outline" size="sm" onClick={() => void refrescarPerfil().catch(() => undefined)}>Reintentar</Button></div>}
            {!user && !cargando && <Button variant="coral" asChild><Link to="/login">Iniciar sesión</Link></Button>}
            <Button variant="outline" onClick={() => toast.success("Perfil guardado (simulado)")}>Guardar cambios</Button>
          </section>
        )}
      </main>
    </div>
  );
}
