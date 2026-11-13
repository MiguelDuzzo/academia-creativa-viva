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
- [ ] Validación manual del propietario con Elena y Laura: requiere sus credenciales reales y no se ha realizado.
- Fuera de alcance: guards de rutas, cambios de catálogo, matrículas/progreso persistentes, SQL/RLS, pagos y publicación.
