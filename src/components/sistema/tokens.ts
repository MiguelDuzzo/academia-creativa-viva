// Fuente única de los colores del sistema para documentarlos (página /sistema-diseno y pruebas).
// Los mismos valores están declarados como variables CSS en src/styles.css.

export interface Tono {
  token: string;
  hex: string;
  uso: string;
}

export interface ColorMarca {
  nombre: string;
  hex: string;
  proposito: string;
  tonos: Tono[];
}

export const coloresMarca: ColorMarca[] = [
  {
    nombre: "Marfil",
    hex: "#F8F5EF",
    proposito: "Fondo general y superficies.",
    tonos: [
      { token: "marfil-50", hex: "#FFFFFF", uso: "Superficie de tarjetas y campos" },
      { token: "marfil-100", hex: "#F8F5EF", uso: "Fondo general (base)" },
      { token: "marfil-200", hex: "#F0EBE1", uso: "Superficie alterna" },
    ],
  },
  {
    nombre: "Tinta",
    hex: "#252746",
    proposito: "Texto principal, navegación, botón secundario y foco visible.",
    tonos: [
      { token: "tinta-100", hex: "#E7E7EE", uso: "Fondos tintados suaves" },
      { token: "tinta-700", hex: "#3A3C5E", uso: "Hover sobre superficies tinta" },
      { token: "tinta-900", hex: "#252746", uso: "Texto, navegación y foco (base)" },
    ],
  },
  {
    nombre: "Coral",
    hex: "#F47A67",
    proposito: "Acción principal, CTA de compra y acento de marca.",
    tonos: [
      { token: "coral-50", hex: "#FDEFEC", uso: "Fondo de mensajes de error" },
      { token: "coral-100", hex: "#FBD9D2", uso: "Fondos de acento suaves" },
      { token: "coral-500", hex: "#F47A67", uso: "Botón primario y acentos (base)" },
      { token: "coral-700", hex: "#B03A26", uso: "Solo errores, con icono y texto" },
    ],
  },
  {
    nombre: "Lavanda",
    hex: "#DDD4FA",
    proposito: "Progreso, etiquetas, estados seleccionados y fondos suaves.",
    tonos: [
      { token: "lavanda-100", hex: "#EEE9FD", uso: "Pista del progreso y selección" },
      { token: "lavanda-300", hex: "#DDD4FA", uso: "Etiquetas y fondos (base)" },
      { token: "lavanda-700", hex: "#5E4FA6", uso: "Relleno del progreso y «Completado»" },
    ],
  },
  {
    nombre: "Piedra",
    hex: "#ECEAE5",
    proposito: "Bordes, texto secundario, deshabilitado y esqueletos de carga.",
    tonos: [
      { token: "piedra-100", hex: "#F5F4F1", uso: "Fondos neutros muy suaves" },
      {
        token: "piedra-300",
        hex: "#ECEAE5",
        uso: "Esqueletos, deshabilitado y bordes decorativos (base)",
      },
      { token: "piedra-500", hex: "#8F8B84", uso: "Bordes de campos y controles" },
      { token: "piedra-700", hex: "#6B6A66", uso: "Texto secundario" },
    ],
  },
];

export interface Combinacion {
  texto: string;
  fondo: string;
  descripcion: string;
  /** "texto" exige 4,5:1; "grande-o-grafico" exige 3:1 (texto grande, bordes, barras). */
  tipo: "texto" | "grande-o-grafico";
}

