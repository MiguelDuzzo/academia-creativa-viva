// Solo servidor: Stripe y escritura de matrículas con la service role.
// No importar desde componentes; cargar con `await import("@/lib/pagos.server")`.
import Stripe from "stripe";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

let _stripe: Stripe | undefined;

export function getStripe(): Stripe {
  const clave = process.env["STRIPE_SECRET_KEY"];
  if (!clave) throw new Error("Falta la variable de entorno STRIPE_SECRET_KEY.");
  _stripe ??= new Stripe(clave);
  return _stripe;
}

/** URL pública de la app en este entorno, sin barra final. */
export function appUrl(): string {
  const url = process.env["APP_URL"];
  if (!url) throw new Error("Falta la variable de entorno APP_URL.");
  return url.replace(/\/+$/, "");
}

export type ResultadoCompra =
  | { estado: "registrada" | "ya-existia"; userId: string; courseId: string }
  | { estado: "no-pagada" };

/**
 * Registra la matrícula de una sesión de Checkout pagada.
 * Es idempotente: la llaman el webhook y la página de éxito, en cualquier orden y
 * tantas veces como haga falta. La restricción única (user_id, course_id) evita
 * duplicados; solo la primera llamada devuelve «registrada».
 */
export async function registrarCompra(
  session: Stripe.Checkout.Session,
  alRegistrar?: (datos: { userId: string; courseId: string }) => Promise<void>,
): Promise<ResultadoCompra> {
  if (session.payment_status !== "paid") return { estado: "no-pagada" };

  const userId = session.metadata?.["user_id"];
  const courseId = session.metadata?.["course_id"];
  if (!userId || !courseId) {
    throw new Error(`La sesión ${session.id} no tiene user_id o course_id en metadata.`);
  }

  const { data, error } = await supabaseAdmin
    .from("enrollments")
    .upsert(
      { user_id: userId, course_id: courseId, stripe_session_id: session.id },
      { onConflict: "user_id,course_id", ignoreDuplicates: true },
    )
    .select("id");

  if (error) throw new Error(`No se ha podido registrar la matrícula: ${error.message}`);

  const nueva = (data?.length ?? 0) > 0;
  if (nueva && alRegistrar) {
    // Un fallo del email no debe deshacer ni bloquear el acceso al curso.
    await alRegistrar({ userId, courseId }).catch((e: unknown) =>
      console.error("[pagos] La matrícula se ha registrado, pero falló el aviso:", e),
    );
  }
  return { estado: nueva ? "registrada" : "ya-existia", userId, courseId };
}
