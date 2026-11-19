import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Clock, Hand, Laptop, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteShell } from "@/components/site/SiteLayout";
import { CourseCard } from "@/components/site/Brand";
import { cursosPublicados } from "@/data/mock";
import hero from "@/assets/hero-estudio.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Academia Creativa — Tu próxima gran idea empieza aquí" },
      { name: "description", content: "Aprende diseño, ilustración y branding con cursos online prácticos, a tu ritmo y con profesionales." },
      { property: "og:title", content: "Academia Creativa — Tu próxima gran idea empieza aquí" },
      { property: "og:description", content: "Cursos online de diseño, ilustración y branding para transformar tu creatividad." },
    ],
  }),
  component: Index,
});

const beneficios = [
  { icon: Hand, t: "Formación práctica", d: "Cada lección termina en un ejercicio real para tu portfolio." },
  { icon: Clock, t: "A tu ritmo", d: "Acceso ilimitado. Avanza cuando quieras, desde donde quieras." },
  { icon: Sparkles, t: "Profesionales en activo", d: "Aprende de quienes diseñan, ilustran y crean marcas cada día." },
  { icon: Laptop, t: "Acceso fácil", d: "Una plataforma clara, en ordenador, tableta o móvil." },
];

function Index() {
  return (
    <SiteShell>
      {/* Hero */}
      <section className="container-ed grid items-center gap-12 pb-20 pt-12 md:pt-20 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="animate-rise space-y-8">
          <p className="eyebrow inline-flex items-center gap-2 text-muted-foreground">
            <span className="h-px w-8 bg-coral" /> Escuela online · Diseño · Ilustración · Branding
          </p>
          <h1 className="text-[2.9rem] font-light leading-[1.02] sm:text-6xl lg:text-[5.4rem]">
            Tu próxima <em className="font-medium text-coral">gran idea</em> empieza aquí.
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
            Aprende diseño, ilustración y branding con cursos creados para transformar tu creatividad en nuevas posibilidades.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Button variant="coral" size="lg" asChild>
              <Link to="/cursos">Explorar cursos <ArrowRight /></Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link to="/sobre">Conoce la academia</Link>
            </Button>
          </div>
          <dl className="flex gap-10 border-t pt-6">
            {[["+2.400", "alumnos"], ["12", "cursos en la academia"], ["4,9/5", "valoración media*"]].map(([n, l]) => (
              <div key={l}>
                <dt className="font-display text-3xl">{n}</dt>
                <dd className="text-xs text-muted-foreground">{l}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="relative animate-rise" style={{ animationDelay: "120ms" }}>
          <div className="absolute -right-4 -top-4 h-full w-full rounded-[2rem] bg-lavender" aria-hidden />
          <img src={hero} alt="Mesa de estudio creativo con cuaderno, lápices y muestras de color" width={1280} height={1280} className="relative aspect-square w-full rounded-[2rem] border-2 border-tinta-900 object-cover" />
          <div className="absolute -bottom-6 -left-4 rotate-[-4deg] rounded-2xl border-2 border-tinta-900 bg-coral px-5 py-3 shadow-pop">
            <p className="font-display text-lg italic">“Aprende haciendo.”</p>
          </div>
        </div>
      </section>

      {/* Catálogo */}
      <section id="catalogo" className="border-y bg-card/60 py-20">
        <div className="container-ed">
          <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow acento mb-3 text-foreground">Catálogo · {cursosPublicados.length} cursos de ejemplo publicados</p>
              <h2 className="text-4xl font-light md:text-5xl">Cursos para <em>mirar distinto</em></h2>
            </div>
            <Link to="/cursos" className="inline-flex items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline">
              Ver cursos de ejemplo <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {cursosPublicados.map((c, i) => <CourseCard key={c.slug} curso={c} index={i} />)}
          </div>
        </div>
      </section>

      {/* Beneficios */}
      <section className="container-ed py-24">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <h2 className="text-4xl font-light leading-tight md:text-5xl">
            Una forma de aprender <em className="text-coral">tan cuidada</em> como lo que vas a crear.
          </h2>
          <div className="grid gap-px overflow-hidden rounded-3xl border bg-border sm:grid-cols-2">
            {beneficios.map((b) => (
              <div key={b.t} className="group bg-background p-8 transition-colors hover:bg-lavender/40">
                <b.icon className="mb-6 h-7 w-7 text-coral transition-transform group-hover:-rotate-12" />
                <h3 className="mb-2 text-xl">{b.t}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{b.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-ed">
        <div className="relative overflow-hidden rounded-[2rem] bg-tinta-900 px-8 py-16 text-marfil-100 md:px-16">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-coral" aria-hidden />
          <div className="absolute -bottom-20 right-32 h-40 w-40 rounded-full bg-lavender" aria-hidden />
          <div className="relative max-w-2xl space-y-6">
            <h2 className="text-4xl font-light md:text-6xl">Empieza hoy tu <em>próximo proyecto</em>.</h2>
            <p className="text-marfil-100/75">Elige un curso, abre tu cuaderno y deja que la curiosidad haga el resto.</p>
            <Button variant="coral" size="lg" asChild>
              <Link to="/cursos/$slug" params={{ slug: "identidad-visual" }}>Ver curso destacado <ArrowRight /></Link>
            </Button>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
