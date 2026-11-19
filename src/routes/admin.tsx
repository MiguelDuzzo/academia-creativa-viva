import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { BookOpen, CreditCard, Eye, LayoutGrid, Pencil, Search, Settings, Users, ShieldCheck, ShieldOff, ArrowLeft, Inbox, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Logo, DemoTag, ProgressBar } from "@/components/site/Brand";
import { alumnos as alumnosIniciales, compras, cursos, formatEuro, getCurso, type Alumno } from "@/data/mock";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { mensajeErrorAuth } from "@/lib/auth-helpers";
import { RequireAuth } from "@/components/site/AuthGuard";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Panel de gestión — Academia Creativa (demo)" },
      { name: "description", content: "Panel administrativo de demostración: alumnos, cursos, compras y permisos." },
      { property: "og:title", content: "Panel de gestión — Academia Creativa" },
      { property: "og:description", content: "Panel administrativo de demostración." },
    ],
  }),
  component: AdminRoute,
});

function AdminRoute() {
  return <RequireAuth adminOnly><Admin /></RequireAuth>;
}

type Seccion = "resumen" | "cursos" | "alumnos" | "compras" | "ajustes";
const secciones = [
  { id: "resumen" as const, label: "Resumen", icon: LayoutGrid },
  { id: "cursos" as const, label: "Cursos", icon: BookOpen },
  { id: "alumnos" as const, label: "Alumnos", icon: Users },
  { id: "compras" as const, label: "Compras", icon: CreditCard },
  { id: "ajustes" as const, label: "Ajustes", icon: Settings },
];

const estadoTone: Record<string, string> = {
  Activo: "bg-success/15 text-success",
  Inactivo: "bg-stone text-muted-foreground",
  Pendiente: "bg-coral/20 text-foreground",
};

