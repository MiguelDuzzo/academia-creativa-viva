-- Tarea 6 · Pagos con Stripe y emails con Resend
-- Se ejecuta una sola vez en el SQL Editor de Supabase (o con el MCP de Supabase).
-- Es idempotente: se puede volver a ejecutar sin romper nada.
-- No cambia políticas RLS: las escrituras nuevas las hace el servidor con la service role.

-- 1. Matrícula pagada: referencia a la sesión de Stripe y último acceso al curso.
alter table public.enrollments
  add column if not exists stripe_session_id text,
  add column if not exists last_accessed_at timestamptz;

update public.enrollments
  set last_accessed_at = purchased_at
  where last_accessed_at is null;

alter table public.enrollments
  alter column last_accessed_at set default now();

-- Una sesión de Stripe solo puede crear una matrícula.
create unique index if not exists enrollments_stripe_session_id_key
  on public.enrollments (stripe_session_id)
  where stripe_session_id is not null;

-- Un alumno solo puede tener una matrícula por curso (evita duplicados si el
-- webhook y la página de éxito registran la compra a la vez).
do $$
begin
  if not exists (
    select 1
    from pg_index i
    join pg_class t on t.oid = i.indrelid
    where t.relname = 'enrollments'
      and i.indisunique
      and (
        select array_agg(a.attname::text order by a.attname)
        from pg_attribute a
        where a.attrelid = t.oid and a.attnum = any (i.indkey)
      ) = array['course_id', 'user_id']
  ) then
    alter table public.enrollments
      add constraint enrollments_user_id_course_id_key unique (user_id, course_id);
  end if;
end $$;

-- 2. Email de bienvenida: se marca al enviarlo para no repetirlo.
alter table public.profiles
  add column if not exists welcome_sent_at timestamptz;

-- Los alumnos que ya existían no reciben la bienvenida de forma retroactiva.
update public.profiles
  set welcome_sent_at = now()
  where welcome_sent_at is null;
