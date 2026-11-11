import { useSyncExternalStore } from "react";
import { cursos, getLecciones, type Curso } from "@/data/mock";

// Matrículas ficticias: solo identificadores, sin compras ni persistencia.
const matriculasIniciales: readonly string[] = cursos
  .filter((curso) => ["identidad-visual", "ilustracion-personajes", "vectores-sin-miedo"].includes(curso.slug))
  .map((curso) => curso.id);
let matriculas = matriculasIniciales;
const listenersMatriculas = new Set<() => void>();

export function obtenerMatriculasDemo() {
  return matriculas;
}

export function matricularCursoDemo(id: string) {
  const curso = cursos.find((curso) => curso.id === id && curso.estado === "Publicado");
  if (!curso || matriculas.includes(id)) return false;
  matriculas = [...matriculas, id];
  listenersMatriculas.forEach((listener) => listener());
  return true;
}

export function useMatriculasDemo() {
  return useSyncExternalStore(
    (listener) => { listenersMatriculas.add(listener); return () => listenersMatriculas.delete(listener); },
    obtenerMatriculasDemo,
    () => matriculasIniciales,
  );
}

export function obtenerCompletadasDemo(): ReadonlySet<string> {
  return snapshot;
}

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
