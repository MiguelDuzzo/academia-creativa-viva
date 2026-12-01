import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, Mail } from "lucide-react";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";
import { Boton, Campo, ErrorCampo, Rotulo } from "@/components/sistema";
import { cn } from "@/lib/utils";
import { SiteShell } from "./SiteLayout";
import { getCurso } from "@/data/mock";
import { loginSchema, registroSchema, type DestinoLogin } from "@/lib/demo-access";
import { supabase } from "@/integrations/supabase/client";
import { obtenerPerfil, type Perfil } from "@/lib/auth";
import { destinoPorRol, esEmailRegistrado, mensajeErrorAuth } from "@/lib/auth-helpers";

type Estado = "listo" | "enviando" | "confirmado" | "revisar-email";

// Los campos de credenciales no tienen `name`: un envío HTML nativo (antes de que React
// hidrate o sin JavaScript) no puede serializarlos. Los valores se leen por su `id`.
const CAMPOS_LOGIN = ["email", "password"] as const;
const CAMPOS_REGISTRO = ["nombre", "email", "password", "confirmacion"] as const;

function leerCampos(form: HTMLFormElement, ids: readonly string[]): Record<string, string> {
  const datos: Record<string, string> = {};
  for (const id of ids) {
    const campo = form.elements.namedItem(id);
    if (campo instanceof HTMLInputElement) datos[id] = campo.value;
  }
  return datos;
}

