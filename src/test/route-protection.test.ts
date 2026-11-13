import { describe, expect, it } from "vitest";
import { Route as AlumnoRoute } from "@/routes/alumno.index";
import { Route as LeccionRoute } from "@/routes/alumno.leccion";
import { Route as AdminRoute } from "@/routes/admin";

describe("Protected route rendering", () => {
  it.each([
    ["student dashboard", AlumnoRoute],
    ["lesson", LeccionRoute],
    ["administration", AdminRoute],
  ])("disables SSR for the %s before authentication", (_name, route) => {
    expect(route.options.ssr).toBe(false);
  });
  it("does not deliver lesson content through an SSR loader", () => {
    expect(LeccionRoute.options.loader).toBeUndefined();
  });
});
