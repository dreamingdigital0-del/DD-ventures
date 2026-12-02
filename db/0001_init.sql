-- Digital Dynasty Ventures — database schema for Neon (PostgreSQL).
-- Paste into the Neon SQL Editor and run once. Safe to re-run.
-- The database is only ever reached from server functions (api/*), never from the browser.

create extension if not exists pgcrypto;

-- ───────────── Admin accounts ─────────────
create table if not exists admins (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  password_hash text not null,
  created_at timestamptz not null default now()
);
create unique index if not exists admins_email_key on admins (lower(email));

-- failed sign-in attempts, for throttling
create table if not exists login_attempts (
  id bigserial primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists login_attempts_idx on login_attempts (ip_hash, created_at);

-- ───────────── Categories ─────────────
create table if not exists categories (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  label text not null,
  sort_order int not null default 100
);
insert into categories (id, label, sort_order) values
  ('websites', 'Websites', 10), ('ecommerce', 'E-commerce', 20), ('saas', 'Web apps & SaaS', 30),
  ('corporate', 'Corporate', 40), ('branding', 'Branding', 50), ('automation', 'Automation', 60)
on conflict (id) do nothing;

-- ───────────── Projects ─────────────
create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  client text,
  category text not null references categories (id) on update cascade on delete restrict,
  status text not null default 'draft' check (status in ('draft', 'ongoing', 'completed', 'archived')),
  year text,
  summary text not null default '',
  overview text,
  challenge text,
  objectives text[] not null default '{}',
  services text[] not null default '{}',
  technologies text[] not null default '{}',
  live_url text check (live_url is null or live_url ~* '^https?://'),
  cover_url text,
  gallery jsonb not null default '[]'::jsonb,
  video_url text,
  featured boolean not null default false,
  published boolean not null default false,
  seo_title text,
  seo_description text,
  og_image_url text,
  sort_order int not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint published_needs_live_status check (not published or status in ('completed', 'ongoing'))
);
create index if not exists projects_public_idx on projects (published, status, sort_order);

create or replace function touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists projects_touch on projects;
create trigger projects_touch before update on projects for each row execute function touch_updated_at();

-- ───────────── Inquiries (contact form) ─────────────
create table if not exists inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  contact_method text not null check (contact_method in ('whatsapp', 'email')),
  contact_value text not null,
  project_type text,
  platform text check (platform in ('wordpress', 'custom', 'not_sure')),
  styles text[] not null default '{}',
  features text[] not null default '{}',
  budget text,
  timeline text,
  existing_site text,
  references_text text,
  message text not null,
  status text not null default 'new' check (status in ('new', 'contacted', 'closed', 'spam')),
  notify_status text not null default 'pending' check (notify_status in ('pending', 'sent', 'failed', 'not_configured')),
  ip_hash text
);
create index if not exists inquiries_rate_idx on inquiries (ip_hash, created_at);

-- ───────────── Private site settings (single row) ─────────────
create table if not exists site_settings (
  id int primary key default 1 check (id = 1),
  notification_email text,
  whatsapp_number text,
  updated_at timestamptz not null default now()
);
insert into site_settings (id) values (1) on conflict (id) do nothing;
