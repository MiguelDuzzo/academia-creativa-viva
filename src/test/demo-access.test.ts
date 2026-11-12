import { describe, expect, it } from "vitest";
import { loginSchema, registroSchema, validarOrigenAcceso } from "@/lib/demo-access";

const registro = { nombre: "Alumna Demo", email: "alumna@ejemplo.es", password: "inventada123", confirmacion: "inventada123", condiciones: true };

describe("Authentication form validation", () => {
  it("requires login fields", () => {
    const result = loginSchema.safeParse({ email: "", password: "" });
    expect(result.success).toBe(false);
    if (!result.success) expect(new Set(result.error.issues.map((issue) => issue.path[0]))).toEqual(new Set(["email", "password"]));
  });
  it("rejects malformed emails", () => {
    expect(loginSchema.safeParse({ email: "email-invalido", password: "ejemplo" }).success).toBe(false);
    expect(registroSchema.safeParse({ ...registro, email: "email-invalido" }).success).toBe(false);
  });
  it("requires a nonblank registration name", () => {
    expect(registroSchema.safeParse({ ...registro, nombre: "  " }).success).toBe(false);
  });
  it("requires matching passwords", () => {
    const result = registroSchema.safeParse({ ...registro, confirmacion: "otra-inventada" });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues.some((issue) => issue.path[0] === "confirmacion")).toBe(true);
  });
  it("requires at least eight registration password characters", () => {
    expect(registroSchema.safeParse({ ...registro, password: "1234567", confirmacion: "1234567" }).success).toBe(false);
    expect(registroSchema.safeParse({ ...registro, password: "12345678", confirmacion: "12345678" }).success).toBe(true);
  });
  it("requires confirmation that the registration details were reviewed", () => {
    expect(registroSchema.safeParse({ ...registro, condiciones: false }).success).toBe(false);
  });
  it("accepts valid demo input for both forms", () => {
    expect(loginSchema.safeParse({ email: registro.email, password: registro.password }).success).toBe(true);
    expect(registroSchema.safeParse(registro).success).toBe(true);
  });
  it("retains known course context and ignores arbitrary origins", () => {
    expect(validarOrigenAcceso({ curso: "ilustracion-personajes" })).toEqual({ curso: "ilustracion-personajes" });
    expect(validarOrigenAcceso({ curso: "https://example.com", redirect: "https://example.com" })).toEqual({});
    expect(validarOrigenAcceso({})).toEqual({});
  });
});