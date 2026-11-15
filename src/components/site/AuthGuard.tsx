import type { ReactNode, Ref } from "react";
import { Link, Navigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, LoaderCircle, ShieldX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteShell } from "@/components/site/SiteLayout";
import { useAuth } from "@/lib/auth";
import { destinoPorRol } from "@/lib/auth-helpers";
import { comprobarAccesoLeccion } from "@/lib/lesson-access";

// Panel según el rol persistido en `profiles`. Sin perfil validado de la sesión actual
// (cargando, con error o de otra cuenta) no se deduce ningún destino.
function usePanelDestino(): "/admin" | "/alumno" | null {
  const { session, perfil, cargando, cargandoPerfil, errorPerfil } = useAuth();
  if (
    cargando ||
    cargandoPerfil ||
    errorPerfil ||
    !session ||
    !perfil ||
    perfil.id !== session.user.id
  )
    return null;
  return destinoPorRol(perfil.role);
}

export function EnlacePanel({
  children,
  className,
  ref,
}: {
  children: ReactNode;
  className?: string | undefined;
  ref?: Ref<HTMLAnchorElement> | undefined;
}) {
  const destino = usePanelDestino();
  if (!destino) return null;
  return (
    <Link to={destino} ref={ref} {...(className ? { className } : {})}>
      {children}
    </Link>
  );
}

function CargandoAcceso({ matricula = false }: { matricula?: boolean }) {
  return (
    <SiteShell>
      <section className="container-ed flex min-h-[55vh] items-center justify-center py-16" role="status" aria-live="polite">
        <div className="max-w-md space-y-4 text-center">
          <LoaderCircle className="mx-auto h-8 w-8 text-coral motion-safe:animate-spin" aria-hidden="true" />
          <h1 className="text-3xl font-light">{matricula ? "Comprobando tu matrícula" : "Comprobando tu acceso"}</h1>
          <p className="text-muted-foreground">Estamos validando tu sesión y tus permisos antes de mostrar el contenido.</p>
        </div>
      </section>
    </SiteShell>
  );
}

function MensajeAcceso({
  titulo,
  descripcion,
  children,
}: {
  titulo: string;
  descripcion: string;
  children: ReactNode;
}) {
  return (
    <SiteShell>
      <section className="container-ed flex min-h-[55vh] items-center justify-center py-16">
        <div className="card-ed max-w-lg space-y-5 p-8 text-center md:p-10">
          <ShieldX className="mx-auto h-9 w-9 text-coral" aria-hidden="true" />
          <h1 className="text-3xl font-light md:text-4xl">{titulo}</h1>
          <p className="text-muted-foreground">{descripcion}</p>
          <div className="flex flex-wrap justify-center gap-3">{children}</div>
        </div>
      </section>
    </SiteShell>
  );
}

function ErrorAcceso({ mensaje, reintentar }: { mensaje: string; reintentar: () => void }) {
  return (
    <SiteShell>
      <section className="container-ed flex min-h-[55vh] items-center justify-center py-16">
        <div className="card-ed max-w-lg space-y-5 p-8 text-center md:p-10" role="alert">
          <AlertCircle className="mx-auto h-9 w-9 text-destructive" aria-hidden="true" />
          <h1 className="text-3xl font-light">No hemos podido comprobar tu acceso</h1>
          <p className="text-muted-foreground">{mensaje}</p>
          <Button variant="outline" onClick={reintentar}>Reintentar</Button>
        </div>
      </section>
    </SiteShell>
  );
}

export function RequireAuth({ children, adminOnly = false, curso }: {
  children: ReactNode;
  adminOnly?: boolean;
  curso?: string;
}) {
  const { session, perfil, cargando, cargandoPerfil, errorPerfil, refrescarPerfil } = useAuth();

  if (cargando) return <CargandoAcceso />;
  // `curso` solo llega desde la ruta de lección: se pide volver a ella tras el login.
  if (!session)
    return <Navigate to="/login" search={curso ? { curso, destino: "leccion" } : {}} replace />;
  const perfilActual = perfil?.id === session.user.id ? perfil : null;
  if (cargandoPerfil || (!perfilActual && !errorPerfil)) return <CargandoAcceso />;
  if (errorPerfil || !perfilActual) {
    // Un perfil de otra cuenta nunca autoriza, aunque todavía esté en memoria.
    if (perfil && !perfilActual) return <CargandoAcceso />;
    return <ErrorAcceso
      mensaje={errorPerfil ?? "No hay un perfil disponible para esta cuenta."}
      reintentar={() => void refrescarPerfil().catch(() => undefined)}
    />;
  }
  if (adminOnly && perfilActual.role !== "admin") {
    return <MensajeAcceso
      titulo="Acceso restringido"
      descripcion="El panel de gestión está reservado a la administración de la academia."
    >
      <Button variant="coral" asChild><Link to="/alumno">Ir a mi aprendizaje</Link></Button>
    </MensajeAcceso>;
  }
  return children;
}

export function RequireLessonAccess({ slug, children }: { slug: string; children: ReactNode }) {
  const { user, perfil } = useAuth();
  const userId = user?.id;
  const role = userId && perfil && perfil.id === userId ? perfil.role : undefined;
  const consulta = useQuery({
    queryKey: ["acceso-leccion", userId, role, slug],
    queryFn: () => {
      if (!userId || !role) throw new Error("No hay una sesión y un perfil válidos.");
      return comprobarAccesoLeccion(userId, role, slug);
    },
    enabled: Boolean(userId && role),
    retry: false,
  });

  if (!userId || !role || consulta.isPending) return <CargandoAcceso matricula />;
  if (consulta.isError) {
    return <ErrorAcceso
      mensaje="No se ha podido verificar la matrícula. El contenido permanecerá bloqueado hasta completar la comprobación."
      reintentar={() => void consulta.refetch()}
    />;
  }
  if (consulta.data === "no-encontrado") {
    return <MensajeAcceso
      titulo="Curso no disponible"
      descripcion="No hemos encontrado este curso o no está disponible para tu cuenta."
    >
      <Button variant="coral" asChild><Link to="/cursos">Explorar cursos</Link></Button>
      <Button variant="outline" asChild><EnlacePanel>Volver al panel</EnlacePanel></Button>
    </MensajeAcceso>;
  }
  if (consulta.data !== "permitir") {
    return <MensajeAcceso
      titulo="Acceso restringido"
      descripcion="Necesitas una matrícula activa en este curso para acceder a sus lecciones."
    >
      <Button variant="coral" asChild><Link to="/cursos">Explorar cursos</Link></Button>
      <Button variant="outline" asChild><EnlacePanel>Volver al panel</EnlacePanel></Button>
    </MensajeAcceso>;
  }
  return children;
}
