import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { crearCheckout } from "@/lib/pagos.functions";
import { useCursosComprados } from "@/lib/matriculas";
import {
  BarChart3,
  Check,
  Clock,
  PlayCircle,
  ShieldCheck,
  Infinity as InfinityIcon,
  Award,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { SiteShell } from "@/components/site/SiteLayout";
import {
  BarraCompra,
  Boton,
  Etiqueta,
  EtiquetaDemo,
  MensajeError,
  TarjetaCurso,
} from "@/components/sistema";
import { faqs, formatEuro, getCurso, getRelacionados } from "@/data/mock";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/cursos/$slug")({
  // Stripe vuelve aquí con ?pago=cancelado si el alumno abandona el pago.
  validateSearch: (search: Record<string, unknown>): { pago?: "cancelado" } =>
    search["pago"] === "cancelado" ? { pago: "cancelado" } : {},
  loader: ({ params }) => {
    const curso = getCurso(params.slug);
    if (!curso) throw notFound();
    return { curso };
  },
  head: ({ loaderData }) => {
    const t = loaderData
      ? `${loaderData.curso.titulo} — Academia Creativa`
      : "Curso — Academia Creativa";
    const d = loaderData?.curso.descripcion ?? "Ficha del curso";
    return {
      meta: [
        { title: t },
        { name: "description", content: d },
        { property: "og:title", content: t },
        { property: "og:description", content: d },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: Detalle,
});

const claseFoco =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foco";

// Migas de pan: zona pulsable de 44 × 44 px como mínimo, aunque el texto sea pequeño.
const claseMiga = cn(
  "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-2 font-medium",
  "text-texto-suave underline-offset-4 hover:text-texto hover:underline",
  claseFoco,
);

// Los disparadores del acordeón (shadcn) no traen foco visible; se añade el del sistema.
const claseDisparador = cn("rounded-campo hover:no-underline", claseFoco);

/** Ejecuta `alTerminar` cuando la página deja de desplazarse (scroll-behavior: smooth). */
function trasDesplazamiento(alTerminar: () => void) {
  let previo = Number.NaN;
  let estables = 0;
  let fotogramas = 0;
  const mirar = () => {
    estables = window.scrollY === previo ? estables + 1 : 0;
    previo = window.scrollY;
    fotogramas++;
    if (estables >= 3 || fotogramas > 90) alTerminar();
    else requestAnimationFrame(mirar);
  };
  requestAnimationFrame(mirar);
}

/**
 * Barra de compra móvil: visible solo mientras la tarjeta de compra original no se ve (así
 * nunca hay dos botones «Comprar» a la vista).
 *
 * El foco del teclado nunca queda debajo de la barra: scroll-padding-bottom reserva su altura
 * y, como la barra puede aparecer justo después de que el navegador desplace la página hacia
 * el elemento enfocado, al terminar cada desplazamiento se comprueba y, si hace falta, se
 * desplaza la página lo justo. El foco no se mueve.
 */
function useBarraCompra() {
  const tarjetaRef = useRef<HTMLDivElement>(null);
  const barraRef = useRef<HTMLDivElement>(null);
  // Sin observador (SSR o navegador antiguo) la barra no aparece: la tarjeta sigue ahí.
  const [tarjetaVisible, setTarjetaVisible] = useState(true);
  // Copia síncrona del estado para las comprobaciones de foco.
  const barraVisibleRef = useRef(false);

  // Destapa `elemento` si queda bajo la barra (con su posición final, no la de la animación).
  const destapar = useCallback((elemento: Element | null) => {
    const barra = barraRef.current;
    if (!(elemento instanceof HTMLElement) || !barra || barra.contains(elemento)) return;
    // En escritorio la barra no se muestra (md:hidden) y su altura es 0.
    if (!barraVisibleRef.current || barra.offsetHeight === 0) return;
    const caja = elemento.getBoundingClientRect();
    const limite = window.innerHeight - barra.offsetHeight - 8;
    if (caja.bottom <= limite || caja.top >= window.innerHeight) return;
    // Lo justo para destaparlo, sin llegar a esconder su parte superior.
    const delta = Math.min(caja.bottom - limite, Math.max(0, caja.top - 8));
    if (delta <= 0) return;
    const reducir = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollBy({ top: delta, behavior: reducir ? "auto" : "smooth" });
  }, []);

  useEffect(() => {
    const tarjeta = tarjetaRef.current;
    if (!tarjeta || typeof IntersectionObserver === "undefined") return;
    const observador = new IntersectionObserver((entradas) => {
      const entrada = entradas.at(-1);
      if (!entrada) return;
      barraVisibleRef.current = !entrada.isIntersecting;
      setTarjetaVisible(entrada.isIntersecting);
    });
    observador.observe(tarjeta);
    return () => observador.disconnect();
  }, []);

  useEffect(() => {
    const alEnfocar = (evento: FocusEvent) => {
      const elemento = evento.target as Element | null;
      trasDesplazamiento(() => destapar(elemento));
    };
    document.addEventListener("focusin", alEnfocar);
    return () => document.removeEventListener("focusin", alEnfocar);
  }, [destapar]);

  useEffect(() => {
    const alto = barraRef.current?.offsetHeight ?? 0;
    if (tarjetaVisible || alto === 0) return;
    const html = document.documentElement;
    const previo = html.style.scrollPaddingBottom;
    html.style.scrollPaddingBottom = `${alto + 8}px`;
    // La barra acaba de aparecer: comprueba también el foco de teclado actual.
    const activo = document.activeElement;
    if (activo?.matches(":focus-visible")) trasDesplazamiento(() => destapar(activo));
    return () => {
      html.style.scrollPaddingBottom = previo;
    };
  }, [tarjetaVisible, destapar]);

  return { tarjetaRef, barraRef, barraVisible: !tarjetaVisible };
}

function Detalle() {
  const { curso } = Route.useLoaderData();
  const [open, setOpen] = useState(false);
  const { tarjetaRef, barraRef, barraVisible } = useBarraCompra();
  const navigate = useNavigate();
  const relacionados = getRelacionados(curso.slug);

  const { pago } = Route.useSearch();
  const { session, perfil } = useAuth();
  const [redirigiendo, setRedirigiendo] = useState(false);
  // Quien ya tiene el curso (o administra la academia, que ve todos) no debe ver «Comprar».
  // Solo cambia el botón: el acceso a las lecciones lo sigue decidiendo `comprobarAccesoLeccion`.
  const comprados = useCursosComprados(session?.user.id);
  const tieneCurso = perfil?.role === "admin" || comprados.includes(curso.slug);

  const abrirCompra = () => {
    // Sin sesión, primero se inicia sesión; el login conserva el curso de origen.
    if (!session) {
      void navigate({ to: "/login", search: { curso: curso.slug } });
      return;
    }
    setOpen(true);
  };

  const irAlPago = async () => {
    if (!session) return;
    setRedirigiendo(true);
    try {
      const r = await crearCheckout({
        data: { slug: curso.slug },
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (r.tipo === "ya-matriculado") {
        setOpen(false);
        setRedirigiendo(false);
        toast.success("Ya tienes acceso a este curso", { description: curso.titulo });
        await navigate({ to: "/alumno/leccion", search: { curso: r.slug } });
        return;
      }
      window.location.assign(r.url);
    } catch {
      setRedirigiendo(false);
      toast.error("No hemos podido abrir el pago", {
        description: "Inténtalo de nuevo en unos segundos. No se te ha cobrado nada.",
      });
    }
  };

  const datos = [
    { Icono: BarChart3, etiqueta: "Nivel", valor: curso.nivel },
    { Icono: Clock, etiqueta: "Duración", valor: curso.duracion.split(" · ")[0] },
    { Icono: PlayCircle, etiqueta: "Lecciones", valor: String(curso.lecciones) },
  ];

  return (
    <SiteShell espacioBarraInferior>
      <div className="container-ed pt-4">
        <Breadcrumb aria-label="Migas de pan">
          <BreadcrumbList className="gap-0 text-14 sm:gap-0">
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/" className={cn(claseMiga, "-ml-2")}>
                  Inicio
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="text-texto-suave" />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/cursos" className={claseMiga}>
                  Cursos
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="text-texto-suave" />
            <BreadcrumbItem>
              <BreadcrumbPage className="inline-flex min-h-11 items-center px-2 font-semibold text-texto">
                {curso.categoria}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <section className="container-ed grid gap-12 pt-4 lg:grid-cols-[1fr_380px]">
        <div className="space-y-12">
          <header className="animate-rise space-y-4">
            <Etiqueta>{curso.categoria}</Etiqueta>
            <h1 className="texto-h1">{curso.titulo}</h1>
            <p className="texto-lead max-w-2xl text-texto-suave">{curso.descripcion}</p>
          </header>

          <figure className="relative overflow-hidden rounded-tarjeta border-2 border-tinta-900">
            <img
              src={curso.imagen}
              alt={`Portada ilustrada del curso ${curso.titulo}`}
              width={1280}
              height={960}
              className="aspect-[16/10] w-full object-cover"
            />
            <figcaption className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-superficie/90 px-4 py-2 font-sans text-14 font-semibold backdrop-blur">
              <PlayCircle className="h-4 w-4 text-coral-500" aria-hidden="true" /> Tráiler del curso
              · 1:42
            </figcaption>
          </figure>

          <dl className="grid grid-cols-3 gap-4">
            {datos.map(({ Icono, etiqueta, valor }) => (
              <div
                key={etiqueta}
                className="rounded-tarjeta border border-borde-suave bg-superficie p-4 md:p-6"
              >
                <Icono className="mb-3 h-5 w-5 text-coral-500" aria-hidden="true" />
                <dt className="rotulo text-texto-suave">{etiqueta}</dt>
                <dd className="mt-1 font-sans text-16 font-bold md:text-20">{valor}</dd>
              </div>
            ))}
          </dl>

          <section aria-labelledby="aprenderas">
            <h2 id="aprenderas" className="texto-h2 mb-6">
              Qué aprenderás
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {curso.objetivos.map((a) => (
                <li
                  key={a}
                  className="texto-pequeno flex gap-3 rounded-tarjeta bg-lavanda-100 p-4 text-texto"
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {a}
                </li>
              ))}
            </ul>
          </section>

          <section className="flex flex-col gap-6 rounded-tarjeta border border-borde-suave bg-superficie p-6 sm:flex-row sm:items-center">
            <div
              className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-coral-500 font-display text-32 italic text-tinta-900"
              aria-hidden="true"
            >
              {curso.docente.iniciales}
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="texto-h3">{curso.docente.nombre}</h3>
                <EtiquetaDemo>Docente de ejemplo</EtiquetaDemo>
              </div>
              <p className="texto-pequeno text-texto-suave">{curso.docente.bio}</p>
            </div>
          </section>

          <section aria-labelledby="temario">
            <h2 id="temario" className="texto-h2 mb-6">
              Temario
            </h2>
            <Accordion
              type="single"
              collapsible
              defaultValue="m0"
              className="rounded-tarjeta border border-borde-suave bg-superficie px-4 md:px-6"
            >
              {curso.modulos.map((m, i) => (
                <AccordionItem
                  key={m.modulo}
                  value={`m${i}`}
                  className="border-borde-suave last:border-b-0"
                >
                  {/* text-xl (20px) sustituye al text-sm de shadcn; tailwind-merge lo reconoce. */}
                  <AccordionTrigger
                    className={cn(claseDisparador, "min-h-14 font-display text-xl font-normal")}
                  >
                    {m.modulo}
                  </AccordionTrigger>
                  <AccordionContent>
                    <ol className="space-y-1">
                      {m.lecciones.map((l, j) => (
                        <li
                          key={l}
                          className="texto-pequeno flex items-baseline justify-between gap-4 py-2"
                        >
                          <span>
                            <span className="mr-3 tabular-nums text-texto-suave">
                              {i + 1}.{j + 1}
                            </span>
                            {l}
                          </span>
                          <span className="shrink-0 tabular-nums text-texto-suave">
                            {8 + ((i + j) % 4) * 4} min
                          </span>
                        </li>
                      ))}
                    </ol>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>

          <section aria-labelledby="preguntas">
            <h2 id="preguntas" className="texto-h2 mb-6">
              Preguntas frecuentes
            </h2>
            <Accordion type="single" collapsible className="border-t border-borde-suave">
              {faqs.map((f, i) => (
                <AccordionItem key={f.q} value={`f${i}`} className="border-borde-suave">
                  <AccordionTrigger
                    className={cn(claseDisparador, "min-h-14 font-sans text-base font-semibold")}
                  >
                    {f.q}
                  </AccordionTrigger>
                  <AccordionContent className="texto-cuerpo text-texto-suave">
                    {i === 0 ? curso.requisitos : f.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        </div>

        {/* Tarjeta de compra: «Comprar curso» es el único botón principal de la pantalla. */}
        <aside className="lg:sticky lg:top-24 lg:self-start" aria-labelledby="compra">
          <div
            ref={tarjetaRef}
            className="space-y-6 rounded-tarjeta border-2 border-tinta-900 bg-superficie p-6 md:p-8"
          >
            {pago === "cancelado" && (
              <MensajeError
                titulo="El pago no se ha completado"
                descripcion="No se te ha cobrado nada. Puedes intentarlo de nuevo cuando quieras."
                onReintentar={abrirCompra}
              />
            )}
            <div className="space-y-3">
              <EtiquetaDemo>Pago en modo test</EtiquetaDemo>
              <h2 id="compra" className="sr-only">
                Comprar {curso.titulo}
              </h2>
              <p className="font-display text-44 font-normal">{formatEuro(curso.precio)}</p>
              <p className="texto-pequeno text-texto-suave">Pago único · IVA incluido</p>
            </div>
            {tieneCurso ? (
              <Boton asChild tamano="lg" className="w-full">
                <Link to="/alumno/leccion" search={{ curso: curso.slug }}>
                  Ir al curso
                </Link>
              </Boton>
            ) : (
              <Boton tamano="lg" className="w-full" onClick={abrirCompra}>
                Comprar curso
              </Boton>
            )}
            <ul className="texto-pequeno space-y-3 border-t border-borde-suave pt-6">
              <li className="flex items-center gap-3">
                <InfinityIcon className="h-4 w-4 text-coral-500" aria-hidden="true" /> Acceso
                ilimitado
              </li>
              <li className="flex items-center gap-3">
                <Award className="h-4 w-4 text-coral-500" aria-hidden="true" /> Certificado de
                finalización
              </li>
              <li className="flex items-center gap-3">
                <ShieldCheck className="h-4 w-4 text-coral-500" aria-hidden="true" /> 14 días de
                garantía
              </li>
            </ul>
          </div>
        </aside>
      </section>

      <section className="container-ed pt-16 md:pt-24" aria-labelledby="relacionados">
        <h2 id="relacionados" className="texto-h2 mb-8">
          También te puede interesar
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {relacionados.map((c) => (
            <TarjetaCurso key={c.slug} curso={c} />
          ))}
        </div>
      </section>

      <BarraCompra
        ref={barraRef}
        precio={formatEuro(curso.precio)}
        visible={barraVisible && !tieneCurso}
        onComprar={abrirCompra}
      />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-tarjeta border-2 border-tinta-900 sm:max-w-md">
          <DialogHeader className="space-y-3">
            <EtiquetaDemo className="w-fit">Modo test</EtiquetaDemo>
            <DialogTitle className="font-display text-2xl font-normal">
              Vas a pagar con Stripe
            </DialogTitle>
            <DialogDescription className="texto-pequeno text-texto-suave">
              Te llevamos a la página de pago segura de Stripe. Está en modo test: usa la tarjeta
              4242 4242 4242 4242, cualquier fecha futura y cualquier CVC.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-4 rounded-tarjeta bg-superficie-alterna p-4">
            <img src={curso.imagen} alt="" className="h-14 w-14 rounded-campo object-cover" />
            <p className="texto-pequeno flex-1 font-semibold">{curso.titulo}</p>
            <p className="font-sans text-20 font-bold">{formatEuro(curso.precio)}</p>
          </div>
          <DialogFooter className="gap-3 sm:gap-3">
            <Boton variante="secundario" onClick={() => setOpen(false)}>
              Volver al curso
            </Boton>
            <Boton cargando={redirigiendo} textoCargando="Abriendo el pago…" onClick={irAlPago}>
              Ir al pago
            </Boton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SiteShell>
  );
}
