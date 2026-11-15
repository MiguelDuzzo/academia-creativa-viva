import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, ArrowLeft, ArrowRight, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { DemoTag } from "./Brand";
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
    const resultado = (registro ? registroSchema : loginSchema).safeParse({ ...datos, condiciones });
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
    const nombre = "nombre" in resultado.data && typeof resultado.data.nombre === "string"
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
            setErrores({ email: "Este email ya tiene una cuenta. Inicia sesión o utiliza otro email." });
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

  function field(id: string, label: string, password = false) {
    const error = errores[id];
    return <div className="space-y-2" key={id}>
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input id={id} type={password ? (visibles[id] ? "text" : "password") : id === "email" ? "email" : "text"}
          autoComplete={password ? (registro ? "new-password" : "current-password") : id === "email" ? "email" : "name"}
          required maxLength={id === "nombre" ? 80 : id === "email" ? 255 : 128}
          aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : id === "password" && registro ? "password-help" : undefined}
          className={`h-12 bg-card ${password ? "pr-12" : ""}`} disabled={estado !== "listo"} />
        {password && <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1 h-10 w-10"
          disabled={estado !== "listo"} aria-label={`${visibles[id] ? "Ocultar" : "Mostrar"} ${label.toLowerCase()}`}
          aria-pressed={Boolean(visibles[id])} onClick={() => setVisibles((prev) => ({ ...prev, [id]: !prev[id] }))}>
          {visibles[id] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </Button>}
      </div>
      {id === "password" && registro && <p id="password-help" className="text-xs text-muted-foreground">Al menos 8 caracteres.</p>}
      {error && <p id={`${id}-error`} className="text-sm text-destructive">{error}</p>}
    </div>;
  }

  return <SiteShell>
    <section className="container-ed py-12 md:py-16">
      <div className="mx-auto max-w-lg">
        <Link to={origen ? "/cursos/$slug" : "/cursos"} params={origen ? { slug: origen.slug } : {}} className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> {origen ? "Volver al curso" : "Volver a cursos"}
        </Link>
        <header className="mb-8 space-y-4">
          <DemoTag>{registro ? "Nueva cuenta" : "Área personal"}</DemoTag>
          <h1 className="text-4xl font-light md:text-5xl">{registro ? <>Tu espacio para <em>crear</em>.</> : <>Qué bien verte <em>de nuevo</em>.</>}</h1>
          <p className="text-muted-foreground">{registro ? "Crea tu cuenta" : "Iniciar sesión"}</p>
          <p className="text-sm text-muted-foreground">{registro ? "Introduce tus datos para crear tu acceso a la academia." : "Accede con tu email y contraseña para continuar tu aprendizaje."}</p>
          {origen && <p className="border-l-2 border-coral pl-3 text-sm">Curso seleccionado: {origen.titulo}</p>}
        </header>
        <form ref={formRef} noValidate onSubmit={submit} className="space-y-5" aria-busy={estado === "enviando"}>
          {(Object.keys(errores).length > 0 || errorGeneral) && <div role="alert" className="space-y-1 text-sm text-destructive">
            {errorGeneral ? <p>{errorGeneral}</p> : <p>Revisa los campos indicados antes de continuar.</p>}
          </div>}
          {registro && field("nombre", "Nombre")}
          {field("email", "Email")}
          {field("password", "Contraseña", true)}
          {registro && field("confirmacion", "Confirmar contraseña", true)}
          {registro && <div className="space-y-2">
            <div className="flex items-start gap-3">
              <Checkbox id="condiciones" checked={condiciones} onCheckedChange={(value) => setCondiciones(value === true)} disabled={estado !== "listo"}
                aria-invalid={Boolean(errores["condiciones"])} aria-describedby={errores["condiciones"] ? "condiciones-error" : undefined} />
              <Label htmlFor="condiciones" className="block text-sm font-normal leading-relaxed">He revisado los datos y confirmo que quiero crear esta cuenta.</Label>
            </div>
            {errores["condiciones"] && <p id="condiciones-error" className="text-sm text-destructive">{errores["condiciones"]}</p>}
          </div>}
          <div role="status" aria-live="polite" className="text-sm text-success">
            {estado === "confirmado" ? "Sesión iniciada. Abriendo tu panel…" : estado === "enviando" ? (registro ? "Creando tu cuenta…" : "Comprobando tus datos…") : estado === "revisar-email" ? "Comprueba tu correo para confirmar la cuenta. Después podrás iniciar sesión." : null}
          </div>
          <Button variant="coral" size="lg" type="submit" className="w-full" disabled={!hidratado || estado !== "listo"}>
            {estado === "enviando" ? <LoaderCircle className="motion-safe:animate-spin" /> : <ArrowRight />}
            {estado === "confirmado" ? "Sesión iniciada" : estado === "enviando" ? (registro ? "Creando cuenta…" : "Entrando…") : estado === "revisar-email" ? "Confirma tu correo para continuar" : registro ? "Crear cuenta" : "Entrar"}
          </Button>
        </form>
        {estado === "revisar-email" && <Button variant="outline" className="mt-4 w-full" asChild>
          <Link to="/login" search={search}>Ir a iniciar sesión</Link>
        </Button>}
        <p className="mt-6 text-center text-sm text-muted-foreground">
          {registro ? "¿Ya tienes cuenta? " : "¿Es tu primera vez? "}
          <Link to={registro ? "/login" : "/registro"} search={search} className="font-semibold text-foreground underline underline-offset-4">
            {registro ? "Iniciar sesión" : "Crear cuenta"}
          </Link>
        </p>
      </div>
    </section>
  </SiteShell>;
}
