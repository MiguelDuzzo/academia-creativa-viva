import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { SiteShell } from "@/components/site/SiteLayout";
import { RequireAuth } from "@/components/site/AuthGuard";
import { Boton, MensajeError } from "@/components/sistema";
import { useAuth } from "@/lib/auth";
import { confirmarCompra } from "@/lib/pagos.functions";

export const Route = createFileRoute("/compra/exito")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>): { session_id?: string } => {
    const id = search["session_id"];
    return typeof id === "string" && /^cs_[A-Za-z0-9_]{10,200}$/.test(id) ? { session_id: id } : {};
  },
  head: () => ({
    meta: [
      { title: "Confirmando tu compra — Academia Creativa" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => (
    <SiteShell>
      <section className="container-ed py-16 md:py-24">
        <div className="mx-auto max-w-xl">
          <RequireAuth tituloError="No hemos podido confirmar tu compra">
            <Confirmacion />
          </RequireAuth>
        </div>
      </section>
    </SiteShell>
  ),
});

type Estado =
  | { tipo: "confirmando" }
  | { tipo: "activa"; slug: string; titulo: string }
  | { tipo: "error"; mensaje: string };

const INTENTOS = 5;
const ESPERA_MS = 2000;

function Confirmacion() {
  const { session_id: sessionId } = Route.useSearch();
  const { session } = useAuth();
  const token = session?.access_token;
  const [estado, setEstado] = useState<Estado>({ tipo: "confirmando" });

  const confirmar = useCallback(async () => {
    if (!sessionId || !token) {
      setEstado({
        tipo: "error",
        mensaje: "Falta la referencia del pago. Vuelve a la ficha del curso.",
      });
      return;
    }
    setEstado({ tipo: "confirmando" });
    // Stripe puede tardar unos segundos en marcar el pago como cobrado: se reintenta.
    for (let i = 0; i < INTENTOS; i++) {
      try {
        const r = await confirmarCompra({
          data: { sessionId },
          headers: { Authorization: `Bearer ${token}` },
        });
        if (r.estado === "activa") {
          setEstado({ tipo: "activa", slug: r.slug, titulo: r.titulo });
          return;
        }
      } catch {
        setEstado({
          tipo: "error",
          mensaje:
            "No hemos podido confirmar el pago. Si se ha cobrado, el acceso se activará en unos minutos.",
        });
        return;
      }
      await new Promise((ok) => setTimeout(ok, ESPERA_MS));
    }
    setEstado({
      tipo: "error",
      mensaje:
        "El pago todavía no está confirmado. Si se ha cobrado, el acceso se activará en unos minutos.",
    });
  }, [sessionId, token]);

  useEffect(() => {
    void confirmar();
  }, [confirmar]);

  if (estado.tipo === "confirmando") {
    return (
      <div role="status" className="flex items-center gap-3 texto-lead">
        <Loader2 className="h-6 w-6 motion-safe:animate-spin" aria-hidden="true" />
        Confirmando tu pago…
      </div>
    );
  }

  if (estado.tipo === "error") {
    return (
      <MensajeError
        titulo="Aún no podemos activar tu curso"
        descripcion={estado.mensaje}
        onReintentar={() => void confirmar()}
      />
    );
  }

  return (
    <div className="space-y-6 rounded-tarjeta border-2 border-tinta-900 bg-superficie p-6 md:p-8">
      <p className="rotulo flex items-center gap-2 text-lavanda-700">
        <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Pago confirmado
      </p>
      <h1 className="texto-h2">Ya tienes acceso a {estado.titulo}</h1>
      <p className="texto-cuerpo text-texto-suave">
        Te hemos enviado un email con la confirmación y el enlace al curso.
      </p>
      <div className="flex flex-wrap gap-3">
        <Boton asChild>
          <Link to="/alumno/leccion" search={{ curso: estado.slug }}>
            Empezar el curso
          </Link>
        </Boton>
        <Boton asChild variante="secundario">
          <Link to="/alumno">Ir a mi panel</Link>
        </Boton>
      </div>
    </div>
  );
}
