export const categoriasCatalogo = [
  "Todos",
  "Diseño",
  "Ilustración",
  "Branding",
  "Herramientas",
] as const;

export type CategoriaCatalogo = (typeof categoriasCatalogo)[number];

/** Texto del contador del catálogo: «Mostrando 3 cursos» o «Mostrando 1 curso de diseño». */
export function textoResultado(n: number, cat: CategoriaCatalogo) {
  const cursos = `${n} ${n === 1 ? "curso" : "cursos"}`;
  return cat === "Todos" ? `Mostrando ${cursos}` : `Mostrando ${cursos} de ${cat.toLowerCase()}`;
}
