import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { BookOpen, PlayCircle, User, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  BarraProgreso,
  Boton,
  Esqueleto,
  EstadoVacio,
  NavAlumno,
  TarjetaProgreso,
  type VistaAlumno,
} from "@/components/sistema";
import { cursos, getLecciones } from "@/data/mock";
import { progresoDe, useCompletadas, useMatriculasDemo } from "@/lib/demo-store";
import { useCursosComprados } from "@/lib/matriculas";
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
  return (
    <RequireAuth esqueleto={<EsqueletoPanel />} tituloError="No hemos podido cargar tu panel">
      <Alumno />
    </RequireAuth>
  );
}

/** Carga del panel: la forma de la navegación, el saludo y las tarjetas de cursos. */
function EsqueletoPanel() {
  return (
    <div className="min-h-screen bg-fondo" aria-hidden="true">
      <div className="border-b border-borde-suave bg-superficie">
        <div className="mx-auto flex min-h-18 max-w-7xl items-center justify-between px-4 md:px-8">
          <Esqueleto className="h-7 w-44" />
          <Esqueleto className="h-10 w-10 rounded-full" />
        </div>
      </div>
      <div className="container-ed space-y-12 py-12">
        <div className="space-y-3">
          <Esqueleto className="h-4 w-40 rounded-full" />
          <Esqueleto className="h-10 w-full max-w-xl" />
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="overflow-hidden rounded-tarjeta border border-borde-suave bg-superficie"
            >
              <Esqueleto className="aspect-[16/10] w-full rounded-none" />
              <div className="space-y-4 p-6">
                <Esqueleto className="h-6 w-24 rounded-full" />
                <Esqueleto className="h-6 w-4/5" />
                <Esqueleto className="h-2 w-full rounded-full" />
                <Esqueleto className="h-5 w-24" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

type Vista = "aprendizaje" | "cursos" | "perfil";

function Alumno() {
  const { user, perfil, cargando, cargandoPerfil, errorPerfil, refrescarPerfil, cerrarSesion } = useAuth();
  const nombre = perfil
    ? perfil.full_name.trim() || perfil.email
    : cargando || (user && cargandoPerfil) ? "Cargando perfil…" : user ? "Perfil no disponible" : "Invitado";
  const iniciales = nombre.split(/\s+/).slice(0, 2).map((parte) => parte.charAt(0)).join("").toLocaleUpperCase("es-ES");
  const matriculas = useMatriculasDemo();
  const comprados = useCursosComprados(user?.id);
  const [vista, setVista] = useState<Vista>("aprendizaje");
  const [saliendo, setSaliendo] = useState(false);
  const navigate = useNavigate();
  const completadas = useCompletadas();
  // Solo en desarrollo: /alumno?vista=vacio muestra el estado vacío (las matrículas de
  // demostración siempre empiezan con cursos). No cambia ninguna matrícula.
  const forzarVacio =
    import.meta.env.DEV && new URLSearchParams(window.location.search).get("vista") === "vacio";
  const misCursos = forzarVacio
    ? []
    : cursos
        .filter((curso) => matriculas.includes(curso.id) || comprados.includes(curso.slug))
        .map((curso) => ({ curso, progreso: progresoDe(completadas, curso) }));
  const sinCursos = misCursos.length === 0;
  const destacado = misCursos.find((c) => c.progreso < 100) ?? misCursos[0];
  const progreso = destacado?.progreso ?? 0;
  const lecciones = destacado ? getLecciones(destacado.curso) : [];
  const siguiente = lecciones.find((l) => !completadas.has(l.id)) ?? lecciones[0];
  const completados = misCursos.filter((c) => c.progreso === 100).length;
  const enProgreso = misCursos.filter((c) => c.progreso > 0 && c.progreso < 100).length;

  const menu: readonly VistaAlumno[] = [
    { id: "aprendizaje", label: "Mi aprendizaje", icono: Layers },
    { id: "cursos", label: "Mis cursos", icono: BookOpen },
    { id: "perfil", label: "Mi perfil", icono: User },
  ];
  const rol = cargando
    ? "Comprobando sesión"
    : perfil
      ? perfil.role === "admin"
        ? "Administración"
        : "Alumno"
      : user
        ? "Perfil no disponible"
        : "Vista previa sin sesión";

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
      <NavAlumno
        nombre={nombre}
        rol={rol}
        vistas={menu}
        vistaActiva={vista}
        onCambiarVista={(id) => setVista(id as Vista)}
        onCerrarSesion={() => void logout()}
        cerrandoSesion={saliendo}
      />

      <main className="container-ed space-y-12 py-12">
        {vista === "aprendizaje" && (
          <>
            <section className="animate-rise">
              <p className="eyebrow acento mb-2 text-foreground">Lunes, 26 de octubre</p>
              <h1 className="text-4xl font-light md:text-6xl break-words">Hola, <em>{nombre}</em>. Sigamos creando.</h1>
            </section>

            {/* Sin cursos no se muestran cifras a cero. */}
            <section className={cn("grid gap-4 sm:grid-cols-3", sinCursos && "hidden")}>
              {[[String(misCursos.length), "cursos adquiridos", "bg-card"], [String(enProgreso), "en progreso", "bg-lavender"], [String(completados), "completado", "bg-coral/25"]].map(([n, l, bg]) => (
                <div key={l} className={cn("rounded-3xl border p-6", bg)}>
                  <p className="font-display text-5xl">{n}</p>
                  <p className="text-sm text-muted-foreground">{l}</p>
                </div>
              ))}
            </section>

            {destacado && siguiente && <section className="grid overflow-hidden rounded-[2rem] border-2 border-tinta-900 bg-tinta-900 text-marfil-100 md:grid-cols-[1fr_1.1fr]">
              <img src={destacado.curso.imagen} alt="" className="h-56 w-full object-cover md:h-full" />
              <div className="space-y-5 p-8 md:p-10">
                <p className="eyebrow acento text-marfil-100">Continuar aprendiendo</p>
                <h2 className="text-3xl font-light">{destacado.curso.titulo}</h2>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm"><span>Progreso del curso</span><span className="font-semibold">{progreso} %</span></div>
                  <BarraProgreso valor={progreso} etiqueta={`Progreso de ${destacado.curso.titulo}`} mostrarTexto={false} sobreOscuro />
                </div>
                <p className="text-sm text-marfil-100/70">Siguiente lección: <span className="text-marfil-100">{siguiente.titulo}</span></p>
                <Button variant="coral" size="lg" asChild>
                  <Link to="/alumno/leccion" search={{ curso: destacado.curso.slug }}><PlayCircle /> Continuar lección</Link>
                </Button>
              </div>
            </section>}
          </>
        )}

        {(vista === "aprendizaje" || vista === "cursos") && sinCursos && (
          <EstadoVacio
            icono={BookOpen}
            titulo="Tu aprendizaje empieza aquí"
            descripcion="Todavía no tienes cursos. Explora el catálogo y elige por dónde empezar."
            accion={
              <Boton asChild>
                <Link to="/cursos">Explorar cursos</Link>
              </Boton>
            }
          />
        )}

        {(vista === "aprendizaje" || vista === "cursos") && !sinCursos && (
          <section>
            <h2 className="mb-6 text-3xl font-light">Mis cursos</h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {misCursos.map(({ curso, progreso: p }) => (
                <TarjetaProgreso key={curso.slug} curso={curso} progreso={p} />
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