// Combinaciones que usa el sistema. La página las muestra y las pruebas exigen que cumplan AA.
export const combinacionesUsadas: Combinacion[] = [
  { texto: "#252746", fondo: "#F8F5EF", descripcion: "Texto tinta sobre marfil", tipo: "texto" },
  { texto: "#252746", fondo: "#FFFFFF", descripcion: "Texto tinta sobre tarjeta", tipo: "texto" },
  {
    texto: "#252746",
    fondo: "#F47A67",
    descripcion: "Botón primario: tinta sobre coral",
    tipo: "texto",
  },
  {
    texto: "#F8F5EF",
    fondo: "#252746",
    descripcion: "Marfil sobre tinta (navegación oscura)",
    tipo: "texto",
  },
  {
    texto: "#252746",
    fondo: "#DDD4FA",
    descripcion: "Etiqueta: tinta sobre lavanda",
    tipo: "texto",
  },
  {
    texto: "#6B6A66",
    fondo: "#F8F5EF",
    descripcion: "Texto secundario sobre marfil",
    tipo: "texto",
  },
  {
    texto: "#6B6A66",
    fondo: "#FFFFFF",
    descripcion: "Texto secundario sobre tarjeta",
    tipo: "texto",
  },
  { texto: "#B03A26", fondo: "#FFFFFF", descripcion: "Error sobre tarjeta", tipo: "texto" },
  { texto: "#B03A26", fondo: "#FDEFEC", descripcion: "Error sobre fondo de error", tipo: "texto" },
  {
    texto: "#5E4FA6",
    fondo: "#FFFFFF",
    descripcion: "«Completado» en lavanda oscura",
    tipo: "texto",
  },
  {
    texto: "#5E4FA6",
    fondo: "#EEE9FD",
    descripcion: "Relleno del progreso sobre su pista",
    tipo: "grande-o-grafico",
  },
  {
    texto: "#8F8B84",
    fondo: "#FFFFFF",
    descripcion: "Borde de campo sobre blanco",
    tipo: "grande-o-grafico",
  },
  {
    texto: "#8F8B84",
    fondo: "#F8F5EF",
    descripcion: "Borde de campo sobre marfil",
    tipo: "grande-o-grafico",
  },
  // Panel del temario de la lección (fondo tinta).
  {
    texto: "#E7E7EE",
    fondo: "#252746",
    descripcion: "Temario: rótulos y texto secundario tinta-100 sobre tinta",
    tipo: "texto",
  },
  {
    texto: "#F8F5EF",
    fondo: "#3A3C5E",
    descripcion: "Temario: lección al pasar el ratón (marfil sobre tinta-700)",
    tipo: "texto",
  },
  {
    texto: "#DDD4FA",
    fondo: "#252746",
    descripcion: "Temario: «Completado» y círculo completado en lavanda sobre tinta",
    tipo: "texto",
  },
  {
    texto: "#EEE9FD",
    fondo: "#252746",
    descripcion: "Temario: pista del progreso sobre el panel tinta",
    tipo: "grande-o-grafico",
  },
];

// Combinaciones descartadas: se documentan para que nadie las reintroduzca.
export const combinacionesDescartadas: Combinacion[] = [
  { texto: "#F47A67", fondo: "#F8F5EF", descripcion: "Texto coral sobre marfil", tipo: "texto" },
  {
    texto: "#F8F5EF",
    fondo: "#F47A67",
    descripcion: "Texto marfil o blanco sobre coral",
    tipo: "texto",
  },
  {
    texto: "#DDD4FA",
    fondo: "#FFFFFF",
    descripcion: "Barra de progreso en lavanda base",
    tipo: "grande-o-grafico",
  },
  {
    texto: "#ECEAE5",
    fondo: "#F8F5EF",
    descripcion: "Borde de campo en piedra base",
    tipo: "grande-o-grafico",
  },
];

function luminancia(hex: string): number {
  const canales = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * canales[0]! + 0.7152 * canales[1]! + 0.0722 * canales[2]!;
}

/** Ratio de contraste WCAG 2.x entre dos colores hex (#RRGGBB). */
export function contraste(a: string, b: string): number {
  const [claro, oscuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (claro! + 0.05) / (oscuro! + 0.05);
}

export function cumpleAA(c: Combinacion): boolean {
  return contraste(c.texto, c.fondo) >= (c.tipo === "texto" ? 4.5 : 3);
}

export const formatoRatio = (ratio: number) =>
  `${ratio.toLocaleString("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}:1`;
