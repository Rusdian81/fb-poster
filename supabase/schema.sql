create table fb_pages(
  id uuid primary key default gen_random_uuid(),
  name text not null, fb_page_id text not null unique,
  token_enc text not null, country text default 'ID',
  created_at timestamptz default now());
create table posts(
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('page','group')),
  page_id uuid references fb_pages(id) on delete set null,
  group_url text, message text not null, link text,
  scheduled_at timestamptz not null default now(),
  status text not null default 'scheduled'
    check (status in ('scheduled','posting','posted','failed','manual_todo','done')),
  fb_post_id text, error text, created_at timestamptz default now());
create index on posts(status, scheduled_at);
alter table fb_pages enable row level security;
alter table posts enable row level security;
