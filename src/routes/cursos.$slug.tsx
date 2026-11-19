import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { matricularCursoDemo } from "@/lib/demo-store";
import { BarChart3, Check, Clock, PlayCircle, ShieldCheck, Infinity as InfinityIcon, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { SiteShell } from "@/components/site/SiteLayout";
import { CourseCard, DemoTag, Pill } from "@/components/site/Brand";
import { faqs, formatEuro, getCurso, getRelacionados } from "@/data/mock";

export const Route = createFileRoute("/cursos/$slug")({
  loader: ({ params }) => {
    const curso = getCurso(params.slug);
    if (!curso) throw notFound();
    return { curso };
  },
  head: ({ loaderData }) => {
    const t = loaderData ? `${loaderData.curso.titulo} — Academia Creativa` : "Curso — Academia Creativa";
    const d = loaderData?.curso.descripcion ?? "Ficha del curso";
    return { meta: [{ title: t }, { name: "description", content: d }, { property: "og:title", content: t }, { property: "og:description", content: d }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] };
  },
  component: Detalle,
});

function Detalle() {
  const { curso } = Route.useLoaderData();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const relacionados = getRelacionados(curso.slug);

  const confirmarMatricula = () => {
    const nueva = matricularCursoDemo(curso.id);
    setOpen(false);
    toast.success(nueva ? "Matrícula de demostración confirmada" : "Este curso ya está en tu panel", {
      description: `${curso.titulo}. No se ha realizado ningún pago.`,
    });
    navigate({ to: "/alumno" });
  };

  return (
    <SiteShell>
      <div className="container-ed pt-8">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem><BreadcrumbLink asChild><Link to="/">Inicio</Link></BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbLink asChild><Link to="/cursos">Cursos</Link></BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbPage>{curso.categoria}</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <section className="container-ed grid gap-10 pt-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-12">
          <header className="animate-rise space-y-5">
            <Pill>{curso.categoria}</Pill>
            <h1 className="text-4xl font-light leading-[1.05] md:text-6xl">{curso.titulo}</h1>
            <p className="max-w-2xl text-lg text-muted-foreground">{curso.descripcion}</p>
          </header>

          <figure className="relative overflow-hidden rounded-[2rem] border-2 border-tinta-900">
            <img src={curso.imagen} alt={`Portada ilustrada del curso ${curso.titulo}`} width={1280} height={960} className="aspect-[16/10] w-full object-cover" />
            <figcaption className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-background/90 px-4 py-2 text-sm font-semibold backdrop-blur">
              <PlayCircle className="h-4 w-4 text-coral" /> Tráiler del curso · 1:42
            </figcaption>
          </figure>

          <div className="grid grid-cols-3 gap-4">
            {[[BarChart3, "Nivel", curso.nivel], [Clock, "Duración", curso.duracion.split(" · ")[0]], [PlayCircle, "Lecciones", String(curso.lecciones)]].map(([Icon, l, v]) => {
              const I = Icon as typeof Clock;
              return (
                <div key={l as string} className="card-ed p-4 md:p-6">
                  <I className="mb-3 h-5 w-5 text-coral" />
                  <p className="text-xs text-muted-foreground">{l as string}</p>
                  <p className="font-display text-lg md:text-xl">{v as string}</p>
                </div>
              );
            })}
          </div>

          <section>
            <h2 className="mb-6 text-3xl font-light">Qué aprenderás</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {curso.objetivos.map((a) => (
                <li key={a} className="flex gap-3 rounded-2xl bg-lavender/50 p-4 text-sm">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-coral" /> {a}
                </li>
              ))}
            </ul>
          </section>

          <section className="card-ed flex flex-col gap-6 p-6 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-coral font-display text-3xl italic">{curso.docente.iniciales}</div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-2xl">{curso.docente.nombre}</h3>
                <DemoTag>Docente de ejemplo</DemoTag>
              </div>
              <p className="text-sm text-muted-foreground">{curso.docente.bio}</p>
            </div>
          </section>

          <section>
            <h2 className="mb-6 text-3xl font-light">Temario</h2>
            <Accordion type="single" collapsible defaultValue="m0" className="card-ed px-6">
              {curso.modulos.map((m, i) => (
                <AccordionItem key={m.modulo} value={`m${i}`}>
                  <AccordionTrigger className="font-display text-lg hover:no-underline">{m.modulo}</AccordionTrigger>
                  <AccordionContent>
                    <ol className="space-y-2">
                      {m.lecciones.map((l, j) => (
                        <li key={l} className="flex items-center justify-between rounded-xl px-3 py-2 text-sm hover:bg-muted">
                          <span><span className="mr-3 text-muted-foreground">{i + 1}.{j + 1}</span>{l}</span>
                          <span className="text-xs text-muted-foreground">{8 + ((i + j) % 4) * 4} min</span>
                        </li>
                      ))}
                    </ol>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>

          <section>
            <h2 className="mb-6 text-3xl font-light">Preguntas frecuentes</h2>
            <Accordion type="single" collapsible className="border-t">
              {faqs.map((f, i) => (
                <AccordionItem key={f.q} value={`f${i}`}>
                  <AccordionTrigger className="text-base">{f.q}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">{i === 0 ? curso.requisitos : f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        </div>

        {/* Tarjeta de compra */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card-ed space-y-5 border-2 border-tinta-900 p-7 shadow-pop-lg">
            <DemoTag>Precio ficticio</DemoTag>
            <p className="font-display text-5xl">{formatEuro(curso.precio)}</p>
            <p className="text-sm text-muted-foreground">Pago único · IVA incluido</p>
            <Button variant="coral" size="lg" className="w-full" onClick={() => setOpen(true)}>Comprar curso</Button>
            <ul className="space-y-3 border-t pt-5 text-sm">
              <li className="flex gap-3"><InfinityIcon className="h-4 w-4 text-coral" /> Acceso ilimitado</li>
              <li className="flex gap-3"><Award className="h-4 w-4 text-coral" /> Certificado de finalización</li>
              <li className="flex gap-3"><ShieldCheck className="h-4 w-4 text-coral" /> 14 días de garantía</li>
            </ul>
          </div>
        </aside>
      </section>

      <section className="container-ed pt-24">
        <h2 className="mb-8 text-3xl font-light md:text-4xl">También te puede interesar</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {relacionados.map((c, i) => <CourseCard key={c.slug} curso={c} index={i} />)}
        </div>
      </section>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-3xl border-2 border-tinta-900 sm:max-w-md">
          <DialogHeader className="space-y-3">
            <DemoTag className="w-fit">Simulación</DemoTag>
            <DialogTitle className="font-display text-2xl font-normal">Compra de demostración: no se realizará ningún pago</DialogTitle>
            <DialogDescription>
              La matrícula es ficticia y solo se conserva durante esta demostración. No se procesa ningún pago.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-4 rounded-2xl bg-muted p-4">
            <img src={curso.imagen} alt="" className="h-14 w-14 rounded-xl object-cover" />
            <div className="flex-1 text-sm"><p className="font-semibold leading-tight">{curso.titulo}</p></div>
            <p className="font-display text-xl">{formatEuro(curso.precio)}</p>
          </div>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Volver al curso</Button>
            <Button variant="coral" onClick={confirmarMatricula}>Confirmar matrícula demo</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SiteShell>
  );
}
