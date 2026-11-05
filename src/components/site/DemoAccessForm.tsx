import { useRef, useState, type FormEvent } from "react";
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
import { establecerNombreDemo, loginSchema, registroSchema } from "@/lib/demo-access";

export function DemoAccessForm({ registro = false, curso }: { registro?: boolean; curso?: string | undefined }) {
  const navigate = useNavigate();
  const formRef = useRef<HTMLFormElement>(null);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [visibles, setVisibles] = useState<Record<string, boolean>>({});
  const [condiciones, setCondiciones] = useState(false);
  const [estado, setEstado] = useState<"listo" | "enviando" | "confirmado">("listo");
  const origen = curso ? getCurso(curso) : undefined;
  const search = origen ? { curso: origen.slug } : {};

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (estado !== "listo") return;
    const form = event.currentTarget;
    const datos = Object.fromEntries(new FormData(form));
    const resultado = (registro ? registroSchema : loginSchema).safeParse({ ...datos, condiciones });
    if (!resultado.success) {
      const next: Record<string, string> = {};
      for (const issue of resultado.error.issues) {
        const field = String(issue.path[0]);
        next[field] ??= issue.message;
      }
      setErrores(next);
      const first = resultado.error.issues[0]?.path[0];
      if (first) form.querySelector<HTMLElement>(`[id="${String(first)}"]`)?.focus();
      return;
    }
    // Extraer exclusivamente el nombre; las contraseñas nunca salen del formulario.
    const nombre = registro && typeof datos["nombre"] === "string" ? datos["nombre"].trim() : null;
    form.reset();
    setErrores({});
    setEstado("enviando");
    await new Promise((resolve) => setTimeout(resolve, 350));
    if (!formRef.current?.isConnected) return;
    establecerNombreDemo(nombre);
    setEstado("confirmado");
    toast.success(registro ? "Registro de demostración completado" : "Acceso de demostración confirmado", {
      description: "No se ha creado ninguna cuenta real ni enviado datos.",
    });
    await new Promise((resolve) => setTimeout(resolve, 900));
    if (formRef.current?.isConnected) await navigate({ to: "/alumno" });
  }

  function field(id: string, label: string, password = false) {
    const error = errores[id];
    return <div className="space-y-2" key={id}>
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input id={id} name={id} type={password ? (visibles[id] ? "text" : "password") : id === "email" ? "email" : "text"}
          autoComplete="off" required maxLength={id === "nombre" ? 80 : id === "email" ? 255 : 128}
          aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : id === "password" && registro ? "password-help" : undefined}
          className={`h-12 bg-card ${password ? "pr-12" : ""}`} disabled={estado !== "listo"} />
        {password && <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1 h-10 w-10"
          disabled={estado !== "listo"} aria-label={`${visibles[id] ? "Ocultar" : "Mostrar"} ${label.toLowerCase()}`}
          aria-pressed={Boolean(visibles[id])} onClick={() => setVisibles((prev) => ({ ...prev, [id]: !prev[id] }))}>
          {visibles[id] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </Button>}
      </div>
      {id === "password" && registro && <p id="password-help" className="text-xs text-muted-foreground">Al menos 8 caracteres. Utiliza una contraseña inventada, no una real.</p>}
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
          <DemoTag>Acceso demo</DemoTag>
          <h1 className="text-4xl font-light md:text-5xl">{registro ? <>Tu espacio para <em>crear</em>.</> : <>Qué bien verte <em>de nuevo</em>.</>}</h1>
          <p className="text-muted-foreground">{registro ? "Registro de demostración" : "Iniciar sesión de demostración"}</p>
          <p className="text-sm text-muted-foreground">Acceso de demostración: no utilizamos cuentas reales. Utiliza datos ficticios.</p>
          {origen && <p className="border-l-2 border-coral pl-3 text-sm">Curso seleccionado: {origen.titulo}</p>}
        </header>
        <form ref={formRef} noValidate onSubmit={submit} className="space-y-5" aria-busy={estado === "enviando"}>
          {Object.keys(errores).length > 0 && <p role="alert" className="text-sm text-destructive">Revisa los campos indicados antes de continuar.</p>}
          {registro && field("nombre", "Nombre")}
          {field("email", "Email")}
          {field("password", "Contraseña", true)}
          {registro && field("confirmacion", "Confirmar contraseña", true)}
          {registro && <div className="space-y-2">
            <div className="flex items-start gap-3">
              <Checkbox id="condiciones" checked={condiciones} onCheckedChange={(value) => setCondiciones(value === true)} disabled={estado !== "listo"}
                aria-invalid={Boolean(errores["condiciones"])} aria-describedby={errores["condiciones"] ? "condiciones-error" : undefined} />
              <Label htmlFor="condiciones" className="block text-sm font-normal leading-relaxed">Acepto las condiciones ilustrativas de esta demostración; no constituye un registro real.</Label>
            </div>
            {errores["condiciones"] && <p id="condiciones-error" className="text-sm text-destructive">{errores["condiciones"]}</p>}
          </div>}
          <div role="status" aria-live="polite" className="text-sm text-success">
            {estado === "confirmado" ? "Demostración confirmada. No se ha creado ninguna cuenta real. Abriendo el panel…" : estado === "enviando" ? "Preparando la demostración…" : null}
          </div>
          <Button variant="coral" size="lg" type="submit" className="w-full" disabled={estado !== "listo"}>
            {estado === "enviando" ? <LoaderCircle className="motion-safe:animate-spin" /> : <ArrowRight />}
            {estado === "confirmado" ? "Acceso demo confirmado" : estado === "enviando" ? "Preparando…" : registro ? "Crear acceso demo" : "Entrar"}
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          {registro ? "¿Ya tienes acceso? " : "¿Es tu primera vez? "}
          <Link to={registro ? "/login" : "/registro"} search={search} className="font-semibold text-foreground underline underline-offset-4">
            {registro ? "Iniciar sesión demo" : "Crear acceso demo"}
          </Link>
        </p>
      </div>
    </section>
  </SiteShell>;
}