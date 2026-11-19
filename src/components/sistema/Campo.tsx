import * as React from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

// Campos con 16px de letra (evita el zoom automático de iOS), 48px de alto, radio de 12px y
// borde piedra-500 (3:1). El error usa coral oscuro, siempre con icono y texto.
const claseControl = [
  "w-full rounded-campo border border-borde-control bg-superficie px-4 font-sans text-16 text-texto",
  "placeholder:text-texto-suave transition-[border-color,box-shadow] duration-150",
  "hover:border-texto",
  "focus-visible:border-texto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foco",
  "data-[estado=foco]:border-texto data-[estado=foco]:outline-2 data-[estado=foco]:outline-offset-2 data-[estado=foco]:outline-foco",
  "aria-invalid:border-2 aria-invalid:border-error",
  "disabled:cursor-not-allowed disabled:border-borde-suave disabled:bg-piedra-100 disabled:text-texto-suave",
].join(" ");

interface BaseCampo {
  etiqueta: string;
  ayuda?: string | undefined;
  error?: string | undefined;
  /** Solo documentación: fuerza la apariencia de foco. */
  estado?: "foco";
}

function Envoltorio({
  id,
  etiqueta,
  ayuda,
  error,
  requerido,
  children,
}: {
  id: string;
  etiqueta: string;
  ayuda?: string | undefined;
  error?: string | undefined;
  requerido?: boolean | undefined;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block font-sans text-14 font-semibold text-texto">
        {etiqueta}
        {requerido && <span className="font-normal text-texto-suave"> (obligatorio)</span>}
      </label>
      {children}
      {ayuda && !error && (
        <p id={`${id}-ayuda`} className="font-sans text-14 text-texto-suave">
          {ayuda}
        </p>
      )}
      {error && (
        <p
          id={`${id}-error`}
          className="flex items-start gap-2 font-sans text-14 font-medium text-error"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

function descritoPor(id: string, ayuda?: string, error?: string) {
  return error ? `${id}-error` : ayuda ? `${id}-ayuda` : undefined;
}

export type CampoProps = BaseCampo &
  Omit<React.InputHTMLAttributes<HTMLInputElement>, "id"> & { id?: string };

export const Campo = React.forwardRef<HTMLInputElement, CampoProps>(
  ({ etiqueta, ayuda, error, estado, id, className, required, ...props }, ref) => {
    const generado = React.useId();
    const campoId = id ?? generado;
    return (
      <Envoltorio id={campoId} etiqueta={etiqueta} ayuda={ayuda} error={error} requerido={required}>
        <input
          ref={ref}
          id={campoId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={descritoPor(campoId, ayuda, error)}
          data-estado={estado}
          className={cn(claseControl, "h-12", className)}
          {...props}
        />
      </Envoltorio>
    );
  },
);
Campo.displayName = "Campo";

export type AreaTextoProps = BaseCampo &
  Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> & { id?: string };

export const AreaTexto = React.forwardRef<HTMLTextAreaElement, AreaTextoProps>(
  ({ etiqueta, ayuda, error, estado, id, className, required, rows = 4, ...props }, ref) => {
    const generado = React.useId();
    const campoId = id ?? generado;
    return (
      <Envoltorio id={campoId} etiqueta={etiqueta} ayuda={ayuda} error={error} requerido={required}>
        <textarea
          ref={ref}
          id={campoId}
          rows={rows}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={descritoPor(campoId, ayuda, error)}
          data-estado={estado}
          className={cn(claseControl, "min-h-30 resize-y py-3 leading-relaxed", className)}
          {...props}
        />
      </Envoltorio>
    );
  },
);
AreaTexto.displayName = "AreaTexto";
