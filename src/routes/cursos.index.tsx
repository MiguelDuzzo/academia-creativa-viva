import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SiteShell } from "@/components/site/SiteLayout";
import { CourseCard } from "@/components/site/Brand";
import { cursosPublicados } from "@/data/mock";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/cursos/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Cursos — Academia Creativa" },
      { name: "description", content: "Catálogo de cursos de diseño, ilustración, branding y herramientas." },
      { property: "og:title", content: "Cursos — Academia Creativa" },
      { property: "og:description", content: "Explora cursos de diseño, ilustración, branding y herramientas." },
    ],
  }),
  component: Cursos,
});

const cats = ["Todos", "Diseño", "Ilustración", "Branding", "Herramientas"] as const;

function Cursos() {
  const [cat, setCat] = useState<(typeof cats)[number]>("Todos");
  const lista = cursosPublicados.filter((c) => cat === "Todos" || c.categoria === cat);
  return (
    <SiteShell>
      <section className="container-ed pb-10 pt-16">
        <p className="eyebrow acento mb-3 text-foreground">Catálogo · {cursosPublicados.length} cursos de ejemplo</p>
        <h1 className="max-w-3xl text-5xl font-light md:text-7xl">Elige por dónde <em>empezar</em>.</h1>
        <p className="mt-4 text-sm text-muted-foreground">La academia cuenta con 12 cursos; esta muestra incluye {cursosPublicados.length} cursos ficticios publicados.</p>
        <div className="mt-10 flex flex-wrap gap-2" role="tablist">
          {cats.map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={cat === c}
              onClick={() => setCat(c)}
              className={cn(
                "rounded-full border px-4 py-2 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                cat === c ? "border-tinta-900 bg-tinta-900 text-marfil-100" : "border-border hover:border-tinta-900",
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </section>
      <section className="container-ed grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {lista.map((c, i) => <CourseCard key={c.slug} curso={c} index={i} />)}
      </section>
    </SiteShell>
  );
}
