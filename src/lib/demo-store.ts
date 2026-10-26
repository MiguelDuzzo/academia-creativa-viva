import { useSyncExternalStore } from "react";
import { temario } from "@/data/mock";

// Estado local de demostración (en memoria). Sin persistencia ni backend.
export const leccionesTotales = temario.flatMap((m, mi) =>
  m.lecciones.map((titulo, li) => ({ id: `${mi}-${li}`, titulo, modulo: mi })),
);

let completadas = new Set<string>(leccionesTotales.slice(0, 9).map((l) => l.id));
const listeners = new Set<() => void>();
let snapshot = completadas;

export function toggleLeccion(id: string) {
  const next = new Set(completadas);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  completadas = next;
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
    () => snapshot,
  );
}

export const progresoDe = (set: Set<string>) =>
  Math.round((set.size / leccionesTotales.length) * 100);
