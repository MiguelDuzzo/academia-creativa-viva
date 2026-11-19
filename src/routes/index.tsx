import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Clock, Hand, Laptop, Sparkles } from "lucide-react";
import { SiteShell } from "@/components/site/SiteLayout";
import { Boton, Rotulo, TarjetaCurso } from "@/components/sistema";
import { cursosPublicados } from "@/data/mock";
import hero from "@/assets/hero-estudio.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Academia Creativa — Tu próxima gran idea empieza aquí" },
      {
        name: "description",
        content:
          "Aprende diseño, ilustración y branding con cursos online prácticos, a tu ritmo y con profesionales.",
      },
      { property: "og:title", content: "Academia Creativa — Tu próxima gran idea empieza aquí" },
      {
        property: "og:description",
        content: "Cursos online de diseño, ilustración y branding para transformar tu creatividad.",
      },
    ],
  }),
  component: Index,
});

const beneficios = [
  {
    icon: Hand,
    t: "Formación práctica",
    d: "Cada lección termina en un ejercicio real para tu portfolio.",
  },
  {
    icon: Clock,
    t: "A tu ritmo",
    d: "Acceso ilimitado. Avanza cuando quieras, desde donde quieras.",
  },
  {
    icon: Sparkles,
    t: "Profesionales en activo",
    d: "Aprende de quienes diseñan, ilustran y crean marcas cada día.",
  },
  { icon: Laptop, t: "Acceso fácil", d: "Una plataforma clara, en ordenador, tableta o móvil." },
];

const cifras = [
  ["+2.400", "alumnos"],
  ["12", "cursos en la academia"],
  ["4,9/5", "valoración media*"],
] as const;

function Index() {
  return (
    <SiteShell>
      {/* Hero: único lugar del sitio con el tamaño display (64px, 40px en móvil). */}
      <section className="container-ed grid items-center gap-12 pb-16 pt-12 md:pb-24 md:pt-16 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="animate-rise space-y-8">
          <Rotulo suave>Escuela online · Diseño · Ilustración · Branding</Rotulo>
          <h1 className="texto-display">
            Tu próxima{" "}
            <em className="underline decoration-coral-500 decoration-4 underline-offset-8">
              gran idea
            </em>{" "}
            empieza aquí.
          </h1>
          <p className="texto-lead max-w-xl text-texto-suave">
            Aprende diseño, ilustración y branding con cursos creados para transformar tu
            creatividad en nuevas posibilidades.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Boton tamano="lg" asChild>
              <Link to="/cursos">
                Explorar cursos <ArrowRight aria-hidden="true" />
              </Link>
            </Boton>
            <Boton variante="secundario" tamano="lg" asChild>
              <Link to="/sobre">Conoce la academia</Link>
            </Boton>
          </div>
          <dl className="flex flex-wrap gap-x-8 gap-y-4 border-t border-borde-suave pt-6">
            {cifras.map(([n, l]) => (
              <div key={l}>
                <dt className="font-display text-32 font-light">{n}</dt>
                <dd className="text-14 text-texto-suave">{l}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="relative animate-rise" style={{ animationDelay: "120ms" }}>
          <div
            className="absolute -right-4 -top-4 h-full w-full rounded-tarjeta bg-lavanda-300"
            aria-hidden="true"
          />
          <img
            src={hero}
            alt="Mesa de estudio creativo con cuaderno, lápices y muestras de color"
            width={1280}
            height={1280}
            className="relative aspect-square w-full rounded-tarjeta border-2 border-tinta-900 object-cover"
          />
          <div className="absolute -bottom-6 -left-4 rotate-[-4deg] rounded-campo border-2 border-tinta-900 bg-coral-500 px-6 py-3">
            <p className="font-display text-20 italic text-tinta-900">“Aprende haciendo.”</p>
          </div>
        </div>
      </section>

      {/* Catálogo */}
      <section id="catalogo" className="border-y border-borde-suave bg-marfil-50/60 py-16 md:py-24">
        <div className="container-ed">
          <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="space-y-3">
              <Rotulo>Catálogo · {cursosPublicados.length} cursos de ejemplo publicados</Rotulo>
              <h2 className="texto-h2">
                Cursos para <em>mirar distinto</em>
              </h2>
            </div>
            <Boton variante="terciario" asChild className="self-start md:self-auto">
              <Link to="/cursos">
                Ver cursos de ejemplo <ArrowRight aria-hidden="true" />
              </Link>
            </Boton>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {cursosPublicados.map((c) => (
              <TarjetaCurso key={c.slug} curso={c} className="animate-rise" />
            ))}
          </div>
        </div>
      </section>

      {/* Beneficios */}
      <section className="container-ed py-16 md:py-24">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <h2 className="texto-h2">
            Una forma de aprender <em>tan cuidada</em> como lo que vas a crear.
          </h2>
          <div className="grid gap-px overflow-hidden rounded-tarjeta border border-borde-suave bg-borde-suave sm:grid-cols-2">
            {beneficios.map((b) => (
              <div key={b.t} className="group bg-fondo p-8 transition-colors hover:bg-seleccion">
                <b.icon
                  className="mb-6 h-8 w-8 text-coral-500 transition-transform group-hover:-rotate-12"
                  aria-hidden="true"
                />
                <h3 className="mb-2 font-display text-20 font-normal">{b.t}</h3>
                <p className="texto-pequeno text-texto-suave">{b.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Llamada final */}
      <section className="container-ed">
        <div className="relative overflow-hidden rounded-tarjeta bg-tinta-900 px-8 py-16 text-marfil-100 md:px-16">
          <div
            className="absolute -right-12 -top-12 h-24 w-24 rounded-full bg-coral-500 md:-right-16 md:-top-16 md:h-64 md:w-64"
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-20 right-32 hidden h-40 w-40 rounded-full bg-lavanda-300 md:block"
            aria-hidden="true"
          />
          <div className="relative max-w-2xl space-y-6">
            <h2 className="texto-h1">
              Empieza hoy tu <em>próximo proyecto</em>.
            </h2>
            <p className="texto-lead text-marfil-100/80">
              Elige un curso, abre tu cuaderno y deja que la curiosidad haga el resto.
            </p>
            {/* Sobre tinta, el contorno de foco pasa a marfil para seguir viéndose. */}
            <Boton tamano="lg" asChild className="focus-visible:outline-marfil-100">
              <Link to="/cursos/$slug" params={{ slug: "identidad-visual" }}>
                Ver curso destacado <ArrowRight aria-hidden="true" />
              </Link>
            </Boton>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
