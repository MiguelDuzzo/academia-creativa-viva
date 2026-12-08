// Solo servidor: envío de emails con Resend.
import { Resend } from "resend";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { appUrl } from "@/lib/pagos.server";
import { emailBienvenida, emailCompra, type Email } from "@/lib/emails-plantillas";

let _resend: Resend | undefined;

export async function enviarEmail(para: string, email: Email): Promise<void> {
  const clave = process.env["RESEND_API_KEY"];
  if (!clave) throw new Error("Falta la variable de entorno RESEND_API_KEY.");
  _resend ??= new Resend(clave);
  const { error } = await _resend.emails.send({
    from: process.env["EMAIL_FROM"] || "Academia Creativa <onboarding@resend.dev>",
    to: para,
    subject: email.asunto,
    html: email.html,
    text: email.texto,
  });
  if (error) throw new Error(`Resend: ${error.message}`);
}

/**
 * Email de bienvenida, una sola vez por alumno.
 * El update atómico (`welcome_sent_at is null` → `now()`) hace que, aunque lleguen dos
 * peticiones a la vez, solo una «gane» la fila y envíe el email. Si el envío falla, se
 * deja la marca a null para que se reintente en el siguiente acceso.
 */
export async function avisarBienvenida(userId: string): Promise<"enviada" | "ya-enviada"> {
  const { data, error } = await supabaseAdmin
    .from("profiles")
    .update({ welcome_sent_at: new Date().toISOString() })
    .eq("id", userId)
    .is("welcome_sent_at", null)
    .select("email, full_name");
  if (error) throw new Error(`No se ha podido marcar la bienvenida: ${error.message}`);

  const perfil = data?.[0];
  if (!perfil) return "ya-enviada";

  try {
    await enviarEmail(perfil.email, emailBienvenida(perfil.full_name, `${appUrl()}/cursos`));
    return "enviada";
  } catch (e) {
    await supabaseAdmin.from("profiles").update({ welcome_sent_at: null }).eq("id", userId);
    throw e;
  }
}

/** Email de confirmación de compra. Se llama una sola vez, al registrar la matrícula nueva. */
export async function avisarCompra({ userId, courseId }: { userId: string; courseId: string }) {
  const [{ data: perfil }, { data: curso }] = await Promise.all([
    supabaseAdmin.from("profiles").select("email, full_name").eq("id", userId).single(),
    supabaseAdmin.from("courses").select("slug, title").eq("id", courseId).single(),
  ]);
  if (!perfil || !curso) throw new Error("Faltan el perfil o el curso para el email de compra.");
  const base = appUrl();
  await enviarEmail(
    perfil.email,
    emailCompra(
      perfil.full_name,
      curso.title,
      `${base}/cursos/${curso.slug}`,
      `${base}/alumno/leccion?curso=${curso.slug}`,
    ),
  );
}
