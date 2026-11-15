import { z } from "zod";
import { getCurso } from "@/data/mock";

const email = z.string().trim().min(1, "Introduce tu email.").email("Introduce un email válido.").max(255, "El email es demasiado largo.");
export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Introduce tu contraseña.").max(128, "Utiliza como máximo 128 caracteres."),
});
export const registroSchema = loginSchema.extend({
  nombre: z.string().trim().min(1, "Introduce tu nombre.").max(80, "Utiliza como máximo 80 caracteres."),
  password: z.string().min(8, "Utiliza al menos 8 caracteres.").max(128, "Utiliza como máximo 128 caracteres."),
  confirmacion: z.string().min(1, "Confirma la contraseña.").max(128, "Utiliza como máximo 128 caracteres."),
  condiciones: z.boolean().refine((value) => value, "Confirma que has revisado los datos para continuar."),
}).refine((value) => value.password === value.confirmacion, {
  message: "Las contraseñas no coinciden.", path: ["confirmacion"],
});

export function validarOrigenAcceso(search: Record<string, unknown>): { curso?: string } {
  const slug = search["curso"];
  return typeof slug === "string" && getCurso(slug) ? { curso: slug } : {};
}

// Único destino admitido tras el login: la lección del curso validado. Nunca es una URL
// ni una ruta libre, y no concede permisos: los guards vuelven a comprobar rol y matrícula.
export type DestinoLogin = "leccion";

export function validarAccesoLogin(search: Record<string, unknown>): {
  curso?: string;
  destino?: DestinoLogin;
} {
  const origen = validarOrigenAcceso(search);
  return origen.curso && search["destino"] === "leccion"
    ? { ...origen, destino: "leccion" }
    : origen;
}
