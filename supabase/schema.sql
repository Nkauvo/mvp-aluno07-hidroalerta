-- Modelagem SQL Inicial — HidroAlerta Diário (Aluno 07)
-- Execute este script no SQL Editor do seu projeto Supabase.

create table if not exists public.registros_agua (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  quantidade_ml int not null check (quantidade_ml > 0 and quantidade_ml <= 5000),
  data_registro date default current_date,
  hora timestamptz default now()
);

-- Tabela opcional para persistir a meta diária de cada usuário
create table if not exists public.metas_agua (
  user_id uuid primary key references auth.users not null,
  meta_diaria_ml int not null default 2500 check (meta_diaria_ml >= 500 and meta_diaria_ml <= 10000),
  updated_at timestamptz default now()
);

-- Habilita Row Level Security (RLS)
alter table public.registros_agua enable row level security;
alter table public.metas_agua enable row level security;

-- Políticas para registros_agua (cada usuário acessa apenas seus próprios registros)
create policy "Usuários visualizam seus próprios registros de água"
  on public.registros_agua for select
  using (auth.uid() = user_id);

create policy "Usuários inserem seus próprios registros de água"
  on public.registros_agua for insert
  with check (auth.uid() = user_id);

create policy "Usuários atualizam seus próprios registros de água"
  on public.registros_agua for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Usuários removem seus próprios registros de água"
  on public.registros_agua for delete
  using (auth.uid() = user_id);

-- Políticas para metas_agua
create policy "Usuários visualizam sua própria meta"
  on public.metas_agua for select
  using (auth.uid() = user_id);

create policy "Usuários definem sua própria meta"
  on public.metas_agua for insert
  with check (auth.uid() = user_id);

create policy "Usuários atualizam sua própria meta"
  on public.metas_agua for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
