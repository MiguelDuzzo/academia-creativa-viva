// Funciones de servidor del alumno: bienvenida y último acceso a un curso.
// Este archivo llega al bundle del cliente: lo que usa claves se importa dentro de los handlers.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Envía la bienvenida si el alumno todavía no la ha recibido. Es seguro llamarla en cada sesión. */
export const enviarBienvenida = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { avisarBienvenida } = await import("@/lib/emails.server");
    return { estado: await avisarBienvenida(context.userId) };
  });

const esquemaSlug = z.object({ slug: z.string().regex(/^[a-z0-9-]{1,80}$/) });

/**
 * Guarda que el alumno ha abierto una lección del curso (`enrollments.last_accessed_at`).
 * Si no hay matrícula real (cursos de demo), no hace nada.
 */
export const registrarAcceso = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((datos: unknown) => esquemaSlug.parse(datos))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: curso } = await supabaseAdmin
      .from("courses")
      .select("id")
      .eq("slug", data.slug)
      .maybeSingle();
    if (!curso) return { registrado: false };

    const { data: filas, error } = await supabaseAdmin
      .from("enrollments")
      .update({ last_accessed_at: new Date().toISOString() })
      .eq("user_id", context.userId)
      .eq("course_id", curso.id)
      .select("id");
    if (error) throw new Error("No se ha podido registrar el acceso.");
    return { registrado: (filas?.length ?? 0) > 0 };
  });
