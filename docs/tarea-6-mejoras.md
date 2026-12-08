# Tarea 6 · Tres mejoras hechas con Claude Code

Academia Creativa nació como prototipo en Lovable. Estas son tres cosas que el código generado había dejado en un estado que no me convencía, y cómo las resolví con Claude Code trabajando en local sobre el repositorio de GitHub.

Para cada mejora: qué problema había, por qué la hice con Claude Code y no con Lovable, el prompt exacto que usé y el resultado.

## Cuándo uso cada herramienta

- **Lovable** es rápido para crear pantallas a partir de una descripción. Funciona bien para un prototipo visual.
- **Claude Code** encaja mejor cuando el cambio necesita:
  - leer y entender el código que ya existe antes de tocarlo;
  - trabajar con reglas estrictas (no tocar la base de datos, ni las políticas de seguridad, ni las rutas);
  - ir por fases, revisando cada una antes de seguir;
  - comprobar el resultado con build, pruebas automáticas y capturas;
  - dejar cada cambio en commits pequeños, en una rama y con su pull request.

---

## Mejora 1 · Acceso y autenticación más seguros

### El problema

Al conectar Supabase, el inicio de sesión funcionaba, pero había cuatro puntos flojos:

- **Cerrar sesión cerraba todas las sesiones** de la cuenta en todos los dispositivos, no solo la del dispositivo actual.
- **«Volver al panel» en la lección llevaba siempre al panel de alumno**, aunque quien estuviera dentro fuera la administradora.
- **Quien abría una lección sin sesión perdía el destino.** Después de iniciar sesión acababa en el panel y tenía que volver a buscar la lección.
- **El formulario de acceso podía enviar el email y la contraseña** como un formulario HTML normal si se pulsaba antes de que la página terminara de cargar. Así, las credenciales podían acabar en la URL.

### Por qué con Claude Code

- **Afecta a la seguridad.** Necesitaba primero un diagnóstico del código existente (sesiones, perfiles, roles y guards de las rutas) sin cambiar nada. Después, un plan con riesgos y pruebas que yo aprobara antes de tocar un archivo. Con Lovable no tenía ese control: cada petición genera cambios directamente.
- **Reglas que no se podían romper:** no tocar las políticas RLS, ni los usuarios, ni las matrículas; no dar permisos a partir de `user_metadata`; no permitir redirecciones a sitios externos.
- **Pruebas automáticas** para demostrar que cada caso funciona, cosa que en Lovable no podía ejecutar.
- **Sin gastar créditos de Lovable** en una tarea de análisis y ensayo y error.

### El prompt

Diagnóstico inicial (Fase B):

```text
La Fase A está cerrada y validada.

Quiero preparar la Fase B de Academia Creativa: validación de la autenticación real con Supabase.

Por ahora, trabaja exclusivamente en modo diagnóstico y planificación.

Objetivos:

1. Revisar la configuración actual de Supabase Auth.
2. Identificar cómo se gestionan las sesiones, los perfiles y las redirecciones según el rol.
3. Revisar los guards de `/alumno`, `/admin` y `/alumno/leccion`.
4. Comprobar cómo se mantiene la sesión al recargar o navegar directamente a una URL.
5. Identificar qué necesitamos para probar las cuentas de Elena (alumna) y Laura (administradora) desde localhost.
6. Preparar un plan de pruebas que no modifique usuarios, matrículas, permisos ni datos.

Condiciones:

- No modifiques ningún archivo.
- No ejecutes todavía pruebas con cuentas reales.
- No cambies Supabase, SQL ni RLS.
- No hagas commits, push ni despliegues.
- No utilices Lovable ni sus créditos.
- No solicites ni muestres contraseñas.

Entrégame un diagnóstico y un plan de ejecución para la Fase B. Espera mi aprobación antes de realizar las pruebas.
```

Tras las pruebas, las mejoras:

