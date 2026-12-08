import { createFileRoute, notFound } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Download, FileText, Play, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  BarraProgreso,
  Boton,
  Esqueleto,
  HojaTemario,
  TemarioLeccion,
  type ModuloTemario,
} from "@/components/sistema";
import { DemoTag } from "@/components/site/Brand";
import { getCurso, getLecciones, validarCursoLeccion, type Curso } from "@/data/mock";
import { progresoDe, toggleLeccion, useCompletadas } from "@/lib/demo-store";
import { cn } from "@/lib/utils";
import { EnlacePanel, RequireAuth, RequireLessonAccess } from "@/components/site/AuthGuard";
import { useAuth } from "@/lib/auth";
import { registrarAcceso } from "@/lib/alumno.functions";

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
  return <RequireAuth curso={slug} esqueleto={<EsqueletoLeccion />} tituloError="No hemos podido cargar la lección">
    <RequireLessonAccess slug={slug} esqueleto={<EsqueletoLeccion />}>
      <LeccionAutorizada slug={slug} />
    </RequireLessonAccess>
  </RequireAuth>;
}

/** Carga de la lección: panel del temario, reproductor y título. */
function EsqueletoLeccion() {
  return (
    <div className="flex min-h-screen bg-fondo" aria-hidden="true">
      <div className="hidden w-80 shrink-0 space-y-4 bg-tinta-900 p-6 lg:block">
        <Esqueleto className="h-6 w-3/4 bg-tinta-700" />
        <Esqueleto className="h-2 w-full rounded-full bg-tinta-700" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Esqueleto key={i} className="h-11 w-full bg-tinta-700" />
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex min-h-18 items-center border-b border-borde-suave px-5 md:px-10">
          <Esqueleto className="h-5 w-40" />
        </div>
        <div className="mx-auto max-w-4xl space-y-6 px-5 py-8 md:px-10">
          <Esqueleto className="aspect-video w-full rounded-tarjeta" />
          <Esqueleto className="h-4 w-32 rounded-full" />
          <Esqueleto className="h-9 w-3/4" />
          <Esqueleto className="h-4 w-full max-w-2xl" />
        </div>
      </div>
    </div>
  );
}

function LeccionAutorizada({ slug }: { slug: string }) {
  const curso = getCurso(slug);
  if (!curso) throw notFound();
  return <Leccion key={curso.id} curso={curso} />;
}

// Datos del temario para el componente de presentación del sistema.
function modulosTemario(curso: Curso, completadas: ReadonlySet<string>): ModuloTemario[] {
  const lecciones = getLecciones(curso);
  return curso.modulos.map((m, mi) => ({
    titulo: m.modulo,
    lecciones: lecciones
      .filter((l) => l.modulo === mi)
      .map((l) => ({ id: l.id, titulo: l.titulo, completada: completadas.has(l.id) })),
  }));
}

const claseEnlacePanel =
  "inline-flex min-h-11 items-center gap-2 rounded-full font-sans text-14 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2";

