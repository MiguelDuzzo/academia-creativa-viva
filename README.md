# Academia Creativa

Academia online española de diseño, ilustración y branding. Esta aplicación es su plataforma: catálogo de cursos, ficha de cada curso con compra, panel del alumno con sus cursos y su progreso, lecciones y panel de administración.

- **Producción:** https://academia-creativa-viva.vercel.app
- **Staging:** https://academia-creativa-viva-staging.vercel.app
- **Repositorio:** https://github.com/MiguelDuzzo/academia-creativa-viva

## Qué hace

- **Cuentas reales** con Supabase Auth: registro, inicio de sesión y roles (alumno y administración).
- **Compra de cursos con Stripe Checkout** (modo test). Al pagar, la matrícula se registra en Supabase y el acceso a las lecciones es inmediato.
- **Emails con Resend:**
  - bienvenida al crear la cuenta;
  - confirmación de compra con el enlace al curso;
  - recordatorio a quien lleva más de 14 días sin entrar a un curso.
- **Sistema de diseño propio** (Fraunces y Manrope; marfil, tinta, coral, lavanda y piedra), documentado en `/sistema-diseno` y en `docs/tarea-5-decisiones.md`.

Los vídeos, materiales y el progreso de las lecciones siguen siendo de demostración.

## Stack

- [TanStack Start](https://tanstack.com/start) (React 19, TanStack Router y server functions) con Vite y TypeScript.
- Tailwind CSS 4 y componentes propios en `src/components/sistema/` (más shadcn/ui en las pantallas aún no migradas).
- Supabase: autenticación y base de datos Postgres con RLS.
- Stripe: Checkout y webhooks.
- Resend: envío de emails.
- Vercel: despliegue de producción y staging.
- Vitest y Testing Library para las pruebas.

## Arrancar en local desde cero

### Requisitos

- Node.js 22 o superior y npm.
- Una cuenta de Supabase con el proyecto creado.
- Cuentas de Stripe (modo test) y de Resend.
- [Stripe CLI](https://docs.stripe.com/stripe-cli) para recibir los webhooks en local.

### Pasos

1. **Clonar e instalar:**

   ```sh
   git clone https://github.com/MiguelDuzzo/academia-creativa-viva.git
   cd academia-creativa-viva
   npm install
   ```

2. **Variables de entorno.** Copia `.env.example` como `.env.local` y rellena cada valor. El propio archivo dice de dónde sale cada uno. `.env.local` está ignorado por Git: las claves nunca van en el código.

3. **Base de datos.** Ejecuta en el SQL Editor de Supabase, por orden de fecha, los archivos de `supabase/migrations/`. Los cambios de esquema se guardan siempre ahí y se ejecutan a mano.

4. **Servidor de desarrollo:**

   ```sh
   npm run dev
   ```

   Si no hidrata (errores de `use-sync-external-store` en la consola), arráncalo con `npx vite dev --force`.

5. **Webhooks de Stripe en local.** En otra terminal:

   ```sh
   stripe listen --forward-to localhost:8080/api/stripe/webhook
   ```

   Copia el secreto `whsec_…` que muestra en `STRIPE_WEBHOOK_SECRET` de `.env.local` y reinicia el servidor. Cambia el puerto si tu servidor usa otro. Aunque el webhook no llegue, la página `/compra/exito` confirma el pago con Stripe y activa el acceso.

### Tarjetas de prueba

| Tarjeta | Resultado |
|---|---|
| `4242 4242 4242 4242` | Pago correcto |
| `4000 0000 0000 0002` | Pago rechazado |

Cualquier fecha futura, cualquier CVC y cualquier código postal.

### Emails en desarrollo

Sin un dominio verificado en Resend, el remitente es `onboarding@resend.dev` y solo se entregan emails al correo de la cuenta de Resend. Los envíos a otras direcciones fallan sin afectar a la compra ni a la sesión.

El recordatorio de actividad no se lanza solo: se llama a mano a la ruta protegida con `CRON_SECRET`:

```sh
# Lista las matrículas sin actividad en más de 14 días
curl -H "Authorization: Bearer $CRON_SECRET" http://localhost:8080/api/recordatorios
# Además, envía los recordatorios
curl -H "Authorization: Bearer $CRON_SECRET" "http://localhost:8080/api/recordatorios?enviar=1"
```

## Comprobaciones

```sh
npm run build
npx tsc --noEmit
npx vitest run
npx eslint . --ignore-pattern ".output/**" --ignore-pattern ".wrangler/**" --ignore-pattern ".vercel/**" --ignore-pattern ".tanstack/**"
```

- En Windows, ejecuta `npx vitest run` desde PowerShell. Desde Git Bash, Vitest carga dos copias de sí mismo y todas las suites fallan.
- El lint tiene errores previos de formato. Un cambio nunca debe aumentar el total.

## Entornos y flujo de trabajo

| Entorno | Rama | URL | Stripe | Variables en Vercel |
|---|---|---|---|---|
| Local | cualquiera | `http://localhost:8080` | `stripe listen` | `.env.local` |
| Staging | `staging` | https://academia-creativa-viva-staging.vercel.app | webhook propio | Preview (rama `staging`) |
| Producción | `main` | https://academia-creativa-viva.vercel.app | webhook propio | Production |

Los dos entornos comparten la base de datos de Supabase. Staging tiene la protección de despliegue de Vercel activada; su webhook de Stripe usa el bypass de Vercel.

Ningún cambio va directo a `main`:

1. Rama de trabajo desde `staging` (`tarea-6-…`).
2. Pull request a `staging` y prueba en la URL de staging.
3. Pull request de `staging` a `main` para publicar en producción.

Siempre con merge commit, sin force push, rebase ni amend de commits subidos.

## Documentación

**Empieza por el [índice de la documentación](docs/tarea-7-indice.md)**: guía para Laura y Sara, documentación técnica y entrega a la clienta.

- `CLAUDE.md` y `AGENTS.md`: reglas para trabajar en el proyecto (autenticación, acceso a lecciones, sistema de diseño).
- `docs/tarea-5-decisiones.md`: decisiones del sistema de diseño y de los estados.
- `docs/tarea-6-mejoras.md`: las tres mejoras hechas con Claude Code.
- `docs/tarea-6-entrega.md`: texto de entrega de la tarea 6.
- `docs/tarea-6-guion-video.md`: guion del vídeo de presentación de la tarea 6.

## Lovable

El prototipo nació en Lovable. Lovable ya no se usa para editar el proyecto: todo el trabajo se hace en local con Claude Code y pasa por GitHub.
