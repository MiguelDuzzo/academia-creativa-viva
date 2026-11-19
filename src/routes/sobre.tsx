import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { SiteShell } from "@/components/site/SiteLayout";
import ilustracion from "@/assets/curso-ilustracion.jpg";

export const Route = createFileRoute("/sobre")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Sobre la academia — Academia Creativa" },
      { name: "description", content: "Una academia online española de diseño, ilustración y branding con más de 2.400 alumnos." },
      { property: "og:title", content: "Sobre la academia — Academia Creativa" },
      { property: "og:description", content: "Quiénes somos y cómo enseñamos en Academia Creativa." },
    ],
  }),
  component: Sobre,
});

function Sobre() {
  return (
    <SiteShell>
      <section className="container-ed grid gap-12 pt-16 lg:grid-cols-2 lg:items-center">
        <div className="space-y-6">
          <p className="eyebrow acento text-foreground">Sobre la academia</p>
          <h1 className="text-5xl font-light leading-tight md:text-6xl">Un estudio pequeño con <em>una comunidad grande</em>.</h1>
          <p className="text-lg leading-relaxed text-muted-foreground">
            Academia Creativa nace en España para acercar el oficio del diseño a quien quiere crear con criterio. Hoy somos 12 cursos y más de 2.400 alumnos.
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div className="card-ed p-5"><p className="font-display text-xl">Laura</p><p className="text-sm text-muted-foreground">Fundadora y dirección académica</p></div>
            <div className="card-ed p-5"><p className="font-display text-xl">Sara</p><p className="text-sm text-muted-foreground">Soporte y comunidad</p></div>
          </div>
          <Button variant="coral" size="lg" asChild><Link to="/cursos">Ver cursos</Link></Button>
        </div>
        <img src={ilustracion} alt="Ilustración de una mano pintando un personaje" width={1280} height={960} className="rounded-[2rem] border-2 border-tinta-900" />
      </section>
    </SiteShell>
  );
}
