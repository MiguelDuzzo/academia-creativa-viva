import { describe, expect, it } from "vitest";
import { detectarInactivos, type MatriculaActividad } from "@/lib/recordatorios";

const AHORA = new Date("2026-12-08T12:00:00Z");
const haceDias = (dias: number) =>
  new Date(AHORA.getTime() - dias * 24 * 60 * 60 * 1000).toISOString();

const matricula = (
  courseId: string,
  lastAccessedAt: string | null,
  purchasedAt = haceDias(60),
): MatriculaActividad => ({ userId: "alumno-1", courseId, purchasedAt, lastAccessedAt });

describe("detectarInactivos", () => {
  it("no avisa a quien entró hace 13 días", () => {
    expect(detectarInactivos([matricula("c", haceDias(13))], AHORA)).toEqual([]);
  });

  it("no avisa justo a los 14 días: el aviso es para más de dos semanas", () => {
    expect(detectarInactivos([matricula("c", haceDias(14))], AHORA)).toEqual([]);
  });

  it("avisa a quien lleva 15 días sin entrar", () => {
    const m = matricula("c", haceDias(15));
    expect(detectarInactivos([m], AHORA)).toEqual([m]);
  });

  it("si nunca ha entrado, cuenta desde la compra", () => {
    const reciente = matricula("reciente", null, haceDias(3));
    const antigua = matricula("antigua", null, haceDias(20));
    expect(detectarInactivos([reciente, antigua], AHORA)).toEqual([antigua]);
  });

  it("un curso sin matrícula no genera recordatorio", () => {
    expect(detectarInactivos([], AHORA)).toEqual([]);
  });

  it("respeta otro número de días", () => {
    const m = matricula("c", haceDias(8));
    expect(detectarInactivos([m], AHORA, 7)).toEqual([m]);
    expect(detectarInactivos([m], AHORA, 10)).toEqual([]);
  });
});
