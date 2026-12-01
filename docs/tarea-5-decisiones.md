# Tarea 5 · Decisiones de diseño

Registro de las decisiones del sistema de diseño de Academia Creativa y su motivo, en lenguaje claro. Se amplía en cada fase.

## Fase 1 · Sistema de diseño

### Punto de partida

Revisando las capturas del estado actual encontramos varias incoherencias:

- Dos colores distintos para la acción principal: el botón «Explorar cursos» era azul tinta y «Comprar» era coral.
- Cinco radios de esquina distintos en las tarjetas.
- Botones de tres alturas, algunas demasiado pequeñas para tocarlas con el dedo.
- Textos pequeños en coral que apenas se leían.
- En el móvil, el menú del alumno cortaba «Mi perfil» y escondía «Cerrar sesión».

### Cómo hemos trabajado

- **Primero el sistema, después las pantallas.** En esta fase creamos las piezas nuevas y una página de muestra (`/sistema-diseno`) sin tocar las pantallas existentes. Así el cambio se puede revisar con calma y no rompe nada. Las pantallas se adaptan en la fase 2.
- **Los colores de referencia son los hex exactos de la marca**: marfil #F8F5EF, tinta #252746, coral #F47A67, lavanda #DDD4FA y piedra #ECEAE5. Los valores que usaba el prototipo se desviaban ligeramente.

### El color

**Cada color tiene una función**, para que la persona usuaria aprenda qué significa cada uno:

- **Marfil**: el fondo de todo; las tarjetas y los campos van en blanco para destacar un poco.
- **Tinta**: el texto, la navegación y los botones secundarios.
- **Coral**: lo que queremos que se pulse, sobre todo comprar. También es el acento de la marca.
- **Lavanda**: el progreso, las etiquetas y lo que está seleccionado.
- **Piedra**: los bordes, los textos secundarios, lo deshabilitado y las zonas que se están cargando.

**Variantes oscuras en lugar de colores nuevos.** El coral, la lavanda y la piedra son colores claros. Como texto, borde o barra sobre marfil no se leen bien y no cumplen la norma de accesibilidad WCAG AA. En vez de añadir colores, usamos un tono más oscuro del mismo color:

