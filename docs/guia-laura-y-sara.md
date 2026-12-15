# Guía para Laura y Sara

Cómo llevar el día a día de Academia Creativa. No hace falta saber programar.

## Antes de empezar

**El panel `/admin` de la web es una maqueta.** Enseña cómo será el panel, pero sus alumnos, compras y cifras son inventados. «Nuevo curso», «Editar», «Conceder» y «Revocar» no cambian nada de verdad.

Hasta que exista el panel real, el trabajo se hace en dos sitios:

| Quiero… | Voy a… |
|---|---|
| Ver ventas o devolver dinero | **Stripe** → https://dashboard.stripe.com |
| Buscar alumnos, dar acceso o cambiar un curso | **Supabase** → https://supabase.com/dashboard, proyecto de Academia Creativa |

Entrad cada una con vuestra cuenta, sin compartir contraseñas. Si no veis el proyecto, pedid una invitación.

> **De momento los pagos son de prueba.** Stripe está en modo test: nadie paga dinero real y las ventas que veáis son ensayos.

### Tres reglas para no llevarse un susto en Supabase

1. **Los cambios son inmediatos y afectan a la web real.** No hay botón de deshacer.
2. **No borréis usuarios ni cursos.** Al borrar un curso se borran los accesos de todos sus alumnos. Para retirarlo, pasadlo a borrador ([ver más abajo](#retirar-un-curso)).
3. **Tocad solo lo que indica esta guía.** Ante la duda, cerrad sin guardar y preguntad.

### Las tres tablas que usaréis

En Supabase, abrid **Table Editor** en el menú izquierdo. Cada tabla es como una hoja de cálculo.

| Tabla | Qué guarda |
|---|---|
| `profiles` | Las personas: nombre (`full_name`), email y rol |
| `courses` | Los cursos: título, precio y si está publicado |
| `enrollments` | Los accesos: cada fila dice «esta persona tiene este curso» |

---

## 1. Crear y publicar un curso

**Un curso nuevo necesita a la persona que desarrolla la web.** El temario, los textos y la imagen están dentro del código, y todavía no hay una pantalla para añadirlos. Vuestra parte es preparar el contenido y dar el visto bueno.

### Paso 1. Preparad la ficha

Copiad esta lista en un documento y rellenadla:

```text
Título:
Categoría (Diseño, Ilustración, Branding o Herramientas):
Descripción corta (una o dos frases):
Precio en euros:
Nivel (Iniciación, Intermedio o Todos los niveles):
Duración en horas:
Docente: nombre y una frase de presentación
Qué aprenderá el alumno (unos 6 puntos):
Temario: módulos y, dentro de cada uno, el título de sus lecciones
Materiales descargables:
Requisitos previos:
Imagen de portada (adjunta, con permiso para usarla):
```

Los vídeos y los materiales todavía no se pueden ver ni descargar en la web: las lecciones muestran un reproductor de ejemplo.

### Paso 2. Enviad la ficha a desarrollo

Pedid que el curso se cree **como borrador** y que os enseñen la ficha en la web de pruebas (staging).

### Paso 3. Revisad

- ¿Los textos y la imagen están bien?
- ¿El precio es el mismo en la web y en la tabla `courses` de Supabase?
- ¿Se puede completar una compra de prueba y abrir la primera lección?

### Paso 4. Publicad

Avisad a desarrollo para publicarlo. Son dos pasos que van juntos: activarlo en Supabase (`status` en `published`) y mostrarlo en el catálogo de la web. Con uno solo, el curso no se ve o no se puede comprar.

### Cambiar el precio

**No cambiéis el precio solo en Supabase.** Supabase guarda lo que se cobra y el código guarda lo que se muestra. Si cambia uno y no el otro, el alumno ve un precio y paga otro. Pedid a desarrollo que cambie los dos a la vez.

### Retirar un curso

En una urgencia podéis parar la venta vosotras:

1. Supabase → **Table Editor** → `courses`.
2. Buscad el curso y haced doble clic en la celda `status`.
3. Cambiad `published` por `draft`, en minúsculas, y guardad.

Nadie más podrá comprarlo. **Tampoco podrán entrar los alumnos que ya lo tienen**, hasta que volváis a poner `published`. La ficha seguirá en el catálogo, así que avisad a desarrollo para quitarla.

---

## 2. Ver las métricas

Las cifras de `/admin` (2.400 alumnos, 12 cursos, 180.000 €) son de ejemplo. Las reales están aquí.

### Ventas: en Stripe

1. Entrad en https://dashboard.stripe.com.
2. Mirad si arriba pone que estáis en modo de prueba. Hoy es lo correcto.
3. Abrid **Pagos** para ver cada compra: importe, fecha, email y si se completó.
4. En **Inicio** tenéis los totales y podéis cambiar las fechas.

### Alumnos por curso: en Supabase

Para un vistazo rápido, abrid **Table Editor** → `enrollments`: cada fila es un acceso.

Para ver el resumen por curso:

1. Abrid **SQL Editor** y cread una consulta nueva.
2. Pegad este texto tal cual. Solo lee datos, no cambia nada:

   ```sql
   select
     c.title as curso,
     count(e.id) as alumnos,
     count(e.stripe_session_id) as comprados,
     count(e.id) - count(e.stripe_session_id) as acceso_manual,
     max(e.purchased_at) as ultimo_acceso_dado
   from public.courses c
   left join public.enrollments e on e.course_id = c.id
   group by c.id
   order by alumnos desc;
   ```

3. Pulsad **Run**. Podéis guardar la consulta para la próxima vez.

### Alumnos registrados

Supabase → **Table Editor** → `profiles`. El número de filas es el total de cuentas, incluidas las vuestras.

### Lo que todavía no se puede saber

- **Cuánto ha avanzado cada alumno.** El progreso que se ve en la web es de demostración y no se guarda.
- **Cuánta gente visita la web.** No hay una herramienta de visitas instalada.

Sí podéis ver cuándo entró alguien por última vez a un curso: columna `last_accessed_at` de `enrollments`.

---

## 3. Buscar a un alumno y resolver un problema de acceso

### Buscarlo

1. Supabase → **Table Editor** → `profiles`.
2. Pulsad **Filter**, elegid la columna `email` y escribid el correo.
3. Si no aparece, preguntad si pudo registrarse con otro correo.

### Encontrar la causa

Pedid al alumno **el email de su cuenta** y **el mensaje que ve**. Nunca le pidáis la contraseña.

| Lo que ve el alumno | Qué suele pasar | Qué hacer |
|---|---|---|
| «El email o la contraseña no son correctos» | Se ha equivocado, o no tiene cuenta con ese email | Buscadlo en `profiles`. Si no está, que se registre. Si ha olvidado la contraseña, [ver más abajo](#ha-olvidado-la-contraseña) |
| «Debes confirmar tu correo antes de iniciar sesión» | No ha pulsado el enlace de confirmación | Que busque en spam. Si no le ha llegado, avisad a desarrollo |
| «Necesitas una matrícula activa en este curso» | No tiene ese curso en su cuenta | Seguid los pasos de [«He pagado y no puedo entrar»](#he-pagado-y-no-puedo-entrar) |
| «Curso no disponible» | El curso está en borrador, o no está dado de alta en Supabase | Miradlo en la tabla `courses`. Si no está o no sabéis por qué está en `draft`, avisad a desarrollo |
| «No hemos podido abrir el pago» | El curso no está a la venta de verdad, o Stripe ha fallado. No se ha cobrado nada | Que lo intente otra vez. Si se repite, avisad a desarrollo |
| «Aún no podemos activar tu curso» | El pago no está confirmado todavía | Que espere unos minutos y pulse «Reintentar». Si sigue igual, comprobad el pago en Stripe |
| «No hemos podido cargar…» | Un problema de conexión, o la web no responde | Que pruebe con otra red. Si le pasa a más gente, avisad a desarrollo |

**Dos casos conocidos que no son culpa del alumno:**

- **Ve cursos en su panel que no ha comprado.** El panel enseña siempre tres cursos de ejemplo: «Diseña una identidad visual con personalidad», «Ilustración de personajes con estilo propio» y «Vectores sin miedo». Si no los ha comprado, no puede abrirlos.
- **No puede comprar «Tipografía y composición editorial» ni «Vectores sin miedo».** Están en el catálogo, pero falta darlos de alta para la venta.

### «He pagado y no puedo entrar»

1. **Comprobad el pago.** En Stripe → **Pagos**, buscad el email. Tiene que aparecer como completado. Mirad también qué email usó: puede haber comprado con otra cuenta.
2. **Comprobad que existe la cuenta.** Buscad el email en `profiles`.
3. **Comprobad el acceso.** En `enrollments`, filtrad por `user_id` con el `id` que aparece en su fila de `profiles`. ¿Hay una fila con ese curso?
   - **Sí:** tiene acceso. Pedidle que cierre sesión, vuelva a entrar con ese mismo email y abra el curso desde su ficha. Si sigue igual, mirad que el curso esté en `published`.
   - **No, y el pago está completado:** dadle acceso a mano ([apartado 4](#4-dar-acceso-a-un-curso-a-mano)) y avisad a desarrollo, porque algo ha fallado.
   - **No, y el pago no está completado:** no ha comprado el curso. Puede volver a intentarlo.

### Ha olvidado la contraseña

La web todavía no tiene una pantalla para recuperarla, y vosotras no podéis verla ni cambiarla. **Avisad a desarrollo** con el email del alumno.

No borréis la cuenta para que se registre de nuevo: perdería todos sus cursos.

### Devolver el dinero

Son dos pasos. El primero no hace el segundo:

1. **Stripe** → **Pagos** → abrid el pago → **Reembolsar**.
2. **Supabase** → `enrollments` → [quitad el acceso](#quitar-un-acceso).

---

## 4. Dar acceso a un curso a mano

Para un regalo, una beca, un pago por transferencia o una compra que no se ha activado.

**Antes:** la persona tiene que haberse registrado en la web con su email.

1. Supabase → **Table Editor** → `enrollments`.
2. Pulsad **Insert** → **Insert row**.
3. En `user_id`, elegid a la persona. Supabase permite abrir la tabla `profiles` y seleccionarla. Comprobad el email.
4. En `course_id`, elegid el curso de la misma forma.
5. **Dejad el resto como está.** `id` y las fechas se rellenan solos. `stripe_session_id` se queda vacío: así se distingue un acceso manual de una compra.
6. Guardad con **Save**.
7. Pedid a la persona que abra el curso.

La web **no envía ningún email** al dar acceso a mano. Escribidle vosotras con el enlace a la ficha del curso, donde verá el botón «Ir al curso».

| Si aparece… | Significa |
|---|---|
| Un error con la palabra `duplicate` | Ya tenía ese curso. No hay que hacer nada |
| La persona no está en la lista | No se ha registrado, o lo hizo con otro email |
| El curso no está en la lista | Falta darlo de alta en Supabase: avisad a desarrollo |

### Quitar un acceso

1. En `enrollments`, buscad la fila con esa persona **y** ese curso.
2. Comprobad las dos cosas otra vez.
3. Marcad la casilla de la fila y pulsad **Delete**. Borrad solo esa fila.

---

## Cuándo avisar a desarrollo

Enviad el email del alumno, el curso, el mensaje exacto (mejor con una captura) y la hora. Nunca contraseñas ni datos de tarjeta.

Avisad **el mismo día** si:

- varias personas no pueden entrar o pagar;
- alguien ha pagado y no se ha activado el curso;
- Supabase escribe diciendo que va a pausar el proyecto;
- Stripe escribe diciendo que falla el webhook;
- creéis que alguien ha visto una contraseña o una clave.
