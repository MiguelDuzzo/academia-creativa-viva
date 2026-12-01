import { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { Boton } from "./Boton";

/**
 * Barra de compra fija para el móvil (por debajo de md). De presentación: quien la usa decide
 * cuándo es `visible` (en la ficha, cuando la tarjeta de compra original no se ve).
 * - Precio en Fraunces y «Comprar curso» como botón primario.
 * - Respeta el área segura inferior (env(safe-area-inset-bottom)).
 * - Oculta: fuera de la pantalla, invisible e inerte (no recibe foco ni la leen).
 * - `fija={false}` la muestra en su sitio, solo para documentarla en /sistema-diseno.
 */
export const BarraCompra = forwardRef<
  HTMLDivElement,
  {
    precio: string;
    visible: boolean;
    onComprar: () => void;
    fija?: boolean;
    className?: string;
  }
>(({ precio, visible, onComprar, fija = true, className }, ref) => (
  <div
    ref={ref}
    inert={!visible}
    className={cn(
      "border-t border-borde-suave bg-fondo/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md",
      fija &&
        "fixed inset-x-0 bottom-0 z-30 transition-[translate,visibility] duration-300 md:hidden",
      visible ? "visible translate-y-0" : "invisible translate-y-full",
      className,
    )}
  >
    <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
      <div>
        <p className="font-display text-24 font-normal leading-none">{precio}</p>
        <p className="rotulo mt-1 text-texto-suave">Precio ficticio</p>
      </div>
      <Boton onClick={onComprar}>Comprar curso</Boton>
    </div>
  </div>
));
BarraCompra.displayName = "BarraCompra";
