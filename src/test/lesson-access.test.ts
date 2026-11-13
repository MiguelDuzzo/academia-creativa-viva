import { describe, expect, it } from "vitest";
import { decidirAccesoLeccion } from "@/lib/lesson-access";

const publicado = { id: "course-identity", status: "published" };

describe("Lesson access rules", () => {
  it("allows an enrolled student to open a published course", () => {
    expect(decidirAccesoLeccion("student", publicado, true)).toBe("permitir");
  });
  it("denies a student without an enrollment even when the course is published", () => {
    expect(decidirAccesoLeccion("student", publicado, false)).toBe("denegar");
  });
  it("denies a student an enrolled draft course", () => {
    expect(decidirAccesoLeccion("student", { id: "course-draft", status: "draft" }, true)).toBe("denegar");
  });
  it("allows an administrator without an enrollment", () => {
    expect(decidirAccesoLeccion("admin", publicado, false)).toBe("permitir");
  });
  it("does not invent access for a course missing from Supabase", () => {
    expect(decidirAccesoLeccion("student", null, true)).toBe("no-encontrado");
    expect(decidirAccesoLeccion("admin", null, false)).toBe("no-encontrado");
  });
});
