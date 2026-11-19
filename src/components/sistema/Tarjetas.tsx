import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { formatEuro } from "@/data/mock";
import { cn } from "@/lib/utils";
import { BarraProgreso } from "./BarraProgreso";
import { Etiqueta } from "./Etiqueta";

// Un único radio de 20px para todas las tarjetas; borde decorativo claro.
const claseTarjeta =
  "flex flex-col overflow-hidden rounded-tarjeta border border-borde-suave bg-superficie text-texto";

interface DatosCurso {
  slug: string;
  titulo: string;
  categoria: string;
  imagen: string;
}

/** Tarjeta del catálogo. Toda la tarjeta es un enlace a la ficha del curso. */
export function TarjetaCurso({
  curso,
  className,
}: {
  curso: DatosCurso & { descripcion: string; precio: number };
  className?: string;
}) {
  return (
    <Link
      to="/cursos/$slug"
      params={{ slug: curso.slug }}
      className={cn(
        claseTarjeta,
        "group transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-soft",
        "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foco",
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-esqueleto">
        <img
          src={curso.imagen}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <Etiqueta className="absolute left-4 top-4">{curso.categoria}</Etiqueta>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <h3 className="font-display text-20 font-normal">{curso.titulo}</h3>
        <p className="texto-pequeno text-texto-suave">{curso.descripcion}</p>
        <div className="mt-auto flex items-center justify-between border-t border-borde-suave pt-4">
          <span className="font-sans text-20 font-bold">{formatEuro(curso.precio)}</span>
          <span className="inline-flex items-center gap-1 font-sans text-14 font-semibold">
            Ver curso
            <ArrowUpRight
              className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </Link>
  );
}

/** Tarjeta de un curso en progreso (panel de alumno), con barra lavanda. */
export function TarjetaProgreso({
  curso,
  progreso,
  className,
}: {
  curso: DatosCurso;
  progreso: number;
  className?: string;
}) {
  const completado = progreso >= 100;
  return (
    <article className={cn(claseTarjeta, className)}>
      <img
        src={curso.imagen}
        alt=""
        loading="lazy"
        className="aspect-[16/10] w-full object-cover"
      />
      <div className="flex flex-1 flex-col gap-4 p-6">
        <Etiqueta tono="suave" className="self-start">
          {curso.categoria}
        </Etiqueta>
        <h3 className="font-display text-20 font-normal">{curso.titulo}</h3>
        <BarraProgreso
          valor={progreso}
          etiqueta={`Progreso de ${curso.titulo}`}
          className="mt-auto"
        />
        <Link
          to="/alumno/leccion"
          search={{ curso: curso.slug }}
          className={cn(
            "inline-flex min-h-11 items-center gap-1 self-start rounded-full font-sans text-14 font-semibold",
            "underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foco",
          )}
        >
          {completado ? "Repasar" : "Continuar"}{" "}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only"> {curso.titulo}</span>
        </Link>
      </div>
    </article>
  );
}
