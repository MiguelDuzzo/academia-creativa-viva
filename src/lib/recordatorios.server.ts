// Solo servidor: recordatorios de actividad. Lo usa la ruta /api/recordatorios.
import { timingSafeEqual } from "node:crypto";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { enviarEmail } from "@/lib/emails.server";
import { emailRecordatorio } from "@/lib/emails-plantillas";
import { appUrl } from "@/lib/pagos.server";
import { detectarInactivos, type MatriculaActividad } from "@/lib/recordatorios";

/** Comprueba la cabecera `Authorization: Bearer <CRON_SECRET>` sin filtrar el secreto por tiempos. */
export function autorizado(cabecera: string | null): boolean {
  const secreto = process.env["CRON_SECRET"];
  if (!secreto || !cabecera?.startsWith("Bearer ")) return false;
  const recibido = Buffer.from(cabecera.slice("Bearer ".length));
  const esperado = Buffer.from(secreto);
  return recibido.length === esperado.length && timingSafeEqual(recibido, esperado);
}

type Inactivo = MatriculaActividad & {
  email: string;
  nombre: string;
  slug: string;
  curso: string;
};

/** Matrículas de cursos publicados sin actividad en los últimos `dias` días. */
export async function buscarInactivos(ahora: Date, dias = 14): Promise<Inactivo[]> {
  const { data, error } = await supabaseAdmin
    .from("enrollments")
    .select(
      "user_id, course_id, purchased_at, last_accessed_at, profiles(email, full_name), courses(slug, title, status)",
    );
  if (error) throw new Error(`No se han podido leer las matrículas: ${error.message}`);

  const matriculas = (data ?? []).flatMap((fila) => {
    if (!fila.profiles || !fila.courses || fila.courses.status !== "published") return [];
    return [
      {
        userId: fila.user_id,
        courseId: fila.course_id,
        purchasedAt: fila.purchased_at,
        lastAccessedAt: fila.last_accessed_at,
        email: fila.profiles.email,
        nombre: fila.profiles.full_name,
        slug: fila.courses.slug,
        curso: fila.courses.title,
      },
    ];
  });
  return detectarInactivos(matriculas, ahora, dias);
}

/** Envía un recordatorio por matrícula inactiva. Un fallo no detiene los demás envíos. */
export async function enviarRecordatorios(inactivos: readonly Inactivo[]) {
  const base = appUrl();
  const resultados = await Promise.allSettled(
    inactivos.map((m) =>
      enviarEmail(
        m.email,
        emailRecordatorio(m.nombre, m.curso, `${base}/alumno/leccion?curso=${m.slug}`),
      ),
    ),
  );
  return resultados.map((r, i) => ({
    courseId: inactivos[i]!.courseId,
    userId: inactivos[i]!.userId,
    enviado: r.status === "fulfilled",
    ...(r.status === "rejected"
      ? { error: String(r.reason instanceof Error ? r.reason.message : r.reason) }
      : {}),
  }));
}
