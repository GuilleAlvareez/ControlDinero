-- =====================================================================
-- Migración 002 · Cashout
-- Añade el estado 'cashout' y la columna "retirado" (importe cobrado al cerrar).
-- Ejecutar en: Supabase Dashboard → SQL Editor → New query → Run
-- Es idempotente: se puede ejecutar varias veces.
-- =====================================================================

alter table public.apuestas
  add column if not exists retirado numeric(10, 2);

comment on column public.apuestas.retirado is
  'Importe retirado en EUR cuando la apuesta se cierra con cashout';

-- Nuevo conjunto de estados permitidos
alter table public.apuestas drop constraint if exists apuestas_estado_check;
alter table public.apuestas
  add constraint apuestas_estado_check
  check (estado in ('pendiente', 'ganada', 'perdida', 'cashout'));

-- "retirado" obligatorio (>= 0) si es cashout, y vacío en cualquier otro estado
alter table public.apuestas drop constraint if exists apuestas_retirado_check;
alter table public.apuestas
  add constraint apuestas_retirado_check
  check (
    (estado = 'cashout' and retirado is not null and retirado >= 0)
    or (estado <> 'cashout' and retirado is null)
  );
