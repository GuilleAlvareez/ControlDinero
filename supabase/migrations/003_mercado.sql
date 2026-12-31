-- =====================================================================
-- Migración 003 · Mercados
-- Añade dos columnas opcionales:
--   mercado      tipo de apuesta (goles, corners, combinada...), para las estadísticas por tipo
--   selecciones  lista de mercados apostados (Osasuna o empate, +8 Corners...)
-- No modifica ninguna apuesta existente: las dos columnas se quedan vacías.
-- Ejecutar en: Supabase Dashboard → SQL Editor → New query → Run
-- ANTES de desplegar la nueva versión de la app.
-- Es idempotente: se puede ejecutar varias veces.
-- =====================================================================

alter table public.apuestas
  add column if not exists mercado text,
  add column if not exists selecciones jsonb;

alter table public.apuestas drop constraint if exists apuestas_mercado_check;
alter table public.apuestas
  add constraint apuestas_mercado_check
  check (mercado is null or char_length(mercado) between 1 and 30);

alter table public.apuestas drop constraint if exists apuestas_selecciones_check;
alter table public.apuestas
  add constraint apuestas_selecciones_check
  check (selecciones is null or jsonb_typeof(selecciones) = 'array');

comment on column public.apuestas.mercado is
  'Tipo de apuesta (claves de MERCADOS en src/utils.js); null = sin tipo';
comment on column public.apuestas.selecciones is
  'Mercados apostados: [{"mercado": "+8 Corners", "partido": null}]. partido solo si hay varios; null = sin mercados';

-- Que la API vea las columnas nuevas al momento
notify pgrst, 'reload schema';
