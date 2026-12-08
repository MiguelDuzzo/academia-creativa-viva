# Tarea 6 · Entrega

## Las cuatro URLs

1. **Repositorio en GitHub:** https://github.com/MiguelDuzzo/academia-creativa-viva
   README con qué es el proyecto, cómo arrancarlo en local desde cero y el flujo de ramas.
2. **Producción en Vercel:** https://academia-creativa-viva.vercel.app
   Se despliega al fusionar en `main`. La compra funciona con Stripe en modo test.
3. **Staging en Vercel:** https://academia-creativa-viva-staging.vercel.app
   Se despliega desde la rama `staging`, con sus propias variables de entorno y su propio webhook de Stripe.
4. **Documento de mejoras:** https://github.com/MiguelDuzzo/academia-creativa-viva/blob/main/docs/tarea-6-mejoras.md

## Qué he hecho

**Entorno profesional.**
- Trabajo en local con Claude Code sobre el repositorio de GitHub. Lovable ya no se usa.
- Las claves están en `.env.local` (fuera de Git) y en las variables de Vercel. `.env.example` lista todas las necesarias.
- Ningún cambio va directo a `main`: rama de trabajo → pull request a `staging` → prueba en la URL de staging → pull request de `staging` a `main`.

**Pagos con Stripe.**
- «Comprar curso» abre Stripe Checkout con el precio que guarda la base de datos, nunca el que envía el navegador.
- Al pagar, el curso aparece en el panel del alumno y las lecciones se abren al momento.
- Si el pago se cancela, la ficha avisa de que no se ha cobrado nada y permite intentarlo de nuevo. Si la tarjeta se rechaza, la propia pantalla de Stripe lo muestra y permite reintentar.

**Emails con Resend.**
- **Bienvenida** al crear la cuenta, una sola vez por persona.
- **Confirmación de compra**, con el nombre del curso en el asunto y el enlace directo al curso.
- **Recordatorio** a quien lleva más de dos semanas sin entrar en un curso comprado. Se lanza desde una ruta protegida con un secreto.

**Tres mejoras con Claude Code.** Acceso y autenticación más seguros, sistema de diseño y estados vacío, carga y error. Están detalladas en el documento de mejoras.

## El momento delicado: pago confirmado → acceso activado

El riesgo es que alguien pague y no tenga acceso, o que un mismo pago cree dos matrículas. Lo resolví así:

- **Dos caminos hacia el mismo registro.**
  - El webhook de Stripe avisa al servidor cuando el pago se completa. El servidor verifica la firma del aviso.
  - Además, la página de éxito a la que vuelve el alumno pregunta a Stripe si ese pago está cobrado y es suyo.
  Cualquiera de los dos activa el acceso. Si el webhook se retrasa o falla, el alumno entra igualmente.
- **Sin duplicados.** La matrícula es única por alumno y curso. Si llegan los dos avisos, o Stripe repite el webhook, el segundo no crea nada nuevo y el email de confirmación se envía una sola vez.
- **Lo hace el servidor.** El navegador nunca escribe la matrícula. La registra el servidor con su clave privada, sin cambiar las políticas de seguridad (RLS) ni la comprobación de acceso a las lecciones que ya existía.

Probado con las tarjetas de test de Stripe:
- pago correcto;
- pago rechazado;
- pago cancelado;
- pago sin que llegue el webhook.
