import { useSyncExternalStore } from "react";
import { z } from "zod";
import { getCurso } from "@/data/mock";

const email = z.string().trim().min(1, "Introduce tu email.").email("Introduce un email válido.").max(255, "El email es demasiado largo.");
export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Introduce una contraseña de ejemplo.").max(128, "Utiliza como máximo 128 caracteres."),
});
export const registroSchema = loginSchema.extend({
  nombre: z.string().trim().min(1, "Introduce tu nombre.").max(80, "Utiliza como máximo 80 caracteres."),
  password: z.string().min(8, "Utiliza al menos 8 caracteres.").max(128, "Utiliza como máximo 128 caracteres."),
  confirmacion: z.string().min(1, "Confirma la contraseña.").max(128, "Utiliza como máximo 128 caracteres."),
  condiciones: z.boolean().refine((value) => value, "Marca la aceptación ilustrativa para continuar."),
}).refine((value) => value.password === value.confirmacion, {
  message: "Las contraseñas no coinciden.", path: ["confirmacion"],
});

export function validarOrigenAcceso(search: Record<string, unknown>): { curso?: string } {
  const slug = search["curso"];
  return typeof slug === "string" && getCurso(slug) ? { curso: slug } : {};
}

// Solo un nombre de interfaz. No es una sesión ni una cuenta; no se persiste.
let nombreDemo: string | null = null;
const listeners = new Set<() => void>();
export function establecerNombreDemo(nombre: string | null) {
  nombreDemo = nombre?.trim().slice(0, 80) || null;
  listeners.forEach((listener) => listener());
}
export function obtenerNombreDemo() {
  return nombreDemo;
}
export function iniciarAccesoDemo(nombre?: string) {
  establecerNombreDemo(nombre ?? "Alumno de prueba");
}
export function cerrarAccesoDemo() {
  establecerNombreDemo(null);
}
export function useNombreDemo() {
  return useSyncExternalStore(
    (listener) => { listeners.add(listener); return () => listeners.delete(listener); },
    () => nombreDemo,
    () => null,
  );
}