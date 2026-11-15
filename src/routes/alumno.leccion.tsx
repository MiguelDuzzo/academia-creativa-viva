import { createFileRoute, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Download, FileText, Play, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { DemoTag, ProgressBar } from "@/components/site/Brand";
import { getCurso, getLecciones, validarCursoLeccion, type Curso } from "@/data/mock";
import { progresoDe, toggleLeccion, useCompletadas } from "@/lib/demo-store";
import { cn } from "@/lib/utils";
import { EnlacePanel, RequireAuth, RequireLessonAccess } from "@/components/site/AuthGuard";

export const Route = createFileRoute("/alumno/leccion")({
  ssr: false,
  validateSearch: validarCursoLeccion,
  head: () => {
    const title = "Lección — Academia Creativa (demo)";
    const description = "Lección de la experiencia de aprendizaje de Academia Creativa.";
    return { meta: [
      { title }, { name: "description", content: description },
      { property: "og:title", content: title }, { property: "og:description", content: description },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
    ] };
  },
  component: LeccionRoute,
});

function LeccionRoute() {
  const { curso: slug } = Route.useSearch();
  return <RequireAuth curso={slug}>
    <RequireLessonAccess slug={slug}>
      <LeccionAutorizada slug={slug} />
    </RequireLessonAccess>
  </RequireAuth>;
}

function LeccionAutorizada({ slug }: { slug: string }) {
  const curso = getCurso(slug);
  if (!curso) throw notFound();
  return <Leccion key={curso.id} curso={curso} />;
}

function Temario({ curso, actual, onSelect }: { curso: Curso; actual: string; onSelect: (id: string) => void }) {
  const leccionesTotales = getLecciones(curso);
  const completadas = useCompletadas();
  return (
    <div className="space-y-6">
      {curso.modulos.map((m, mi) => (
        <div key={m.modulo}>
          <p className="eyebrow mb-2 text-sidebar-foreground/60">{m.modulo}</p>
          <ul className="space-y-1">
            {leccionesTotales.filter((l) => l.modulo === mi).map((l) => (
              <li key={l.id}>
                <button onClick={() => onSelect(l.id)} className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", actual === l.id ? "bg-sidebar-primary text-sidebar-primary-foreground" : "hover:bg-sidebar-accent")}>
                  <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full border", completadas.has(l.id) ? "border-transparent bg-success text-primary-foreground" : "border-current/40")}>
                    {completadas.has(l.id) && <Check className="h-3 w-3" />}
                  </span>
                  {l.titulo}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function Leccion({ curso }: { curso: Curso }) {
  const leccionesTotales = getLecciones(curso);
  const completadas = useCompletadas();
  const [actual, setActual] = useState(() => (leccionesTotales.find((l) => !completadas.has(l.id)) ?? leccionesTotales[0])?.id ?? "");
  const [menu, setMenu] = useState(false);
  const idx = leccionesTotales.findIndex((l) => l.id === actual);
  const leccion = leccionesTotales[idx];
  const hecha = completadas.has(actual);
  const progreso = progresoDe(completadas, curso);
  const anterior = leccionesTotales[idx - 1];
  const siguiente = leccionesTotales[idx + 1];
  if (!leccion) return <EnlacePanel>Volver al panel</EnlacePanel>;

  const marcar = () => {
    toggleLeccion(actual);
    if (!hecha) toast.success("Lección completada", { description: "Tu progreso se ha actualizado (estado local)." });
  };
  const select = (id: string) => { setActual(id); setMenu(false); };

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen w-80 shrink-0 overflow-y-auto bg-sidebar p-6 text-sidebar-foreground lg:block">
        <EnlacePanel className="mb-8 inline-flex items-center gap-2 text-sm text-sidebar-foreground/70 hover:text-sidebar-foreground"><ArrowLeft className="h-4 w-4" /> Volver al panel</EnlacePanel>
        <p className="font-display mb-4 text-xl leading-snug">{curso.titulo}</p>
        <div className="mb-8 space-y-2"><ProgressBar value={progreso} className="bg-sidebar-accent" /><p className="text-xs text-sidebar-foreground/60">{progreso} % completado</p></div>
        <Temario curso={curso} actual={actual} onSelect={select} />
      </aside>

      <Sheet open={menu} onOpenChange={setMenu}>
        <SheetContent side="left" className="w-80 overflow-y-auto border-0 bg-sidebar text-sidebar-foreground">
          <SheetHeader><SheetTitle className="font-display text-sidebar-foreground">Temario</SheetTitle></SheetHeader>
          <div className="px-4 pb-8"><Temario curso={curso} actual={actual} onSelect={select} /></div>
        </SheetContent>
      </Sheet>

      <main className="min-w-0 flex-1">
        <header className="flex items-center justify-between gap-3 border-b px-5 py-4 md:px-10">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMenu(true)} aria-label="Abrir temario"><Menu /></Button>
            <EnlacePanel className="inline-flex items-center gap-2 text-sm font-medium lg:hidden"><ArrowLeft className="h-4 w-4" /> Panel</EnlacePanel>
            <p className="hidden text-sm text-muted-foreground lg:block">{curso.modulos[leccion.modulo]?.modulo}</p>
          </div>
          <DemoTag>Vídeo de muestra</DemoTag>
        </header>

        <div className="mx-auto max-w-4xl space-y-8 px-5 py-8 md:px-10">
          <div className="group relative aspect-video overflow-hidden rounded-[1.5rem] border-2 border-primary bg-primary">
            <img src={curso.imagen} alt="" className="h-full w-full object-cover opacity-50" />
            <button onClick={() => toast("Reproductor de demostración", { description: "En el producto final se integraría un reproductor de vídeo." })} className="absolute inset-0 flex items-center justify-center focus-visible:outline-none" aria-label="Reproducir vídeo de muestra">
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-coral shadow-pop transition-transform group-hover:scale-110"><Play className="ml-1 h-8 w-8 fill-current" /></span>
            </button>
            <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-primary/80 px-5 py-3 text-xs text-primary-foreground">
              <span>04:12</span><div className="h-1 flex-1 rounded-full bg-primary-foreground/20"><div className="h-full w-1/3 rounded-full bg-coral" /></div><span>12:30</span>
            </div>
          </div>

          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <p className="eyebrow mb-2 text-coral">Lección {idx + 1} de {leccionesTotales.length}</p>
              <h1 className="text-3xl font-light md:text-4xl">{leccion.titulo}</h1>
            </div>
            <Button variant={hecha ? "lavender" : "coral"} onClick={marcar} className="shrink-0">
              <Check /> {hecha ? "Completada · deshacer" : "Marcar como completada"}
            </Button>
          </div>

          <p className="max-w-2xl leading-relaxed text-muted-foreground">
            En esta lección trabajamos sobre el proyecto del curso. Observa el proceso, pausa cuando lo necesites y aplica cada paso en tu propio cuaderno antes de pasar a la siguiente.
          </p>

          <section>
            <h2 className="mb-4 text-xl">Materiales de la lección</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {curso.materiales.map((f) => (
                <li key={f}>
                  <button onClick={() => toast("Descarga simulada", { description: f })} className="card-ed flex w-full items-center gap-3 p-4 text-left text-sm transition-colors hover:border-primary">
                    <FileText className="h-5 w-5 text-coral" /><span className="flex-1">{f}</span><Download className="h-4 w-4 text-muted-foreground" />
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <div className="flex justify-between border-t pt-6">
            <Button variant="outline" disabled={!anterior} onClick={() => { if (anterior) setActual(anterior.id); }}><ChevronLeft /> Anterior</Button>
            {siguiente ? (
              <Button onClick={() => setActual(siguiente.id)}>Siguiente <ChevronRight /></Button>
            ) : (
              <Button asChild><EnlacePanel>Volver al panel</EnlacePanel></Button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
