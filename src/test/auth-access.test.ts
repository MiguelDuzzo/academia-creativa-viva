import { describe, expect, it } from "vitest";
import { destinoPorRol, esEmailRegistrado, mensajeErrorAuth } from "@/lib/auth-helpers";

 describe("Authentication access rules", () => {
  it("sends only the persisted admin role to administration", () => {
    expect(destinoPorRol("admin")).toBe("/admin");
  });
  it("sends students and unknown roles to the student panel", () => {
    expect(destinoPorRol("student")).toBe("/alumno");
    expect(destinoPorRol("superuser")).toBe("/alumno");
  });
  it("reports incorrect credentials without revealing which field failed", () => {
    expect(mensajeErrorAuth({ code: "invalid_credentials" }, "login")).toBe("El email o la contraseña no son correctos.");
  });
  it("asks for email confirmation before login", () => {
    expect(mensajeErrorAuth({ code: "email_not_confirmed" }, "login")).toContain("confirmar tu correo");
  });
  it("recognises an already registered email", () => {
    const error = { code: "user_already_exists", message: "User already registered" };
    expect(esEmailRegistrado(error)).toBe(true);
    expect(mensajeErrorAuth(error, "registro")).toContain("ya tiene una cuenta");
  });
  it("explains a network failure", () => {
    expect(mensajeErrorAuth(new TypeError("Failed to fetch"), "login")).toContain("Comprueba tu conexión");
  });
  it("does not announce a successful logout when Supabase fails", () => {
    expect(mensajeErrorAuth({ message: "unexpected error" }, "logout")).toBe("No se ha podido cerrar la sesión. Inténtalo de nuevo.");
  });
});
