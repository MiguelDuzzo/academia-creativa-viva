import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

/**
 * Slugs de los cursos comprados de verdad (filas de `enrollments` del propio alumno).
 * Solo muestra cursos en el panel: el acceso a las lecciones lo sigue decidiendo
 * `comprobarAccesoLeccion`.
 */
export function useCursosComprados(userId: string | undefined): readonly string[] {
  const [slugs, setSlugs] = useState<readonly string[]>([]);

  useEffect(() => {
    if (!userId) {
      setSlugs([]);
      return;
    }
    let activo = true;
    void supabase
      .from("enrollments")
      .select("courses(slug)")
      .eq("user_id", userId)
      .then(({ data }) => {
        if (!activo || !data) return;
        setSlugs(data.flatMap((fila) => (fila.courses?.slug ? [fila.courses.slug] : [])));
      });
    return () => {
      activo = false;
    };
  }, [userId]);

  return slugs;
}
