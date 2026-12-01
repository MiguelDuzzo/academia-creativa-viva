import { useEffect, useState, type ReactNode, type Ref } from "react";
import { Link, Navigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ShieldX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Esqueleto, MensajeError } from "@/components/sistema";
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

/** Una carga que dura más que esto se da por fallida y se ofrece reintentar. */
const LIMITE_CARGA_MS = 15000;

/**
 * Carga mientras se validan sesión, perfil o matrícula: esqueletos con la forma de la pantalla
 * (los da cada ruta en `esqueleto`) en lugar de un spinner a pantalla completa. El texto solo
 * lo leen los lectores de pantalla.
 *
 * Nunca se queda cargando indefinidamente: si se pierde la conexión (evento `offline`) o la
 * carga supera LIMITE_CARGA_MS, muestra el error con «Reintentar». Es solo presentación: el
 * contenido protegido sigue sin montarse hasta que la comprobación termine.
 */
function CargandoAcceso({
  matricula = false,
  esqueleto,
  tituloError,
  reintentar,
}: {
  matricula?: boolean;
  esqueleto?: ReactNode | undefined;
  tituloError?: string | undefined;
  reintentar: () => void;
}) {
  const [fallida, setFallida] = useState(() => !navegadorConectado());
  const [intento, setIntento] = useState(0);
  useEffect(() => {
    const marcarFallida = () => setFallida(true);
    const limite = window.setTimeout(marcarFallida, LIMITE_CARGA_MS);
    window.addEventListener("offline", marcarFallida);
    return () => {
      window.clearTimeout(limite);
      window.removeEventListener("offline", marcarFallida);
    };
  }, [intento]);

  if (fallida) {
    return (
      <ErrorAcceso
        titulo={tituloError}
        mensaje={SIN_CONEXION}
        reintentar={() => {
          // Sin conexión, el error sigue a la vista en lugar de volver a una carga sin fin.
          const conectado = navegadorConectado();
          setFallida(!conectado);
          setIntento((n) => n + 1);
          if (conectado) reintentar();
        }}
      />
    );
  }
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">
        {matricula ? "Comprobando tu matrícula…" : "Comprobando tu acceso…"}
      </span>
      {esqueleto ?? (
        <SiteShell>
          <section className="container-ed space-y-6 py-12 md:py-16" aria-hidden="true">
            <Esqueleto className="h-4 w-40 rounded-full" />
            <Esqueleto className="h-10 w-3/4 max-w-xl" />
            <Esqueleto className="h-40 w-full rounded-tarjeta" />
          </section>
        </SiteShell>
      )}
    </div>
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

/** Error de carga con texto claro (sin el mensaje técnico) y «Reintentar», del sistema. */
function ErrorAcceso({
  titulo = "No hemos podido cargar esta página",
  mensaje,
  reintentar,
}: {
  titulo?: string | undefined;
  mensaje: string;
  reintentar: () => void;
}) {
  return (
    <SiteShell>
      <section className="container-ed py-12 md:py-16">
        <MensajeError
          className="mx-auto max-w-xl"
          titulo={titulo}
          descripcion={mensaje}
          onReintentar={reintentar}
        />
      </section>
    </SiteShell>
  );
}

function navegadorConectado() {
  return typeof navigator === "undefined" || navigator.onLine !== false;
}

const SIN_CONEXION =
  "Puede que se haya perdido la conexión o que el servicio no responda. Comprueba tu conexión a internet e inténtalo de nuevo.";

export function RequireAuth({ children, adminOnly = false, curso, esqueleto, tituloError }: {
  children: ReactNode;
  adminOnly?: boolean;
  curso?: string;
  /** Presentación de la carga con la forma de la pantalla protegida. */
  esqueleto?: ReactNode;
  /** Título del error de carga para esta pantalla. */
  tituloError?: string;
}) {
  const { session, perfil, cargando, cargandoPerfil, errorPerfil, refrescarPerfil } = useAuth();
  // Reintento desde una carga atascada: la sesión inicial solo se puede repetir recargando;
  // el perfil se vuelve a pedir.
  const cargaAtascada = (
    <CargandoAcceso
      esqueleto={esqueleto}
      tituloError={tituloError}
      reintentar={() => {
        if (cargando || !session) window.location.reload();
        else void refrescarPerfil().catch(() => undefined);
      }}
    />
  );

  if (cargando) return cargaAtascada;
  // `curso` solo llega desde la ruta de lección: se pide volver a ella tras el login.
  if (!session)
    return <Navigate to="/login" search={curso ? { curso, destino: "leccion" } : {}} replace />;
  const perfilActual = perfil?.id === session.user.id ? perfil : null;
  if (cargandoPerfil || (!perfilActual && !errorPerfil)) return cargaAtascada;
  if (errorPerfil || !perfilActual) {
    // Un perfil de otra cuenta nunca autoriza, aunque todavía esté en memoria.
    if (perfil && !perfilActual) return cargaAtascada;
    // El mensaje técnico de errorPerfil no se muestra: texto claro y reintento.
    return <ErrorAcceso
      titulo={tituloError}
      mensaje={errorPerfil ? SIN_CONEXION : "No hay un perfil disponible para esta cuenta."}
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

export function RequireLessonAccess({
  slug,
  children,
  esqueleto,
}: {
  slug: string;
  children: ReactNode;
  /** Presentación de la carga con la forma de la lección. */
  esqueleto?: ReactNode;
}) {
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

  if (!userId || !role || consulta.isPending)
    return (
      <CargandoAcceso
        matricula
        esqueleto={esqueleto}
        tituloError="No hemos podido cargar la lección"
        reintentar={() => {
          if (userId && role) void consulta.refetch();
          else window.location.reload();
        }}
      />
    );
  if (consulta.isError) {
    return <ErrorAcceso
      titulo="No hemos podido cargar la lección"
      mensaje={`${SIN_CONEXION} El contenido seguirá bloqueado hasta que podamos comprobar tu matrícula.`}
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
