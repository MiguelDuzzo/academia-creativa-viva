# Tarea 6 · Guion del vídeo (Loom)

Duración objetivo: **6 a 7 minutos**. Cuatro bloques, uno por cada parte del enunciado, con la compra en directo como momento central.

## Antes de grabar

### Pestañas abiertas, en este orden

1. **GitHub · README:** https://github.com/MiguelDuzzo/academia-creativa-viva
2. **GitHub · pull requests cerrados:** https://github.com/MiguelDuzzo/academia-creativa-viva/pulls?q=is%3Apr+is%3Aclosed
3. **Vercel · el proyecto:** la página principal (Overview), con el despliegue de producción.
4. **Staging:** https://academia-creativa-viva-staging.vercel.app, con la sesión de Vercel ya iniciada para que no salga el login de Vercel.
5. **Producción, en una ventana normal:** https://academia-creativa-viva.vercel.app/cursos/packaging-creativo, con la sesión iniciada con la **cuenta de alumno** (miguel.ferrer.ruiz.5@gmail.com). Inicia sesión antes de grabar para que no se vea cómo escribes la contraseña.
6. **Stripe en modo test · Pagos** (Transacciones).
7. **Stripe · el webhook de producción** («Academia Creativa · producción»).
8. **Supabase · Table Editor → `enrollments`.**
9. **Bandeja de entrada de miguel@duzzo.es,** con los tres emails localizados: bienvenida, «Ya tienes acceso a…» y el recordatorio.
10. **GitHub · documento de mejoras:** https://github.com/MiguelDuzzo/academia-creativa-viva/blob/main/docs/tarea-6-mejoras.md

### Datos para la compra en directo

- La cuenta de alumno **no tiene** «Packaging creativo»: ese es el curso que se compra en el vídeo. Ya tiene «Identidad visual» e «Ilustración de personajes».
- Tarjetas:

  | Tarjeta | Resultado |
  |---|---|
  | `4000 0000 0000 0002` | Rechazo |
  | `4242 4242 4242 4242` | Pago correcto |

  Fecha `12/30`, CVC `123`, cualquier nombre y código postal.
- Si tienes que repetir la grabación, avísame y borro esa matrícula para que el curso vuelva a salir como «Comprar curso».

### Lo que no debe salir en pantalla

- `.env.local`, ni ningún archivo con claves.
- Los **valores** de las variables de Vercel. La lista de nombres sí se puede enseñar; no pulses el ojo para revelarlas.
- En Stripe, el **webhook de staging**: su URL lleva el secreto de la protección de Vercel. Enseña solo el de producción.
- Las claves de API de Stripe, Supabase o Resend.
- Contraseñas: inicia todas las sesiones antes de grabar.

### Consejos

- Zoom del navegador al 110–125 % para que se lea bien en el vídeo.
- Cierra notificaciones y pestañas personales.
- Si algo tarda (Stripe, el email), sigue hablando; no hace falta cortar.

---

## Guion

