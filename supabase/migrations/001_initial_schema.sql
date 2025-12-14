-- TUNX Database Schema and RLS Policies
-- Run this migration in your Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================
-- PROFILES TABLE
-- ============================================
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.profiles enable row level security;

-- Policies for profiles
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data->>'display_name');
  
  -- Give new users a starting balance of $10,000 USD for paper trading
  insert into public.balances (user_id, asset, amount)
  values (new.id, 'USD', 10000);
  
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================
-- MARKETS TABLE (Read-only for users)
-- ============================================
create table if not exists public.markets (
  symbol text primary key,
  name text not null,
  base text not null,
  quote text not null default 'USD',
  price numeric(20, 8) not null default 0,
  change_24h numeric(10, 4) not null default 0,
  market_cap numeric(20, 2),
  volume_24h numeric(20, 2),
  icon_url text,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.markets enable row level security;

-- Anyone authenticated can read markets
create policy "Authenticated users can view markets"
  on public.markets for select
  to authenticated
  using (true);

-- ============================================
-- WATCHLISTS TABLE
-- ============================================
create table if not exists public.watchlists (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users on delete cascade,
  symbol text not null references public.markets(symbol) on delete cascade,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, symbol)
);

-- Enable RLS
alter table public.watchlists enable row level security;

-- Policies for watchlists
create policy "Users can view own watchlist"
  on public.watchlists for select
  using (auth.uid() = user_id);

create policy "Users can add to watchlist"
  on public.watchlists for insert
  with check (auth.uid() = user_id);

create policy "Users can remove from watchlist"
  on public.watchlists for delete
  using (auth.uid() = user_id);

-- ============================================
-- HOLDINGS TABLE
-- ============================================
create table if not exists public.holdings (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users on delete cascade,
  symbol text not null references public.markets(symbol) on delete cascade,
  quantity numeric(20, 8) not null default 0,
  avg_cost numeric(20, 8) not null default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, symbol)
);

-- Enable RLS
alter table public.holdings enable row level security;

-- Policies for holdings
create policy "Users can view own holdings"
  on public.holdings for select
  using (auth.uid() = user_id);

create policy "Users can insert holdings"
  on public.holdings for insert
  with check (auth.uid() = user_id);

create policy "Users can update own holdings"
  on public.holdings for update
  using (auth.uid() = user_id);

create policy "Users can delete own holdings"
  on public.holdings for delete
  using (auth.uid() = user_id);

-- ============================================
-- ORDERS TABLE
-- ============================================
create table if not exists public.orders (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users on delete cascade,
  symbol text not null references public.markets(symbol),
  side text not null check (side in ('buy', 'sell')),
  type text not null default 'market' check (type in ('market', 'limit')),
  quantity numeric(20, 8) not null,
  price numeric(20, 8),
  total numeric(20, 8) not null,
  status text not null default 'pending' check (status in ('pending', 'filled', 'cancelled', 'failed')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  filled_at timestamp with time zone
);

-- Enable RLS
alter table public.orders enable row level security;

-- Policies for orders
create policy "Users can view own orders"
  on public.orders for select
  using (auth.uid() = user_id);

create policy "Users can create orders"
  on public.orders for insert
  with check (auth.uid() = user_id);

create policy "Users can update own orders"
  on public.orders for update
  using (auth.uid() = user_id);

-- ============================================
-- TRANSFERS TABLE
-- ============================================
create table if not exists public.transfers (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users on delete cascade,
  asset text not null,
  amount numeric(20, 8) not null,
  direction text not null check (direction in ('deposit', 'withdraw')),
  status text not null default 'pending' check (status in ('pending', 'completed', 'failed')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  completed_at timestamp with time zone
);

-- Enable RLS
alter table public.transfers enable row level security;

-- Policies for transfers
create policy "Users can view own transfers"
  on public.transfers for select
  using (auth.uid() = user_id);

create policy "Users can create transfers"
  on public.transfers for insert
  with check (auth.uid() = user_id);

create policy "Users can update own transfers"
  on public.transfers for update
  using (auth.uid() = user_id);

-- ============================================
-- BALANCES TABLE
-- ============================================
create table if not exists public.balances (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users on delete cascade,
  asset text not null,
  amount numeric(20, 8) not null default 0,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, asset)
);

-- Enable RLS
alter table public.balances enable row level security;

-- Policies for balances
create policy "Users can view own balances"
  on public.balances for select
  using (auth.uid() = user_id);

create policy "Users can insert balances"
  on public.balances for insert
  with check (auth.uid() = user_id);

create policy "Users can update own balances"
  on public.balances for update
  using (auth.uid() = user_id);

-- ============================================
-- INDEXES
-- ============================================
create index if not exists idx_watchlists_user_id on public.watchlists(user_id);
create index if not exists idx_holdings_user_id on public.holdings(user_id);
create index if not exists idx_orders_user_id on public.orders(user_id);
create index if not exists idx_orders_created_at on public.orders(created_at desc);
create index if not exists idx_transfers_user_id on public.transfers(user_id);
create index if not exists idx_balances_user_id on public.balances(user_id);

-- ============================================
-- SEED DATA: Markets
-- ============================================
insert into public.markets (symbol, name, base, quote, price, change_24h, market_cap, volume_24h) values
  ('BTC-USD', 'Bitcoin', 'BTC', 'USD', 43250.00, 2.45, 847000000000, 28500000000),
  ('ETH-USD', 'Ethereum', 'ETH', 'USD', 2285.00, -1.23, 274000000000, 15200000000),
  ('SOL-USD', 'Solana', 'SOL', 'USD', 98.50, 5.67, 42000000000, 2800000000),
  ('DOGE-USD', 'Dogecoin', 'DOGE', 'USD', 0.0825, -3.21, 11500000000, 890000000),
  ('ADA-USD', 'Cardano', 'ADA', 'USD', 0.485, 1.89, 17000000000, 520000000),
  ('AVAX-USD', 'Avalanche', 'AVAX', 'USD', 35.20, 4.12, 12800000000, 680000000),
  ('DOT-USD', 'Polkadot', 'DOT', 'USD', 6.85, -0.98, 8900000000, 320000000),
  ('MATIC-USD', 'Polygon', 'MATIC', 'USD', 0.785, 2.34, 7200000000, 410000000),
  ('LINK-USD', 'Chainlink', 'LINK', 'USD', 14.25, 3.56, 8100000000, 580000000),
  ('UNI-USD', 'Uniswap', 'UNI', 'USD', 6.15, -2.45, 3700000000, 190000000),
  ('XRP-USD', 'Ripple', 'XRP', 'USD', 0.625, 1.23, 33500000000, 1200000000),
  ('LTC-USD', 'Litecoin', 'LTC', 'USD', 72.50, -0.87, 5300000000, 450000000),
  ('ATOM-USD', 'Cosmos', 'ATOM', 'USD', 9.85, 2.78, 2800000000, 210000000),
  ('XLM-USD', 'Stellar', 'XLM', 'USD', 0.118, 0.56, 3200000000, 95000000),
  ('ALGO-USD', 'Algorand', 'ALGO', 'USD', 0.185, -1.45, 1500000000, 78000000)
on conflict (symbol) do update set
  price = excluded.price,
  change_24h = excluded.change_24h,
  market_cap = excluded.market_cap,
  volume_24h = excluded.volume_24h,
  updated_at = now();