function Leccion({ curso }: { curso: Curso }) {
  const leccionesTotales = getLecciones(curso);
  const completadas = useCompletadas();
  const [actual, setActual] = useState(() => (leccionesTotales.find((l) => !completadas.has(l.id)) ?? leccionesTotales[0])?.id ?? "");
  const [menu, setMenu] = useState(false);
  const { session } = useAuth();
  const token = useRef(session?.access_token);
  token.current = session?.access_token;

  // Último acceso al curso, para el recordatorio de actividad. Se registra al abrir el curso
  // (RequireAuth garantiza la sesión); un token renovado no cuenta como acceso nuevo.
  // Si falla, la lección sigue funcionando igual.
  useEffect(() => {
    if (!token.current) return;
    void registrarAcceso({
      data: { slug: curso.slug },
      headers: { Authorization: `Bearer ${token.current}` },
    }).catch(() => undefined);
  }, [curso.slug]);

  const idx = leccionesTotales.findIndex((l) => l.id === actual);
  const leccion = leccionesTotales[idx];
  const hecha = completadas.has(actual);
  const progreso = progresoDe(completadas, curso);
  const temario = modulosTemario(curso, completadas);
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
      <aside className="sticky top-0 hidden h-screen w-80 shrink-0 overflow-y-auto bg-tinta-900 px-4 py-6 text-marfil-100 lg:block">
        <div className="space-y-6 px-3 pb-8">
          <EnlacePanel
            className={cn(
              claseEnlacePanel,
              "text-tinta-100 hover:text-marfil-100 focus-visible:outline-marfil-100",
            )}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Volver al panel
          </EnlacePanel>
          <p className="font-display text-20 font-normal">{curso.titulo}</p>
          <BarraProgreso valor={progreso} etiqueta={`Progreso de ${curso.titulo}`} sobreOscuro />
        </div>
        <TemarioLeccion modulos={temario} actual={actual} onSeleccionar={select} />
      </aside>

      <HojaTemario
        abierto={menu}
        onCambiarAbierto={setMenu}
        tituloCurso={curso.titulo}
        progreso={progreso}
        modulos={temario}
        actual={actual}
        onSeleccionar={select}
      />

      <main className="min-w-0 flex-1">
        <header className="flex items-center justify-between gap-3 border-b px-5 py-4 md:px-10">
          <div className="flex items-center gap-3">
            <Boton
              variante="terciario"
              tamano="icono"
              className="lg:hidden [&_svg]:size-6"
              onClick={() => setMenu(true)}
              aria-label="Abrir temario"
              aria-expanded={menu}
            >
              <Menu aria-hidden="true" />
            </Boton>
            <EnlacePanel
              className={cn(
                claseEnlacePanel,
                "px-2 hover:underline focus-visible:outline-foco lg:hidden",
              )}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Panel
            </EnlacePanel>
            <p className="hidden text-sm text-muted-foreground lg:block">{curso.modulos[leccion.modulo]?.modulo}</p>
          </div>
          <DemoTag>Vídeo de muestra</DemoTag>
        </header>

        <div className="mx-auto max-w-4xl space-y-8 px-5 py-8 md:px-10">
          <div className="group relative aspect-video overflow-hidden rounded-[1.5rem] border-2 border-tinta-900 bg-tinta-900">
            <img src={curso.imagen} alt="" className="h-full w-full object-cover opacity-50" />
            <button onClick={() => toast("Reproductor de demostración", { description: "En el producto final se integraría un reproductor de vídeo." })} className="absolute inset-0 flex items-center justify-center focus-visible:outline-none" aria-label="Reproducir vídeo de muestra">
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-coral shadow-pop transition-transform group-hover:scale-110"><Play className="ml-1 h-8 w-8 fill-current" /></span>
            </button>
            <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-tinta-900/80 px-5 py-3 text-xs text-marfil-100">
              <span>04:12</span><div className="h-1 flex-1 rounded-full bg-marfil-100/20"><div className="h-full w-1/3 rounded-full bg-coral" /></div><span>12:30</span>
            </div>
          </div>

          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <p className="eyebrow acento mb-2 text-foreground">Lección {idx + 1} de {leccionesTotales.length}</p>
              <h1 className="text-3xl font-light md:text-4xl">{leccion.titulo}</h1>
            </div>
            {/* Secundario: «Siguiente» es el único botón principal de la lección. */}
            <Boton variante="secundario" onClick={marcar} className="shrink-0">
              <Check aria-hidden="true" />
              {hecha ? "Completada · deshacer" : "Marcar como completada"}
            </Boton>
          </div>

          <p className="max-w-2xl leading-relaxed text-muted-foreground">
            En esta lección trabajamos sobre el proyecto del curso. Observa el proceso, pausa cuando lo necesites y aplica cada paso en tu propio cuaderno antes de pasar a la siguiente.
          </p>

          <section>
            <h2 className="mb-4 text-xl">Materiales de la lección</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {curso.materiales.map((f) => (
                <li key={f}>
                  <button onClick={() => toast("Descarga simulada", { description: f })} className="card-ed flex w-full items-center gap-3 p-4 text-left text-sm transition-colors hover:border-tinta-900">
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
