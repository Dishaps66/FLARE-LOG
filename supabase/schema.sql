-- ============================================================
-- FLARE LOG — Database Schema
-- Run this in Supabase: Dashboard → SQL Editor → New Query → Run
-- ============================================================

-- Enable the UUID extension (usually already on in Supabase, safe to re-run)
create extension if not exists "uuid-ossp";

-- ------------------------------------------------------------
-- TABLE 1: entries
-- One row per daily symptom log. raw_text is what the user typed/said.
-- structured_data is what Claude extracts from it (JSON).
-- ------------------------------------------------------------
create table if not exists entries (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  raw_text text not null,
  structured_data jsonb not null default '{}'::jsonb,
  entry_date date not null default current_date,
  created_at timestamptz not null default now()
);

-- Speeds up "get all entries for this user, ordered by date" — the most common query
create index if not exists idx_entries_user_date on entries(user_id, entry_date desc);

-- ------------------------------------------------------------
-- TABLE 2: patterns
-- Stores AI-detected correlations so we don't recompute every page load.
-- Regenerated whenever the user clicks "Find Patterns".
-- ------------------------------------------------------------
create table if not exists patterns (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  trigger_factor text not null,        -- e.g. "poor_sleep"
  symptom text not null,               -- e.g. "cramping"
  occurrences int not null,            -- how many times this co-occurred
  total_opportunities int not null,    -- how many times the trigger appeared at all
  confidence numeric not null,         -- occurrences / total_opportunities
  summary text not null,               -- Claude's plain-language description
  detected_at timestamptz not null default now()
);

create index if not exists idx_patterns_user on patterns(user_id, detected_at desc);

-- ------------------------------------------------------------
-- ROW LEVEL SECURITY
-- This is the part that makes auth actually mean something:
-- a logged-in user can ONLY ever see their own rows, enforced
-- by the database itself, not just by app code.
-- ------------------------------------------------------------
alter table entries enable row level security;
alter table patterns enable row level security;

create policy "Users can view their own entries"
  on entries for select
  using (auth.uid() = user_id);

create policy "Users can insert their own entries"
  on entries for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own entries"
  on entries for delete
  using (auth.uid() = user_id);

create policy "Users can view their own patterns"
  on patterns for select
  using (auth.uid() = user_id);

create policy "Users can insert their own patterns"
  on patterns for insert
  with check (auth.uid() = user_id);
