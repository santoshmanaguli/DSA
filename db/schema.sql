-- The backend creates these tables by itself on its first request (see lib/db.js). This file is for reading.
create table if not exists users (
  id bigserial primary key,
  github_id bigint unique,                  -- only for people who sign in with GitHub
  pass text,                                -- salted scrypt hash, never the password
  recovery text,                            -- hash of the code that replaces a forgotten password
  handle text unique,                       -- used in the share link: /u/handle
  name text not null,
  avatar text,
  headline text not null default '',
  tz text not null default 'Asia/Kolkata',  -- decides when a day starts for this person
  public boolean not null default false,    -- the share page is off until the person turns it on
  leetcode text,
  leetcode_ok boolean not null default false,
  leetcode_code text,                       -- the code the person puts in their LeetCode profile to prove it is theirs
  created_at timestamptz not null default now()
);
create table if not exists sessions (
  token_hash text primary key,              -- only a hash is stored, so a leaked table cannot be used to sign in
  user_id bigint not null references users(id) on delete cascade,
  expires_at timestamptz not null
);
create index if not exists sessions_user on sessions(user_id);
-- one row per person, day and problem. The date is set by the server, so days cannot be added later
create table if not exists activity (
  user_id bigint not null references users(id) on delete cascade,
  day date not null,
  lesson text not null,
  traced boolean not null default false,
  coded boolean not null default false,
  solved boolean not null default false,
  primary key (user_id, day, lesson)
);
create table if not exists solved (
  user_id bigint not null references users(id) on delete cascade,
  lesson text not null,
  at timestamptz not null default now(),
  primary key (user_id, lesson)
);
-- counts tries, against password guessing. Old rows are deleted
create table if not exists attempts (
  key text primary key,
  count int not null,
  until timestamptz not null
);
-- your code (code:…), checklists (todo:…) and settings (set:…)
create table if not exists saves (
  user_id bigint not null references users(id) on delete cascade,
  key text not null,
  value text not null,
  at timestamptz not null default now(),
  primary key (user_id, key)
);
