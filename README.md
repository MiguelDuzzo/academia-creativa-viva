# Academia Creativa Viva

Crea un prototipo visual navegable, de alta fidelidad y responsive llamado "Academia Creativa". Es para una academia online española de diseño, ilustración, branding, con 12 cursos, más de 2400 alumnos y un equipo formado por Laura (fundadora/admin) y Sara (soporte). IMPORTANTE: es prototipo, no implementación productiva. No actives base de datos, autenticación real, Stripe, Resend, Vimeo ni APIs externas. Usa datos mock locales, React, TypeScript, Tailwind y shadcn/ui. La experiencia debe verse como un producto de diseño profesional, no una plantilla genérica.

DIRECCIÓN DE ARTE: editorial contemporánea, estudio creativo independiente, muy cuidada. Paleta marfil #F8F5EF, azul tinta #252746, coral #F47A67, lavanda #DDD4FA, blanco y gris #ECEAE5. Titulares editoriales expresivos, sans legible en interfaces, ilustraciones/imaginería creativa para cursos, amplios márgenes, jerarquía clara, microinteracciones y diseño adaptado a móvil. Evitar dashboard gris genérico y gradientes banales. Identidad conceptual propuesta, no marca aprobada. Interfaz y contenido completamente en español de España.

PANTALLAS (cuatro rutas principales) Y FLUJOS:
1. / — Home + catálogo. Header con logo tipográfico Academia Creativa; navegación Inicio, Cursos, Sobre la academia; Iniciar sesión demo y Explorar cursos. Hero con titular "Tu próxima gran idea empieza aquí." y subtítulo "Aprende diseño, ilustración y branding con cursos creados para transformar tu creatividad en nuevas posibilidades." CTA Explorar cursos. Seis tarjetas de cursos mock en categorías diseño, ilustración, branding y herramientas; portada ilustrada, título, categoría, descripción, precio. Beneficios: formación práctica, a tu ritmo, profesionales, acceso fácil. CTA final, footer. Los cursos navegan al detalle.
2. /cursos/identidad-visual — Ficha del curso "Diseña una identidad visual con personalidad", categoría Branding, precio ficticio 189 €. Breadcrumb, gran imagen editorial, descripción, qué aprenderás, nivel y duración, profesor ficticio claramente de ejemplo, temario acordeón cuatro módulos, preguntas frecuentes, relacionados, tarjeta de compra visible. Botón comprar muestra modal "Compra de demostración: no se realizará ningún pago" y CTA para explorar el panel alumno demo.
3. /alumno — Dashboard demo para Elena Martínez. Menú Mi aprendizaje, Mis cursos, Mi perfil, Cerrar sesión simulada. Bienvenida, métricas 3 cursos adquiridos, 2 en progreso, 1 completado. Continuar aprendiendo (65 %, última lección y CTA). Cards tres cursos distintos con barras de progreso. Añade subruta /alumno/leccion con una experiencia de lección: sidebar módulos/temario, vídeo de muestra como placeholder visual (no Vimeo), materiales ficticios, marcar completada y actualizar progreso en estado local. Navegación volver al dashboard.
4. /admin — Dashboard para Laura Martínez con sidebar Resumen, Cursos, Alumnos, Compras, Ajustes. Métricas DEMO: 2400 alumnos, 12 cursos, 180000 € facturación anual de referencia, 68% progreso promedio SIMULADO, señaladas como datos ficticios. Tabla de alumnos con nombre, email, cursos, progreso, estado, acciones; búsqueda y filtro funcionales en datos mock. Listado de cursos con estado publicado/borrador, matriculados, editar y ver (funcionalidad simulada). Al seleccionar un alumno abre panel lateral con cursos adquiridos, estado de permisos y acciones conceder/revocar en estado local, con feedback visual. Sara como rol soporte puede aparecer como selector de demostración opcional, sin seguridad real.

COMPONENTES: Navbars coherentes, botones, pills, cards, tablas, breadcrumbs, modales, drawers, accordions, progress, empty states, hover y focus accesibles. Todos los elementos principales deben ser navegables y funcionar en demo. Usa imágenes interesantes y coherentes visualmente para portadas (pueden ser fuentes públicas o generadas, sin marcas ajenas). Responsive serio, desktop 1440px y móvil 390px. No uses servicios externos con secrets ni checkout real.

ARQUITECTURA REFERENCIAL SOLO A NIVEL DE PRODUCTO: eventual stack Lovable + Supabase Auth/Postgres/Storage, Stripe para pagos y webhooks verificados, Resend, Vimeo, Vercel a validar. NO implementarlo aquí. Mantener prototipo listo para capturas de 4 pantallas en propuesta comercial Notion.

Criterios: cuatro pantallas visualmente distintivas pero coherentes; navegación sin links rotos; datos mock realistas; interacción de compra segura (solo simulación); progresos simulados; tabla buscable; drawer admin; sin auth/pagos reales. Primero establecer design system, después todas las vistas, luego pulir visualmente.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/e90aaa42-efbf-4570-b2d1-1d41ad86fe69).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
