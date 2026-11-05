import identidad from "@/assets/curso-identidad.jpg";
import ilustracion from "@/assets/curso-ilustracion.jpg";
import tipografia from "@/assets/curso-tipografia.jpg";
import packaging from "@/assets/curso-packaging.jpg";
import herramientas from "@/assets/curso-herramientas.jpg";
import acuarela from "@/assets/curso-acuarela.jpg";

import { contenidos, type ContenidoCurso } from "./course-curricula";

export type Categoria = "Diseño" | "Ilustración" | "Branding" | "Herramientas";

export interface Curso extends ContenidoCurso {
  id: string;
  slug: string;
  titulo: string;
  categoria: Categoria;
  descripcion: string;
  precio: number;
  imagen: string;
  nivel: string;
  duracion: string;
  lecciones: number;
  estado: "Publicado" | "Borrador";
  matriculados: number;
}

type CursoBase = Omit<Curso, keyof ContenidoCurso | "id" | "lecciones">;

const cursosBase: CursoBase[] = [
  {
    slug: "identidad-visual",
    titulo: "Diseña una identidad visual con personalidad",
    categoria: "Branding",
    descripcion:
      "Del concepto al manual de marca: construye sistemas visuales coherentes, memorables y con carácter propio.",
    precio: 189,
    imagen: identidad,
    nivel: "Intermedio",
    duracion: "14 h",
    estado: "Publicado",
    matriculados: 412,
  },
  {
    slug: "ilustracion-personajes",
    titulo: "Ilustración de personajes con estilo propio",
    categoria: "Ilustración",
    descripcion:
      "Encuentra tu trazo, define formas expresivas y da vida a personajes que cuentan historias.",
    precio: 149,
    imagen: ilustracion,
    nivel: "Iniciación",
    duracion: "10 h",
    estado: "Publicado",
    matriculados: 538,
  },
  {
    slug: "tipografia-editorial",
    titulo: "Tipografía y composición editorial",
    categoria: "Diseño",
    descripcion:
      "Retículas, jerarquía y ritmo: aprende a componer páginas que se leen y se recuerdan.",
    precio: 129,
    imagen: tipografia,
    nivel: "Intermedio",
    duracion: "8 h",
    estado: "Publicado",
    matriculados: 296,
  },
  {
    slug: "packaging-creativo",
    titulo: "Packaging creativo para pequeñas marcas",
    categoria: "Branding",
    descripcion:
      "Diseña envases que destacan en el lineal y conectan con tu público desde el primer vistazo.",
    precio: 169,
    imagen: packaging,
    nivel: "Intermedio",
    duracion: "11 h",
    estado: "Publicado",
    matriculados: 187,
  },
  {
    slug: "vectores-sin-miedo",
    titulo: "Vectores sin miedo: dominio de la pluma",
    categoria: "Herramientas",
    descripcion:
      "Curvas Bézier, trazados limpios y flujo de trabajo profesional en herramientas vectoriales.",
    precio: 89,
    imagen: herramientas,
    nivel: "Iniciación",
    duracion: "6 h",
    estado: "Publicado",
    matriculados: 641,
  },
  {
    slug: "acuarela-botanica",
    titulo: "Acuarela botánica para ilustradores",
    categoria: "Ilustración",
    descripcion:
      "Técnicas de capas, color y textura para crear láminas botánicas delicadas y luminosas.",
    precio: 119,
    imagen: acuarela,
    nivel: "Todos los niveles",
    duracion: "9 h",
    estado: "Borrador",
    matriculados: 0,
  },
];

// Los totales se derivan siempre del temario, nunca de cifras independientes.
export const cursos: Curso[] = cursosBase.map((base) => {
  const contenido = contenidos[base.slug];
  if (!contenido) throw new Error(`Falta contenido para el curso ${base.slug}`);
  const lecciones = contenido.modulos.reduce((total, modulo) => total + modulo.lecciones.length, 0);
  return { ...base, ...contenido, id: `curso-${base.slug}`, lecciones, duracion: `${base.duracion} · ${lecciones} lecciones` };
});

export const cursosPublicados = cursos.filter((curso) => curso.estado === "Publicado");
export const getCurso = (slug: string) => cursos.find((c) => c.slug === slug);
export const getRelacionados = (slug: string) => cursosPublicados.filter((c) => c.slug !== slug).slice(0, 3);

