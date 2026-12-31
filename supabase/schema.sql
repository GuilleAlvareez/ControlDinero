-- =====================================================================
-- Control de Apuestas · esquema Supabase
-- Ejecutar en: Supabase Dashboard → SQL Editor → New query → Run
-- Es idempotente: se puede ejecutar varias veces sin romper nada.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Tabla
-- ---------------------------------------------------------------------
create table if not exists public.apuestas (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid()
                references auth.users (id) on delete cascade,
  fecha       date not null default current_date,
  partido     text not null check (char_length(btrim(partido)) between 1 and 200),
  cuota       numeric(8, 3)  not null check (cuota > 1),
  importe     numeric(10, 2) not null check (importe > 0),
  estado      text not null default 'pendiente'
                constraint apuestas_estado_check
                check (estado in ('pendiente', 'ganada', 'perdida', 'cashout')),
  retirado    numeric(10, 2),  -- importe cobrado si se cerró con cashout
  mercado     text             -- tipo de apuesta; null = sin clasificar
                constraint apuestas_mercado_check
                check (mercado is null or char_length(mercado) between 1 and 30),
  selecciones jsonb            -- mercados apostados [{mercado, partido}]; null = sin mercados
                constraint apuestas_selecciones_check
                check (selecciones is null or jsonb_typeof(selecciones) = 'array'),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint apuestas_retirado_check check (
    (estado = 'cashout' and retirado is not null and retirado >= 0)
    or (estado <> 'cashout' and retirado is null)
  )
);
-- Si la tabla ya existía de antes, ejecuta también los archivos de migrations/ en orden

comment on table  public.apuestas         is 'Apuestas de cada usuario';
comment on column public.apuestas.cuota   is 'Cuota decimal (ej. 1.850)';
comment on column public.apuestas.importe is 'Importe apostado en EUR';

-- Consultas típicas: apuestas de un usuario ordenadas/filtradas por fecha
create index if not exists apuestas_user_fecha_idx
  on public.apuestas (user_id, fecha desc);

-- ---------------------------------------------------------------------
-- updated_at automático
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists apuestas_set_updated_at on public.apuestas;
create trigger apuestas_set_updated_at
  before update on public.apuestas
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Seguridad: Row Level Security
-- Cada usuario solo ve y modifica sus propias apuestas.
-- Sin login (rol anon) no se puede leer ni escribir nada.
-- ---------------------------------------------------------------------
alter table public.apuestas enable row level security;

revoke all on public.apuestas from anon;
grant select, insert, update, delete on public.apuestas to authenticated;

drop policy if exists "apuestas_select_own" on public.apuestas;
create policy "apuestas_select_own" on public.apuestas
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "apuestas_insert_own" on public.apuestas;
create policy "apuestas_insert_own" on public.apuestas
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "apuestas_update_own" on public.apuestas;
create policy "apuestas_update_own" on public.apuestas
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "apuestas_delete_own" on public.apuestas;
create policy "apuestas_delete_own" on public.apuestas
  for delete to authenticated
  using ((select auth.uid()) = user_id);
