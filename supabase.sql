-- PICOTEARN: schéma initial Supabase. Exécuter une seule fois dans SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.profiles(
 id uuid primary key references auth.users(id) on delete cascade,
 username text unique,
 payout_address text,
 created_at timestamptz not null default now()
);
create table if not exists public.missions(
 id uuid primary key default gen_random_uuid(),
 title text not null,
 platform text not null check(platform in ('YouTube','Facebook','TikTok','Autre')),
 description text not null,
 reward numeric(12,2) not null check(reward>0),
 active boolean not null default false,
 created_at timestamptz not null default now()
);
create table if not exists public.submissions(
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 mission_id uuid not null references public.missions(id),
 proof_text text,
 status text not null default 'pending' check(status in ('pending','approved','rejected')),
 submitted_at timestamptz not null default now(),
 reviewed_at timestamptz,
 unique(user_id,mission_id)
);
create table if not exists public.ledger(
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 submission_id uuid references public.submissions(id),
 amount numeric(12,2) not null,
 entry_type text not null check(entry_type in ('mission_reward','withdrawal')),
 created_at timestamptz not null default now()
);
create table if not exists public.withdrawals(
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 amount numeric(12,2) not null check(amount>=10),
 network text not null,
 wallet_address text not null,
 status text not null default 'pending' check(status in ('pending','paid','rejected')),
 created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.missions enable row level security;
alter table public.submissions enable row level security;
alter table public.ledger enable row level security;
alter table public.withdrawals enable row level security;
create policy "read own profile" on public.profiles for select to authenticated using(auth.uid()=id);
create policy "insert own profile" on public.profiles for insert to authenticated with check(auth.uid()=id);
create policy "update own profile" on public.profiles for update to authenticated using(auth.uid()=id) with check(auth.uid()=id);
create policy "read active missions" on public.missions for select to anon,authenticated using(active=true);
create policy "read own submissions" on public.submissions for select to authenticated using(auth.uid()=user_id);
create policy "submit own work" on public.submissions for insert to authenticated with check(auth.uid()=user_id and status='pending');
create policy "read own ledger" on public.ledger for select to authenticated using(auth.uid()=user_id);
create policy "read own withdrawals" on public.withdrawals for select to authenticated using(auth.uid()=user_id);
create policy "request own withdrawal" on public.withdrawals for insert to authenticated with check(auth.uid()=user_id and status='pending');
-- IMPORTANT: aucune policy publique d'écriture sur ledger. Les crédits doivent être ajoutés
-- uniquement par une fonction serveur sécurisée après validation humaine et financement réel.
