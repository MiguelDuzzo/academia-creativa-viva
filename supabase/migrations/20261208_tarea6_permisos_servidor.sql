-- Tarea 6 · Permisos del servidor (service_role)
-- Una migración anterior dejó a service_role sin SELECT/INSERT/UPDATE en las tablas
-- de public, así que supabaseAdmin no podía leer cursos ni registrar matrículas.
-- Se devuelven solo los permisos que usa el código de la tarea 6.
-- No cambia las políticas RLS ni los permisos de anon y authenticated.
-- Es idempotente: se puede volver a ejecutar.

-- Checkout y email de compra: leer el curso.
grant select on public.courses to service_role;

-- Registrar la matrícula pagada y, en la parte de emails, el último acceso.
grant select, insert, update on public.enrollments to service_role;

-- Email de compra (leer email y nombre) y bienvenida (marcar welcome_sent_at).
grant select, update on public.profiles to service_role;
