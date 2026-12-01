import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check } from "lucide-react";
import { SiteShell } from "@/components/site/SiteLayout";
import { Rotulo, TarjetaCurso } from "@/components/sistema";
import { cursosPublicados } from "@/data/mock";
import { cn } from "@/lib/utils";
import { categoriasCatalogo, textoResultado } from "@/lib/catalogo";

export const Route = createFileRoute("/cursos/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Cursos — Academia Creativa" },
      {
        name: "description",
        content: "Catálogo de cursos de diseño, ilustración, branding y herramientas.",
      },
      { property: "og:title", content: "Cursos — Academia Creativa" },
      {
        property: "og:description",
        content: "Explora cursos de diseño, ilustración, branding y herramientas.",
      },
    ],
  }),
  component: Cursos,
});

const cats = categoriasCatalogo;

function Cursos() {
  const [cat, setCat] = useState<(typeof cats)[number]>("Todos");
  const lista = cursosPublicados.filter((c) => cat === "Todos" || c.categoria === cat);
  return (
    <SiteShell>
      <section className="container-ed pb-8 pt-12 md:pt-16">
        <div className="space-y-4">
          <Rotulo>Catálogo</Rotulo>
          <h1 className="texto-h1 max-w-3xl">
            Elige por dónde <em>empezar</em>.
          </h1>
          <p className="texto-pequeno text-texto-suave">
            La academia cuenta con 12 cursos; esta muestra incluye {cursosPublicados.length} cursos
            ficticios publicados.
          </p>
        </div>
        {/* Filtros: botones de alternancia. El activo se distingue por relleno tinta y un
            check, no solo por color; los inactivos llevan borde de control (3:1). */}
        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filtrar por categoría">
          {cats.map((c) => {
            const activo = cat === c;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={activo}
                onClick={() => setCat(c)}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 font-sans text-14 font-semibold transition-colors",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foco",
                  activo
                    ? "border-tinta-900 bg-tinta-900 text-marfil-100"
                    : "border-borde-control bg-superficie text-texto hover:border-texto hover:bg-tinta-100",
                )}
              >
                {activo && <Check className="h-4 w-4" aria-hidden="true" />}
                {c}
              </button>
            );
          })}
        </div>
        {/* Contador vivo: se anuncia a lectores de pantalla al cambiar de filtro. */}
        <p className="texto-pequeno mt-4 text-texto-suave" aria-live="polite">
          {textoResultado(lista.length, cat)}
        </p>
      </section>
      <section className="container-ed grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {lista.map((c) => (
          <TarjetaCurso key={c.slug} curso={c} className="animate-rise" />
        ))}
      </section>
    </SiteShell>
  );
}
