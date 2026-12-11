-- GitDrop v3 · Supabase schema (jalankan di SQL Editor)
-- PENTING: token GitHub TIDAK PERNAH disimpan di sini. Hanya data non-sensitif.
-- Mode simpel: pemilik data = gh_id (ID akun GitHub). Tanpa Supabase Auth, RLS tidak bisa
-- memverifikasi pemilik, jadi JANGAN simpan rahasia di tabel mana pun. Lihat BUILD-LOG.md (Risiko).

create table if not exists profiles(
  gh_id bigint primary key,
  login text not null,
  display_name text,
  bio text,
  location text,
  website text,
  socials jsonb not null default '{}',   -- {telegram, instagram, tiktok, ...}
  settings jsonb not null default '{}',  -- preferensi UI
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists pins(
  id bigserial primary key,
  gh_id bigint not null references profiles(gh_id) on delete cascade,
  repo_full text not null,
  pos int not null default 0,
  unique(gh_id,repo_full)
);

create table if not exists activity(
  id bigserial primary key,
  gh_id bigint not null references profiles(gh_id) on delete cascade,
  action text not null,                  -- contoh: repo.create, file.delete, release.create
  target text,
  at timestamptz not null default now()
);
create index if not exists activity_gh_at on activity(gh_id,at desc);

create table if not exists notes(
  id bigserial primary key,
  gh_id bigint not null references profiles(gh_id) on delete cascade,
  kind text not null default 'note',     -- note | snippet | template
  title text not null,
  body text not null default '',
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;
alter table pins     enable row level security;
alter table activity enable row level security;
alter table notes    enable row level security;

-- Profil & pin: publik dibaca (seperti profil GitHub), tulis lewat anon key.
create policy "profiles read"  on profiles for select using (true);
create policy "profiles write" on profiles for insert with check (true);
create policy "profiles edit"  on profiles for update using (true) with check (true);
create policy "pins read"      on pins     for select using (true);
create policy "pins write"     on pins     for all using (true) with check (true);
create policy "activity rw"    on activity for all using (true) with check (true);
create policy "notes rw"       on notes    for all using (true) with check (true);
