import type { ReactNode } from "react";
import { AlertCircle, RotateCcw, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Boton } from "./Boton";

/** Bloque de carga en piedra. Decorativo: el contenedor anuncia la carga a lectores de pantalla. */
export function Esqueleto({ className }: { className?: string }) {
  return (
    <div
      className={cn("rounded-campo bg-esqueleto motion-safe:animate-pulse", className)}
      aria-hidden="true"
    />
  );
}

/** Esqueleto con la forma de una tarjeta de curso. */
export function EsqueletoTarjeta({
  etiqueta = "Cargando cursos…",
  className,
}: {
  etiqueta?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      className={cn(
        "overflow-hidden rounded-tarjeta border border-borde-suave bg-superficie",
        className,
      )}
    >
      <span className="sr-only">{etiqueta}</span>
      <Esqueleto className="aspect-[4/3] w-full rounded-none" />
      <div className="space-y-3 p-6">
        <Esqueleto className="h-6 w-24 rounded-full" />
        <Esqueleto className="h-6 w-4/5" />
        <Esqueleto className="h-4 w-full" />
        <Esqueleto className="h-4 w-2/3" />
        <Esqueleto className="mt-4 h-2 w-full rounded-full" />
      </div>
    </div>
  );
}

/** Estado vacío: explica qué falta y ofrece el siguiente paso. */
export function EstadoVacio({
  icono: Icono,
  titulo,
  descripcion,
  accion,
  className,
}: {
  icono: LucideIcon;
  titulo: string;
  descripcion: string;
  accion?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-4 rounded-tarjeta border border-dashed border-borde-control bg-superficie px-6 py-12 text-center",
        className,
      )}
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-lavanda-100 text-texto">
        <Icono className="h-6 w-6" aria-hidden="true" />
      </span>
      <h3 className="texto-h3">{titulo}</h3>
      <p className="texto-cuerpo max-w-md text-texto-suave">{descripcion}</p>
      {accion && <div className="mt-2">{accion}</div>}
    </div>
  );
}

/**
 * Mensaje de error: coral oscuro siempre acompañado de icono y texto, nunca solo color.
 * `role="alert"` lo anuncia en cuanto aparece.
 */
export function MensajeError({
  titulo,
  descripcion,
  onReintentar,
  className,
}: {
  titulo: string;
  descripcion: string;
  onReintentar?: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex gap-4 rounded-tarjeta border border-error bg-error-fondo p-5 text-texto md:p-6",
        className,
      )}
    >
      <AlertCircle className="mt-0.5 h-6 w-6 shrink-0 text-error" aria-hidden="true" />
      <div className="min-w-0 space-y-2">
        <p className="font-sans text-16 font-bold text-error">{titulo}</p>
        <p className="texto-pequeno">{descripcion}</p>
        {onReintentar && (
          <Boton variante="secundario" className="mt-2" onClick={onReintentar}>
            <RotateCcw aria-hidden="true" /> Reintentar
          </Boton>
        )}
      </div>
    </div>
  );
}
