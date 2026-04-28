create extension if not exists pgcrypto;

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'Shared Todo List',
  created_at timestamptz not null default now()
);

create table if not exists public.todos (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  text text not null check (char_length(text) <= 240),
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists todos_room_id_created_at_idx
on public.todos (room_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists todos_set_updated_at on public.todos;
create trigger todos_set_updated_at
before update on public.todos
for each row execute function public.set_updated_at();

alter table public.rooms enable row level security;
alter table public.todos enable row level security;

-- 이 앱은 서버 API에서 service_role 키로만 접근한다.
-- 브라우저에는 Supabase 키를 노출하지 않으므로 anon 정책은 만들지 않는다.
