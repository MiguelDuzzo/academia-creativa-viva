import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const tonos = {
  lavanda: "bg-lavanda-300 text-texto",
  suave: "bg-lavanda-100 text-texto",
  piedra: "bg-piedra-300 text-texto",
  tinta: "bg-texto text-fondo",
} as const;

/** Etiqueta (badge): categorías y estados. Texto siempre en tinta o marfil, 12px como mínimo. */
export function Etiqueta({
  children,
  tono = "lavanda",
  className,
}: {
  children: ReactNode;
  tono?: keyof typeof tonos;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-sans text-12 font-semibold",
        tonos[tono],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Marca de contenido de demostración: borde discontinuo y punto coral decorativo. */
export function EtiquetaDemo({
  children = "Datos ficticios",
  className,
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "rotulo inline-flex items-center gap-2 rounded-full border border-dashed border-coral-500 bg-coral-50 px-3 py-1 text-texto",
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-coral-500" aria-hidden="true" />
      {children}
    </span>
  );
}

/**
 * Rótulo en mayúsculas sobre los títulos. El texto va en tinta o piedra oscura; el coral solo
 * aparece como acento decorativo (línea o punto), para no confundirse nunca con un error.
 */
export function Rotulo({
  children,
  acento = "linea",
  suave = false,
  className,
}: {
  children: ReactNode;
  acento?: "linea" | "punto";
  suave?: boolean;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "rotulo flex items-center gap-3",
        suave ? "text-texto-suave" : "text-texto",
        className,
      )}
    >
      {acento === "linea" ? (
        <span className="h-0.5 w-6 shrink-0 rounded-full bg-coral-500" aria-hidden="true" />
      ) : (
        <span className="h-2 w-2 shrink-0 rounded-full bg-coral-500" aria-hidden="true" />
      )}
      {children}
    </p>
  );
}
