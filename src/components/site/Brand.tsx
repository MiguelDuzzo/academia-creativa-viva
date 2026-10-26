import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import type { Curso } from "@/data/mock";
import { formatEuro } from "@/data/mock";
import { ArrowUpRight } from "lucide-react";

export function Logo({ className, light }: { className?: string; light?: boolean }) {
  return (
    <Link to="/" className={cn("group inline-flex items-baseline gap-1.5 leading-none", className)} aria-label="Academia Creativa, inicio">
      <span className={cn("font-display text-[1.35rem] font-semibold italic", light ? "text-primary-foreground" : "text-foreground")}>
        Academia
      </span>
      <span className={cn("font-display text-[1.35rem] font-light", light ? "text-primary-foreground" : "text-foreground")}>
        Creativa
      </span>
      <span className="inline-block h-2 w-2 translate-y-[-2px] rounded-full bg-coral transition-transform group-hover:scale-150" />
    </Link>
  );
}

export function DemoTag({ children = "Datos ficticios", className }: { children?: React.ReactNode; className?: string }) {
  return (
    <span className={cn("eyebrow inline-flex items-center gap-1.5 rounded-full border border-dashed border-coral/70 bg-coral/10 px-2.5 py-1 text-[0.62rem] text-foreground", className)}>
      <span className="h-1.5 w-1.5 rounded-full bg-coral" />
      {children}
    </span>
  );
}

const pillTone: Record<string, string> = {
  Branding: "bg-coral/20",
  Ilustración: "bg-lavender",
  Diseño: "bg-stone",
  Herramientas: "bg-primary text-primary-foreground",
};

export function Pill({ children, className }: { children: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold", pillTone[children] ?? "bg-stone", className)}>
      {children}
    </span>
  );
}

export function CourseCard({ curso, index = 0 }: { curso: Curso; index?: number }) {
  return (
    <Link
      to="/cursos/$slug"
      params={{ slug: curso.slug }}
      className="group card-ed lift flex flex-col overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring animate-rise"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-stone">
        <img src={curso.imagen} alt="" loading="lazy" width={1280} height={960} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <Pill className="absolute left-4 top-4">{curso.categoria}</Pill>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <h3 className="text-xl font-medium leading-snug">{curso.titulo}</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">{curso.descripcion}</p>
        <div className="mt-auto flex items-center justify-between border-t pt-4">
          <span className="font-display text-2xl">{formatEuro(curso.precio)}</span>
          <span className="inline-flex items-center gap-1 text-sm font-semibold">
            Ver curso
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export function ProgressBar({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-stone", className)} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-coral transition-[width] duration-700 ease-out" style={{ width: `${value}%` }} />
    </div>
  );
}
