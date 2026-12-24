/* Same tables as db/schema.sql. test/api.test.js checks that both match. */
export const SCHEMA = [
  `create table if not exists users (id bigserial primary key, github_id bigint unique, pass text, recovery text, handle text unique, name text not null, avatar text, headline text not null default '', tz text not null default 'Asia/Kolkata', public boolean not null default false, leetcode text, leetcode_ok boolean not null default false, leetcode_code text, created_at timestamptz not null default now())`,
  `create table if not exists sessions (token_hash text primary key, user_id bigint not null references users(id) on delete cascade, expires_at timestamptz not null)`,
  `create index if not exists sessions_user on sessions(user_id)`,
  `create table if not exists activity (user_id bigint not null references users(id) on delete cascade, day date not null, lesson text not null, traced boolean not null default false, coded boolean not null default false, solved boolean not null default false, primary key (user_id, day, lesson))`,
  `create table if not exists solved (user_id bigint not null references users(id) on delete cascade, lesson text not null, at timestamptz not null default now(), primary key (user_id, lesson))`,
  `create table if not exists attempts (key text primary key, count int not null, until timestamptz not null)`,
  `create table if not exists saves (user_id bigint not null references users(id) on delete cascade, key text not null, value text not null, at timestamptz not null default now(), primary key (user_id, key))`,
];
