import { useSyncExternalStore } from "react";
import { cursos, getLecciones, type Curso } from "@/data/mock";

// Estado de demostración en memoria. Cada lección pertenece a un único curso.
const semillas: Record<string, number> = {
  "identidad-visual": 9,
  "ilustracion-personajes": Number.POSITIVE_INFINITY,
  "vectores-sin-miedo": 2,
};
const inicial = new Set(cursos.flatMap((curso) => getLecciones(curso)
  .slice(0, semillas[curso.slug] ?? 0).map((l) => l.id)));
const idsValidos = new Set(cursos.flatMap(getLecciones).map((l) => l.id));
let snapshot = inicial;
const listeners = new Set<() => void>();

export function toggleLeccion(id: string) {
  if (!idsValidos.has(id)) return;
  const next = new Set(snapshot);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  snapshot = next;
  listeners.forEach((l) => l());
}

export function useCompletadas() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => snapshot,
    () => inicial,
  );
}

export function progresoDe(set: ReadonlySet<string>, curso: Curso) {
  const lecciones = getLecciones(curso);
  if (lecciones.length === 0) return 0;
  const hechas = lecciones.filter((l) => set.has(l.id)).length;
  return Math.ceil((hechas / lecciones.length) * 100);
}