- **Coral oscuro** (#B03A26) para los errores.
- **Lavanda oscura** (#5E4FA6) para el progreso.
- **Piedra oscura** (#6B6A66) para los textos secundarios.
- **Piedra de borde** (#8F8B84) para los bordes de los campos.

La paleta sigue siendo de cinco colores.

**El error no es un sexto color.** Se muestra con coral oscuro y siempre acompañado de un icono y de un texto que explica qué pasa. Así lo entiende también quien no distingue bien los colores.

**El coral oscuro es exclusivo de los errores.** Los rótulos en mayúsculas, como «CONTINUAR APRENDIENDO» o la fecha del panel, pasan a tinta o piedra oscura. El coral solo aparece a su lado como una pequeña línea o un punto decorativo. Así un rótulo nunca se confunde con un aviso de error.

**El texto del botón coral es tinta, no blanco.** El blanco sobre coral se lee mal: tiene un contraste de 2,5 a 1 y el mínimo es 4,5 a 1. Con tinta sobre coral llegamos a 5,4 a 1.

**El progreso es lavanda.** La barra se rellena en lavanda oscura sobre una pista lavanda muy clara, con un contraste de 5,6 a 1. La lavanda base sola apenas se distinguía del fondo (1,4 a 1).

**Adiós al verde.** «Completado» se mostrará en lavanda oscura con un icono de check y la palabra «Completado». El verde que usaba el prototipo era un sexto color sin función en la marca. En esta fase queda anotado como «a retirar» y se quitará al adaptar las pantallas.

**Bordes con contraste suficiente.** Los bordes de los campos de formulario pasan a piedra de borde (3,1 a 1 sobre marfil), para que se vea dónde escribir. Los bordes de las tarjetas pueden seguir siendo suaves porque son decorativos.

**El foco se ve siempre.** Cuando se navega con el teclado, el elemento activo se rodea con un contorno tinta. Antes era coral, que no se distinguía bien sobre el fondo claro.

### La tipografía

**Fraunces es la voz de la marca.** La usamos en los titulares (display, H1, H2 y H3), el logo, el precio destacado de la ficha de curso y las cifras grandes de las métricas.

**Manrope para toda la interfaz**: menús (también el del móvil), botones, formularios, etiquetas y texto. Es más legible en tamaños pequeños.

**Una escala corta**: 14, 16, 20, 24, 32 y 44 px, más un tamaño especial de 64 px (40 px en el móvil) solo para el gran titular de la portada. En el móvil, los títulos H1 y H2 se reducen para que no ocupen media pantalla.

**Nada por debajo de 12 px.** Las etiquetas como «DEMO» medían unos 10 px. Ahora miden 12 px como mínimo, en mayúsculas y con espaciado.

**Fuentes servidas por la propia web.** Antes se descargaban de Google Fonts. Ahora se sirven desde nuestro proyecto: carga más rápida y ninguna petición a un tercero, algo relevante para la privacidad de quien visita la web en Europa.

### Formas y tamaños

**Los botones mantienen la forma de píldora**, que ya es reconocible en la marca, con una altura mínima de 44 px. Es el tamaño recomendado para pulsar con el dedo sin errores.

**La sombra desplazada es la firma del botón principal.** Solo el botón coral la lleva, así se reconoce de un vistazo cuál es la acción importante.

**Campos con esquinas de 12 px y tarjetas con un único radio de 20 px.** El radio de 20 px sustituye a los cinco radios distintos que convivían en las pantallas.

**Campos de 48 px de alto con letra de 16 px.** Con letra más pequeña, el iPhone amplía la pantalla al escribir y descoloca la página.

**Espacios en múltiplos de 4**: 4, 8, 12, 16, 24, 32, 48 y 64 px. Una regla simple que da ritmo y orden a todas las pantallas.

### Los componentes

**Tres niveles de botón**:

- **Primario**: coral, para la acción principal.
- **Secundario**: borde tinta, para las alternativas.
- **Terciario**: solo texto, para las acciones discretas.

Todos tienen los estados de pasar el ratón, foco, deshabilitado y cargando. Mientras carga, el botón conserva su color (no parece roto) pero no admite un segundo clic.

**Campos con la etiqueta siempre visible.** Cada campo lleva su texto de ayuda y su mensaje de error asociados, para que los lectores de pantalla los lean junto al campo.

**Dos tarjetas**: la de curso del catálogo y la de curso en progreso, con su barra lavanda.

**Navegación móvil en un menú desplegable.** Así no se cortan las opciones, «Cerrar sesión» está siempre a mano y todo se puede pulsar cómodamente.

**Tres estados preparados para la fase 3**:

- **Carga**: bloques de piedra con la forma del contenido.
- **Vacío**: explica qué falta y propone el siguiente paso.
- **Error**: explica qué ha pasado y permite reintentar.

### Pendiente de revisar en próximas fases

- Adaptar las pantallas y conectar la navegación nueva a la sesión real (fase 2).
- Retirar el verde de «Completado» y «Activo».
- Revisar los botones deshabilitados: las normas de accesibilidad no exigen contraste para ellos, pero conviene que se entienda por qué no se pueden pulsar.

## Fase 2 · Aplicar el sistema a las pantallas

### Bloque 1 · Cambios globales

**Los componentes antiguos heredan el sistema.** La web usa una librería de componentes (shadcn/ui) con sus propios colores de base. Los hemos conectado al sistema:

- La acción principal pasa a coral con texto tinta.
- El contorno de foco pasa a tinta.
- Los bordes de los campos pasan a piedra de borde.
- Los textos secundarios pasan a piedra oscura.
- Los errores pasan a coral oscuro.

Así, todas las pantallas dan un primer paso hacia el sistema aunque todavía no se hayan migrado una a una.

**Lo oscuro sigue siendo oscuro.** Antes, «primario» significaba azul tinta en muchos sitios, como el bloque «Continuar aprendiendo» del alumno, el reproductor de la lección o la llamada final de la portada. Al pasar el primario a coral, esas zonas se habrían vuelto coral. Las hemos marcado expresamente como tinta para que se vean igual que antes.

**Los botones antiguos se parecen ya a los nuevos.** El botón principal lleva la sombra firma. El botón de borde pasa a borde tinta que se rellena al pasar el ratón. Todos miden al menos 44 px de alto.

**Una sola cabecera.** La cabecera pública es ahora la del sistema:
- Enlaces en Manrope, con la página actual marcada en negrita y una línea coral decorativa.
- Botón coral «Explorar cursos».
- En el móvil, un menú desplegable con opciones grandes.

Funciona exactamente igual que antes: «Iniciar sesión» recuerda el curso desde el que se llega y «Mi panel» lleva al panel que corresponde a cada perfil.

**Un pie coherente.** El pie mantiene su fondo tinta, ahora con los tonos del sistema:
- Los títulos de columna son rótulos en marfil con la línea coral decorativa (antes eran texto coral).
- Los enlaces son más fáciles de pulsar en el móvil.
- No hay textos por debajo de 14 px.

**Rótulos sin coral.** Todos los rótulos en mayúsculas («LUNES, 26 DE OCTUBRE», «CATÁLOGO · 5 CURSOS», «CONTINUAR APRENDIENDO»…) pasan a tinta, o a marfil sobre fondo oscuro, con una línea coral delante. Así el coral oscuro queda libre para los errores. Las etiquetas «DEMO» suben a 12 px.

**Medidas en la escala.** Los márgenes laterales de las páginas pasan a 16 px en el móvil y 32 px en pantallas grandes, en lugar de 20 y 40 px. Las tarjetas antiguas adoptan el radio único de 20 px.

**Pendiente en otras pantallas.** En la lección conviven ahora dos botones coral, «Marcar como completada» y «Siguiente». Lo resolveremos al migrar esa pantalla, dejando un solo botón principal. Lo mismo ocurre con los filtros del catálogo, las migas de pan de la ficha y los enlaces pequeños de los formularios de acceso, que aún no llegan a 44 px.

### Bloque 2 · Portada

Hemos mantenido la composición, los textos y el tono editorial. Solo cambia el lenguaje visual.

**El titular del hero es el único con tamaño display**: 64 px en ordenador y 40 px en el móvil. Antes llegaba a 86 px y saturaba la pantalla grande.

**«Gran idea» ya no va en coral.** El coral sobre marfil no se lee bien (2,5 a 1). El énfasis se mantiene con la cursiva de Fraunces y un subrayado coral grueso y decorativo. La marca sigue presente sin perder legibilidad.

**Un solo botón principal por sección.**
- En el hero, «Explorar cursos» es el botón coral y «Conoce la academia» pasa a secundario, con borde tinta.
- En el catálogo, «Ver cursos de ejemplo» es un botón terciario, discreto y con 44 px para el dedo.
- En la llamada final, «Ver curso destacado» es el único primario.

**Cursos con la tarjeta del sistema.** Los cursos destacados usan la nueva tarjeta de curso:
- Radio de 20 px.
- Precio en Manrope, más legible.
- Etiqueta de categoría en lavanda.
- Enlace a la ficha en toda la tarjeta.

**Rótulos en tinta o piedra oscura con línea coral**: «Escuela online…» y «Catálogo · 5 cursos de ejemplo». Antes eran coral o gris azulado.

**Títulos dentro de la escala.**
- Las secciones usan el H2 (32 px, 24 px en el móvil).
- La llamada final usa el tamaño H1 (44 px) porque es el mensaje de cierre de la página.
- Los beneficios usan Fraunces a 20 px, con su texto en piedra oscura.
- Las cifras del hero (+2.400, 12, 4,9/5) siguen en Fraunces porque son cifras destacadas, y su descripción sube de 12 a 14 px.

**Formas unificadas.**
- La imagen del hero, su fondo lavanda, el bloque de beneficios y la llamada final adoptan el radio de 20 px.
- La etiqueta «Aprende haciendo» pierde la sombra desplazada, que ahora es exclusiva del botón principal.

**Espacios en la escala.** Las separaciones entre secciones pasan de 80–96 px a 64 px. El ritmo es más uniforme y la página resulta algo más compacta.

**Llamada final legible en el móvil.** El gran círculo coral decorativo quedaba detrás del titular y del texto. El marfil sobre coral no se lee bien, así que en el móvil el círculo es pequeño y queda en la esquina, y el círculo lavanda solo aparece en pantallas grandes. Además, sobre el fondo tinta el contorno de foco del botón pasa a marfil para que se vea al navegar con el teclado.

**Ajuste tras la revisión: 96 px entre secciones en pantallas grandes.** Con 64 px la portada se sentía apretada en el ordenador. Añadimos un único paso más a la escala, 96 px, reservado para separar las grandes secciones de una página en pantallas anchas. En el móvil la separación sigue siendo de 64 px, porque allí cada píxel de pantalla cuenta. No se usa dentro de tarjetas ni componentes, para que la regla siga siendo sencilla. El pie de todas las páginas también se separa 96 px del contenido en pantallas grandes.

### Bloque 3 · Catálogo

**Filtros más fáciles de tocar y de entender.**
- Los botones de categoría pasan de 38 a 44 px de alto.
- El filtro activo se distingue de tres formas a la vez: fondo tinta, texto marfil y un icono de check. Así no depende solo del color.
- Los inactivos llevan un borde con contraste suficiente (3:1) para que se vea que son botones.
- Para los lectores de pantalla, cada filtro anuncia si está pulsado o no. Antes se presentaban como pestañas, aunque no lo eran.

**Tarjetas del sistema y cuadrícula adaptable.** Los cursos usan la tarjeta del sistema, igual que en la portada. Se muestran en una columna en el móvil, dos en tableta y tres en ordenador. Antes pasaban a dos columnas ya en móviles grandes, donde quedaban estrechas.

**Títulos en la escala.** El título «Elige por dónde empezar» pasa de 72 px a 44 px (32 px en el móvil), como el resto de títulos de página. El rótulo del catálogo usa el estilo tinta con línea coral.

**Medidas en la escala.** Los espacios del encabezado pasan a valores de la escala (32 y 48–64 px) en lugar de 40 px.

**Ajuste tras la revisión: rótulo fijo y contador vivo.**
- El rótulo de la cabecera queda como «Catálogo», sin número.
- Bajo los filtros aparece un contador del resultado: «Mostrando 5 cursos» con «Todos» y «Mostrando 2 cursos de ilustración» con un filtro activo. Usa el singular cuando hay un solo curso.
- Va en texto pequeño piedra oscura. Al cambiar de filtro, los lectores de pantalla lo anuncian sin interrumpir, así quien no ve la cuadrícula sabe cuántos cursos quedan.

**Pendiente para la fase 3.** El caso «ningún curso coincide con el filtro» no se ha diseñado todavía.

### Bloque 4 · Ficha de curso y temario de la lección

**Un solo botón principal: «Comprar curso».**
- En la ficha, el botón «Explorar cursos» de la cabecera pasa a secundario (borde tinta, sin sombra). En el resto de páginas sigue siendo coral.
- La tarjeta de compra pierde la sombra desplazada, que es exclusiva del botón principal. Mantiene el borde tinta para destacar.
- En el diálogo de compra de demostración, «Confirmar matrícula demo» es el botón principal y «Volver al curso» el secundario. El diálogo tapa la ficha, así que nunca coinciden dos botones principales a la vista.

**El precio destacado va en Fraunces**, a 44 px, como pide el sistema para el precio de la ficha. En las tarjetas y en el resumen del diálogo el precio sigue en Manrope.

**Migas de pan fáciles de tocar.** Cada enlace mide al menos 44 × 44 px aunque el texto siga siendo pequeño (14 px). Antes la zona pulsable era la del texto, unos 20 px de alto. Para los lectores de pantalla se llaman «Migas de pan» en lugar de «breadcrumb».

**Títulos y textos en la escala.**
- El título del curso usa el H1 (44 px, 32 px en el móvil). Antes llegaba a 60 px.
- «Qué aprenderás», «Temario», «Preguntas frecuentes» y «También te puede interesar» usan el H2.
- La entradilla usa el tamaño lead (20 px).
- Nivel, duración y lecciones llevan un rótulo de 12 px (antes medían 12 px pero sin mayúsculas ni espaciado) y el valor en Manrope.

**Temario de la ficha.**
- Acordeón con radio de tarjeta y bordes suaves; cada módulo en Fraunces a 20 px, con una altura mínima de 56 px.
- Las lecciones ya no cambian de color al pasar el ratón, porque no se pueden pulsar y lo parecían. Las duraciones suben de 12 a 14 px.
- Los módulos y las preguntas frecuentes muestran ahora un contorno de foco tinta al navegar con el teclado; antes no se veía ninguno.

**Más coherencia.**
- La etiqueta de categoría, «Docente de ejemplo» y «Precio ficticio» usan las etiquetas del sistema.
- Las tarjetas de cursos relacionados son las del catálogo.
- Las casillas de «Qué aprenderás» van en lavanda muy clara con el check en tinta.
- La separación con los cursos relacionados es de 64 px en el móvil y 96 px en pantallas grandes.

**Temario de la lección (barra lateral y panel del móvil).**
- Se mantiene el panel tinta, que da a la lección su aspecto de sala de proyección.
- La lección actual pasa de coral a **lavanda**, el color de lo seleccionado. Además se marca en negrita y se anuncia como «paso actual» a los lectores de pantalla.
- **Adiós al verde**: las lecciones completadas llevan un círculo lavanda con check y el texto «completada» para los lectores de pantalla.
- Todas las filas miden al menos 44 px. El foco es un contorno marfil, visible sobre el tinta.
- La barra de progreso es la del sistema (lavanda). Sobre el panel tinta su texto pasa a un tono claro para leerse bien.
- En el móvil, el panel lateral tiene esquinas de 20 px, el título «Temario» en Fraunces, el nombre del curso y el progreso. El botón de cierre pasa de 16 a 44 px y dice «Cerrar» en lugar de «Close». Lo mismo se aplica al botón de cierre de todos los diálogos y paneles de la web.
- El botón que abre el temario y el enlace «Panel» de la cabecera de la lección también miden 44 px.
- **Ajuste tras la revisión: la lección actual siempre a la vista.** Antes, en cursos largos, la lección en curso quedaba fuera del panel y había que buscarla. Ahora, al cargar la lección y al abrir el temario en el móvil, el panel se desplaza solo hasta dejarla centrada (o tan cerca del centro como permita la lista). Si después se cambia a una lección que no se ve, el panel también la acerca. El movimiento es suave, pero instantáneo para quien tiene activado «reducir movimiento». Solo se mueve el panel del temario: la página no salta y el foco del teclado no cambia de sitio.
- No ha cambiado qué lecciones puede ver cada persona: la comprobación de matrícula sigue intacta.

**Decisión de producto tras la revisión: barra de compra fija en el móvil.**

*El problema.* En el móvil la ficha se muestra en una sola columna y la tarjeta de compra quedaba al final, después del temario y de las preguntas frecuentes. Quien quería comprar tenía que recorrer toda la página para encontrar el botón.

*La solución.* En pantallas por debajo de tableta, una barra fija en la parte inferior muestra el precio (en Fraunces, como el precio destacado) y el botón principal «Comprar curso», que abre la misma compra de demostración.

*Cómo se comporta.*
- Aparece cuando la tarjeta de compra original no está a la vista y se oculta en cuanto vuelve a verse. Así nunca hay dos botones «Comprar» en pantalla y se mantiene la regla de un solo botón principal.
- Mientras está oculta no se puede alcanzar con el teclado ni la leen los lectores de pantalla.
- Respeta el área segura inferior de los móviles sin botón físico, para que la barra de inicio del sistema no la tape.
- La página reserva al final el espacio de la barra, así que el pie se lee entero.
- Nunca tapa el foco del teclado. Si un elemento enfocado quedaría debajo, la página se desplaza lo justo para mostrarlo (comprobado recorriendo toda la ficha con el tabulador).
- En tableta y ordenador no cambia nada: la tarjeta de compra sigue fija en la columna derecha.

**Pendiente.**
- El aviso de «lección sin matrícula» se diseña en la fase 3.
- El resto de la lección (reproductor, los dos botones coral y los materiales) se migra en su propio bloque.

### Bloque 5 · Acceso y registro

Hemos mantenido los textos, el comportamiento y la seguridad del formulario. Cambia solo la presentación: la forma de iniciar sesión, de crear la cuenta y de volver al curso de origen no se ha tocado.

**Una misma familia.** Las dos pantallas comparten composición, ancho (512 px) y escala de títulos:
- enlace para volver al curso;
- rótulo con línea coral («Iniciar sesión» o «Crear cuenta»), que sustituye a la etiqueta «Área personal» / «Nueva cuenta» de borde discontinuo, reservada para los datos de demostración;
- título H1 y una frase de entrada;
- el formulario dentro de una tarjeta blanca de radio 20 px.

Antes había, además, una línea suelta «Iniciar sesión» / «Crea tu cuenta» que repetía el rótulo.

**Errores que se ven y se oyen.**
- Cada error aparece debajo de su campo, en coral oscuro, con icono y texto, y el borde del campo pasa a coral oscuro. Antes era solo texto rojo y el campo no cambiaba.
- Cada mensaje está asociado a su campo, así que el lector de pantalla lo lee al llegar a él.
- Arriba del formulario, un aviso con icono resume el problema («Revisa los campos indicados…» o el error de conexión o de credenciales).
- La ayuda «Al menos 8 caracteres» sube de 12 a 14 px y se sustituye por el error cuando lo hay, en lugar de mostrarse los dos.

**Todo se puede tocar con el dedo.**
- El botón de mostrar la contraseña pasa de 40 a 44 px. Su nombre es siempre «Mostrar contraseña» y anuncia si está activado, en lugar de cambiar de nombre en cada pulsación.
- «Volver al curso», «Crear cuenta» e «Iniciar sesión» pasan de unos 20 px de alto a 44 px.
- La casilla de confirmación crece de 16 a 20 px; su texto también la marca, así que la zona pulsable mide 44 px de alto.

**Un solo botón principal, con estado de carga.**
- «Entrar» o «Crear cuenta» es el único botón coral de la pantalla. Como en la ficha de curso, el botón «Explorar cursos» de la cabecera pasa a secundario en estas dos páginas.
- Al enviar, el botón conserva su color, muestra un indicador y el texto «Entrando…» o «Creando cuenta…», y no admite un segundo envío. Antes se volvía gris y parecía roto.
- Hasta que la página está lista, el botón sigue desactivado, como antes, para que las credenciales nunca viajen en un envío del navegador sin JavaScript.

**Adiós al verde.** El mensaje «Sesión iniciada» usa lavanda oscura con icono de check. El aviso de «Comprueba tu correo» va en un recuadro lavanda claro con icono de sobre.

**Pendiente.**
- No existe «¿Olvidaste tu contraseña?». Añadirlo requiere una pantalla nueva y el flujo de recuperación de Supabase, fuera del alcance de esta tarea.
- Al enviar el registro vacío, el foco va al campo Email en lugar de a Nombre, el primero con error. Lo decide la validación, que no se ha tocado en esta tarea.

## Fase 3 · Estados vacío, carga y error

**Vacío: panel de alumno sin cursos.** En lugar de cifras a cero y secciones vacías, el panel muestra «Tu aprendizaje empieza aquí», una línea que explica qué falta y un único botón principal, «Explorar cursos», que lleva al catálogo. «Continuar aprendiendo» y las cifras no aparecen. Como las matrículas de demostración siempre empiezan con cursos, en el entorno de desarrollo se puede ver con `/alumno?vista=vacio`; en producción ese parámetro no existe y no cambia ninguna matrícula.

**Carga: la forma del contenido, no un spinner.** Mientras se comprueban la sesión, el perfil o la matrícula, el panel y la lección muestran bloques grises con la forma de lo que va a aparecer (navegación, saludo y tarjetas de cursos; temario y reproductor). Antes era un spinner a pantalla completa. Los lectores de pantalla oyen «Comprobando tu acceso…».

**Error: claro y con salida.** Si la carga falla, aparece el mensaje de error del sistema: «No hemos podido cargar tu panel» (o «la lección»), una explicación sin términos técnicos y el botón «Reintentar», que vuelve a lanzar la carga. Antes se mostraba el texto técnico del fallo.

**Nunca cargando para siempre.** Sin conexión, las peticiones pueden quedarse esperando en lugar de fallar. Por eso, si el navegador avisa de que se ha perdido la conexión, o si la carga dura más de 15 segundos, se deja de esperar y se muestra el error. Reintentar sin conexión mantiene el error a la vista; con conexión, vuelve a cargar.

**Catálogo.** Los cursos del catálogo forman parte de la propia web y no se piden a ningún servidor, así que no hay carga ni fallo que mostrar. No se ha añadido un estado artificial.