```text
Hemos completado satisfactoriamente las pruebas principales de autenticación de Elena y Laura.

Quiero preparar tres mejoras funcionales:

1. **Cierre de sesión local:** utilizar `supabase.auth.signOut({ scope: 'local' })` para cerrar únicamente la sesión del dispositivo actual.

2. **Volver al panel según el rol:** desde `/alumno/leccion`, el botón «Volver al panel» debe llevar a `/alumno` si el usuario tiene rol `student` y a `/admin` si tiene rol `admin`.

3. **Recuperar el destino después del login:** cuando un usuario intenta acceder a una lección sin sesión, debe volver automáticamente a esa misma lección después de iniciar sesión. Los guards existentes deben comprobar sus permisos antes de mostrar el contenido.

Condiciones:

- Mantén intacta la validación de identidad y roles mediante `profiles`.
- No utilices `user_metadata` para conceder permisos.
- No permitas redirecciones a URLs externas o destinos arbitrarios.
- No muestres contenido privado durante la carga o la comprobación de permisos.
- No modifiques las políticas RLS, usuarios, matrículas ni datos de Supabase.
- No cambies los datos de demostración del panel.
- No hagas commits, push ni despliegues.
- No utilices Lovable ni sus créditos.

Por ahora, realiza únicamente un análisis del código y prepara un plan de implementación con los archivos afectados, posibles riesgos y pruebas necesarias.

**No modifiques ningún archivo hasta que apruebe expresamente el plan.**
```

Durante el análisis apareció el problema del formulario. Lo prioricé con un prompt aparte: «Antes de continuar, quiero priorizar el problema de seguridad detectado en el formulario de login. El objetivo es impedir que el correo y la contraseña puedan aparecer en la URL o enviarse mediante un formulario HTML nativo antes de que React esté preparado.»

### El resultado

Un commit (`feat(auth): improve session safety and role-based navigation`), integrado en `main` con el pull request #1:

- **Cerrar sesión** solo afecta al dispositivo actual.
- **«Volver al panel»** lleva a `/alumno` o `/admin` según el rol guardado en `profiles`. Mientras el perfil carga o si falla, no se muestra el enlace.
- **Después de iniciar sesión** se vuelve a la lección pedida. Los guards siguen comprobando el rol y la matrícula, y cualquier destino externo o inventado se ignora.
- **El formulario** ya no puede enviar las credenciales antes de tiempo: los campos no tienen `name` y el botón está desactivado hasta que la página está lista.
- **Pruebas automáticas** para cada caso, en cinco archivos (tres nuevos y dos ampliados).

---

## Mejora 2 · Sistema de diseño

### El problema

El prototipo de Lovable tenía buena dirección de arte, pero cada pantalla se había generado por separado y no eran coherentes entre sí:

- Dos colores distintos para la acción principal (tinta en «Explorar cursos» y coral en «Comprar»).
- Cinco radios de esquina distintos en las tarjetas.
- Botones de tres alturas, algunos demasiado pequeños para el dedo.
- Textos pequeños en coral que no cumplían el contraste mínimo de accesibilidad.
- En el móvil, el menú del alumno cortaba «Mi perfil» y escondía «Cerrar sesión».

### Por qué con Claude Code

- **Un sistema, no retoques sueltos.** Pidiendo a Lovable «arregla este botón», cada cambio podía introducir otra variación. Con Claude Code definí primero las reglas (colores con función, escala tipográfica, espacios, radios y componentes) y después las apliqué pantalla a pantalla.
- **Contraste medido, no a ojo.** Claude Code calculó el contraste WCAG de cada combinación de colores y lo dejó comprobado en pruebas automáticas.
- **Revisión con capturas.** Un script saca capturas de cada pantalla en ordenador y móvil para comparar el antes y el después.
- **Reglas que se mantienen.** El `CLAUDE.md` documenta el sistema para que todas las sesiones posteriores lo respeten.
- **Por fases, sin romper nada.** Una rama, un bloque por pantalla y mi revisión antes de seguir, sin tocar la autenticación ni la base de datos.

### El prompt

