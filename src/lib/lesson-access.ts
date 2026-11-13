import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type DecisionLeccion = "permitir" | "denegar" | "no-encontrado";
type CursoAcceso = Pick<Tables<"courses">, "id" | "status">;

export function decidirAccesoLeccion(
  role: string,
  curso: CursoAcceso | null,
  matriculado: boolean,
): DecisionLeccion {
  if (!curso) return "no-encontrado";
  if (role === "admin") return "permitir";
  if (curso.status !== "published" || !matriculado) return "denegar";
  return "permitir";
}

export async function comprobarAccesoLeccion(
  userId: string,
  role: string,
  slug: string,
): Promise<DecisionLeccion> {
  const { data: curso, error: errorCurso } = await supabase
    .from("courses")
    .select("id, status")
    .eq("slug", slug)
    .maybeSingle();

  if (errorCurso) throw new Error("No se ha podido comprobar el curso.");
  if (!curso || role === "admin") return decidirAccesoLeccion(role, curso, false);
  if (curso.status !== "published") return "denegar";

  const { data: matricula, error: errorMatricula } = await supabase
    .from("enrollments")
    .select("id")
    .eq("user_id", userId)
    .eq("course_id", curso.id)
    .maybeSingle();

  if (errorMatricula) throw new Error("No se ha podido comprobar la matrícula.");
  return decidirAccesoLeccion(role, curso, Boolean(matricula));
}
