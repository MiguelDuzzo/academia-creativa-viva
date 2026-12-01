import { useEffect, useId, useRef } from "react";
import { Check } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { BarraProgreso } from "./BarraProgreso";

export interface LeccionTemario {
  id: string;
  titulo: string;
  completada: boolean;
}

export interface ModuloTemario {
  titulo: string;
  lecciones: LeccionTemario[];
}

/** Círculo de estado: relleno lavanda si está completada; invertido sobre la fila actual. */
function claseIndicador(completada: boolean, esActual: boolean) {
  const base = "flex h-5 w-5 shrink-0 items-center justify-center rounded-full";
  if (completada) {
    return cn(base, esActual ? "bg-tinta-900 text-lavanda-300" : "bg-lavanda-300 text-tinta-900");
  }
  return cn(base, "border-2", esActual ? "border-tinta-900" : "border-tinta-100");
}

/** Ancestro con desplazamiento vertical propio (la barra lateral o el Sheet), si existe. */
function contenedorDesplazable(el: HTMLElement): HTMLElement | null {
  for (let padre = el.parentElement; padre; padre = padre.parentElement) {
    if (padre === document.body || padre === document.documentElement) return null;
    const { overflowY } = getComputedStyle(padre);
    if (overflowY === "auto" || overflowY === "scroll") return padre;
  }
  return null;
}

/**
 * Centra la lección actual dentro del contenedor del temario. Solo desplaza ese contenedor
 * (scrollTo, nunca scrollIntoView, que movería también la página) y no toca el foco.
 * Suave, salvo con «reducir movimiento». Con `soloSiOculta`, no hace nada si ya se ve entera.
 */
function mostrarLeccionActual(nav: HTMLElement, soloSiOculta: boolean) {
  const actual = nav.querySelector<HTMLElement>('[aria-current="step"]');
  // Sin cajas (p. ej. la barra lateral oculta en el móvil) no hay nada que desplazar.
  if (!actual || actual.getClientRects().length === 0) return;
  const contenedor = contenedorDesplazable(nav);
  if (!contenedor) return;
  const caja = contenedor.getBoundingClientRect();
  const fila = actual.getBoundingClientRect();
  if (soloSiOculta && fila.top >= caja.top && fila.bottom <= caja.bottom) return;
  const reducir = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  contenedor.scrollTo({
    top: contenedor.scrollTop + (fila.top - caja.top) - (caja.height - fila.height) / 2,
    behavior: reducir ? "auto" : "smooth",
  });
}

/**
 * Temario de la lección sobre el panel tinta (barra lateral y Sheet móvil). De presentación:
 * recibe módulos, lección actual y estado de cada lección por props; no decide el acceso.
 * - Lección actual: fondo lavanda (seleccionado), texto tinta en negrita y aria-current.
 * - Completada: círculo lavanda con check y texto oculto «completada»; sin verde.
 * - Filas de 44px como mínimo y foco marfil visible sobre tinta.
 */
export function TemarioLeccion({
  modulos,
  actual,
  onSeleccionar,
  className,
}: {
  modulos: ModuloTemario[];
  actual: string;
  onSeleccionar: (id: string) => void;
  className?: string;
}) {
  // Barra lateral y Sheet pueden convivir en el DOM: ids únicos por instancia.
  const idBase = useId();
  // Al montarse (carga de la lección o apertura del Sheet) centra la lección actual; al
  // cambiar de lección, solo desplaza si la nueva ha quedado fuera de la vista.
  const navRef = useRef<HTMLElement>(null);
  const primeraVez = useRef(true);
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const soloSiOculta = !primeraVez.current;
    primeraVez.current = false;
    // Un fotograma de espera: el Sheet ya tiene su tamaño definitivo.
    const fotograma = requestAnimationFrame(() => mostrarLeccionActual(nav, soloSiOculta));
    return () => cancelAnimationFrame(fotograma);
  }, [actual]);
  return (
    <nav ref={navRef} aria-label="Temario del curso" className={cn("space-y-6", className)}>
      {modulos.map((modulo, i) => {
        const idModulo = `${idBase}-modulo-${i}`;
        return (
          <div key={modulo.titulo}>
            <p id={idModulo} className="rotulo mb-2 px-3 text-tinta-100">
              {modulo.titulo}
            </p>
            <ul aria-labelledby={idModulo} className="space-y-1">
              {modulo.lecciones.map((leccion) => {
                const esActual = leccion.id === actual;
                return (
                  <li key={leccion.id}>
                    <button
                      type="button"
                      aria-current={esActual ? "step" : undefined}
                      onClick={() => onSeleccionar(leccion.id)}
                      className={cn(
                        "flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-campo px-3 py-2 text-left font-sans text-14 transition-colors",
                        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marfil-100",
                        esActual
                          ? "bg-lavanda-300 font-semibold text-tinta-900"
                          : "font-medium text-marfil-100 hover:bg-tinta-700",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={claseIndicador(leccion.completada, esActual)}
                      >
                        {leccion.completada && <Check className="h-3 w-3" strokeWidth={3} />}
                      </span>
                      <span className="flex-1">{leccion.titulo}</span>
                      {leccion.completada && <span className="sr-only"> (completada)</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

/**
 * Temario en el móvil: Sheet lateral con el mismo panel tinta, esquinas de tarjeta (20px),
 * título en Fraunces, texto en Manrope, filas de 44px y botón de cierre de 44px.
 */
export function HojaTemario({
  abierto,
  onCambiarAbierto,
  tituloCurso,
  progreso,
  modulos,
  actual,
  onSeleccionar,
}: {
  abierto: boolean;
  onCambiarAbierto: (abierto: boolean) => void;
  tituloCurso: string;
  progreso: number;
  modulos: ModuloTemario[];
  actual: string;
  onSeleccionar: (id: string) => void;
}) {
  return (
    <Sheet open={abierto} onOpenChange={onCambiarAbierto}>
      <SheetContent
        side="left"
        className="w-80 max-w-[85vw] gap-0 overflow-y-auto rounded-r-tarjeta border-0 bg-tinta-900 p-0 text-marfil-100"
      >
        <SheetHeader className="space-y-4 px-7 pb-6 pt-6 text-left">
          {/* 24px, el tamaño H3; text-2xl sustituye al text-lg de SheetTitle. */}
          <SheetTitle className="font-display text-2xl font-normal text-marfil-100">
            Temario
          </SheetTitle>
          <SheetDescription className="font-sans text-14 text-tinta-100">
            {tituloCurso}
          </SheetDescription>
          <BarraProgreso valor={progreso} etiqueta={`Progreso de ${tituloCurso}`} sobreOscuro />
        </SheetHeader>
        <TemarioLeccion
          modulos={modulos}
          actual={actual}
          onSeleccionar={onSeleccionar}
          className="px-4 pb-8"
        />
      </SheetContent>
    </Sheet>
  );
}
