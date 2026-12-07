-- Blind Build portal. Lives in its own schema inside the shared "events"
-- database so other event sites can sit next to it in their own schemas.
-- Everything is read and written by the Next.js server only (no browser
-- access), so RLS is switched on with no policies: the public API keys
-- cannot see any of it.

create schema if not exists blindbuild;

-- One row: the switches organisers flip on the day.
create table if not exists blindbuild.state (
  id                 int primary key default 1 check (id = 1),
  draw_open          boolean not null default false,
  draw_closed        boolean not null default false,
  submit_deadline    timestamptz not null default '2026-12-16 15:15:00+05:30',
  updated_at         timestamptz not null default now()
);
insert into blindbuild.state (id) values (1) on conflict do nothing;

-- Pre-made briefs. A spin hands out one random unused combo.
create table if not exists blindbuild.combos (
  id                 serial primary key,
  dataset            text not null,
  dataset_desc       text not null default '',
  dataset_url        text,
  target_user        text not null,
  user_desc          text not null default '',
  mission            text not null,
  mission_desc       text not null default '',
  curveball          text not null,
  curveball_desc     text not null default '',
  created_at         timestamptz not null default now()
);

create table if not exists blindbuild.teams (
  id                 text primary key,               -- Team ID printed on the card, e.g. BB-07
  name               text not null,
  members            text[] not null default '{}',
  password_hash      text not null,
  is_test            boolean not null default false, -- organisers' practice team
  rules_accepted     boolean not null default false,
  tries              int not null default 0 check (tries between 0 and 2),
  combo_id           int references blindbuild.combos(id),
  discarded_combo_id int references blindbuild.combos(id),
  locked             boolean not null default false,
  curveball_released boolean not null default false,
  curveball_revealed boolean not null default false,
  submit_extension   timestamptz,                    -- per-team deadline override
  last_seen_at       timestamptz,
  spun_at            timestamptz,
  created_at         timestamptz not null default now()
);

-- A combo can belong to at most one real team at a time.
create unique index if not exists teams_combo_unique
  on blindbuild.teams (combo_id) where combo_id is not null and not is_test;

create table if not exists blindbuild.submissions (
  team_id            text primary key references blindbuild.teams(id) on delete cascade,
  repo_url           text not null,
  demo_url           text not null,
  note               text not null,
  submitted_at       timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create table if not exists blindbuild.admins (
  username           text primary key,
  password_hash      text not null,
  created_at         timestamptz not null default now()
);

alter table blindbuild.state       enable row level security;
alter table blindbuild.combos      enable row level security;
alter table blindbuild.teams       enable row level security;
alter table blindbuild.submissions enable row level security;
alter table blindbuild.admins      enable row level security;
