# Prompt 02 — Cursos y navegación
- [x] Datos propios de los seis cursos y totales derivados.
- [x] Publicados en listados y recomendaciones; borrador conservado en administración.
- [x] Fichas dinámicas y navegación al curso correcto, compatible con enlaces antiguos.
- [x] Verificar cursos de disciplinas distintas, progreso aislado, móvil y pruebas (18 pruebas correctas).
- Fuera de alcance: registro, login, sesión, backend, pagos y rediseño.

# Prompt 03 — Acceso de demostración
- [x] Crear login y registro con validación accesible y visibilidad de contraseña.
- [x] Conectar cabecera y conservar origen de curso entre formularios.
- [x] Confirmación demo y nombre en memoria, sin almacenar contraseñas.
- [x] Verificar formularios, rutas anteriores, móvil y pruebas.
- Fuera de alcance: autenticación real, protección de rutas, integración de compra o progreso.

# Prompt 04 — Coherencia del panel
- [x] Unificar identidad de registro/login y cierre hacia login.
- [x] Incorporar matrícula simulada por identificador al panel, sin duplicados.
- [x] Verificar progreso independiente, recorrido completo, móvil y pruebas (34 pruebas correctas; sin errores ni envíos de datos).
- Fuera de alcance: persistencia, servicios externos y cambios de administración.

# Prompt 05 — QA final
- [x] Auditar antes de modificar: 404 en inglés y movimiento reducido ignorado, reproducidos.
- [x] Corregir únicamente los defectos de idioma y movimiento.
- [x] Verificar correcciones, recorrido, contraste des erreurs/confirmaciones, 34 pruebas y compilación automática.
- [x] Entregar informe, texto del prompt, evidencias y guía Loom.
- Fuera de alcance: rediseño, nuevas funciones y publicación.

# Reto 4 — Etapa 01: autenticación real
- [x] Sustituir login y registro simulados por Supabase Auth y leer el perfil persistido.
- [x] Centralizar sesión, renovación y cierre real sin duplicar listeners.
- [x] Actualizar textos, metadatos y estados de las pantallas de acceso.
- [x] Verificar con respuestas controladas validaciones, perfiles y roles, ambos estados de registro, recarga, logout y móvil; 38 pruebas automatizadas superadas.
- [x] Validación manual del propietario con Elena y Laura: el propietario confirmó los accesos y destinos por rol.
- Fuera de alcance: cambios de catálogo, matrículas/progreso persistentes, SQL/RLS, pagos y publicación.

# Reto 4 — Etapa 02: protección de rutas y permisos
- [x] Impedir el renderizado SSR y el acceso sin sesión/perfil en /alumno, /alumno/leccion y /admin.
- [x] Limitar /admin al rol admin persistido y las lecciones a matrícula real o administración.
- [x] Mantener estados de carga, error/reintento y denegación sin exponer contenido de aprendizaje.
- [x] Impedir que un perfil almacenado de otra cuenta autorice la sesión actual; limpiar perfil y caché al cambiar de cuenta o salir.
- [x] Aplicar la misma correspondencia sesión/perfil en la cabecera pública y comprobar el destino «Mi panel» para student y admin.
- [x] Verificar visitante, student, admin, recarga, logout, cambio de cuenta, errores con reintento, móvil y HTML sin contenido protegido: 28 comprobaciones simuladas de navegador superadas.
- [x] Revisar trigger de alta, función `private.is_admin()` y políticas relacionadas: usan `profiles` y `auth.uid()`, no metadatos del navegador.
- [x] Compilación y TypeScript correctos; 61 pruebas automatizadas superadas.
- [ ] Validación manual del propietario con las cuentas reales Elena y Laura (las pruebas de este QA usan respuestas simuladas).
- Fuera de alcance: lectura real de lecciones, cambios de catálogo/compra/progreso, SQL/RLS, Etapa 03 y publicación.
