# Academia Creativa — guía para sesiones de desarrollo

Lee también `AGENTS.md` (arquitectura de autenticación, acceso a lecciones y sincronización con Lovable). Sus reglas siguen vigentes.

## Restricciones (todas las fases de la tarea 5)

- No modificar la lógica de Supabase, las políticas RLS, las consultas ni el flujo de autenticación y matrícula.
- No cambiar las rutas ni la estructura de navegación existentes.
- Conservar la identidad: Fraunces y Manrope; marfil, tinta, coral, lavanda y piedra.
- Cambios pequeños y revisables. Si algo es ambiguo o arriesgado, preguntar antes.
- No reescribir historia publicada (sin force push, rebase ni amend de commits subidos).
- Los 805 errores de lint previos no se corrigen en esta tarea; no se añade ninguno nuevo.

## Tarea 6 (entorno, Stripe y Resend)

- Ningún cambio va directo a `main`: rama de trabajo → PR a `staging` → probar en la URL de staging → PR `staging` → `main`. Siempre con merge commit.
- Lovable ya no se usa para editar el proyecto.
- Se permite añadir la matrícula pagada (Stripe) y los emails (Resend). Las escrituras en Supabase las hace el servidor con `supabaseAdmin`; no se cambian las políticas RLS ni las comprobaciones de acceso existentes (`src/lib/lesson-access.ts`, `AuthGuard`).
- Los cambios de esquema van en `supabase/migrations/` y se ejecutan a mano en el SQL Editor de Supabase.
- Variables de entorno: ver `.env.example`. Las claves nunca van en el código.

## Sistema de diseño

Referencia visual en la ruta `/sistema-diseno` (`src/routes/sistema-diseno.tsx`, sin enlace en el menú y con `noindex`). Decisiones explicadas en `docs/tarea-5-decisiones.md`.

### Dónde está

| Pieza | Ubicación |
|---|---|
| Tokens (color, texto, radios, sombra) | `src/styles.css`, bloque `@theme static` |
| Utilidades tipográficas | `src/styles.css`: `texto-display`, `texto-h1`, `texto-h2`, `texto-h3`, `texto-lead`, `texto-cuerpo`, `texto-pequeno`, `rotulo` |
| Datos de color y cálculo de contraste | `src/components/sistema/tokens.ts` |
| Componentes | `src/components/sistema/` (importar desde `@/components/sistema`) |
| Pruebas | `src/test/sistema-diseno.test.tsx` |
| Fuentes | Fontsource (`@fontsource-variable/fraunces` y `manrope`), enlazadas en `src/routes/__root.tsx`; no se usa Google Fonts |

Fase 2 (en curso): las variables de shadcn ya heredan el sistema: `--primary` es coral con texto tinta, `--ring` es tinta, `--input` es piedra-500, `--border` es piedra-300, `--muted-foreground` es piedra-700 y `--destructive` es coral-700. Por eso `bg-primary` ya **no** significa tinta: para superficies oscuras usa `bg-tinta-900` y `text-marfil-100`. La cabecera pública (`SiteHeader`) ya usa `NavPublica`. Las pantallas se migran una a una; hasta entonces conviven los componentes antiguos (`@/components/ui`, `Brand.tsx`) con los del sistema.

### Colores y propósito

| Color | Base | Propósito | Tonos |
|---|---|---|---|
| Marfil | `#F8F5EF` | Fondo general y superficies | `marfil-50` #FFFFFF (tarjetas, campos), `marfil-100` (base), `marfil-200` #F0EBE1 (superficie alterna) |
| Tinta | `#252746` | Texto principal, navegación, botón secundario, foco | `tinta-100` #E7E7EE, `tinta-700` #3A3C5E, `tinta-900` (base) |
| Coral | `#F47A67` | Acción principal, CTA de compra, acento de marca | `coral-50` #FDEFEC, `coral-100` #FBD9D2, `coral-500` (base), `coral-700` #B03A26 |
| Lavanda | `#DDD4FA` | Progreso, etiquetas, seleccionado, fondos suaves | `lavanda-100` #EEE9FD, `lavanda-300` (base), `lavanda-700` #5E4FA6 |
| Piedra | `#ECEAE5` | Bordes, texto secundario, deshabilitado, esqueletos | `piedra-100` #F5F4F1, `piedra-300` (base), `piedra-500` #8F8B84, `piedra-700` #6B6A66 |

Tokens con propósito (preferirlos a los tonos): `fondo`, `superficie`, `superficie-alterna`, `texto`, `texto-suave`, `accion`, `accion-texto`, `seleccion`, `progreso`, `progreso-pista`, `borde-control`, `borde-suave`, `deshabilitado`, `esqueleto`, `error`, `error-fondo`, `foco`. Ejemplos: `bg-accion`, `text-texto-suave`, `border-borde-control`.

Reglas de color:

- **No hay sexto color.** Error = `coral-700`, **exclusivamente para errores** y siempre con icono y texto.
- **Rótulos en mayúsculas** en tinta o `piedra-700`; el coral solo como acento decorativo (línea o punto). Nunca texto coral sobre marfil (2,5:1).
- **Botón primario**: fondo coral con texto **tinta** (5,4:1). Nunca texto blanco o marfil sobre coral (2,5:1).
- **Progreso**: relleno `lavanda-700` sobre pista `lavanda-100`. «Completado» en `lavanda-700` con icono de check y texto.
- **Verde de éxito (`--success`)**: a retirar en la fase 2; no usarlo en código nuevo.
- **Bordes de campos y controles**: `piedra-500` (3:1). Los bordes decorativos de tarjetas pueden ser `piedra-300`.
- **Foco visible**: contorno tinta de 2px con 2px de separación.
- Toda combinación nueva de texto debe cumplir WCAG AA (4,5:1 texto normal; 3:1 texto grande, bordes y barras). Añádela a `combinacionesUsadas` en `tokens.ts`; las pruebas lo comprueban.

