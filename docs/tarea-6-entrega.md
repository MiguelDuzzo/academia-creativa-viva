# Tarea 6 · Entrega

## Entregables

1. **Repositorio en GitHub:** https://github.com/MiguelDuzzo/academia-creativa-viva
2. **Producción en Vercel:** https://academia-creativa-viva.vercel.app
3. **Staging en Vercel:** https://academia-creativa-viva-staging.vercel.app
4. **Documento de mejoras:** https://github.com/MiguelDuzzo/academia-creativa-viva/blob/main/docs/tarea-6-mejoras.md

**Vídeo (Loom):** [enlace al vídeo]

> Staging tiene la protección de despliegue de Vercel: solo la ven las cuentas con acceso al proyecto. Así no la confunde nadie con la web real.

---

## Texto de entrega

En esta tarea Academia Creativa ha dejado de ser un prototipo. Ahora tiene un entorno de trabajo profesional, cobra los cursos con Stripe y envía sus propios emails con Resend. Lovable ya no se usa: todo el desarrollo se hace en local con Claude Code, sobre el repositorio de GitHub, y se publica en Vercel.

### Parte 1 · Entorno profesional

- **Repositorio limpio en GitHub con un README nuevo.** El README explica qué es Academia Creativa y qué hace, el stack y cómo arrancarla en local desde cero:
  - requisitos e instalación;
  - variables de entorno a partir de `.env.example`;
  - migraciones de Supabase;
  - webhooks de Stripe con `stripe listen`;
  - tarjetas de prueba y comprobaciones.
- **Las claves nunca están en el código.** En local van en `.env.local`, que Git ignora. En Vercel son variables de entorno separadas por entorno. `.env.example` lista todas las necesarias, sin valores.
- **Dos entornos en Vercel:**
  - **Producción**, que se despliega al fusionar en `main`. Es la URL que le daría a Laura.
  - **Staging**, que se despliega desde la rama `staging`, con su propia URL, sus propias variables y su propio webhook de Stripe.
- **Flujo de ramas, documentado en el README.** Ningún cambio va directo a `main`:
  1. creo una rama para lo que estoy construyendo;
  2. abro un pull request a `staging`;
  3. lo pruebo en la URL de staging;
  4. cuando está listo, abro el pull request de `staging` a `main`.

  Siempre con merge commit y sin reescribir el historial. El historial de GitHub lo muestra: cada parte de la tarea tiene su rama y su pull request.

### Parte 2 · Pagos con Stripe (modo test)

- **«Comprar curso» lleva a Stripe Checkout.** El precio sale de la base de datos, nunca del navegador, así que nadie puede cambiarlo.
- **Al pagar, el acceso es inmediato:**
  - la matrícula se guarda en Supabase;
  - el curso aparece en el panel del alumno;
  - las lecciones se abren al momento;
  - en la ficha, el botón pasa a ser «Ir al curso».
- **Cuando algo falla, el alumno lo sabe:**
  - si cancela el pago, vuelve a la ficha con el aviso «El pago no se ha completado» («No se te ha cobrado nada») y un botón para reintentar;
  - si la tarjeta se rechaza, lo muestra la propia pantalla de Stripe, que permite reintentar.
- **La administración no paga cursos.** Ya tiene acceso a todos, así que el servidor nunca le crea un pago.

**El momento delicado: pago confirmado → acceso activado.** El riesgo es que alguien pague y no pueda entrar, o que un mismo pago cree dos matrículas. Lo resolví así:

- **Dos caminos hacia el mismo registro:**
  - el webhook de Stripe avisa al servidor cuando el pago se completa, y el servidor comprueba la firma del aviso;
  - además, la página a la que vuelve el alumno pregunta a Stripe si ese pago está cobrado y es suyo.

  Cualquiera de los dos activa el acceso. Si el webhook se retrasa o falla, el alumno entra igualmente.
- **Sin duplicados.** La matrícula es única por alumno y curso. Si llegan los dos avisos, o Stripe repite el webhook, el segundo no crea nada y el email de confirmación sale una sola vez.
- **Lo escribe el servidor.** El navegador nunca crea la matrícula; lo hace el servidor con su clave privada. No ha hecho falta tocar las políticas de seguridad (RLS) ni la comprobación de acceso a las lecciones que ya existía.

Lo he probado con las tarjetas de test:
- pago correcto;
- pago rechazado;
- pago cancelado;
- compra sin que llegue el webhook.

### Parte 3 · Emails con Resend

Tres emails con la identidad de la marca:

1. **Bienvenida**, al crear la cuenta. Sale una sola vez por persona, aunque la cuenta se confirme por correo.
2. **Confirmación de compra**, con el nombre del curso en el asunto («Ya tienes acceso a …») y el enlace directo al curso.
3. **Recordatorio**, a quien lleva más de dos semanas sin entrar en un curso que ha comprado.
   - Al abrir una lección se guarda la fecha del último acceso.
   - Una ruta protegida con un secreto busca a quien no ha entrado en 14 días y le envía el recordatorio.
   - Hay pruebas automáticas para el cálculo: 13 días no avisa, 14 tampoco y 15 sí.

Si un email falla, la compra y la sesión siguen funcionando. Como Resend no tiene todavía un dominio propio verificado, el remitente es `onboarding@resend.dev` y solo entrega al correo de la cuenta de Resend. Para enviar a cualquier alumno bastaría con verificar el dominio de la academia.

### Parte 4 · Tres mejoras con Claude Code

Están documentadas en `docs/tarea-6-mejoras.md`. Cada una tiene el problema que tenía en Lovable, por qué la resolví con Claude Code, el prompt exacto y el resultado.

1. **Acceso y autenticación más seguros:**
   - cerrar sesión solo en el dispositivo actual;
   - «Volver al panel» según el rol;
   - volver a la lección después de iniciar sesión;
   - un formulario que ya no puede enviar la contraseña antes de tiempo.
2. **Sistema de diseño:** cinco colores con una función cada uno y contraste comprobado, Fraunces y Manrope, componentes reutilizables y todo pulsable de 44 px como mínimo.
3. **Estados vacío, carga y error:** un panel sin cursos que invita a explorar, bloques de carga con la forma del contenido y errores claros con «Reintentar», sin quedarse nunca cargando para siempre.

### Qué he aprendido

Lovable es rápido para levantar un prototipo visual. Cuando el cambio toca seguridad, pagos o datos, o necesita reglas que se respeten en todas las pantallas, prefiero Claude Code: puedo pedir primero un diagnóstico, aprobar un plan, trabajar en ramas pequeñas, comprobarlo con pruebas y revisarlo en staging antes de que llegue a producción.
