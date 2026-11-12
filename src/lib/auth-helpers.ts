export type OperacionAuth = "login" | "registro" | "logout";

export class PerfilNoDisponibleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PerfilNoDisponibleError";
  }
}

// Solo el rol persistido como administrador abre el panel de gestión.
export function destinoPorRol(role: string): "/admin" | "/alumno" {
  return role === "admin" ? "/admin" : "/alumno";
}

export function esEmailRegistrado(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const candidate = error as { code?: unknown; message?: unknown };
  const code = typeof candidate.code === "string" ? candidate.code : "";
  const message = typeof candidate.message === "string" ? candidate.message.toLowerCase() : "";
  return code === "user_already_exists" || message.includes("already registered") || message.includes("already exists");
}

export function mensajeErrorAuth(error: unknown, operacion: OperacionAuth): string {
  if (error instanceof PerfilNoDisponibleError) return error.message;
  if (esEmailRegistrado(error)) return "Este email ya tiene una cuenta. Inicia sesión o utiliza otro email.";

  const candidate = error && typeof error === "object"
    ? error as { code?: unknown; message?: unknown; status?: unknown }
    : {};
  const code = typeof candidate.code === "string" ? candidate.code : "";
  const message = typeof candidate.message === "string" ? candidate.message.toLowerCase() : "";

  if (code === "invalid_credentials" || message.includes("invalid login credentials")) {
    return "El email o la contraseña no son correctos.";
  }
  if (code === "email_not_confirmed" || message.includes("email not confirmed")) {
    return "Debes confirmar tu correo antes de iniciar sesión. Revisa tu bandeja de entrada.";
  }
  if (code === "weak_password" || message.includes("password") && message.includes("weak")) {
    return "La contraseña no cumple los requisitos de seguridad. Utiliza al menos 8 caracteres.";
  }
  if (code.includes("rate_limit") || candidate.status === 429) {
    return "Se han realizado demasiados intentos. Espera unos minutos antes de volver a intentarlo.";
  }
  if (
    error instanceof TypeError ||
    code === "auth_retryable_fetch_error" ||
    message.includes("failed to fetch") ||
    message.includes("network") ||
    message.includes("fetch error")
  ) {
    return "No se ha podido conectar. Comprueba tu conexión e inténtalo de nuevo.";
  }

  if (operacion === "logout") return "No se ha podido cerrar la sesión. Inténtalo de nuevo.";
  if (operacion === "registro") return "No se ha podido crear la cuenta. Revisa los datos e inténtalo de nuevo.";
  return "No se ha podido iniciar sesión. Inténtalo de nuevo.";
}