### Tipografía

- **Fraunces** (voz de la marca): display, H1–H3, logo, precio destacado en la ficha de curso y cifras grandes de métricas.
- **Manrope**: toda la interfaz (menús, también el móvil; botones, formularios, etiquetas y texto).

| Paso | Tamaño | Móvil | Utilidad |
|---|---|---|---|
| Display | 64px | 40px | `texto-display` (solo el titular del hero de la landing) |
| H1 | 44px | 32px | `texto-h1` |
| H2 | 32px | 24px | `texto-h2` |
| H3 | 24px | 24px | `texto-h3` |
| Lead | 20px | 20px | `texto-lead` |
| Cuerpo | 16px | 16px | `texto-cuerpo` |
| Pequeño | 14px | 14px | `texto-pequeno` |
| Rótulo / etiqueta | 12px mayúsculas | 12px | `rotulo` (mínimo absoluto, también para «DEMO») |

También existen `text-12` … `text-64` con su interlineado por defecto.

### Espaciado, radios y tamaños

- Espaciado en múltiplos de 4: 4, 8, 12, 16, 24, 32, 48, 64 px (`1`, `2`, `3`, `4`, `6`, `8`, `12`, `16` en Tailwind).
- **96 px (`24`) solo para separar secciones de página en escritorio**; en móvil esa separación es de 64 px: `py-16 md:py-24` (o `md:pb-24` / `md:mt-24`). No usar 96 px dentro de componentes.
- Radios: botones en píldora (`rounded-full`); campos 12px (`rounded-campo`); tarjetas 20px (`rounded-tarjeta`, radio único).
- Sombra desplazada `shadow-firma` / `shadow-firma-hover`: exclusiva del botón primario.
- Elementos táctiles de 44px como mínimo (`min-h-11`); campos de 48px con letra de 16px (evita el zoom de iOS).

### Componentes (`src/components/sistema/`)

| Componente | Archivo | Notas |
|---|---|---|
| `Boton` | `Boton.tsx` | `variante`: `primario` / `secundario` / `terciario`; `tamano`: `md` / `lg` / `icono`; `cargando` + `textoCargando`; `asChild` para envolver un `Link` |
| `Campo`, `AreaTexto`, `ErrorCampo` | `Campo.tsx` | `etiqueta`, `ayuda`, `error` (enlazados con `aria-describedby` / `aria-invalid`); `accionFinal` para un botón de 44px dentro del campo (mostrar contraseña). `ErrorCampo` es el mensaje de error con icono para otros controles |
| `Etiqueta`, `EtiquetaDemo`, `Rotulo` | `Etiqueta.tsx` | Etiquetas en lavanda, piedra o tinta; rótulo con acento coral decorativo |
| `BarraProgreso` | `BarraProgreso.tsx` | `role="progressbar"`; al 100 % muestra «Completado». `sobreOscuro` para paneles tinta |
| `TarjetaCurso`, `TarjetaProgreso` | `Tarjetas.tsx` | Catálogo y curso en progreso |
| `NavPublica`, `NavAlumno` | `Navegacion.tsx` | De presentación: reciben datos por props y no leen la sesión. Usan consultas de contenedor (`@3xl:`) y menú desplegable en móvil. `ctaSecundario` pasa «Explorar cursos» a secundario (fichas de curso) |
| `TemarioLeccion`, `HojaTemario` | `Temario.tsx` | Temario sobre panel tinta (barra lateral y Sheet móvil). De presentación: no decide el acceso. Actual en lavanda con `aria-current`; completadas con check lavanda y texto oculto. Al montarse centra la lección actual desplazando solo su contenedor |
| `BarraCompra` | `BarraCompra.tsx` | Barra de compra fija del móvil (`md:hidden`), con precio en Fraunces y botón primario. De presentación: la ficha decide `visible` (cuando la tarjeta de compra no se ve) y evita que tape el foco. Usar con `SiteShell espacioBarraInferior` |
| `Esqueleto`, `EsqueletoTarjeta`, `EstadoVacio`, `MensajeError` | `Estados.tsx` | Estados de carga, vacío y error para la fase 3 |

La prop `estado` (`"hover"` / `"foco"`) de `Boton` y `Campo` solo sirve para documentar estados en `/sistema-diseno`.

## Comprobaciones

- `npm run build`, `npx tsc --noEmit`, `npx eslint .` (797 errores previos tras la fase 1; el total no debe subir).
- `npx vitest run` **desde PowerShell** (`C:\dev\...`). Desde Git Bash la ruta queda como `c:/dev` y Vitest carga dos copias de sí mismo: todas las suites fallan con «Cannot read properties of undefined (reading 'config')».
- Capturas: `scripts/capturas.mjs` (ver cabecera del archivo). Para una sola ruta, `CAPTURA_RUTAS=/sistema-diseno` y la carpeta de salida como argumento. Las credenciales de prueba van en `.env.capturas.local` (ignorado por Git) y nunca en el código.
- Si el servidor de desarrollo no hidrata (errores de `use-sync-external-store` en el log), arrancarlo con `npx vite dev --force`.
