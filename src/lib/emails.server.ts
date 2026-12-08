// Solo servidor: envío de emails con Resend.
import { Resend } from "resend";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { appUrl } from "@/lib/pagos.server";
import { emailCompra, type Email } from "@/lib/emails-plantillas";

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