```text
Contexto
Estoy trabajando en Academia Creativa, una plataforma de formación online (proyecto práctico para una academia de Valencia). El proyecto se creó en Lovable y ahora lo desarrollo aquí. Usa Supabase (auth, base de datos y políticas RLS), Stripe para pagos y se desplegará en Vercel. Ya existen: landing, catálogo, página de curso, registro/login y panel de alumno. En docs/capturas/antes/ tienes capturas del estado actual en desktop y móvil; úsalas como referencia.

Objetivo de la tarea
Dar al producto una identidad visual coherente y profesional mediante un sistema de diseño básico, aplicarlo a todas las pantallas, diseñar los estados vacío/carga/error y asegurar que funciona bien en el navegador del móvil. Lo haremos por fases. En esta sesión SOLO la fase 1.

Restricciones (aplican a todas las fases)
- No modifiques la lógica de Supabase, las políticas RLS, las consultas ni el flujo de autenticación y matrícula.
- No cambies las rutas ni la estructura de navegación existentes.
- Conserva la identidad actual: tipografías Fraunces y Manrope, paleta marfil, tinta, coral, lavanda y piedra.
- Cambios pequeños y revisables. Si algo es ambiguo o arriesgado, pregúntame antes de hacerlo.

Paso 0: Preparación y análisis (antes de escribir código)
1. Crea una rama de git llamada tarea-5-sistema-diseno y trabaja siempre en ella.
2. Revisa el proyecto e indícame: framework y versión (Next.js o Vite + React), versión de Tailwind, si usa shadcn/ui, dónde están los estilos globales y cómo se cargan las fuentes.
3. Localiza los valores de color que ya se usan (variables CSS, config de Tailwind, colores escritos a mano en componentes) y dime cuáles corresponden a marfil, tinta, coral, lavanda y piedra, y qué colores sueltos sobran.
4. Lista los componentes de UI existentes (botones, inputs, cards, navegación) y dónde se usan. Señala las incoherencias visuales que veas entre pantallas, apoyándote en las capturas.
5. Propón un plan breve de la fase 1 y espera mi confirmación.

Fase 1: Sistema de diseño (tras mi confirmación)
1. Tokens de color como variables CSS en los estilos globales, enlazadas al tema de Tailwind (y a las variables de shadcn/ui si existe: background, foreground, primary, secondary, muted, border, ring, destructive…). Propósito de cada color:
   - Marfil: fondo general y superficies.
   - Tinta: texto principal, navegación, botón secundario.
   - Coral: acción principal y CTA de compra, acento de marca.
   - Lavanda: progreso, badges, estados seleccionados, fondos suaves.
   - Piedra: bordes, texto secundario, deshabilitado, skeletons.
   Para el error no añadas un sexto color: usa una variante oscura del coral, siempre acompañada de icono y texto.
   Comprueba el contraste WCAG AA de texto y botones (ojo con el texto sobre coral) y avísame de cualquier combinación que no lo cumpla.
2. Tipografía: Fraunces solo para H1–H3 y Manrope para el resto. Cárgalas con el método recomendado del framework. Escala: 14 / 16 / 20 / 24 / 32 / 44 px, con H1 y H2 reducidos en móvil.
3. Espaciado en múltiplos de 4 (4, 8, 12, 16, 24, 32, 48, 64). Radios: 10px en botones e inputs, 16px en cards. Altura mínima de 44px en elementos táctiles e inputs con fuente de 16px.
4. Componentes base con todas sus variantes y estados:
   - Botón: primario (coral), secundario (borde tinta) y terciario (texto), con hover, focus visible, deshabilitado y cargando.
   - Input y textarea: con label, ayuda, focus y error.
   - Cards: curso del catálogo y curso en progreso (con barra de progreso lavanda).
   - Navegación pública y de alumno, en desktop y en móvil (menú desplegable).
   - Skeleton, empty state y mensaje de error reutilizables (los usaremos en la fase 3).
5. Crea una ruta /sistema-diseno que muestre la paleta (con nombre, hex y propósito), la escala tipográfica, el espaciado y todos los componentes con sus estados. Debe verse bien en móvil y tener un aspecto cuidado, porque la usaré para presentar el sistema en un vídeo.
6. Crea un CLAUDE.md en la raíz que documente el sistema (colores y propósito, tipografía, escala, espaciado, radios, componentes y dónde están) y las restricciones de arriba, para que las próximas sesiones lo respeten.
7. Crea docs/tarea-5-decisiones.md y anota ahí, en lenguaje claro y no técnico, cada decisión de diseño que tomemos y por qué (por ejemplo, el uso de cada color o cómo se resolvió el contraste del coral). Lo ampliaremos en cada fase y lo usaré para preparar la presentación de la tarea.

Al terminar
- No modifiques todavía ninguna pantalla existente salvo lo imprescindible para que la app siga compilando.
- Ejecuta el build y el lint y corrige cualquier error.
- Con el script de capturas, saca /sistema-diseno en desktop y móvil, revísalas tú mismo y corrige cualquier problema visual (desbordes, solapamientos, contraste) antes de darla por terminada. Guárdalas en docs/capturas/sistema-diseno/.
- Haz commit en la rama con un mensaje descriptivo.
- Resúmeme qué archivos has creado o cambiado, las decisiones que has tomado y cualquier problema de contraste o duda pendiente.
```

Tras revisar el análisis, ajusté el plan. El coral oscuro queda solo para errores, los botones conservan la píldora, las tarjetas tienen un único radio de 20 px y se añade un tamaño display solo para el titular de la portada. La fase 2 aplicó el sistema pantalla a pantalla, en bloques revisados uno a uno.

