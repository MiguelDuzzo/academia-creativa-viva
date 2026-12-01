import { useEffect, useId, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { LogOut, Menu, X, type LucideIcon } from "lucide-react";
import { Logo } from "@/components/site/Brand";
import { cn } from "@/lib/utils";
import { Boton } from "./Boton";
import { EtiquetaDemo } from "./Etiqueta";

// Componentes de presentación: reciben los datos por props y no leen la sesión.
// Usan consultas de contenedor (@container) para que la versión móvil dependa del ancho
// disponible; así /sistema-diseno puede mostrarla dentro de un marco de 390px.

const claseFoco =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foco";

/** Abre y cierra el menú móvil; Escape lo cierra. */
function useMenu(abiertoInicial: boolean) {
  const [abierto, setAbierto] = useState(abiertoInicial);
  useEffect(() => {
    if (!abierto) return;
    const cerrarConEscape = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") setAbierto(false);
    };
    window.addEventListener("keydown", cerrarConEscape);
    return () => window.removeEventListener("keydown", cerrarConEscape);
  }, [abierto]);
  return [abierto, setAbierto] as const;
}

function BotonMenu({
  abierto,
  controla,
  onClick,
}: {
  abierto: boolean;
  controla: string;
  onClick: () => void;
}) {
  return (
    <Boton
      variante="terciario"
      tamano="icono"
      className="@3xl:hidden [&_svg]:size-6"
      aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
      aria-expanded={abierto}
      aria-controls={controla}
      onClick={onClick}
    >
      {abierto ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
    </Boton>
  );
}

export type RutaPublica = "/" | "/cursos" | "/sobre";
export const enlacesPublicos: readonly { to: RutaPublica; label: string }[] = [
  { to: "/", label: "Inicio" },
  { to: "/cursos", label: "Cursos" },
  { to: "/sobre", label: "Sobre la academia" },
];

export type CuentaNavegacion =
  | { estado: "invitado" }
  | { estado: "cargando" }
  | { estado: "conectada"; destino: "/alumno" | "/admin" };

export function NavPublica({
  rutaActual,
  cuenta,
  enlaces = enlacesPublicos,
  busquedaAcceso = {},
  menuAbiertoInicial = false,
  ctaSecundario = false,
  className,
}: {
  rutaActual: string;
  cuenta: CuentaNavegacion;
  /** «Explorar cursos» como secundario, para pantallas con su propia acción principal. */
  ctaSecundario?: boolean;
  /** Curso de origen que el enlace «Iniciar sesión» conserva (ya validado por quien llama). */
  busquedaAcceso?: { curso?: string };
  enlaces?: readonly { to: RutaPublica; label: string }[];
  menuAbiertoInicial?: boolean;
  className?: string;
}) {
  const [abierto, setAbierto] = useMenu(menuAbiertoInicial);
  const idMenu = useId();
  const esActual = (to: RutaPublica) =>
    to === "/" ? rutaActual === "/" : rutaActual.startsWith(to);

  const accesoCuenta = (variante: "terciario" | "secundario", completo = false): ReactNode =>
    cuenta.estado === "cargando" ? (
      <Boton variante={variante} disabled className={cn(completo && "w-full")}>
        Cargando cuenta…
      </Boton>
    ) : (
      <Boton variante={variante} asChild className={cn(completo && "w-full")}>
        {cuenta.estado === "conectada" ? (
          <Link to={cuenta.destino} onClick={() => setAbierto(false)}>
            Mi panel
          </Link>
        ) : (
          <Link to="/login" search={busquedaAcceso} onClick={() => setAbierto(false)}>
            Iniciar sesión
          </Link>
        )}
      </Boton>
    );

  return (
    <header className={cn("@container border-b border-borde-suave bg-fondo text-texto", className)}>
      <div className="mx-auto flex min-h-18 w-full max-w-7xl items-center justify-between gap-4 px-4 @3xl:px-8">
        <Logo className="min-h-11 items-center" />
        <nav className="hidden items-center gap-1 @3xl:flex" aria-label="Principal">
          {enlaces.map((enlace) => {
            const actual = esActual(enlace.to);
            return (
              <Link
                key={enlace.to}
                to={enlace.to}
                aria-current={actual ? "page" : undefined}
                className={cn(
                  "relative inline-flex min-h-11 items-center rounded-full px-4 font-sans text-14 transition-colors",
                  claseFoco,
                  actual
                    ? "font-bold text-texto after:absolute after:inset-x-4 after:bottom-1.5 after:h-0.5 after:rounded-full after:bg-coral-500"
                    : "font-medium text-texto-suave hover:text-texto",
                )}
              >
                {enlace.label}
              </Link>
            );
          })}
        </nav>
        <div className="hidden items-center gap-2 @3xl:flex">
          {accesoCuenta("terciario")}
          <Boton variante={ctaSecundario ? "secundario" : "primario"} asChild>
            <Link to="/cursos">Explorar cursos</Link>
          </Boton>
        </div>
        <BotonMenu abierto={abierto} controla={idMenu} onClick={() => setAbierto(!abierto)} />
      </div>
      {abierto && (
        <div id={idMenu} className="border-t border-borde-suave px-4 pb-6 @3xl:hidden">
          <nav aria-label="Principal (móvil)">
            <ul>
              {enlaces.map((enlace) => {
                const actual = esActual(enlace.to);
                return (
                  <li key={enlace.to} className="border-b border-borde-suave">
                    <Link
                      to={enlace.to}
                      aria-current={actual ? "page" : undefined}
                      onClick={() => setAbierto(false)}
                      className={cn(
                        "flex min-h-14 items-center gap-3 font-sans text-16",
                        claseFoco,
                        actual ? "font-bold" : "font-medium text-texto-suave",
                      )}
                    >
                      {actual && (
                        <span className="h-2 w-2 rounded-full bg-coral-500" aria-hidden="true" />
                      )}
                      {enlace.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="mt-6 grid gap-3">
            {accesoCuenta("secundario", true)}
            <Boton variante={ctaSecundario ? "secundario" : "primario"} asChild className="w-full">
              <Link to="/cursos" onClick={() => setAbierto(false)}>
                Explorar cursos
              </Link>
            </Boton>
          </div>
        </div>
      )}
    </header>
  );
}

export interface VistaAlumno {
  id: string;
  label: string;
  icono: LucideIcon;
}

function iniciales(nombre: string) {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte.charAt(0))
    .join("")
    .toLocaleUpperCase("es-ES");
}

export function NavAlumno({
  nombre,
  rol,
  vistas,
  vistaActiva,
  onCambiarVista,
  onCerrarSesion,
  cerrandoSesion = false,
  menuAbiertoInicial = false,
  className,
}: {
  nombre: string;
  rol: string;
  vistas: readonly VistaAlumno[];
  vistaActiva: string;
  onCambiarVista: (id: string) => void;
  onCerrarSesion: () => void;
  cerrandoSesion?: boolean;
  menuAbiertoInicial?: boolean;
  className?: string;
}) {
  const [abierto, setAbierto] = useMenu(menuAbiertoInicial);
  const idMenu = useId();
  const avatar = (
    <span
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lavanda-300 font-display text-16 italic text-texto"
      aria-hidden="true"
    >
      {iniciales(nombre)}
    </span>
  );

  return (
    <header
      className={cn("@container border-b border-borde-suave bg-superficie text-texto", className)}
    >
      <div className="mx-auto flex min-h-18 w-full max-w-7xl items-center justify-between gap-3 px-4 @3xl:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Logo className="min-h-11 items-center" />
          <EtiquetaDemo className="hidden @xl:inline-flex">Área de alumno</EtiquetaDemo>
        </div>
        <div className="hidden items-center gap-3 @3xl:flex">
          <div className="text-right">
            <p className="font-sans text-14 font-semibold">{nombre}</p>
            <p className="font-sans text-12 text-texto-suave">{rol}</p>
          </div>
          {avatar}
        </div>
        <div className="flex items-center gap-2 @3xl:hidden">
          {avatar}
          <BotonMenu abierto={abierto} controla={idMenu} onClick={() => setAbierto(!abierto)} />
        </div>
      </div>

      <nav className="mx-auto hidden w-full max-w-7xl items-center gap-1 px-8 @3xl:flex" aria-label="Área de alumno">
        {vistas.map((vista) => {
          const activa = vista.id === vistaActiva;
          return (
            <button
              key={vista.id}
              type="button"
              aria-current={activa ? "page" : undefined}
              onClick={() => onCambiarVista(vista.id)}
              className={cn(
                "inline-flex min-h-12 items-center gap-2 border-b-2 px-4 font-sans text-14 transition-colors",
                claseFoco,
                activa
                  ? "border-coral-500 font-bold text-texto"
                  : "border-transparent font-medium text-texto-suave hover:text-texto",
              )}
            >
              <vista.icono className="h-4 w-4" aria-hidden="true" /> {vista.label}
            </button>
          );
        })}
        <Boton
          variante="terciario"
          className="ml-auto"
          cargando={cerrandoSesion}
          textoCargando="Cerrando sesión…"
          onClick={onCerrarSesion}
        >
          <LogOut aria-hidden="true" /> Cerrar sesión
        </Boton>
      </nav>

      {abierto && (
        <div id={idMenu} className="border-t border-borde-suave px-4 pb-6 @3xl:hidden">
          <div className="py-4">
            <p className="font-sans text-16 font-semibold">{nombre}</p>
            <p className="font-sans text-14 text-texto-suave">{rol}</p>
          </div>
          <nav aria-label="Área de alumno (móvil)">
            <ul className="space-y-1">
              {vistas.map((vista) => {
                const activa = vista.id === vistaActiva;
                return (
                  <li key={vista.id}>
                    <button
                      type="button"
                      aria-current={activa ? "page" : undefined}
                      onClick={() => {
                        onCambiarVista(vista.id);
                        setAbierto(false);
                      }}
                      className={cn(
                        "flex min-h-12 w-full items-center gap-3 rounded-campo px-4 text-left font-sans text-16",
                        claseFoco,
                        activa
                          ? "bg-seleccion font-bold"
                          : "font-medium text-texto-suave hover:bg-piedra-100",
                      )}
                    >
                      <vista.icono className="h-5 w-5" aria-hidden="true" /> {vista.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
          <Boton
            variante="secundario"
            className="mt-6 w-full"
            cargando={cerrandoSesion}
            textoCargando="Cerrando sesión…"
            onClick={onCerrarSesion}
          >
            <LogOut aria-hidden="true" /> Cerrar sesión
          </Boton>
        </div>
      )}
    </header>
  );
}