function Admin() {
  const [seccion, setSeccion] = useState<Seccion>("resumen");
  const [rol, setRol] = useState<"laura" | "sara">("laura");
  const [alumnos, setAlumnos] = useState<Alumno[]>(alumnosIniciales);
  const [q, setQ] = useState("");
  const [estado, setEstado] = useState("todos");
  const [selId, setSelId] = useState<string | null>(null);
  const [saliendo, setSaliendo] = useState(false);
  const { perfil, cerrarSesion } = useAuth();
  const navigate = useNavigate();
  const sel = alumnos.find((a) => a.id === selId) ?? null;
  const esAdmin = rol === "laura";

  const logout = async () => {
    if (saliendo) return;
    setSaliendo(true);
    try {
      await cerrarSesion();
      toast.success("Sesión cerrada", { description: "Has salido de tu cuenta." });
      await navigate({ to: "/login", replace: true });
    } catch (error) {
      toast.error(mensajeErrorAuth(error, "logout"));
      setSaliendo(false);
    }
  };

  const filtrados = useMemo(
    () =>
      alumnos.filter(
        (a) =>
          (estado === "todos" || a.estado === estado) &&
          (a.nombre.toLowerCase().includes(q.toLowerCase()) || a.email.toLowerCase().includes(q.toLowerCase())),
      ),
    [alumnos, q, estado],
  );

  const toggleAcceso = (slug: string) => {
    if (!sel) return;
    const tiene = sel.cursos.includes(slug);
    setAlumnos((prev) => prev.map((a) => (a.id === sel.id ? { ...a, cursos: tiene ? a.cursos.filter((c) => c !== slug) : [...a.cursos, slug], estado: !tiene && a.estado === "Pendiente" ? "Activo" : a.estado } : a)));
    const t = getCurso(slug)!.titulo;
    if (tiene) toast(`Acceso revocado`, { description: `${sel.nombre} · ${t}` });
    else toast.success(`Acceso concedido`, { description: `${sel.nombre} · ${t}` });
  };

  const ver = (s: Seccion) => seccion === "resumen" || seccion === s;

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-sidebar p-6 text-sidebar-foreground md:flex">
        <Logo light />
        <p className="eyebrow mt-2 text-sidebar-foreground/50">Panel de gestión</p>
        <nav className="mt-10 space-y-1" aria-label="Administración">
          {secciones.map((s) => (
            <button key={s.id} onClick={() => setSeccion(s.id)} className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", seccion === s.id ? "bg-sidebar-primary text-sidebar-primary-foreground" : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-foreground")}>
              <s.icon className="h-4 w-4" /> {s.label}
            </button>
          ))}
        </nav>
        <div className="mt-auto space-y-3">
          <p className="eyebrow text-sidebar-foreground/50">Ver como (demo)</p>
          <div className="grid grid-cols-2 gap-1 rounded-full bg-sidebar-accent p-1">
            {(["laura", "sara"] as const).map((r) => (
              <button key={r} onClick={() => setRol(r)} className={cn("rounded-full py-1.5 text-xs font-semibold capitalize transition-colors", rol === r ? "bg-sidebar-foreground text-sidebar" : "text-sidebar-foreground/70")}>{r}</button>
            ))}
          </div>
          {perfil && <p className="break-words text-xs text-sidebar-foreground/70">Sesión: {perfil.full_name.trim() || perfil.email} · {perfil.role === "admin" ? "administración" : "alumno"}</p>}
          <Link to="/" className="inline-flex items-center gap-2 text-xs text-sidebar-foreground/60 hover:text-sidebar-foreground"><ArrowLeft className="h-3 w-3" /> Volver a la web</Link>
          <Button variant="ghost" onClick={logout} disabled={saliendo} className="h-auto justify-start px-0 text-xs text-sidebar-foreground/70 hover:bg-transparent hover:text-sidebar-foreground">
            <LogOut className="h-3 w-3" /> {saliendo ? "Cerrando sesión…" : "Cerrar sesión"}
          </Button>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        {/* Móvil: navegación horizontal */}
        <div className="flex items-center justify-between gap-2 bg-sidebar px-5 py-4 md:hidden">
          <Logo light />
          <div className="flex items-center gap-1">
            <button onClick={() => setRol(rol === "laura" ? "sara" : "laura")} className="rounded-full bg-sidebar-accent px-3 py-1 text-xs font-semibold text-sidebar-foreground">Ver como: {esAdmin ? "Laura" : "Sara"}</button>
            <Button variant="ghost" size="icon" onClick={logout} disabled={saliendo} aria-label="Cerrar sesión" className="text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"><LogOut className="h-4 w-4" /></Button>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto border-b px-4 md:hidden">
          {secciones.map((s) => (
            <button key={s.id} onClick={() => setSeccion(s.id)} className={cn("shrink-0 border-b-2 px-3 py-3 text-sm", seccion === s.id ? "border-coral font-semibold" : "border-transparent text-muted-foreground")}>{s.label}</button>
          ))}
        </nav>

        <div className="space-y-10 px-5 py-8 md:px-10 md:py-10">
          <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow acento mb-2 text-foreground">{esAdmin ? "Administración · Laura Martínez" : "Soporte · Sara"}</p>
              <h1 className="text-4xl font-light md:text-5xl">{seccion === "resumen" ? <>Buenos días, <em>{esAdmin ? "Laura" : "Sara"}</em>.</> : secciones.find((s) => s.id === seccion)!.label}</h1>
            </div>
            <DemoTag>Datos ficticios · Sin seguridad real</DemoTag>
          </header>

          {seccion === "resumen" && (
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[["2.400", "Alumnos", "bg-card"], ["12", "Cursos", "bg-lavender"], [formatEuro(180000), "Facturación anual de referencia", "bg-coral/25"], ["68 %", "Progreso promedio simulado", "bg-card"]].map(([n, l, bg]) => (
                <div key={l} className={cn("relative rounded-3xl border p-6", bg)}>
                  <span className="eyebrow absolute right-4 top-4 text-muted-foreground">Demo</span>
                  <p className="font-display text-4xl">{n}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{l}</p>
                </div>
              ))}
            </section>
          )}

          {ver("alumnos") && (
            <section className="card-ed overflow-hidden">
              <div className="flex flex-col gap-3 border-b p-5 md:flex-row md:items-center md:justify-between">
                <h2 className="text-2xl">Alumnos <span className="text-base text-muted-foreground">({filtrados.length})</span></h2>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre o email" className="h-10 rounded-full pl-9 sm:w-72" aria-label="Buscar alumnos" />
                  </div>
                  <Select value={estado} onValueChange={setEstado}>
                    <SelectTrigger className="h-10 rounded-full sm:w-40" aria-label="Filtrar por estado"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todos">Todos los estados</SelectItem>
                      <SelectItem value="Activo">Activo</SelectItem>
                      <SelectItem value="Inactivo">Inactivo</SelectItem>
                      <SelectItem value="Pendiente">Pendiente</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {filtrados.length === 0 ? (
                <div className="flex flex-col items-center gap-3 py-16 text-center">
                  <Inbox className="h-10 w-10 text-coral" />
                  <p className="font-display text-xl">Ningún alumno coincide</p>
                  <Button variant="outline" size="sm" onClick={() => { setQ(""); setEstado("todos"); }}>Limpiar filtros</Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="pl-5">Nombre</TableHead>
                      <TableHead className="hidden md:table-cell">Email</TableHead>
                      <TableHead>Cursos</TableHead>
                      <TableHead className="hidden sm:table-cell">Progreso</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead className="pr-5 text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtrados.map((a) => (
                      <TableRow key={a.id} className="cursor-pointer hover:bg-lavender/30" onClick={() => setSelId(a.id)}>
                        <TableCell className="pl-5 font-medium">{a.nombre}</TableCell>
                        <TableCell className="hidden text-muted-foreground md:table-cell">{a.email}</TableCell>
                        <TableCell>{a.cursos.length}</TableCell>
                        <TableCell className="hidden sm:table-cell"><div className="flex items-center gap-2"><ProgressBar value={a.progreso} className="w-24" /><span className="text-xs">{a.progreso}%</span></div></TableCell>
                        <TableCell><span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", estadoTone[a.estado])}>{a.estado}</span></TableCell>
                        <TableCell className="pr-5 text-right"><Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); setSelId(a.id); }}>Gestionar</Button></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </section>
          )}

          {ver("cursos") && (
            <section className="card-ed">
              <div className="flex items-center justify-between border-b p-5">
                <h2 className="text-2xl">Cursos</h2>
                <Button size="sm" disabled={!esAdmin} onClick={() => toast("Nuevo curso (simulado)")}>Nuevo curso</Button>
              </div>
              <ul className="divide-y">
                {cursos.map((c) => (
                  <li key={c.slug} className="flex flex-wrap items-center gap-4 p-5">
                    <img src={c.imagen} alt="" className="h-12 w-16 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{c.titulo}</p>
                      <p className="text-xs text-muted-foreground">{c.categoria} · {c.matriculados} matriculados · {formatEuro(c.precio)}</p>
                    </div>
                    <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", c.estado === "Publicado" ? "bg-success/15 text-success" : "bg-lavender")}>{c.estado}</span>
                    <div className="flex gap-1">
                      <Button size="icon" variant="ghost" aria-label="Editar curso" disabled={!esAdmin} onClick={() => toast("Editor de curso (simulado)", { description: c.titulo })}><Pencil /></Button>
                      <Button size="icon" variant="ghost" aria-label="Ver curso" asChild><Link to="/cursos/$slug" params={{ slug: c.slug }}><Eye /></Link></Button>
                    </div>
                  </li>
                ))}
              </ul>
              {!esAdmin && <p className="border-t p-4 text-xs text-muted-foreground">Rol soporte: la edición de cursos está reservada a administración (simulado).</p>}
            </section>
          )}

          {ver("compras") && (
            <section className="card-ed overflow-hidden">
              <div className="border-b p-5"><h2 className="text-2xl">Últimas compras <span className="text-base text-muted-foreground">· simuladas</span></h2></div>
              <Table>
                <TableHeader><TableRow><TableHead className="pl-5">Ref.</TableHead><TableHead>Alumno</TableHead><TableHead className="hidden md:table-cell">Curso</TableHead><TableHead>Importe</TableHead><TableHead className="hidden sm:table-cell pr-5">Fecha</TableHead></TableRow></TableHeader>
                <TableBody>
                  {compras.map((c) => (
                    <TableRow key={c.id}><TableCell className="pl-5 font-mono text-xs">{c.id}</TableCell><TableCell>{c.alumno}</TableCell><TableCell className="hidden md:table-cell text-muted-foreground">{c.curso}</TableCell><TableCell className="font-semibold">{formatEuro(c.importe)}</TableCell><TableCell className="hidden sm:table-cell pr-5 text-muted-foreground">{c.fecha}</TableCell></TableRow>
                  ))}
                </TableBody>
              </Table>
            </section>
          )}

          {seccion === "ajustes" && (
            <section className="card-ed max-w-2xl space-y-4 p-6">
              <h2 className="text-2xl">Equipo</h2>
              {[["Laura Martínez", "Fundadora · Administración"], ["Sara", "Soporte"]].map(([n, r]) => (
                <div key={n} className="flex items-center justify-between rounded-2xl bg-muted p-4"><div><p className="font-medium">{n}</p><p className="text-xs text-muted-foreground">{r}</p></div><DemoTag>Rol demo</DemoTag></div>
              ))}
              <p className="text-sm text-muted-foreground">Los roles de este prototipo son solo visuales y no aplican ningún control de acceso.</p>
            </section>
          )}
        </div>
      </main>

      <Sheet open={!!sel} onOpenChange={(o) => !o && setSelId(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          {sel && (
            <>
              <SheetHeader className="space-y-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-lavender font-display text-xl italic">{sel.nombre.split(" ").map((p) => p[0]).join("")}</div>
                <SheetTitle className="font-display text-2xl font-normal">{sel.nombre}</SheetTitle>
                <SheetDescription>{sel.email} · Alta {sel.alta}</SheetDescription>
              </SheetHeader>
              <div className="space-y-6 px-4 pb-8">
                <div className="flex items-center gap-3">
                  <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", estadoTone[sel.estado])}>{sel.estado}</span>
                  <span className="text-sm text-muted-foreground">Progreso medio {sel.progreso}%</span>
                </div>
                <div>
                  <p className="eyebrow acento mb-3 text-foreground">Permisos por curso</p>
                  <ul className="space-y-2">
                    {cursos.filter((c) => c.estado === "Publicado").map((c) => {
                      const tiene = sel.cursos.includes(c.slug);
                      return (
                        <li key={c.slug} className={cn("flex items-center gap-3 rounded-2xl border p-3 transition-colors", tiene ? "border-success/40 bg-success/5" : "bg-card")}>
                          {tiene ? <ShieldCheck className="h-5 w-5 shrink-0 text-success" /> : <ShieldOff className="h-5 w-5 shrink-0 text-muted-foreground" />}
                          <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{c.titulo}</p><p className="text-xs text-muted-foreground">{tiene ? "Acceso concedido" : "Sin acceso"}</p></div>
                          <Button size="sm" variant={tiene ? "outline" : "coral"} onClick={() => toggleAcceso(c.slug)}>{tiene ? "Revocar" : "Conceder"}</Button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
                <p className="rounded-2xl bg-muted p-4 text-xs text-muted-foreground">Cambios guardados solo en el estado local de esta pestaña. Actuando como {esAdmin ? "Laura (admin)" : "Sara (soporte)"}.</p>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