export const getLecciones = (curso: Curso) => curso.modulos.flatMap((m, mi) =>
  m.lecciones.map((titulo, li) => ({ id: `${curso.id}:${mi}-${li}`, titulo, modulo: mi })),
);

// Compatibilidad: sin parámetro se conserva el curso de la antigua ruta.
export const validarCursoLeccion = (search: Record<string, unknown>) => ({
  curso: typeof search["curso"] === "string" && search["curso"].trim() ? search["curso"] : "identidad-visual",
});

export const faqs = [
  {
    q: "¿Necesito experiencia previa?",
    a: "Recomendamos conocer lo básico de alguna herramienta vectorial. Todo lo demás lo vemos paso a paso.",
  },
  {
    q: "¿Durante cuánto tiempo tengo acceso?",
    a: "El acceso es ilimitado: puedes volver a las lecciones siempre que quieras, a tu ritmo.",
  },
  {
    q: "¿Hay certificado al terminar?",
    a: "Sí, al completar el proyecto final recibirás un certificado digital de finalización.",
  },
  {
    q: "¿Puedo pedir la devolución?",
    a: "Dispones de 14 días para solicitarla si no has superado el 30 % del contenido.",
  },
];

export type EstadoAlumno = "Activo" | "Inactivo" | "Pendiente";

export interface Alumno {
  id: string;
  nombre: string;
  email: string;
  cursos: string[]; // slugs
  progreso: number;
  estado: EstadoAlumno;
  alta: string;
}

export const alumnos: Alumno[] = [
  { id: "a1", nombre: "Elena Martínez", email: "elena.martinez@ejemplo.es", cursos: ["identidad-visual", "ilustracion-personajes", "vectores-sin-miedo"], progreso: 63, estado: "Activo", alta: "12/03/2026" },
  { id: "a2", nombre: "Pablo Herrero", email: "pablo.herrero@ejemplo.es", cursos: ["tipografia-editorial"], progreso: 88, estado: "Activo", alta: "04/02/2026" },
  { id: "a3", nombre: "Lucía Gómez", email: "lucia.gomez@ejemplo.es", cursos: ["identidad-visual", "packaging-creativo"], progreso: 41, estado: "Activo", alta: "21/01/2026" },
  { id: "a4", nombre: "Javier Ortega", email: "javier.ortega@ejemplo.es", cursos: ["vectores-sin-miedo"], progreso: 12, estado: "Inactivo", alta: "30/11/2025" },
  { id: "a5", nombre: "Marta Sanz", email: "marta.sanz@ejemplo.es", cursos: ["ilustracion-personajes"], progreso: 100, estado: "Activo", alta: "15/10/2025" },
  { id: "a6", nombre: "Andrés Molina", email: "andres.molina@ejemplo.es", cursos: [], progreso: 0, estado: "Pendiente", alta: "20/10/2026" },
  { id: "a7", nombre: "Carmen Ruiz", email: "carmen.ruiz@ejemplo.es", cursos: ["packaging-creativo", "tipografia-editorial"], progreso: 72, estado: "Activo", alta: "08/06/2026" },
  { id: "a8", nombre: "Diego Navarro", email: "diego.navarro@ejemplo.es", cursos: ["identidad-visual"], progreso: 27, estado: "Activo", alta: "02/09/2026" },
  { id: "a9", nombre: "Nuria Vidal", email: "nuria.vidal@ejemplo.es", cursos: ["ilustracion-personajes", "vectores-sin-miedo"], progreso: 55, estado: "Inactivo", alta: "17/04/2026" },
  { id: "a10", nombre: "Óscar Prieto", email: "oscar.prieto@ejemplo.es", cursos: ["tipografia-editorial"], progreso: 9, estado: "Pendiente", alta: "23/10/2026" },
];

export const compras = [
  { id: "#D-1048", alumno: "Andrés Molina", curso: "Diseña una identidad visual con personalidad", importe: 189, fecha: "24/10/2026", estado: "Simulada" },
  { id: "#D-1047", alumno: "Óscar Prieto", curso: "Tipografía y composición editorial", importe: 129, fecha: "23/10/2026", estado: "Simulada" },
  { id: "#D-1046", alumno: "Diego Navarro", curso: "Diseña una identidad visual con personalidad", importe: 189, fecha: "02/09/2026", estado: "Simulada" },
  { id: "#D-1045", alumno: "Carmen Ruiz", curso: "Packaging creativo para pequeñas marcas", importe: 169, fecha: "08/06/2026", estado: "Simulada" },
];

export const formatEuro = (n: number) =>
  new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
