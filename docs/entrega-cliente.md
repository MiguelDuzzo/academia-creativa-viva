# Entrega a la clienta

Qué recibe Laura, qué queda para una segunda fase y qué hay que hacer para que la web siga funcionando.

**Lo más importante:** la web está publicada y el recorrido de compra funciona de principio a fin, pero **todavía no está lista para vender a clientes reales**. Antes hay que completar [la lista de lanzamiento](#antes-de-vender-a-clientes-reales).

## 1. Accesos

### Direcciones

| Qué | Dirección |
|---|---|
| Web pública (producción) | https://academia-creativa-viva.vercel.app |
| Web de pruebas (staging) | https://academia-creativa-viva-staging.vercel.app, solo para quien tenga acceso al proyecto en Vercel |
| Código | https://github.com/MiguelDuzzo/academia-creativa-viva, repositorio público |

### Servicios

Hoy las cuentas son de Miguel, como desarrollador del proyecto. Este documento no incluye contraseñas ni claves: cada una se consulta o se cambia en su servicio.

| Servicio | Para qué | Panel | Cómo pasa a Laura |
|---|---|---|---|
| GitHub | Código e historial | https://github.com | [Transferir el repositorio](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository) a su cuenta |
| Vercel | Publicar la web y guardar las claves | https://vercel.com | [Transferir el proyecto](https://vercel.com/docs/projects/transferring-projects) a su equipo |
| Supabase | Cuentas, cursos y accesos | https://supabase.com/dashboard | [Transferir el proyecto](https://supabase.com/docs/guides/platform/project-transfer) a su organización |
| Stripe | Cobros | https://dashboard.stripe.com | Laura crea **su propia cuenta**, porque los cobros van a su negocio y a su banco. Después se cambian las claves en Vercel |
| Resend | Emails de la academia | https://resend.com | Laura crea su cuenta, verifica su dominio y se cambia la clave en Vercel |

### Cómo hacer el traspaso

1. Laura crea una cuenta en cada servicio, con la verificación en dos pasos activada.
2. Se invita a Sara con su propia cuenta y solo donde la necesite: Supabase y Stripe.
3. Se transfieren GitHub, Vercel y Supabase, y se comprueba que Vercel sigue publicando desde el repositorio.
4. Se crean claves nuevas de Stripe, Resend y Supabase, y se actualizan en Vercel para producción y staging. Las antiguas se anulan al final.
5. Se crean los webhooks en la cuenta de Stripe de Laura. El de staging necesita el permiso de paso (*bypass*) de la protección de Vercel.
6. Se hace una compra de prueba completa.
7. Se retiran los accesos de Miguel que ya no hagan falta.

Las variables de cada entorno están en la [documentación técnica](documentacion-tecnica.md#4-variables-de-entorno).

### Roles dentro de la web

Existen dos: `student` (alumno) y `admin` (administración). Se cambian en Supabase, en la columna `role` de `profiles`. Un `admin` abre todas las lecciones y ve `/admin`. No hay todavía un rol de soporte con menos permisos para Sara.

## 2. Alcance entregado

| Entregado y funcionando | Detalle |
|---|---|
| Web pública | Portada, catálogo, ficha de curso y página «Sobre» |
| Cuentas | Registro, inicio y cierre de sesión, y roles |
| Compra | Pago con Stripe en modo test, con aviso si se cancela |
| Acceso al curso | Se activa al pagar, por dos caminos, y sin duplicados |
| Protección | Solo entra a las lecciones quien tiene el curso o administra la academia |
| Emails | Bienvenida, confirmación de compra y recordatorio, este último lanzado a mano |
| Diseño | Sistema propio, adaptado al móvil y con contraste accesible |
| Entornos | Producción y staging separados, con un flujo de revisión |
| Documentación | [Índice completo](tarea-7-indice.md) |

| Incluido solo como demostración | Qué falta para que sea real |
|---|---|
| Panel `/admin` | Conectarlo a los datos reales |
| Vídeos y materiales | Contenido real y un reproductor |
| Progreso del alumno | Guardarlo en la base de datos |
| Tres cursos de ejemplo en todos los paneles de alumno | Mostrar solo los comprados |
| Dos cursos del catálogo que no se pueden comprar: «Tipografía y composición editorial» y «Vectores sin miedo» | Darlos de alta en Supabase o quitarlos del catálogo |
| Docentes y cifras | Sustituirlos por los reales |

## 3. Fase 2

### Antes de vender a clientes reales

Sin esto no se debería abrir la venta:

- [ ] **Stripe en modo real:** cuenta de Laura verificada, claves y webhook de producción, y quitar los avisos de modo test.
- [ ] **Dominio propio** para la web, verificado en Resend. Hasta entonces, los emails de la academia solo llegan al correo de la cuenta de Resend.
- [ ] **Correos de cuenta para todos:** configurar un servidor de correo propio en Supabase. El que viene por defecto [solo escribe a miembros del equipo](https://supabase.com/docs/guides/auth/auth-smtp), y afecta a la confirmación de registro y a la recuperación de contraseña.
- [ ] **Recuperar la contraseña** desde la web.
- [ ] **Vídeos y materiales reales** en las lecciones.
- [ ] **Catálogo sin ejemplos:** solo cursos que se puedan comprar y solo los comprados en el panel.
- [ ] **Textos legales y facturación:** aviso legal, privacidad, cookies, condiciones de venta, devoluciones e IVA, revisados por una asesoría. La web no los tiene. Las preguntas frecuentes prometen certificado y 14 días para devoluciones: Laura debe confirmar ambas cosas.
- [ ] **Planes de pago y copias de seguridad:** ver [costes](#costes).

### Después

| Mejora | Qué aporta |
|---|---|
| Panel de administración real | Crear cursos, ver ventas, buscar alumnos y dar acceso sin entrar en Supabase |
| Cursos en la base de datos | Un solo sitio para el precio y los textos. Las tablas ya existen |
| Progreso guardado | Continuar desde cualquier dispositivo y saber quién avanza |
| Rol de soporte para Sara | Ayudar a alumnos sin permisos de administración |
| Recordatorios automáticos | Una tarea diaria. Antes hay que registrar cada envío para no repetirlo |
| Reembolso y acceso conectados | Retirar el curso al devolver el dinero |
| Base de datos separada para staging | Probar sin tocar datos reales |
| Comprobaciones automáticas en GitHub | Pasar pruebas y build en cada cambio |
| Esquema completo en el repositorio | Poder recrear la base de datos desde cero |

## 4. Plan de mantenimiento

### Calendario

| Cuándo | Qué | Quién |
|---|---|---|
| Cada semana | Ver que las compras de Stripe tienen su acceso en `enrollments` | Sara |
| Cada semana | Entrar en la web y en Supabase, mientras siga el plan gratuito | Sara |
| Cada mes | Revisar en Stripe si hay avisos de webhook fallidos y en Resend si hay emails rechazados | Desarrollo |
| Cada mes | Actualizar dependencias con avisos de seguridad, pasando por staging | Desarrollo |
| Cada mes | Guardar una copia de la base de datos, mientras no haya copias automáticas | Desarrollo |
| Cada tres meses | Compra de prueba completa en staging: pago, acceso y email | Desarrollo |
| Cada tres meses | Revisar quién tiene acceso a cada servicio | Laura |
| Cada año | Renovar el dominio, con renovación automática activada | Laura |
| Cada año, o ante cualquier sospecha | Cambiar las claves secretas | Desarrollo |

### Costes

Precios públicos consultados el 15/12/2026, sin impuestos. Hay que confirmarlos al contratar.

| Servicio | Gratis | De pago | Recomendación |
|---|---|---|---|
| [Supabase](https://supabase.com/pricing) | Sí. Se pausa tras una semana con poca actividad y no hace copias automáticas | Desde 25 $/mes, sin pausas y con copias diarias de 7 días | De pago antes de vender |
| [Vercel](https://vercel.com/pricing) | Sí, pero [solo para uso personal o no comercial](https://vercel.com/legal/terms) | Desde 20 $/mes | De pago antes de vender |
| [Resend](https://resend.com/pricing) | 100 emails al día y 3.000 al mes | Desde 20 $/mes | Gratis al principio |
| [Stripe](https://stripe.com/en-es/pricing) | Sin cuota mensual | 1,5 % + 0,25 € por pago con tarjeta europea estándar; otras tarjetas, más | Por venta |
| Dominio | — | Cuota anual, según el registrador | A nombre de Laura |

Como referencia, vender un curso de 149 € con tarjeta europea estándar costaría unos 2,49 € de comisión.

### Riesgos que hay que vigilar

**Supabase se pausa.** Si ocurre, nadie puede iniciar sesión, comprar ni abrir lecciones. Supabase avisa por email antes. Se reactiva desde su panel; la solución definitiva es el plan de pago.

**El webhook de Stripe falla.** La página de vuelta suele activar el curso igualmente, así que el fallo puede pasar desapercibido. En modo real, Stripe [reintenta hasta tres días](https://docs.stripe.com/webhooks). Se revisa en el apartado de webhooks del panel de Stripe. Causas habituales: ha cambiado la dirección de la web, o el secreto de Vercel no es el de ese webhook.

**Se filtra una clave.** Se crea otra en el servicio, se cambia en Vercel, se vuelve a publicar, se comprueba y se anula la antigua. Las más delicadas son `SUPABASE_SERVICE_ROLE_KEY`, que abre toda la base de datos, y `STRIPE_SECRET_KEY`. El repositorio es público: ninguna clave secreta puede escribirse en el código.

**Las dependencias envejecen.** Conviene activar los avisos de Dependabot en GitHub. Cada actualización va por staging y pasa las [comprobaciones](../README.md#comprobaciones). Hay que tener cuidado con `nitro`, que es una versión beta, y con las librerías de Stripe, Supabase y TanStack.

**Un cambio rompe la web.** En Vercel se puede volver a la publicación anterior en pocos minutos. Eso recupera el código, no los datos.
