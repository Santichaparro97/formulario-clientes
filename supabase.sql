-- =====================================================================
--  Formulario de clientes — tabla + storage
--  Correr UNA VEZ en Supabase → SQL Editor → Run
--  Proyecto: el de prospección (hdlsrcqjpdmidrkwufxe)
-- =====================================================================

create table if not exists formulario_respuestas (
  id                uuid primary key default gen_random_uuid(),
  created_at        timestamptz not null default now(),
  estado            text not null default 'nuevo',
  negocio_nombre    text,
  contacto_nombre   text,
  contacto_whatsapp text,
  data              jsonb not null default '{}'::jsonb,   -- todas las respuestas
  archivos          jsonb not null default '[]'::jsonb    -- urls de fotos/logo
);

alter table formulario_respuestas enable row level security;

-- El formulario (anon) puede INSERTAR envíos.
drop policy if exists "form insert" on formulario_respuestas;
create policy "form insert" on formulario_respuestas
  for insert to anon with check (true);

-- La página /admin (sin contraseña) lee con anon.
drop policy if exists "form select" on formulario_respuestas;
create policy "form select" on formulario_respuestas
  for select to anon using (true);

-- ---------- Storage: bucket para fotos y logo ----------
insert into storage.buckets (id, name, public)
values ('formulario-archivos', 'formulario-archivos', true)
on conflict (id) do nothing;

drop policy if exists "form files upload" on storage.objects;
create policy "form files upload" on storage.objects
  for insert to anon with check (bucket_id = 'formulario-archivos');

drop policy if exists "form files read" on storage.objects;
create policy "form files read" on storage.objects
  for select to anon using (bucket_id = 'formulario-archivos');
