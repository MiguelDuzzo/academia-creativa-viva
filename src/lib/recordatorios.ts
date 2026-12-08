// Detección de alumnos inactivos. Función pura: sin red ni claves, para poder probarla.

export type MatriculaActividad = {
  userId: string;
  courseId: string;
  /** Fecha de compra (ISO). Cuenta como último acceso si el alumno nunca ha entrado. */
  purchasedAt: string;
  /** Último acceso a una lección (ISO) o null si nunca ha entrado. */
  lastAccessedAt: string | null;
};

const DIA_MS = 24 * 60 * 60 * 1000;

/**
 * Devuelve las matrículas sin actividad desde hace más de `dias` días.
 * Solo se evalúan las matrículas que recibe: un curso sin matrícula nunca genera recordatorio.
 */
export function detectarInactivos<T extends MatriculaActividad>(
  matriculas: readonly T[],
  ahora: Date,
  dias = 14,
): T[] {
  const limite = ahora.getTime() - dias * DIA_MS;
  return matriculas.filter((m) => {
    const ultimo = Date.parse(m.lastAccessedAt ?? m.purchasedAt);
    return Number.isFinite(ultimo) && ultimo < limite;
  });
}
