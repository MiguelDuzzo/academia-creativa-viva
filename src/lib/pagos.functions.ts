// Funciones de servidor del pago. Este archivo llega al bundle del cliente:
// todo lo que use claves se importa de forma dinámica dentro de los handlers.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const esquemaSlug = z.object({ slug: z.string().regex(/^[a-z0-9-]{1,80}$/) });

export type RespuestaCheckout =
  { tipo: "redirigir"; url: string } | { tipo: "ya-matriculado"; slug: string };

/** Crea una sesión de Stripe Checkout para el curso. El precio sale de Supabase, nunca del cliente. */
export const crearCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((datos: unknown) => esquemaSlug.parse(datos))
  .handler(async ({ data, context }): Promise<RespuestaCheckout> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { getStripe, appUrl } = await import("@/lib/pagos.server");

    const { data: curso, error } = await supabaseAdmin
      .from("courses")
      .select("id, slug, title, price, status")
      .eq("slug", data.slug)
      .maybeSingle();
    if (error) throw new Error("No se ha podido cargar el curso.");
    if (!curso || curso.status !== "published") {
      throw new Error("Este curso no está disponible para la compra.");
    }

    // La administración ya ve todos los cursos: nunca se le crea un pago.
    const { data: perfil, error: errorPerfil } = await supabaseAdmin
      .from("profiles")
      .select("role")
      .eq("id", context.userId)
      .maybeSingle();
    if (errorPerfil) throw new Error("No se ha podido comprobar tu cuenta.");
    if (perfil?.role === "admin") return { tipo: "ya-matriculado", slug: curso.slug };

    const { data: matricula } = await supabaseAdmin
      .from("enrollments")
      .select("id")
      .eq("user_id", context.userId)
      .eq("course_id", curso.id)
      .maybeSingle();
    if (matricula) return { tipo: "ya-matriculado", slug: curso.slug };

    const email = typeof context.claims.email === "string" ? context.claims.email : undefined;
    const base = appUrl();
    const sesion = await getStripe().checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: Math.round(Number(curso.price) * 100),
            product_data: { name: curso.title },
          },
        },
      ],
      ...(email ? { customer_email: email } : {}),
      client_reference_id: context.userId,
      metadata: { user_id: context.userId, course_id: curso.id, slug: curso.slug },
      success_url: `${base}/compra/exito?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/cursos/${curso.slug}?pago=cancelado`,
    });
    if (!sesion.url) throw new Error("Stripe no ha devuelto la URL de pago.");
    return { tipo: "redirigir", url: sesion.url };
  });

const esquemaSesion = z.object({ sessionId: z.string().regex(/^cs_[A-Za-z0-9_]{10,200}$/) });

export type RespuestaConfirmacion =
  { estado: "activa"; slug: string; titulo: string } | { estado: "pendiente" };

/**
 * Segunda vía hacia la matrícula (la primera es el webhook): la página de éxito
 * consulta la sesión en Stripe y, si está pagada, registra la compra al momento.
 * Así el acceso no depende de cuándo llegue el webhook.
 */
export const confirmarCompra = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((datos: unknown) => esquemaSesion.parse(datos))
  .handler(async ({ data, context }): Promise<RespuestaConfirmacion> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { getStripe, registrarCompra } = await import("@/lib/pagos.server");
    const { avisarCompra } = await import("@/lib/emails.server");

    const sesion = await getStripe().checkout.sessions.retrieve(data.sessionId);
    if (sesion.metadata?.["user_id"] !== context.userId) {
      throw new Error("Esta compra no pertenece a tu cuenta.");
    }

    const resultado = await registrarCompra(sesion, avisarCompra);
    if (resultado.estado === "no-pagada") return { estado: "pendiente" };

    const { data: curso } = await supabaseAdmin
      .from("courses")
      .select("slug, title")
      .eq("id", resultado.courseId)
      .single();
    return { estado: "activa", slug: curso?.slug ?? "", titulo: curso?.title ?? "" };
  });
