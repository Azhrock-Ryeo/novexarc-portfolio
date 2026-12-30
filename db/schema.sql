-- Tables for the NOVEXARC content manager. Safe to run more than once.
create table if not exists cms_users (
  id         bigint generated always as identity primary key,
  email      text not null unique,
  pass_hash  text not null,
  created_at timestamptz not null default now()
);
-- A signed-in browser. Only a hash of its secret is stored, so a copy of this table cannot be used to sign in.
create table if not exists cms_sessions (
  token_hash text primary key,
  user_id    bigint not null references cms_users(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);
-- Every sign-in attempt, used to slow down password guessing.
create table if not exists cms_login_attempts (
  id    bigint generated always as identity primary key,
  email text not null,
  ip    text not null,
  ok    boolean not null,
  at    timestamptz not null default now()
);
create index if not exists cms_login_attempts_at on cms_login_attempts (at);
create table if not exists cms_projects (
  id         bigint generated always as identity primary key,
  kind       text not null check (kind in ('creation','architecture','orbit')),
  slug       text not null unique,
  title      text not null,
  tagline    text not null default '',
  summary    text not null default '',
  tags       jsonb not null default '[]',
  featured   boolean not null default true,
  published  boolean not null default true,
  position   integer not null default 0,
  cover      jsonb,            -- {src, alt, width, height}
  mobile     jsonb,            -- phone screenshot, designs only
  theme      jsonb,            -- {surface, ink, soft}, designs only
  screens    jsonb not null default '[]', -- up to 3 phone screenshots, apps only
  platform   text not null default '',    -- apps only
  link       text not null default '',    -- download address, apps only
  updated_at timestamptz not null default now()
);
-- Small named values: which lists the content manager has taken over, and the
-- website's edited wording (one entry per page, named "text:<page>").
create table if not exists cms_settings (
  key   text primary key,
  value jsonb not null
);
-- A record of every change made through the content manager.
create table if not exists cms_audit (
  id      bigint generated always as identity primary key,
  at      timestamptz not null default now(),
  user_id bigint,
  action  text not null,
  detail  jsonb
);
