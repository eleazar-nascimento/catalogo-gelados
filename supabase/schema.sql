create table if not exists public.products (
  id text primary key,
  name text not null,
  category text not null check (category in ('Chup-Chup', 'Picolé', 'Sorvete')),
  price numeric(10, 2) not null default 0,
  stock integer not null default 0 check (stock >= 0),
  emoji text not null default '🍦',
  theme text not null default 'sky',
  description text not null default '',
  featured boolean not null default false,
  image_url text not null default '',
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

-- Atualiza updated_at automaticamente
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
before update on public.products
for each row execute function public.set_updated_at();

-- Ajuste atômico de estoque (evita perder cliques rápidos ou conflitos)
create or replace function public.adjust_product_stock(p_id text, p_delta integer)
returns integer
language plpgsql
security definer
as $$
declare
  new_stock integer;
begin
  update public.products
  set stock = greatest(0, stock + p_delta)
  where id = p_id
  returning stock into new_stock;

  return new_stock;
end;
$$;

-- Habilita Realtime na tabela
alter publication supabase_realtime add table public.products;

-- RLS básico para catálogo simples sem login complexo
alter table public.products enable row level security;

create policy "Leitura publica do catalogo"
on public.products for select
to anon, authenticated
using (true);

create policy "Escrita do balcao"
on public.products for all
to anon, authenticated
using (true)
with check (true);

-- ============================================================================
-- HISTÓRICO DE VENDAS (para Dashboard Mensal — ocupa < 1 MB/ano no plano grátis)
-- ============================================================================
create table if not exists public.sales (
  id text primary key,
  product_id text not null,
  product_name text not null,
  category text not null check (category in ('Chup-Chup', 'Picolé', 'Sorvete')),
  emoji text not null default '🍦',
  quantity integer not null check (quantity > 0),
  unit_price numeric(10, 2) not null default 0,
  sold_at timestamptz not null default now()
);

create index if not exists idx_sales_sold_at on public.sales (sold_at desc);

alter table public.sales enable row level security;

create policy "Leitura e escrita de vendas do balcao"
on public.sales for all
to anon, authenticated
using (true)
with check (true);

-- ============================================================================
-- CONFIGURAÇÕES DA LOJA (Aberta/Fechada, Pix, Banner promocional)
-- ============================================================================
create table if not exists public.store_settings (
  id text primary key default 'default',
  is_open boolean not null default true,
  closed_message text not null default 'No momento estamos fechados. Voltamos em breve!',
  pix_key text not null default '',
  promo_banner text not null default '',
  updated_at timestamptz not null default now()
);

alter publication supabase_realtime add table public.store_settings;

alter table public.store_settings enable row level security;

create policy "Leitura publica das configuracoes"
on public.store_settings for select
to anon, authenticated
using (true);

create policy "Escrita das configuracoes do balcao"
on public.store_settings for all
to anon, authenticated
using (true)
with check (true);

-- ============================================================================
-- STORAGE DE FOTOS DOS PRODUTOS (bucket público com limite seguro de 5 MB/arquivo)
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic']
)
on conflict (id) do update
set public = true,
    file_size_limit = 5242880;

create policy "Leitura publica das fotos de produtos"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'product-images');

create policy "Upload e gerenciamento de fotos do balcao"
on storage.objects for all
to anon, authenticated
using (bucket_id = 'product-images')
with check (bucket_id = 'product-images');

-- Atualiza o cache da API (PostgREST) imediatamente
notify pgrst, 'reload schema';
