import { CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Progreso en lavanda: relleno lavanda-700 sobre pista lavanda-100 (contraste 5,6:1).
 * Al 100 % muestra «Completado» en lavanda oscura con icono, sin usar verde.
 */
export function BarraProgreso({
  valor,
  etiqueta = "Progreso del curso",
  mostrarTexto = true,
  sobreOscuro = false,
  className,
}: {
  valor: number;
  etiqueta?: string;
  mostrarTexto?: boolean;
  /** Sobre paneles tinta: el texto pasa a tinta-100 y «Completado» a lavanda-300. */
  sobreOscuro?: boolean;
  className?: string;
}) {
  const porcentaje = Math.min(100, Math.max(0, Math.round(valor)));
  const completado = porcentaje === 100;
  return (
    <div className={cn("space-y-2", className)}>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-progreso-pista"
        role="progressbar"
        aria-label={etiqueta}
        aria-valuenow={porcentaje}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-progreso transition-[width] duration-700 ease-out"
          style={{ width: `${porcentaje}%` }}
        />
      </div>
      {mostrarTexto &&
        (completado ? (
          <p
            className={cn(
              "inline-flex items-center gap-1.5 font-sans text-14 font-semibold",
              sobreOscuro ? "text-lavanda-300" : "text-progreso",
            )}
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Completado
          </p>
        ) : (
          <p
            className={cn("font-sans text-14", sobreOscuro ? "text-tinta-100" : "text-texto-suave")}
          >
            {porcentaje} % completado
          </p>
        ))}
    </div>
  );
}
