import { useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { ArrowRight, BookOpen, Check, Layers, ShoppingBag, User, X } from "lucide-react";
import { Logo } from "@/components/site/Brand";
import { cursosPublicados } from "@/data/mock";
import { cn } from "@/lib/utils";
import {
  AreaTexto,
  BarraCompra,
  BarraProgreso,
  Boton,
  Campo,
  EsqueletoTarjeta,
  EstadoVacio,
  Etiqueta,
  EtiquetaDemo,
  HojaTemario,
  MensajeError,
  NavAlumno,
  NavPublica,
  Rotulo,
  TarjetaCurso,
  TarjetaProgreso,
  TemarioLeccion,
  type ModuloTemario,
  type VistaAlumno,
} from "@/components/sistema";
import {
  coloresMarca,
  combinacionesDescartadas,
  combinacionesUsadas,
  contraste,
  cumpleAA,
  formatoRatio,
  type Combinacion,
} from "@/components/sistema/tokens";

export const Route = createFileRoute("/sistema-diseno")({
  head: () => ({
    meta: [
      { title: "Sistema de diseño — Academia Creativa" },
      {
        name: "description",
        content:
          "Colores, tipografía, espaciado y componentes del sistema de diseño de Academia Creativa.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SistemaDiseno,
});

const secciones = [
  { id: "color", label: "Color" },
  { id: "tipografia", label: "Tipografía" },
  { id: "espaciado", label: "Espaciado y radios" },
  { id: "botones", label: "Botones" },
  { id: "formularios", label: "Formularios" },
  { id: "indicadores", label: "Etiquetas y progreso" },
  { id: "tarjetas", label: "Tarjetas" },
  { id: "navegacion", label: "Navegación" },
  { id: "estados", label: "Estados" },
] as const;

const contenedor = "mx-auto w-full max-w-6xl px-4 md:px-8";

function SistemaDiseno() {
  return (
    <div className="min-h-screen bg-fondo font-sans text-texto">
      <header className="border-b border-borde-suave bg-fondo">
        <div
          className={cn(
            contenedor,
            "flex min-h-18 flex-wrap items-center justify-between gap-4 py-3",
          )}
        >
          <div className="flex items-center gap-3">
            <Logo className="min-h-11 items-center" />
            <EtiquetaDemo className="hidden sm:inline-flex">Sistema de diseño</EtiquetaDemo>
          </div>
          <Boton variante="terciario" asChild>
            <Link to="/">Volver a la web</Link>
          </Boton>
        </div>
      </header>

      <main>
        <section className={cn(contenedor, "space-y-6 py-12 md:py-16")}>
          <Rotulo>Tarea 5 · Fase 1</Rotulo>
          <h1 className="texto-h1 max-w-3xl">
            El sistema de diseño de <em>Academia Creativa</em>
          </h1>
          <p className="texto-lead max-w-2xl text-texto-suave">
            Cinco colores, dos tipografías y un puñado de componentes con todos sus estados. Todo
            cumple el contraste WCAG AA y está pensado primero para el móvil.
          </p>
          <nav aria-label="Secciones del sistema" className="flex flex-wrap gap-2 pt-2">
            {secciones.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="inline-flex min-h-11 items-center rounded-full border border-borde-control bg-superficie px-4 text-14 font-semibold hover:border-texto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foco"
              >
                {s.label}
              </a>
            ))}
          </nav>
        </section>

        <SeccionColor />
        <SeccionTipografia />
        <SeccionEspaciado />
        <SeccionBotones />
        <SeccionFormularios />
        <SeccionIndicadores />
        <SeccionTarjetas />
        <SeccionNavegacion />
        <SeccionTemario />
        <SeccionEstados />
      </main>

      <footer className="border-t border-borde-suave">
        <div className={cn(contenedor, "py-8 text-14 text-texto-suave")}>
          Documentación completa en <code className="font-semibold text-texto">CLAUDE.md</code>.
          Componentes en <code className="font-semibold text-texto">src/components/sistema/</code>.
        </div>
      </footer>
    </div>
  );
}

function Seccion({
  id,
  titulo,
  descripcion,
  alterna = false,
  children,
}: {
  id: string;
  titulo: string;
  descripcion: string;
  alterna?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-titulo`}
      className={cn(
        "scroll-mt-4 border-t border-borde-suave py-12 md:py-16",
        alterna && "bg-superficie-alterna",
      )}
    >
      <div className={cn(contenedor, "space-y-8")}>
        <div className="max-w-2xl space-y-3">
          <h2 id={`${id}-titulo`} className="texto-h2">
            {titulo}
          </h2>
          <p className="texto-cuerpo text-texto-suave">{descripcion}</p>
        </div>
        {children}
      </div>
    </section>
  );
}

function Subtitulo({ children }: { children: ReactNode }) {
  return <h3 className="texto-h3">{children}</h3>;
}

/* ---------- Color ---------- */

function textoSobre(hex: string) {
  const tinta = contraste("#252746", hex);
  const blanco = contraste("#FFFFFF", hex);
  return tinta >= blanco
    ? { color: "#252746", nombre: "tinta", ratio: tinta }
    : { color: "#FFFFFF", nombre: "blanco", ratio: blanco };
}

function SeccionColor() {
  return (
    <Seccion
      id="color"
      titulo="Color"
      descripcion="Cinco colores de marca, cada uno con un propósito. Las variantes oscuras no son colores nuevos: son tonos del mismo color que existen solo para que textos, bordes y barras se lean bien."
    >
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {coloresMarca.map((color) => (
          <article
            key={color.nombre}
            className="overflow-hidden rounded-tarjeta border border-borde-suave bg-superficie"
          >
            <div
              className="h-24 border-b border-borde-suave"
              style={{ backgroundColor: color.hex }}
            />
            <div className="space-y-4 p-6">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="texto-h3">{color.nombre}</h3>
                <code className="text-14 font-semibold">{color.hex}</code>
              </div>
              <p className="texto-pequeno text-texto-suave">{color.proposito}</p>
              <ul className="space-y-3">
                {color.tonos.map((tono) => {
                  const texto = textoSobre(tono.hex);
                  const nivel =
                    texto.ratio >= 4.5
                      ? "AA texto"
                      : texto.ratio >= 3
                        ? "AA gráfico"
                        : "decorativo";
                  return (
                    <li key={tono.token} className="flex items-center gap-3">
                      <span
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-campo border border-borde-suave text-14 font-bold"
                        style={{ backgroundColor: tono.hex, color: texto.color }}
                        aria-hidden="true"
                      >
                        Aa
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-14 font-semibold">
                          {tono.token}{" "}
                          <span className="font-normal text-texto-suave">{tono.hex}</span>
                        </p>
                        <p className="text-12 text-texto-suave">{tono.uso}</p>
                      </div>
                      <span
                        className="shrink-0 text-right text-12 font-semibold"
                        title={`Texto ${texto.nombre} sobre ${tono.token}`}
                      >
                        {formatoRatio(texto.ratio)}
                        <span className="block font-normal text-texto-suave">{nivel}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </article>
        ))}
        <aside className="space-y-4 rounded-tarjeta bg-texto p-6 text-fondo md:col-span-2 xl:col-span-1">
          <h3 className="texto-h3">Por qué hay variantes oscuras</h3>
          <p className="texto-pequeno">
            El coral, la lavanda y la piedra son claros: como texto o como borde no se leen sobre
            marfil. En lugar de añadir colores nuevos, usamos un tono más oscuro del mismo color.
          </p>
          <ul className="texto-pequeno space-y-2">
            <li>
              <strong>Coral oscuro</strong>: solo errores, siempre con icono y texto.
            </li>
            <li>
              <strong>Lavanda oscura</strong>: relleno del progreso y «Completado».
            </li>
            <li>
              <strong>Piedra oscura</strong>: texto secundario.
            </li>
            <li>
              <strong>Piedra de borde</strong>: bordes de campos y controles (3:1).
            </li>
          </ul>
          <p className="texto-pequeno">
            La cifra junto a cada tono es el contraste del texto que mejor se lee sobre él (tinta o
            blanco). AA exige 4,5:1 en texto normal y 3:1 en texto grande, bordes y barras.
          </p>
        </aside>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <TablaContraste titulo="Combinaciones que usamos" combinaciones={combinacionesUsadas} />
        <TablaContraste
          titulo="Combinaciones descartadas"
          combinaciones={combinacionesDescartadas}
        />
      </div>
    </Seccion>
  );
}

function TablaContraste({
  titulo,
  combinaciones,
}: {
  titulo: string;
  combinaciones: Combinacion[];
}) {
  return (
    <div className="rounded-tarjeta border border-borde-suave bg-superficie p-6">
      <Subtitulo>{titulo}</Subtitulo>
      <ul className="mt-4 divide-y divide-borde-suave">
        {combinaciones.map((c) => {
          const ratio = contraste(c.texto, c.fondo);
          const ok = cumpleAA(c);
          return (
            <li key={c.descripcion} className="flex items-center gap-3 py-3">
              <span
                className="flex h-11 w-14 shrink-0 items-center justify-center rounded-campo border border-borde-suave"
                style={{ backgroundColor: c.fondo }}
                aria-hidden="true"
              >
                {c.tipo === "texto" ? (
                  <span className="text-16 font-bold" style={{ color: c.texto }}>
                    Aa
                  </span>
                ) : (
                  <span className="h-2 w-9 rounded-full" style={{ backgroundColor: c.texto }} />
                )}
              </span>
              <span className="min-w-0 flex-1 text-14">
                {c.descripcion}
                <span className="block text-12 text-texto-suave">
                  Mínimo {c.tipo === "texto" ? "4,5:1" : "3:1"}
                </span>
              </span>
              <span
                className={cn(
                  "inline-flex shrink-0 items-center gap-1 text-14 font-bold",
                  ok ? "text-texto" : "text-error",
                )}
              >
                {ok ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <X className="h-4 w-4" aria-hidden="true" />
                )}
                {formatoRatio(ratio)}
                <span className="sr-only">{ok ? "cumple AA" : "no cumple AA"}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------- Tipografía ---------- */

const escala = [
  {
    nombre: "Display",
    clase: "texto-display",
    medida: "64 px · móvil 40 px",
    familia: "Fraunces",
    uso: "Solo el titular del hero de la portada",
    ejemplo: "Tu próxima gran idea",
  },
  {
    nombre: "H1",
    clase: "texto-h1",
    medida: "44 px · móvil 32 px",
    familia: "Fraunces",
    uso: "Título de cada página",
    ejemplo: "Diseña una identidad visual",
  },
  {
    nombre: "H2",
    clase: "texto-h2",
    medida: "32 px · móvil 24 px",
    familia: "Fraunces",
    uso: "Secciones",
    ejemplo: "Qué aprenderás",
  },
  {
    nombre: "H3",
    clase: "texto-h3",
    medida: "24 px",
    familia: "Fraunces",
    uso: "Subsecciones y tarjetas destacadas",
    ejemplo: "Módulo 1 · Investigación",
  },
  {
    nombre: "Lead",
    clase: "texto-lead",
    medida: "20 px",
    familia: "Manrope",
    uso: "Entradillas y precio en tarjetas",
    ejemplo: "Aprende diseño a tu ritmo.",
  },
  {
    nombre: "Cuerpo",
    clase: "texto-cuerpo",
    medida: "16 px",
    familia: "Manrope",
    uso: "Texto, botones y campos",
    ejemplo: "Del concepto al manual de marca, paso a paso.",
  },
  {
    nombre: "Pequeño",
    clase: "texto-pequeno",
    medida: "14 px",
    familia: "Manrope",
    uso: "Ayudas, menús y metadatos",
    ejemplo: "14 lecciones · Intermedio",
  },
  {
    nombre: "Rótulo",
    clase: "rotulo",
    medida: "12 px · mayúsculas",
    familia: "Manrope",
    uso: "Rótulos y etiquetas (mínimo)",
    ejemplo: "Continuar aprendiendo",
  },
];

function SeccionTipografia() {
  return (
    <Seccion
      id="tipografia"
      titulo="Tipografía"
      alterna
      descripcion="Fraunces es la voz de la marca: títulos, logo, precio destacado y cifras grandes. Manrope hace todo lo demás: menús, botones, formularios y texto."
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-3 rounded-tarjeta border border-borde-suave bg-superficie p-6">
          <p className="font-display text-64 font-light leading-none">
            Aa <em>Aa</em>
          </p>
          <h3 className="texto-h3">Fraunces</h3>
          <p className="texto-pequeno text-texto-suave">
            Display, H1–H3, logo, precio destacado en la ficha y cifras grandes de métricas.
          </p>
        </div>
        <div className="space-y-3 rounded-tarjeta border border-borde-suave bg-superficie p-6">
          <p className="font-sans text-64 font-semibold leading-none">Aa</p>
          <h3 className="texto-h3">Manrope</h3>
          <p className="texto-pequeno text-texto-suave">
            Toda la interfaz: navegación (también en móvil), botones, formularios, etiquetas y
            texto.
          </p>
        </div>
      </div>
      <ul className="divide-y divide-borde-suave rounded-tarjeta border border-borde-suave bg-superficie">
        {escala.map((paso) => (
          <li key={paso.nombre} className="grid gap-3 p-6 md:grid-cols-[12rem_1fr] md:items-center">
            <div className="space-y-1">
              <p className="text-14 font-bold">{paso.nombre}</p>
              <p className="text-12 text-texto-suave">
                {paso.medida} · {paso.familia}
              </p>
              <p className="text-12 text-texto-suave">{paso.uso}</p>
            </div>
            <p className={cn(paso.clase, "min-w-0 break-words")}>{paso.ejemplo}</p>
          </li>
        ))}
      </ul>
    </Seccion>
  );
}

/* ---------- Espaciado y radios ---------- */

const espacios = [
  { px: 4, clase: "1" },
  { px: 8, clase: "2" },
  { px: 12, clase: "3" },
  { px: 16, clase: "4" },
  { px: 24, clase: "6" },
  { px: 32, clase: "8" },
  { px: 48, clase: "12" },
  { px: 64, clase: "16" },
];

function SeccionEspaciado() {
  return (
    <Seccion
      id="espaciado"
      titulo="Espaciado y radios"
      descripcion="Todos los espacios son múltiplos de 4. Los botones son píldoras, los campos tienen 12 px de radio y las tarjetas un único radio de 20 px. Todo lo que se toca mide al menos 44 px."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <ul className="space-y-3 rounded-tarjeta border border-borde-suave bg-superficie p-6">
          {espacios.map((e) => (
            <li key={e.px} className="flex items-center gap-4">
              <span className="w-24 shrink-0 text-14">
                <strong>{e.px} px</strong> <span className="text-texto-suave">· {e.clase}</span>
              </span>
              <span
                className="h-4 rounded-sm bg-lavanda-700"
                style={{ width: e.px * 3 }}
                aria-hidden="true"
              />
            </li>
          ))}
        </ul>
        <div className="grid gap-4 sm:grid-cols-2">
          <Muestra titulo="Píldora" detalle="Botones">
            <span className="flex h-11 w-32 items-center justify-center rounded-full border-2 border-texto text-14 font-semibold">
              44 px
            </span>
          </Muestra>
          <Muestra titulo="12 px" detalle="Campos de formulario">
            <span className="h-12 w-32 rounded-campo border border-borde-control bg-superficie" />
          </Muestra>
          <Muestra titulo="20 px" detalle="Tarjetas (único radio)">
            <span className="h-16 w-32 rounded-tarjeta border border-borde-suave bg-superficie" />
          </Muestra>
          <Muestra titulo="Sombra firma" detalle="Solo el botón primario">
            <span className="h-11 w-32 rounded-full bg-accion shadow-firma" />
          </Muestra>
        </div>
      </div>
    </Seccion>
  );
}

function Muestra({
  titulo,
  detalle,
  children,
}: {
  titulo: string;
  detalle: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-tarjeta border border-borde-suave bg-superficie-alterna p-6">
      {children}
      <div>
        <p className="text-14 font-bold">{titulo}</p>
        <p className="text-12 text-texto-suave">{detalle}</p>
      </div>
    </div>
  );
}

/* ---------- Botones ---------- */

const variantesBoton = [
  {
    variante: "primario" as const,
    nombre: "Primario",
    uso: "Acción principal y compra. Coral con texto tinta y la sombra firma.",
  },
  {
    variante: "secundario" as const,
    nombre: "Secundario",
    uso: "Acciones alternativas. Borde tinta que se rellena al pasar el ratón.",
  },
  {
    variante: "terciario" as const,
    nombre: "Terciario",
    uso: "Acciones discretas y enlaces de navegación.",
  },
];

function SeccionBotones() {
  return (
    <Seccion
      id="botones"
      titulo="Botones"
      alterna
      descripcion="Tres niveles de importancia, todos con forma de píldora y 44 px de alto como mínimo. El foco se marca con un contorno tinta visible sobre cualquier fondo."
    >
      <div className="space-y-6">
        {variantesBoton.map((v) => (
          <div
            key={v.variante}
            className="space-y-4 rounded-tarjeta border border-borde-suave bg-superficie p-6"
          >
            <div>
              <Subtitulo>{v.nombre}</Subtitulo>
              <p className="texto-pequeno text-texto-suave">{v.uso}</p>
            </div>
            <div className="flex flex-wrap items-end gap-x-6 gap-y-6">
              <Estado etiqueta="Normal">
                <Boton variante={v.variante}>Comprar</Boton>
              </Estado>
              <Estado etiqueta="Hover">
                <Boton variante={v.variante} estado="hover">
                  Comprar
                </Boton>
              </Estado>
              <Estado etiqueta="Foco">
                <Boton variante={v.variante} estado="foco">
                  Comprar
                </Boton>
              </Estado>
              <Estado etiqueta="Deshabilitado">
                <Boton variante={v.variante} disabled>
                  Comprar
                </Boton>
              </Estado>
              <Estado etiqueta="Cargando">
                <Boton variante={v.variante} cargando textoCargando="Procesando…">
                  Comprar
                </Boton>
              </Estado>
            </div>
          </div>
        ))}
        <div className="flex flex-wrap items-end gap-6 rounded-tarjeta border border-borde-suave bg-superficie p-6">
          <Estado etiqueta="Grande (52 px)">
            <Boton tamano="lg">
              Explorar cursos <ArrowRight aria-hidden="true" />
            </Boton>
          </Estado>
          <Estado etiqueta="Con icono">
            <Boton variante="secundario">
              <ShoppingBag aria-hidden="true" /> Ver carrito
            </Boton>
          </Estado>
          <Estado etiqueta="Solo icono (44 × 44)">
            <Boton variante="terciario" tamano="icono" aria-label="Mi perfil">
              <User aria-hidden="true" />
            </Boton>
          </Estado>
        </div>
      </div>
    </Seccion>
  );
}

function Estado({ etiqueta, children }: { etiqueta: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-2">
      {children}
      <span className="text-12 text-texto-suave">{etiqueta}</span>
    </div>
  );
}

/* ---------- Formularios ---------- */

function SeccionFormularios() {
  return (
    <Seccion
      id="formularios"
      titulo="Formularios"
      descripcion="Campos de 48 px con letra de 16 px (el móvil no hace zoom al escribir), etiqueta siempre visible y borde con contraste 3:1. Los errores combinan color, icono y texto."
    >
      <div className="grid gap-6 rounded-tarjeta border border-borde-suave bg-superficie p-6 md:grid-cols-2 md:p-8">
        <Campo etiqueta="Nombre" placeholder="Tu nombre" autoComplete="off" />
        <Campo
          etiqueta="Email"
          type="email"
          placeholder="nombre@ejemplo.es"
          ayuda="Te enviaremos la confirmación a esta dirección."
          autoComplete="off"
        />
        <Campo
          etiqueta="Ciudad"
          defaultValue="Valencia"
          estado="foco"
          ayuda="Estado de foco."
          autoComplete="off"
        />
        <Campo
          etiqueta="Teléfono"
          type="tel"
          defaultValue="96 123"
          error="Introduce un teléfono de 9 cifras."
          autoComplete="off"
        />
        <Campo
          etiqueta="Código promocional"
          placeholder="No disponible"
          disabled
          ayuda="Campo deshabilitado."
        />
        <div className="hidden md:block" />
        <AreaTexto
          etiqueta="Mensaje para la academia"
          placeholder="Cuéntanos qué te gustaría aprender"
          ayuda="Máximo 500 caracteres."
        />
        <AreaTexto
          etiqueta="Motivo de la devolución"
          error="Explica el motivo para poder ayudarte."
        />
      </div>
    </Seccion>
  );
}

/* ---------- Etiquetas y progreso ---------- */

function SeccionIndicadores() {
  return (
    <Seccion
      id="indicadores"
      titulo="Etiquetas, rótulos y progreso"
      alterna
      descripcion="Los rótulos van en tinta o piedra oscura con un acento coral decorativo, para que nunca se confundan con un error. El progreso es lavanda y «Completado» no usa verde."
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-6 rounded-tarjeta border border-borde-suave bg-superficie p-6">
          <Subtitulo>Etiquetas</Subtitulo>
          <div className="flex flex-wrap gap-3">
            <Etiqueta>Branding</Etiqueta>
            <Etiqueta tono="suave">Ilustración</Etiqueta>
            <Etiqueta tono="piedra">Diseño</Etiqueta>
            <Etiqueta tono="tinta">Herramientas</Etiqueta>
            <EtiquetaDemo>Demo</EtiquetaDemo>
          </div>
          <Subtitulo>Rótulos</Subtitulo>
          <div className="space-y-3">
            <Rotulo>Continuar aprendiendo</Rotulo>
            <Rotulo acento="punto">Catálogo · 5 cursos</Rotulo>
            <Rotulo suave>Lunes, 26 de octubre</Rotulo>
          </div>
        </div>
        <div className="space-y-6 rounded-tarjeta border border-borde-suave bg-superficie p-6">
          <Subtitulo>Progreso</Subtitulo>
          <BarraProgreso valor={0} etiqueta="Ejemplo sin empezar" />
          <BarraProgreso valor={40} etiqueta="Ejemplo en curso" />
          <BarraProgreso valor={100} etiqueta="Ejemplo completado" />
        </div>
      </div>
    </Seccion>
  );
}

/* ---------- Tarjetas ---------- */

function SeccionTarjetas() {
  const [primero, segundo] = cursosPublicados;
  return (
    <Seccion
      id="tarjetas"
      titulo="Tarjetas"
      descripcion="Un único radio de 20 px y borde claro decorativo. La tarjeta del catálogo es un enlace completo; la de progreso muestra la barra lavanda y su siguiente paso."
    >
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {primero && <TarjetaCurso curso={primero} />}
        {segundo && <TarjetaCurso curso={segundo} />}
        {primero && <TarjetaProgreso curso={primero} progreso={65} />}
        {segundo && <TarjetaProgreso curso={segundo} progreso={100} />}
      </div>
      <div className="space-y-4">
        <Subtitulo>Barra de compra (móvil)</Subtitulo>
        <p className="texto-cuerpo max-w-2xl text-texto-suave">
          Fija abajo en la ficha de curso, solo por debajo de tableta y solo mientras la tarjeta de
          compra no se ve. Respeta el área segura inferior y nunca tapa el foco del teclado.
        </p>
        <Marco titulo="Móvil · barra de compra visible" movil>
          <BarraCompra
            fija={false}
            visible
            precio="189 €"
            onComprar={() => toast("Ejemplo: aquí se abriría la compra.")}
          />
        </Marco>
      </div>
    </Seccion>
  );
}

/* ---------- Navegación ---------- */

const vistasDemo: readonly VistaAlumno[] = [
  { id: "aprendizaje", label: "Mi aprendizaje", icono: Layers },
  { id: "cursos", label: "Mis cursos", icono: BookOpen },
  { id: "perfil", label: "Mi perfil", icono: User },
];

function Marco({
  titulo,
  movil = false,
  children,
}: {
  titulo: string;
  movil?: boolean;
  children: ReactNode;
}) {
  return (
    <figure className={cn("space-y-3", movil ? "mx-auto w-full max-w-[390px]" : "hidden md:block")}>
      <div className="overflow-hidden rounded-tarjeta border border-borde-control bg-fondo">
        {children}
      </div>
      <figcaption className="text-center text-12 text-texto-suave">{titulo}</figcaption>
    </figure>
  );
}

function SeccionNavegacion() {
  const [vista, setVista] = useState("aprendizaje");
  const [vistaMovil, setVistaMovil] = useState("cursos");
  const cerrar = () => toast("Ejemplo: aquí se cerraría la sesión.");
  return (
    <Seccion
      id="navegacion"
      titulo="Navegación"
      alterna
      descripcion="Navegación pública y de alumno en Manrope. En el móvil se agrupa en un menú desplegable con objetivos de 44 px o más; así ya no se cortan pestañas ni se esconde «Cerrar sesión»."
    >
      <div className="space-y-8">
        <Subtitulo>Pública</Subtitulo>
        <Marco titulo="Escritorio · página Cursos activa">
          <NavPublica rutaActual="/cursos" cuenta={{ estado: "invitado" }} />
        </Marco>
        <Marco titulo="Móvil · menú desplegado" movil>
          <NavPublica rutaActual="/cursos" cuenta={{ estado: "invitado" }} menuAbiertoInicial />
        </Marco>

        <Subtitulo>Área de alumno</Subtitulo>
        <Marco titulo="Escritorio · pestañas con «Cerrar sesión» siempre visible">
          <NavAlumno
            nombre="Elena Martínez"
            rol="Alumna"
            vistas={vistasDemo}
            vistaActiva={vista}
            onCambiarVista={setVista}
            onCerrarSesion={cerrar}
          />
        </Marco>
        <Marco titulo="Móvil · menú desplegado" movil>
          <NavAlumno
            nombre="Elena Martínez"
            rol="Alumna"
            vistas={vistasDemo}
            vistaActiva={vistaMovil}
            onCambiarVista={setVistaMovil}
            onCerrarSesion={cerrar}
            menuAbiertoInicial
          />
        </Marco>
      </div>
    </Seccion>
  );
}

/* ---------- Temario de la lección ---------- */

const modulosDemo: ModuloTemario[] = [
  {
    titulo: "Módulo 1 · Investigación y concepto",
    lecciones: [
      { id: "demo-1", titulo: "Bienvenida y cómo aprovechar el curso", completada: true },
      { id: "demo-2", titulo: "Briefing: escuchar antes de dibujar", completada: true },
      { id: "demo-3", titulo: "Moodboards con intención", completada: false },
    ],
  },
  {
    titulo: "Módulo 2 · Símbolo y logotipo",
    lecciones: [
      { id: "demo-4", titulo: "Bocetos rápidos", completada: false },
      { id: "demo-5", titulo: "Del boceto al vector", completada: false },
    ],
  },
];

function SeccionTemario() {
  const [actual, setActual] = useState("demo-3");
  const [hojaAbierta, setHojaAbierta] = useState(false);
  return (
    <Seccion
      id="temario"
      titulo="Temario de la lección"
      descripcion="Panel tinta con filas de 44 px. La lección actual se marca en lavanda (seleccionado) y en negrita; las completadas llevan un círculo lavanda con check y el texto «completada» para lectores de pantalla. En el móvil se abre en un panel lateral con el mismo aspecto."
    >
      <div className="flex flex-col gap-8 md:flex-row md:items-start">
        <div className="w-full max-w-80 space-y-6 rounded-tarjeta bg-tinta-900 px-4 py-6 text-marfil-100">
          <div className="space-y-4 px-3">
            <p className="font-display text-20 font-normal">Diseña una identidad visual</p>
            <BarraProgreso valor={40} etiqueta="Progreso del ejemplo" sobreOscuro />
          </div>
          <TemarioLeccion modulos={modulosDemo} actual={actual} onSeleccionar={setActual} />
        </div>
        <div className="max-w-sm space-y-4">
          <Subtitulo>Móvil</Subtitulo>
          <p className="texto-cuerpo text-texto-suave">
            Panel lateral con esquinas de 20 px, título en Fraunces y botón de cierre de 44 px.
          </p>
          <Boton variante="secundario" onClick={() => setHojaAbierta(true)}>
            Abrir el temario
          </Boton>
        </div>
      </div>
      <HojaTemario
        abierto={hojaAbierta}
        onCambiarAbierto={setHojaAbierta}
        tituloCurso="Diseña una identidad visual"
        progreso={40}
        modulos={modulosDemo}
        actual={actual}
        onSeleccionar={(id) => {
          setActual(id);
          setHojaAbierta(false);
        }}
      />
    </Seccion>
  );
}

/* ---------- Estados ---------- */

function SeccionEstados() {
  return (
    <Seccion
      id="estados"
      titulo="Carga, vacío y error"
      descripcion="Tres estados reutilizables para la fase 3: la carga en piedra imita la forma del contenido, el estado vacío propone el siguiente paso y el error explica qué pasó y cómo reintentarlo."
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3">
          <p className="text-14 font-bold">Cargando</p>
          <EsqueletoTarjeta />
        </div>
        <div className="space-y-3">
          <p className="text-14 font-bold">Vacío</p>
          <EstadoVacio
            icono={BookOpen}
            titulo="Aún no tienes cursos"
            descripcion="Cuando te matricules en un curso aparecerá aquí con tu progreso."
            accion={
              <Boton asChild>
                <Link to="/cursos">Explorar cursos</Link>
              </Boton>
            }
          />
        </div>
        <div className="space-y-3">
          <p className="text-14 font-bold">Error</p>
          <MensajeError
            titulo="No hemos podido cargar tus cursos"
            descripcion="Comprueba tu conexión e inténtalo de nuevo. Tu progreso está a salvo."
            onReintentar={() => toast("Ejemplo: aquí se repetiría la petición.")}
          />
        </div>
      </div>
    </Seccion>
  );
}