### El resultado

- **Cinco colores con una función cada uno**, más tonos oscuros del mismo color donde hacía falta contraste. No se añadió ningún color nuevo. Todas las combinaciones de texto cumplen WCAG AA y lo comprueban las pruebas.
- **Fraunces para la voz de la marca y Manrope para la interfaz**, con una escala corta y servidas desde la propia web, sin Google Fonts.
- **Botones, campos, tarjetas, navegación, temario, barra de compra móvil y estados** como componentes reutilizables en `src/components/sistema/`.
- **Todo lo pulsable mide al menos 44 px**, el foco del teclado siempre se ve y el menú móvil ya no corta opciones.
- **La referencia visual** está en `/sistema-diseno`. Las decisiones, explicadas en lenguaje claro, están en `docs/tarea-5-decisiones.md`.

---

## Mejora 3 · Estados vacío, carga y error

### El problema

Las pantallas de Lovable solo contemplaban el caso feliz:

- **Un alumno sin cursos** veía un panel con cifras a cero y secciones vacías.
- **Mientras se comprobaba la sesión**, aparecía un spinner a pantalla completa.
- **Si fallaba la carga**, se mostraba el texto técnico del error.
- **Sin conexión**, la página podía quedarse cargando para siempre.

### Por qué con Claude Code

- **Hay que tocar la lógica de carga**, no solo el aspecto: esperas con tiempo límite, detección de pérdida de conexión y reintentos. Todo ello sin cambiar cómo se comprueban la sesión y la matrícula.
- **Reutilizar lo que ya existía.** Claude Code adaptó los componentes de estado creados en la fase 1 en lugar de inventar otros.
- **Comprobarlo de verdad.** Pude reproducir cada estado (cuenta sin cursos, red lenta, sin conexión) a 390 px de ancho y dejarlo cubierto con pruebas.

### El prompt

```text
Bloque 6 aprobado. Ahora la fase 3: estados vacío, carga y error, en lo mínimo que pide el enunciado. Usa los componentes EstadoVacio, Skeleton y MensajeError que ya existen en src/components/sistema/. Si ya hay pantallas de carga o error en el proyecto, adáptalas al sistema en lugar de crear otras.

1. Empty state: panel de un alumno sin cursos.
   - Un título en Fraunces con tono cercano (por ejemplo «Tu aprendizaje empieza aquí»), una línea de texto y un único botón primario «Explorar cursos» que lleve al catálogo.
   - Que no quede un panel vacío ni secciones con cero elementos («Continuar aprendiendo» no se muestra si no hay cursos).

2. Loading: mientras se cargan los datos.
   - Skeletons con la forma real del contenido en el panel de alumno (tarjetas de cursos) y en el catálogo. Nada de spinners a pantalla completa.
   - Si no es costoso, también en la lección.

3. Error: si falla la carga de datos.
   - En el panel de alumno y en el catálogo, MensajeError con un texto claro y no técnico y un botón «Reintentar» que vuelva a lanzar la carga.
   - Si la conexión se pierde, debe aparecer el error y no quedarse cargando indefinidamente.
   - Los errores de formulario ya están resueltos en el bloque 5; no se tocan.

Fuera de alcance: 404, pago fallido, lección sin matrícula, curso sin lecciones, catálogo sin resultados y modo de demostración.

No toques la lógica de Supabase, la autenticación ni la matrícula. Pasa build y pruebas, comprueba los tres estados a 390px y haz un commit.

Al terminar, dame un resumen breve y, para grabar un vídeo, explícame paso a paso cómo reproducir cada estado en el navegador: qué cuenta usar para el empty state y qué ajuste de las DevTools (pestaña Network: Slow 3G para la carga, Offline para el error) en qué URL.
```

### El resultado

- **Vacío:** el panel sin cursos muestra «Tu aprendizaje empieza aquí», una línea que explica qué falta y un único botón, «Explorar cursos». No aparecen cifras a cero ni «Continuar aprendiendo».
- **Carga:** el panel y la lección muestran bloques con la forma del contenido que va a aparecer, en lugar del spinner. Los lectores de pantalla oyen «Comprobando tu acceso…».
- **Error:** un mensaje claro («No hemos podido cargar tu panel»), sin términos técnicos, con el botón «Reintentar».
- **Nunca cargando para siempre:** si se pierde la conexión o la carga dura más de 15 segundos, se muestra el error.
- **El catálogo** no pide datos a ningún servidor, así que no tiene estados de carga o error artificiales.