| Tiempo | En pantalla | Qué contar |
|---|---|---|
| **0:00 – 0:20** | Producción, en la portada. | «Soy Miguel. Esta es la tarea 6 de Academia Creativa: el proyecto deja de ser un prototipo. Tiene un entorno profesional, cobra con Stripe, envía sus emails con Resend y le he hecho tres mejoras con Claude Code.» |
| **0:20 – 1:00** | **Parte 1.** Pestaña 1: baja despacio por el README: qué es, stack, «Arrancar en local desde cero», «Entornos y flujo de trabajo». | «El repositorio tiene un README nuevo pensado para alguien que no conoce el proyecto: qué hace, cómo arrancarlo desde cero, las variables de entorno sin valores, las tarjetas de prueba y el flujo de ramas. Lovable ya no se usa: trabajo en local con Claude Code.» |
| **1:00 – 1:30** | Pestaña 2: la lista de PR cerrados. Señala: rama → `staging`, y `staging` → `main`. | «Ningún cambio va directo a `main`. Cada parte tiene su rama y su pull request a `staging`. Lo pruebo allí y, cuando está bien, hago el pull request de `staging` a `main`, que es producción. Siempre con merge commit, sin reescribir el historial.» |
| **1:30 – 2:00** | Pestaña 3: Vercel, despliegue de producción desde `main`. Después, pestaña 4: staging, con la misma web y otra URL. | «Hay dos entornos. Producción se despliega al fusionar en `main`. Staging tiene su propia URL, sus propias variables y su propio webhook de Stripe, y está protegida: solo entra quien tiene acceso al proyecto. Las claves nunca están en el código.» |
| **2:00 – 2:30** | **Parte 2.** Pestaña 5: ficha de «Packaging creativo» en producción, con «Comprar curso» → «Ir al pago» → en Stripe, pulsa la flecha de volver. Se ve el aviso de pago no completado. | «Ahora la compra en producción, en modo test, con una cuenta de alumno. Si cancelo en Stripe, vuelvo a la ficha con un aviso claro: no se ha completado y no se me ha cobrado nada.» |
| **2:30 – 2:50** | «Reintentar» → «Ir al pago» → tarjeta `4000 0000 0000 0002` → error de Stripe. | «Si la tarjeta se rechaza, lo dice la propia pantalla de Stripe, y puedo reintentar con otra.» |
| **2:50 – 3:30** | Cambia a `4242 4242 4242 4242` → paga → página de éxito: «Confirmando tu pago…», y después «Ya tienes acceso a Packaging creativo…» → «Empezar el curso» → se abre la lección. | «Con una tarjeta válida pago y vuelvo a la academia. El acceso es inmediato: entro directamente en la lección.» |
| **3:30 – 3:50** | «Volver al panel»: el curso aparece en el panel. Después, la ficha del curso: ahora dice «Ir al curso». | «El curso ya está en mi panel y la ficha ya no me ofrece comprarlo.» |
| **3:50 – 4:30** | Pestaña 6: el pago en Stripe, en estado «Correcto». Pestaña 7: el evento `checkout.session.completed` entregado (200). Pestaña 8: la fila nueva en `enrollments`. | «Lo delicado es que el pago confirmado active el acceso. Lo hago por dos caminos: el webhook de Stripe, con la firma comprobada, y la página de éxito, que pregunta a Stripe si el pago está cobrado y es mío. Cualquiera de los dos activa el acceso, así que entro aunque el webhook llegue tarde. Y la matrícula es única: si llegan los dos, no se duplica.» |
| **4:30 – 5:20** | **Parte 3.** Pestaña 9: abre los tres emails, uno tras otro (bienvenida, compra y recordatorio). En el de compra, señala el nombre del curso en el asunto y el botón al curso. | «Tres emails con la identidad de la marca. La bienvenida, al crear la cuenta, una sola vez. La confirmación de compra, con el curso en el asunto y el enlace directo. Y el recordatorio a quien lleva más de dos semanas sin entrar en un curso: la academia guarda el último acceso a cada curso, y una ruta protegida busca y avisa a quien lleva 14 días sin entrar.» |
| **5:20 – 5:40** | Sigue en la bandeja. | «Un detalle: Resend todavía no tiene el dominio de la academia verificado, así que de momento solo entrega al correo de la cuenta. Por eso el email de esta compra, hecha con la cuenta de alumno, no llega; los que enseño son de las pruebas con mi correo. Al verificar el dominio llegaría a cualquier alumno.» |
| **5:40 – 6:30** | **Parte 4.** Pestaña 10: el documento de mejoras. Baja por los tres títulos y abre uno de los prompts. Si te da tiempo, enseña 10 segundos de `/sistema-diseno` en producción. | «Las tres mejoras con Claude Code. Primero, acceso y autenticación más seguros. Segundo, un sistema de diseño coherente con el contraste comprobado. Tercero, los estados vacío, carga y error. Para cada una documento el problema que tenía con Lovable, por qué la hice con Claude Code, el prompt exacto y el resultado.» |
| **6:30 – 6:50** | Vuelve a la portada de producción. | «Lovable me sirvió para levantar el prototipo rápido. Para pagos, datos y seguridad prefiero Claude Code: diagnóstico primero, cambios pequeños en ramas, pruebas y staging antes de producción. Gracias.» |

## Después de grabar

- Pega el enlace del vídeo en `docs/tarea-6-entrega.md`, donde pone «[enlace al vídeo]», o directamente en la entrega.
- Si quieres repetir la compra en otra toma, avísame y borro la matrícula de «Packaging creativo» de la cuenta de alumno.
