# Tarea 6 · Entrega

## Entregables

1. **Repositorio:** https://github.com/MiguelDuzzo/academia-creativa-viva
2. **Producción:** https://academia-creativa-viva.vercel.app
3. **Staging:** https://academia-creativa-viva-staging.vercel.app (protegida: solo la ven las cuentas con acceso al proyecto en Vercel)
4. **Documento de mejoras:** https://github.com/MiguelDuzzo/academia-creativa-viva/blob/main/docs/tarea-6-mejoras.md
5. **Vídeo:** https://www.loom.com/share/24c6a527228a45c784556bbcb31cc262

---

## Texto de entrega

Academia Creativa ya no es un prototipo de Lovable. Ahora la desarrollo en local con Claude Code, cobra con Stripe y envía sus propios emails con Resend.

- **Entorno:** tiene un README para arrancarla desde cero, y las claves están fuera del código. Hay dos entornos en Vercel, producción (`main`) y staging. Ningún cambio va directo a `main`: primero una rama, después un PR a `staging`, la prueba en staging y por último el PR a `main`.
- **Pagos:** «Comprar curso» lleva a Stripe Checkout, y al pagar el curso se abre al momento. Si el pago se cancela o la tarjeta se rechaza, el alumno lo ve y puede volver a intentarlo. El administrador no paga, porque ya tiene acceso a todo.
- **El momento delicado:** el acceso se activa por dos caminos, el webhook de Stripe y la página de vuelta. Así nadie se queda sin entrar aunque falle el webhook, y una compra nunca crea dos matrículas. Lo he probado con pago correcto, rechazado, cancelado y sin webhook.
- **Emails:** bienvenida, confirmación de compra y recordatorio a los 14 días sin entrar.
- **Mejoras con Claude Code:** autenticación más segura, sistema de diseño accesible, y estados de carga, vacío y error. Los prompts están en el documento de mejoras.

**Qué he aprendido:** Lovable es rápido para un prototipo. Cuando un cambio toca pagos, datos o seguridad, prefiero Claude Code: diagnóstico, plan, ramas pequeñas, pruebas y staging antes de producción.
