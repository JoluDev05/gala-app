-- Gala · esquema inicial (aplicado al proyecto Supabase "Gala", ref ghutqhbwloshufiavyhz)
-- Todas las tablas cuelgan del usuario autenticado y se protegen con RLS.

create type sexo_mascota as enum ('Hembra', 'Macho');
create type color_circulo as enum ('verde', 'azul', 'amarillo', 'rosa', 'acento');
create type estado_vacuna as enum ('aplicada', 'proxima', 'vencida');
create type tipo_cuidado as enum ('paseo', 'comida', 'juntos');
create type tipo_examen as enum ('Sangre', 'Orina', 'Heces', 'Rayos X', 'Ultrasonido', 'Otro');
create type estado_medicamento as enum ('En curso', 'Terminado');

create table mascotas (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null default auth.uid() references auth.users on delete cascade,
  nombre text not null,
  raza text,
  sexo sexo_mascota,
  nacimiento date,
  peso_kg numeric(5,2),
  altura_cm numeric(5,1),
  pelaje text,
  microchip text,
  esterilizada boolean not null default false,
  veterinario text,
  color color_circulo not null default 'acento',
  foto_path text,                       -- ruta en el bucket "fotos-mascotas"
  creada_en timestamptz not null default now()
);

create table vacunas (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null default auth.uid() references auth.users on delete cascade,
  mascota_id uuid not null references mascotas on delete cascade,
  nombre text not null,
  estado estado_vacuna not null,
  fecha date not null,                  -- aplicada o programada
  detalle text,                         -- clínica, lote…
  recordatorio boolean not null default false
);

create table cuidados (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null default auth.uid() references auth.users on delete cascade,
  mascota_id uuid not null references mascotas on delete cascade,
  tipo tipo_cuidado not null,
  titulo text not null,
  ocurrido_en timestamptz not null default now(),
  detalle text,
  distancia_km numeric(5,2),
  duracion_min int,
  cantidad_g int
);

create table consultas (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null default auth.uid() references auth.users on delete cascade,
  mascota_id uuid not null references mascotas on delete cascade,
  fecha date not null,
  motivo text not null,
  veterinario text,
  clinica text,
  peso_kg numeric(5,2),
  diagnostico text,
  proxima_cita_titulo text,
  proxima_cita_en timestamptz
);

create table medicamentos (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null default auth.uid() references auth.users on delete cascade,
  consulta_id uuid not null references consultas on delete cascade,
  nombre text not null,
  dosis text,
  frecuencia_horas int,                 -- para el recordatorio
  duracion_dias int,
  inicio date,
  estado estado_medicamento not null default 'En curso',
  recordatorio boolean not null default false
);

create table examenes (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null default auth.uid() references auth.users on delete cascade,
  consulta_id uuid not null references consultas on delete cascade,
  nombre text not null,
  tipo tipo_examen not null,
  resultado text,
  archivo_path text                     -- ruta en el bucket "documentos"
);

create table archivos_consulta (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null default auth.uid() references auth.users on delete cascade,
  consulta_id uuid not null references consultas on delete cascade,
  nombre text not null,
  path text not null                    -- ruta en el bucket "documentos"
);

create index on vacunas (mascota_id);
create index on cuidados (mascota_id, ocurrido_en desc);
create index on consultas (mascota_id, fecha desc);
create index on medicamentos (consulta_id);
create index on examenes (consulta_id);
create index on archivos_consulta (consulta_id);

-- RLS: cada usuario solo ve y modifica lo suyo.
do $$
declare t text;
begin
  foreach t in array array['mascotas','vacunas','cuidados','consultas','medicamentos','examenes','archivos_consulta']
  loop
    execute format('alter table %I enable row level security', t);
    execute format(
      'create policy "propios" on %I for all to authenticated
         using (usuario_id = (select auth.uid()))
         with check (usuario_id = (select auth.uid()))', t);
  end loop;
end $$;

-- Storage: buckets privados; cada usuario usa su propia carpeta "<uid>/…".
insert into storage.buckets (id, name, public) values
  ('fotos-mascotas', 'fotos-mascotas', false),
  ('documentos', 'documentos', false)
on conflict do nothing;

create policy "archivos propios" on storage.objects for all to authenticated
  using (bucket_id in ('fotos-mascotas','documentos')
         and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id in ('fotos-mascotas','documentos')
         and (storage.foldername(name))[1] = (select auth.uid())::text);