export function AuthAccessForm({
  registro = false,
  curso,
  destino,
}: {
  registro?: boolean;
  curso?: string | undefined;
  destino?: DestinoLogin | undefined;
}) {
  const navigate = useNavigate();
  const formRef = useRef<HTMLFormElement>(null);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [visibles, setVisibles] = useState<Record<string, boolean>>({});
  const [condiciones, setCondiciones] = useState(false);
  const [estado, setEstado] = useState<Estado>("listo");
  // Hasta hidratar, el único botón de envío está desactivado: el navegador no permite
  // enviar el formulario ni con clic ni con Intro.
  const [hidratado, setHidratado] = useState(false);
  useEffect(() => setHidratado(true), []);
  const origen = curso ? getCurso(curso) : undefined;
  const search = origen ? { curso: origen.slug } : {};

  async function entrarConPerfil(userId: string) {
    const perfil: Perfil = await obtenerPerfil(userId);
    setEstado("confirmado");
    toast.success(registro ? "Cuenta creada" : "Sesión iniciada", {
      description: `Perfil cargado: ${perfil.full_name.trim() || perfil.email}.`,
    });
    // Solo el login vuelve a la lección solicitada; sus guards comprueban de nuevo
    // sesión, perfil y matrícula antes de mostrar contenido.
    if (!registro && destino === "leccion" && origen) {
      await navigate({ to: "/alumno/leccion", search: { curso: origen.slug }, replace: true });
      return;
    }
    await navigate({ to: destinoPorRol(perfil.role) });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (estado !== "listo") return;
    const form = event.currentTarget;
    const datos = leerCampos(form, registro ? CAMPOS_REGISTRO : CAMPOS_LOGIN);
    const resultado = (registro ? registroSchema : loginSchema).safeParse({
      ...datos,
      condiciones,
    });
    if (!resultado.success) {
      const next: Record<string, string> = {};
      for (const issue of resultado.error.issues) {
        const field = String(issue.path[0]);
        next[field] ??= issue.message;
      }
      setErrores(next);
      setErrorGeneral(null);
      const first = resultado.error.issues[0]?.path[0];
      if (first) form.querySelector<HTMLElement>(`[id="${String(first)}"]`)?.focus();
      return;
    }

    setErrores({});
    setErrorGeneral(null);
    setEstado("enviando");
    const nombre =
      "nombre" in resultado.data && typeof resultado.data.nombre === "string"
        ? resultado.data.nombre.trim()
        : null;
    try {
      if (registro) {
        if (nombre === null) throw new Error("Faltan los datos de registro.");
        const { data, error } = await supabase.auth.signUp({
          email: resultado.data.email,
          password: resultado.data.password,
          options: {
            data: { full_name: nombre },
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) throw error;
        const user = data.user;
        if (!user) throw new Error("Supabase no ha devuelto el usuario registrado.");

        if (!data.session) {
          // Con confirmación por correo, Supabase puede devolver un usuario sin
          // identidades cuando el email ya estaba registrado.
          if (Array.isArray(user.identities) && user.identities.length === 0) {
            setErrores({
              email: "Este email ya tiene una cuenta. Inicia sesión o utiliza otro email.",
            });
            setEstado("listo");
            form.querySelector<HTMLElement>("#email")?.focus();
            return;
          }
          setEstado("revisar-email");
          toast.success("Cuenta pendiente de confirmación", {
            description: "Comprueba tu correo para confirmar la cuenta antes de iniciar sesión.",
          });
          return;
        }
        form.reset();
        setCondiciones(false);
        await entrarConPerfil(user.id);
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: resultado.data.email,
          password: resultado.data.password,
        });
        if (error) throw error;
        form.reset();
        await entrarConPerfil(data.user.id);
      }
    } catch (error) {
      if (!formRef.current?.isConnected) return;
      setEstado("listo");
      if (esEmailRegistrado(error)) {
        setErrores({ email: mensajeErrorAuth(error, "registro") });
        form.querySelector<HTMLElement>("#email")?.focus();
      } else {
        setErrorGeneral(mensajeErrorAuth(error, registro ? "registro" : "login"));
      }
    }
  }

  // Presentación con el sistema de diseño (Campo, Boton, ErrorCampo). Los ids, tipos,
  // autocompletado y la ausencia de `name` se mantienen: la lógica de envío no cambia.
  function field(id: string, label: string, password = false) {
    const error = errores[id];
    const visible = Boolean(visibles[id]);
    return (
      <Campo
        key={id}
        id={id}
        etiqueta={label}
        error={error}
        ayuda={id === "password" && registro ? "Al menos 8 caracteres." : undefined}
        type={password ? (visible ? "text" : "password") : id === "email" ? "email" : "text"}
        autoComplete={
          password
            ? registro
              ? "new-password"
              : "current-password"
            : id === "email"
              ? "email"
              : "name"
        }
        // aria-required en lugar de required: todos son obligatorios y así la etiqueta
        // no repite «(obligatorio)» en cada campo.
        aria-required="true"
        maxLength={id === "nombre" ? 80 : id === "email" ? 255 : 128}
        disabled={estado !== "listo"}
        accionFinal={
          password ? (
            <Boton
              variante="terciario"
              tamano="icono"
              className="[&_svg]:size-5"
              disabled={estado !== "listo"}
              // Nombre fijo; aria-pressed indica si la contraseña se está mostrando.
              aria-label={`Mostrar ${label.toLowerCase()}`}
              aria-pressed={visible}
              onClick={() => setVisibles((prev) => ({ ...prev, [id]: !prev[id] }))}
            >
              {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
            </Boton>
          ) : undefined
        }
      />
    );
  }

  const claseEnlace =
    "inline-flex min-h-11 items-center gap-2 rounded-full font-sans text-14 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foco";

  const textoBoton =
    estado === "confirmado"
      ? "Sesión iniciada"
      : estado === "revisar-email"
        ? "Confirma tu correo para continuar"
        : registro
          ? "Crear cuenta"
          : "Entrar";

  return (
    <SiteShell>
      <section className="container-ed py-12 md:py-16">
        {/* Login y registro comparten composición, ancho (512px) y escala de títulos. */}
        <div className="mx-auto max-w-lg">
          <Link
            to={origen ? "/cursos/$slug" : "/cursos"}
            params={origen ? { slug: origen.slug } : {}}
            className={cn(
              claseEnlace,
              "mb-6 font-medium text-texto-suave hover:text-texto hover:underline",
            )}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />{" "}
            {origen ? "Volver al curso" : "Volver a cursos"}
          </Link>
          <header className="mb-8 space-y-4">
            <Rotulo>{registro ? "Crear cuenta" : "Iniciar sesión"}</Rotulo>
            <h1 className="texto-h1">
              {registro ? (
                <>
                  Tu espacio para <em>crear</em>.
                </>
              ) : (
                <>
                  Qué bien verte <em>de nuevo</em>.
                </>
              )}
            </h1>
            <p className="texto-cuerpo text-texto-suave">
              {registro
                ? "Introduce tus datos para crear tu acceso a la academia."
                : "Accede con tu email y contraseña para continuar tu aprendizaje."}
            </p>
            {origen && (
              <p className="texto-pequeno border-l-2 border-coral-500 pl-3 text-texto">
                Curso seleccionado: {origen.titulo}
              </p>
            )}
          </header>
          <form
            ref={formRef}
            noValidate
            onSubmit={submit}
            className="space-y-6 rounded-tarjeta border border-borde-suave bg-superficie p-6 md:p-8"
            aria-busy={estado === "enviando"}
          >
            {(Object.keys(errores).length > 0 || errorGeneral) && (
              <div
                role="alert"
                className="texto-pequeno flex items-start gap-3 rounded-campo bg-error-fondo p-4 font-medium text-error"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>{errorGeneral ?? "Revisa los campos indicados antes de continuar."}</p>
              </div>
            )}
            {registro && field("nombre", "Nombre")}
            {field("email", "Email")}
            {field("password", "Contraseña", true)}
            {registro && field("confirmacion", "Confirmar contraseña", true)}
            {registro && (
              <div className="space-y-2">
                {/* La etiqueta también marca la casilla: zona pulsable de 44px de alto. */}
                <div className="flex min-h-11 items-start gap-3">
                  <Checkbox
                    id="condiciones"
                    checked={condiciones}
                    onCheckedChange={(value) => setCondiciones(value === true)}
                    disabled={estado !== "listo"}
                    aria-invalid={Boolean(errores["condiciones"])}
                    aria-describedby={errores["condiciones"] ? "condiciones-error" : undefined}
                    className="mt-0.5 h-5 w-5 border-borde-control shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foco focus-visible:ring-0 aria-invalid:border-2 aria-invalid:border-error"
                  />
                  <label htmlFor="condiciones" className="texto-pequeno cursor-pointer text-texto">
                    He revisado los datos y confirmo que quiero crear esta cuenta.
                  </label>
                </div>
                {errores["condiciones"] && (
                  <ErrorCampo id="condiciones-error">{errores["condiciones"]}</ErrorCampo>
                )}
              </div>
            )}
            <div role="status" aria-live="polite">
              {estado === "enviando" && (
                // El botón ya muestra la carga; aquí solo se anuncia.
                <p className="sr-only">
                  {registro ? "Creando tu cuenta…" : "Comprobando tus datos…"}
                </p>
              )}
              {estado === "confirmado" && (
                <p className="texto-pequeno flex items-center gap-2 font-semibold text-progreso">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Sesión iniciada. Abriendo
                  tu panel…
                </p>
              )}
              {estado === "revisar-email" && (
                <p className="texto-pequeno flex items-start gap-3 rounded-campo bg-lavanda-100 p-4 text-texto">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> Comprueba tu
                  correo para confirmar la cuenta. Después podrás iniciar sesión.
                </p>
              )}
            </div>
            {/* Único botón principal de la pantalla. Desactivado hasta hidratar; mientras envía
                conserva su color con indicador de carga (no admite un segundo envío). */}
            <Boton
              type="submit"
              tamano="lg"
              className="w-full"
              disabled={!hidratado || estado === "confirmado" || estado === "revisar-email"}
              cargando={estado === "enviando"}
              textoCargando={registro ? "Creando cuenta…" : "Entrando…"}
            >
              <ArrowRight aria-hidden="true" /> {textoBoton}
            </Boton>
          </form>
          {estado === "revisar-email" && (
            <Boton variante="secundario" className="mt-4 w-full" asChild>
              <Link to="/login" search={search}>
                Ir a iniciar sesión
              </Link>
            </Boton>
          )}
          <p className="texto-pequeno mt-6 flex flex-wrap items-center justify-center gap-x-1 text-texto-suave">
            {registro ? "¿Ya tienes cuenta?" : "¿Es tu primera vez?"}
            <Link
              to={registro ? "/login" : "/registro"}
              search={search}
              className={cn(claseEnlace, "px-2 font-semibold text-texto underline")}
            >
              {registro ? "Iniciar sesión" : "Crear cuenta"}
            </Link>
          </p>
        </div>
      </section>
    </SiteShell>
  );
}
