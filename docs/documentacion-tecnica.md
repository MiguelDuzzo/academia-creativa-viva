# Documentación técnica

Para quien tenga que mantener o ampliar Academia Creativa sin haber participado en su desarrollo. Explica cómo está montada, qué es real y qué es de demostración, y por qué se tomaron las decisiones importantes.

Documentos relacionados: [índice de la entrega](tarea-7-indice.md) · [README](../README.md) · [reglas del proyecto](../CLAUDE.md) · [arquitectura de acceso](../AGENTS.md).

## Contenido

1. [Lo primero que hay que saber](#1-lo-primero-que-hay-que-saber)
2. [Arquitectura](#2-arquitectura)
3. [Modelo de datos](#3-modelo-de-datos)
4. [Variables de entorno](#4-variables-de-entorno)
5. [Arranque en local](#5-arranque-en-local)
6. [Decisiones técnicas](#6-decisiones-técnicas)
7. [Limitaciones conocidas](#7-limitaciones-conocidas)

## 1. Lo primero que hay que saber

La aplicación mezcla partes reales y partes de demostración. Confundirlas es la forma más fácil de romper algo.

| Parte | Estado | Dónde está |
|---|---|---|
| Cuentas, sesiones y roles | Real | Supabase Auth y tabla `profiles` |
| Pago y matrícula | Real, con Stripe en modo test | `src/lib/pagos.server.ts`, tabla `enrollments` |
| Permiso para abrir una lección | Real | `src/lib/lesson-access.ts`, tablas `courses` y `enrollments` |
| Emails | Reales, con entrega limitada hasta verificar un dominio | `src/lib/emails.server.ts` |
| Textos, precio visible, imágenes y temario de los cursos | En el código | `src/data/mock.ts`, `src/data/course-curricula.ts` |
| Vídeos y materiales de las lecciones | Demostración | `src/routes/alumno.leccion.tsx` |
| Progreso del alumno | Demostración, en la memoria del navegador | `src/lib/demo-store.ts` |
| Panel `/admin` | Demostración, con datos ficticios. El acceso sí exige rol `admin` | `src/routes/admin.tsx` |

**Cada curso vive en dos sitios**, unidos por el `slug`:

- **El código** decide lo que se ve: título, descripción, precio mostrado, imagen, temario y si aparece en el catálogo (`estado`).
- **La tabla `courses`** decide lo que se cobra (`price`) y quién entra (`status` y matrícula).

Si los dos no coinciden, el alumno ve un precio y paga otro, o ve un curso que no puede comprar.

## 2. Arquitectura

| Pieza | Función |
|---|---|
| TanStack Start (React 19, Vite, TypeScript) | Páginas, rutas y funciones de servidor en un solo proyecto |
| Supabase | Autenticación y base de datos Postgres con RLS |
| Stripe | Página de pago (Checkout) y aviso de pago (webhook) |
| Resend | Envío de los emails de la academia |
| Vercel | Alojamiento de producción y staging |

```mermaid
flowchart LR
  subgraph Navegador
    web["Páginas React<br/>src/routes"]
  end

  subgraph Vercel["Vercel · servidor"]
    fn["Funciones de servidor<br/>pagos.functions.ts<br/>alumno.functions.ts"]
    wh["/api/stripe/webhook"]
    rec["/api/recordatorios"]
  end

  subgraph Supabase
    auth["Auth"]
    db[("Postgres con RLS")]
  end

  stripe["Stripe Checkout"]
  resend["Resend"]

  web -->|"registro e inicio de sesión"| auth
  web -->|"lecturas con la sesión del alumno (RLS)"| db
  web -->|"token de sesión"| fn
  fn -->|"supabaseAdmin"| db
  fn -->|"crea y consulta el pago"| stripe
  web -->|"redirección para pagar"| stripe
  stripe -->|"evento firmado"| wh
  wh -->|"supabaseAdmin"| db
  fn --> resend
  wh --> resend
  rec -->|"supabaseAdmin"| db
  rec --> resend
```

### Dónde está cada cosa

| Carpeta o archivo | Contenido |
|---|---|
| `src/routes/` | Una ruta por archivo. `routeTree.gen.ts` se genera solo: no se edita |
| `src/routes/api/` | Rutas de servidor: webhook de Stripe y recordatorios |
| `src/lib/*.server.ts` | Código exclusivo del servidor. Usa claves: se importa de forma dinámica dentro de los handlers |
| `src/lib/*.functions.ts` | Funciones de servidor que llama el navegador. Exigen sesión con `requireSupabaseAuth` |
| `src/lib/auth.tsx` | `AuthProvider`: sesión y perfil para toda la aplicación |
| `src/components/site/AuthGuard.tsx` | Protección de `/alumno`, `/alumno/leccion`, `/admin` y `/compra/exito` |
| `src/components/sistema/` | Componentes del sistema de diseño |
| `src/integrations/supabase/` | Clientes de Supabase (navegador y servidor) y tipos de la base de datos |
| `src/data/` | Contenido de los cursos y datos ficticios |
| `supabase/migrations/` | Cambios de esquema, se ejecutan a mano |
| `src/test/` | Pruebas con Vitest |

### Rutas

| Ruta | Quién entra |
|---|---|
| `/`, `/cursos`, `/cursos/$slug`, `/sobre`, `/login`, `/registro` | Cualquiera |
| `/sistema-diseno` | Cualquiera, sin enlace en el menú y con `noindex` |
| `/alumno`, `/compra/exito` | Con sesión |
| `/alumno/leccion?curso=…` | Con sesión y matrícula en un curso publicado, o rol `admin` |
| `/admin` | Rol `admin` |
| `POST /api/stripe/webhook` | Stripe, con firma válida |
| `GET /api/recordatorios` | Quien envíe `CRON_SECRET` en la cabecera `Authorization` |

### Recorrido de una compra

```mermaid
sequenceDiagram
  actor A as Alumno
  participant W as Web
  participant S as Servidor
  participant ST as Stripe
  participant DB as Supabase

  A->>W: Comprar curso
  W->>S: crearCheckout(slug)
  S->>DB: Lee precio, estado, rol y matrícula
  S->>ST: Crea la sesión de pago
  S-->>W: URL de pago
  A->>ST: Paga
  par Vía 1: webhook
    ST->>S: checkout.session.completed
    S->>DB: Inserta la matrícula si no existe
  and Vía 2: página de vuelta
    ST-->>W: /compra/exito?session_id=…
    W->>S: confirmarCompra(session_id)
    S->>ST: Comprueba que está pagada
    S->>DB: Inserta la matrícula si no existe
  end
  Note over S: Solo la vía que crea la matrícula<br/>envía el email de compra
  W-->>A: Ya tienes acceso
```

### Emails

| Email | Cuándo | Cómo se evita repetirlo |
|---|---|---|
| Bienvenida | Primera sesión tras registrarse | `profiles.welcome_sent_at` |
| Compra | Al crearse la matrícula pagada | Solo lo envía la vía que la crea |
| Recordatorio | Al llamar a `/api/recordatorios?enviar=1`, a quien lleva más de 14 días sin entrar a un curso | **No se evita**: cada llamada vuelve a escribir a los mismos alumnos inactivos |

Los correos de confirmación de cuenta no pasan por Resend: los envía Supabase Auth.

## 3. Modelo de datos

```mermaid
erDiagram
  AUTH_USERS ||--|| profiles : "crea al registrarse"
  profiles ||--o{ enrollments : "tiene"
  courses ||--o{ enrollments : "recibe"
  courses ||--o{ sections : "contiene"
  sections ||--o{ lessons : "contiene"
  lessons ||--o| lesson_contents : "tiene"
  lessons ||--o{ lesson_progress : "se completa en"
  profiles ||--o{ lesson_progress : "completa"

  AUTH_USERS {
    uuid id PK
  }
  profiles {
    uuid id PK, FK "auth.users"
    text email
    text full_name
    text role "student o admin"
    timestamptz created_at
    timestamptz welcome_sent_at "null si no se ha enviado"
  }
  courses {
    uuid id PK
    text slug UK "igual que en el código"
    text title
    text description
    numeric price "euros, es lo que se cobra"
    text status "draft o published"
    timestamptz created_at
  }
  enrollments {
    uuid id PK
    uuid user_id FK "único junto con course_id"
    uuid course_id FK "único junto con user_id"
    timestamptz purchased_at
    text stripe_session_id UK "null si es acceso manual"
    timestamptz last_accessed_at
  }
  sections {
    uuid id PK
    uuid course_id FK
    text title
    int position "única en el curso"
  }
  lessons {
    uuid id PK
    uuid section_id FK
    text title
    int position "única en la sección"
  }
  lesson_contents {
    uuid lesson_id PK, FK
    text content
    text video_url
    timestamptz updated_at
  }
  lesson_progress {
    uuid id PK
    uuid user_id FK "único junto con lesson_id"
    uuid lesson_id FK "único junto con user_id"
    timestamptz completed_at
  }
```

- **`sections`, `lessons`, `lesson_contents` y `lesson_progress` existen, pero la aplicación todavía no las usa.** El temario y el progreso salen del código. Son la base de la fase 2.
- **Borrados en cascada:** borrar un usuario elimina su perfil, matrículas y progreso. Borrar un curso elimina sus matrículas. Para retirar un curso, cambia `status` a `draft`.
- **Alta de usuario:** el trigger `on_auth_user_created_academia_creativa` crea el perfil siempre con rol `student`.
- **Permisos (RLS activa en todas las tablas):** cualquiera lee los cursos publicados; cada alumno lee su perfil, sus matrículas y su progreso; `private.is_admin()` abre el resto a quien tiene rol `admin`.

### De dónde sale este esquema

`supabase/migrations/` solo contiene los cambios de la tarea 6:

| Archivo | Qué hace |
|---|---|
| `20261208_tarea6.sql` | Añade `stripe_session_id`, `last_accessed_at` y `welcome_sent_at`, y garantiza una matrícula por alumno y curso |
| `20261208_tarea6_permisos_servidor.sql` | Devuelve al servidor los permisos que necesita |

Las tablas, políticas y funciones iniciales se crearon antes y **no están en el repositorio**. El diagrama se ha contrastado con `src/integrations/supabase/types.ts` y con la base de datos real el 15/12/2026.

## 4. Variables de entorno

La lista está en [`.env.example`](../.env.example). En local van en `.env.local`, que Git ignora. En Vercel, en **Settings → Environment Variables**: Production para `main` y Preview para `staging`. Después de cambiar una variable hay que volver a desplegar.

| Variable | Para qué sirve | De dónde sale | ¿Cambia por entorno? |
|---|---|---|---|
| `SUPABASE_URL` | Dirección del proyecto | Supabase, ajustes de API | No |
| `SUPABASE_PUBLISHABLE_KEY` | Validar la sesión en el servidor | Supabase, ajustes de API | No |
| `SUPABASE_SERVICE_ROLE_KEY` | Escribir desde el servidor. **Secreta: salta RLS** | Supabase, ajustes de API | No |
| `APP_URL` | Enlaces de los emails y vuelta desde Stripe, sin barra final | La URL del entorno | Sí |
| `STRIPE_SECRET_KEY` | Crear y consultar pagos. **Secreta** | Stripe, claves de API | Modo test en todos |
| `STRIPE_WEBHOOK_SECRET` | Comprobar que el aviso viene de Stripe. **Secreta** | Stripe, en cada webhook; en local, `stripe listen` | Sí, uno por webhook |
| `RESEND_API_KEY` | Enviar emails. **Secreta** | Resend, API Keys | Puede ser la misma |
| `EMAIL_FROM` | Remitente. Si falta, usa `onboarding@resend.dev` | Se escribe a mano | No |
| `CRON_SECRET` | Proteger `/api/recordatorios`. **Secreta** | Se genera al azar | Recomendable |

**La dirección y la clave publicable de Supabase también están escritas en `src/integrations/supabase/client.ts`**, que es lo que usa el navegador. La clave publicable no es secreta, pero si se cambia de proyecto o se rota hay que editar ese archivo además de las variables.

`scripts/capturas.mjs` usa aparte `.env.capturas.local` con cuentas de prueba. Solo hace falta para sacar capturas.

## 5. Arranque en local

Los pasos completos están en el [README](../README.md#arrancar-en-local-desde-cero). Resumen:

1. Instala Node.js 22 o superior y la Stripe CLI.
2. Clona el repositorio y ejecuta `npm install`.
3. Copia `.env.example` como `.env.local` y rellena los valores.
4. Ejecuta `npm run dev` y abre la dirección que muestra la terminal (el README usa el puerto 8080).
5. Para recibir webhooks: `stripe listen --forward-to localhost:8080/api/stripe/webhook`.

Dos avisos:

- **Local, staging y producción comparten la misma base de datos.** Una matrícula creada en local aparece en producción.
- **Para empezar con un Supabase vacío no bastan las migraciones del repositorio.** Primero hay que exportar el esquema del proyecto actual, por ejemplo con `supabase db dump`. Incluye también el esquema `private` y el trigger sobre `auth.users`.

Antes de abrir un pull request, pasa las [comprobaciones del README](../README.md#comprobaciones): build, tipos, pruebas y lint.

## 6. Decisiones técnicas

### 6.1 La matrícula se activa por dos caminos

**Problema.** Si el acceso depende solo del webhook, un fallo o un retraso deja sin curso a quien ya ha pagado. Si depende solo de la página de vuelta, basta con cerrar la pestaña.

**Decisión.** El webhook y `/compra/exito` llaman a la misma función, `registrarCompra` (`src/lib/pagos.server.ts`). Comprueba que el pago está cobrado e inserta la matrícula solo si no existe.

**Por qué es seguro.** La base de datos admite una sola matrícula por alumno y curso, así que da igual el orden o las repeticiones. La página de vuelta comprueba además que el pago es de esa cuenta. Si el webhook falla al guardar, responde 500 y Stripe lo reintenta.

**Coste.** Hay que mantener dos entradas. Por eso toda la lógica está en una función.

### 6.2 Las escrituras las hace el servidor, sin tocar RLS

**Problema.** Registrar una compra exige escribir en `enrollments`. Permitirlo desde el navegador dejaría que cualquiera se regalara un curso.

**Decisión.** Escribe solo el servidor, con `supabaseAdmin`. Las políticas RLS no se cambiaron. El precio se lee siempre de Supabase, nunca del navegador.

**Coste.** `SUPABASE_SERVICE_ROLE_KEY` abre toda la base de datos: solo puede usarse en archivos `.server.ts` y nunca con el prefijo `VITE_`. El servidor tiene además los permisos justos por tabla: si una función nueva necesita otra, hay que concedérselos en una migración.

### 6.3 El rol se lee de `profiles`

**Problema.** Supabase permite guardar datos en `user_metadata`, pero el propio usuario puede modificarlos.

**Decisión.** La única autoridad es `profiles.role`. La usan la web (`AuthGuard`), el servidor (`crearCheckout`) y la base de datos (`private.is_admin()`). Un alumno no puede cambiar su rol.

**Coste.** Nombrar a alguien administrador se hace a mano en Supabase. Solo existen `student` y `admin`: no hay un rol intermedio de soporte para Sara.

### 6.4 Todo pasa por staging

**Problema.** Un error en pagos o accesos afecta a clientes reales.

**Decisión.** Rama de trabajo → pull request a `staging` → prueba en la URL de staging → pull request de `staging` a `main`. Siempre con merge commit y sin reescribir la historia publicada.

**Coste.** Staging comparte base de datos con producción, así que protege de errores de código, no de datos. No hay integración continua: las comprobaciones se lanzan a mano.

### 6.5 Un sistema de diseño propio

**Problema.** Cada pantalla del prototipo tenía sus propios botones, radios y colores.

**Decisión.** Cinco colores con una función cada uno, dos tipografías y componentes comunes en `src/components/sistema/`. El contraste de los colores se comprueba en las pruebas. La referencia visual está en `/sistema-diseno` y los motivos en [tarea-5-decisiones.md](tarea-5-decisiones.md).

**Coste.** Algunas pantallas, como `/admin`, aún usan los componentes antiguos de `src/components/ui/`.

## 7. Limitaciones conocidas

Comprobadas en el código y en la base de datos el 15/12/2026. Qué hacer con cada una está en la [fase 2](entrega-cliente.md#3-fase-2).

| Limitación | Efecto |
|---|---|
| `tipografia-editorial` y `vectores-sin-miedo` están en el catálogo, pero no en la tabla `courses` | Al comprarlos aparece «No hemos podido abrir el pago» |
| El panel del alumno muestra siempre tres cursos de demostración | Una cuenta nueva ve «Identidad visual», «Ilustración de personajes» y «Vectores sin miedo» sin haberlos comprado. Al abrirlos, el acceso se deniega |
| El progreso no se guarda | Se reinicia al recargar la página |
| No hay pantalla para recuperar la contraseña | Quien la olvida no puede cambiarla desde la web |
| Un reembolso en Stripe no retira el acceso | Hay que borrar la matrícula a mano |
| Los recordatorios no se registran | Automatizarlos tal cual enviaría el mismo email en cada ejecución |
| El esquema inicial no está en `supabase/migrations/` | No se puede recrear la base de datos solo con el repositorio |
| El repositorio guarda `bun.lock`, pero el README usa npm | `npm install` puede instalar versiones distintas de las probadas |
