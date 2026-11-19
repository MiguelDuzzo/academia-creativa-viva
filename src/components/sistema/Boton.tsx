import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

// `data-estado` fuerza un estado visual solo para la documentación (/sistema-diseno).
const botonVariantes = cva(
  [
    "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full font-sans font-semibold",
    "transition-[transform,box-shadow,background-color,color] duration-200 active:translate-y-0",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foco",
    "data-[estado=foco]:outline-2 data-[estado=foco]:outline-offset-2 data-[estado=foco]:outline-foco",
    "disabled:cursor-not-allowed aria-busy:cursor-wait aria-busy:translate-y-0",
    "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  ],
  {
    variants: {
      variante: {
        // La sombra desplazada es la firma exclusiva del primario.
        primario: [
          "bg-accion text-accion-texto shadow-firma",
          "hover:-translate-y-0.5 hover:shadow-firma-hover",
          "data-[estado=hover]:-translate-y-0.5 data-[estado=hover]:shadow-firma-hover",
          "disabled:translate-y-0 disabled:bg-deshabilitado disabled:text-texto-suave disabled:shadow-none",
        ],
        secundario: [
          "border-2 border-texto bg-transparent text-texto",
          "hover:bg-texto hover:text-fondo data-[estado=hover]:bg-texto data-[estado=hover]:text-fondo",
          "disabled:border-borde-control disabled:bg-transparent disabled:text-texto-suave",
        ],
        terciario: [
          "bg-transparent text-texto underline-offset-4",
          "hover:bg-tinta-100 hover:underline data-[estado=hover]:bg-tinta-100 data-[estado=hover]:underline",
          "disabled:bg-transparent disabled:text-texto-suave disabled:no-underline",
        ],
      },
      tamano: {
        md: "px-6 text-16",
        lg: "min-h-13 px-8 text-16",
        icono: "w-11 px-0",
      },
    },
    defaultVariants: { variante: "primario", tamano: "md" },
  },
);

export interface BotonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof botonVariantes> {
  /** Renderiza el hijo (p. ej. un Link) con los estilos del botón. No admite `cargando`. */
  asChild?: boolean;
  /** Muestra un indicador y bloquea el botón mientras dura una acción. */
  cargando?: boolean;
  /** Texto accesible durante la carga, p. ej. «Guardando…». */
  textoCargando?: string;
  /** Solo documentación: fuerza la apariencia de hover o foco. */
  estado?: "hover" | "foco";
}

export const Boton = React.forwardRef<HTMLButtonElement, BotonProps>(
  (
    {
      className,
      variante,
      tamano,
      asChild = false,
      cargando = false,
      textoCargando,
      estado,
      disabled,
      children,
      type,
      ...props
    },
    ref,
  ) => {
    const clases = cn(botonVariantes({ variante, tamano }), className);
    if (asChild) {
      return (
        <Slot ref={ref} className={clases} data-estado={estado} {...props}>
          {children}
        </Slot>
      );
    }
    return (
      <button
        ref={ref}
        type={type ?? "button"}
        className={clases}
        data-estado={estado}
        disabled={disabled}
        // Durante la carga conserva su color (no parece deshabilitado) pero no admite clics.
        aria-disabled={cargando || undefined}
        aria-busy={cargando || undefined}
        {...props}
        onClick={(evento) => {
          if (cargando) {
            evento.preventDefault();
            return;
          }
          props.onClick?.(evento);
        }}
      >
        {cargando ? (
          <>
            <LoaderCircle className="motion-safe:animate-spin" aria-hidden="true" />
            {textoCargando ?? children}
          </>
        ) : (
          children
        )}
      </button>
    );
  },
);
Boton.displayName = "Boton";

export { botonVariantes };
