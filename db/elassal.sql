-- =====================================================================
--  ELG MAX — برنامج العسال (التحصيل والمديونية + الأرباح والتارجت)
--  شغّله مرة واحدة: Supabase → SQL Editor → New query → الصق → Run
--  آمن لو اتشغّل تاني. جداول منفصلة (elx_*) — مابيلمسش elg_rows ولا جداول الموقع.
--
--  الأمان: الجداول مقفولة تماماً (RLS بدون أي policy)، والمتصفح مايقدرش يقرا
--  أو يكتب فيها مباشرة. كل حاجة بتعدي على دوال (rpc) بتتأكد من جلسة الدخول
--  والصلاحية. كلمات السر متخزنة مشفّرة (bcrypt).
-- =====================================================================
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.elx_users (
  company text not null, u text not null, name text not null,
  role text not null default 'col' check (role in ('admin','acc','col','view')),
  branches jsonb not null default '[]'::jsonb, pw text not null,
  created_at timestamptz not null default now(), primary key (company, u));

create table if not exists public.elx_sessions (
  token uuid primary key default gen_random_uuid(), company text not null, u text not null,
  exp timestamptz not null default now() + interval '14 hours');

-- البيانات: ورقة + مفتاح + صف JSON
--  Customers(id) Moves(id) Branches(name) Targets(شهر|فرع) Act(فرع|يوم) Notes(id) Settings(main)
create table if not exists public.elx_rows (
  company text not null, sheet text not null, k text not null, data jsonb not null,
  by_u text, updated_at timestamptz not null default now(), primary key (company, sheet, k));
create index if not exists elx_rows_upd on public.elx_rows (company, updated_at);

create table if not exists public.elx_log (
  id bigserial primary key, company text not null, u text, action text, sheet text, n int, at timestamptz not null default now());

alter table public.elx_users enable row level security;
alter table public.elx_sessions enable row level security;
alter table public.elx_rows enable row level security;
alter table public.elx_log enable row level security;
revoke all on public.elx_users, public.elx_sessions, public.elx_rows, public.elx_log from anon, authenticated;

-- أول مستخدم: admin / 1234  (غيّر كلمة السر من البرنامج بعد أول دخول)
insert into public.elx_users (company, u, name, role, pw)
values ('elassal', 'admin', 'مدير النظام', 'admin', extensions.crypt('1234', extensions.gen_salt('bf')))
on conflict do nothing;

-- ---------- الجلسة ----------
create or replace function public.elx_me(p_token uuid)
returns public.elx_users language plpgsql security definer set search_path = public, extensions as $$
declare s public.elx_sessions; r public.elx_users;
begin
  select * into s from elx_sessions where token = p_token and exp > now();
  if not found then raise exception 'SESSION_EXPIRED'; end if;
  select * into r from elx_users where company = s.company and u = s.u;
  if not found then raise exception 'SESSION_EXPIRED'; end if;
  update elx_sessions set exp = now() + interval '14 hours' where token = p_token and exp < now() + interval '13 hours';
  return r;
end $$;
revoke all on function public.elx_me(uuid) from public, anon, authenticated;

create or replace function public.elx_login(p_company text, p_u text, p_pw text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare r elx_users; t uuid;
begin
  delete from elx_sessions where exp < now();
  select * into r from elx_users where company = p_company and u = lower(trim(p_u));
  if not found or r.pw <> crypt(p_pw, r.pw) then
    perform pg_sleep(0.6); raise exception 'BAD_LOGIN';
  end if;
  insert into elx_sessions (company, u) values (r.company, r.u) returning token into t;
  insert into elx_log (company, u, action) values (r.company, r.u, 'login');
  return jsonb_build_object('token', t, 'user', jsonb_build_object('u', r.u, 'name', r.name, 'role', r.role, 'branches', r.branches));
end $$;

create or replace function public.elx_logout(p_token uuid)
returns void language sql security definer set search_path = public as $$
  delete from elx_sessions where token = p_token $$;

-- ---------- تحميل البيانات (مستخدم الفرع بياخد فروعه بس) ----------
create or replace function public.elx_load(p_token uuid)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare me elx_users; br text[]; rows jsonb; users jsonb;
begin
  me := elx_me(p_token);
  br := array(select jsonb_array_elements_text(me.branches));
  with cust as (
    select k from elx_rows where company = me.company and sheet = 'Customers'
      and (cardinality(br) = 0 or data->>'branch' = any(br)))
  select coalesce(jsonb_agg(jsonb_build_object('s', sheet, 'k', k, 'd', data)), '[]'::jsonb) into rows
  from elx_rows r where company = me.company and (
       cardinality(br) = 0
    or sheet in ('Branches', 'Settings', 'Notes')
    or (sheet = 'Customers' and k in (select k from cust))
    or (sheet = 'Moves' and data->>'cust' in (select k from cust))
    or (sheet = 'Act' and split_part(k, '|', 1) = any(br))
    or (sheet = 'Targets' and split_part(k, '|', 2) = any(br)));
  select coalesce(jsonb_agg(jsonb_build_object('u', u, 'name', name, 'role', role, 'branches', branches) order by created_at), '[]'::jsonb) into users
  from elx_users where company = me.company and (me.role = 'admin' or u = me.u);
  return jsonb_build_object('rows', rows, 'users', users,
    'me', jsonb_build_object('u', me.u, 'name', me.name, 'role', me.role, 'branches', me.branches));
end $$;

-- ---------- الحفظ: p_put = [{s,k,d}] و p_del = [{s,k}] في معاملة واحدة ----------
create or replace function public.elx_save(p_token uuid, p_put jsonb, p_del jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare me elx_users; x jsonb; s text; ok boolean; old jsonb; n int := 0;
begin
  me := elx_me(p_token);
  for x in select * from jsonb_array_elements(coalesce(p_put, '[]') || coalesce(p_del, '[]')) loop
    s := x->>'s';
    select data into old from elx_rows where company = me.company and sheet = s and k = x->>'k';
    ok := case
      when me.role = 'admin' then true
      when s = 'Notes' then old is null or old->>'uid' = me.u
      when me.role = 'acc' then s in ('Customers', 'Moves', 'Targets', 'Act', 'Settings')
      when me.role = 'col' then s = 'Moves' and old is null and x ? 'd' and x->'d'->>'type' = 'col'
      else false end;
    if not ok then raise exception 'NO_PERMISSION:%', s; end if;
  end loop;
  for x in select * from jsonb_array_elements(coalesce(p_del, '[]')) loop
    delete from elx_rows where company = me.company and sheet = x->>'s' and k = x->>'k'; n := n + 1;
  end loop;
  for x in select * from jsonb_array_elements(coalesce(p_put, '[]')) loop
    insert into elx_rows (company, sheet, k, data, by_u) values (me.company, x->>'s', x->>'k', x->'d', me.u)
    on conflict (company, sheet, k) do update set data = excluded.data, by_u = excluded.by_u, updated_at = now();
    n := n + 1;
  end loop;
  insert into elx_log (company, u, action, n) values (me.company, me.u, 'save', n);
  return jsonb_build_object('ok', true, 'n', n);
end $$;

-- ---------- المستخدمين (مدير النظام بس) ----------
create or replace function public.elx_user_save(p_token uuid, p_u text, p_name text, p_role text, p_branches jsonb, p_pw text)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare me elx_users; uu text := lower(trim(p_u));
begin
  me := elx_me(p_token);
  if me.role <> 'admin' then raise exception 'NO_PERMISSION'; end if;
  if uu = '' then raise exception 'BAD_USER'; end if;
  if uu = me.u then p_role := 'admin'; end if;
  if exists (select 1 from elx_users where company = me.company and u = uu) then
    update elx_users set name = p_name, role = p_role, branches = coalesce(p_branches, '[]'),
      pw = case when coalesce(p_pw, '') = '' then pw else crypt(p_pw, gen_salt('bf')) end
    where company = me.company and u = uu;
  else
    if coalesce(p_pw, '') = '' then raise exception 'PASSWORD_REQUIRED'; end if;
    insert into elx_users (company, u, name, role, branches, pw)
    values (me.company, uu, p_name, p_role, coalesce(p_branches, '[]'), crypt(p_pw, gen_salt('bf')));
  end if;
end $$;

create or replace function public.elx_user_del(p_token uuid, p_u text)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare me elx_users;
begin
  me := elx_me(p_token);
  if me.role <> 'admin' or p_u = me.u then raise exception 'NO_PERMISSION'; end if;
  delete from elx_sessions where company = me.company and u = p_u;
  delete from elx_users where company = me.company and u = p_u;
end $$;

-- أي مستخدم يغيّر كلمة السر بتاعته
create or replace function public.elx_password(p_token uuid, p_old text, p_new text)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare me elx_users;
begin
  me := elx_me(p_token);
  if me.pw <> crypt(p_old, me.pw) then raise exception 'BAD_LOGIN'; end if;
  if length(coalesce(p_new, '')) < 4 then raise exception 'SHORT_PASSWORD'; end if;
  update elx_users set pw = crypt(p_new, gen_salt('bf')) where company = me.company and u = me.u;
end $$;

grant execute on function public.elx_login(text, text, text), public.elx_logout(uuid), public.elx_load(uuid),
  public.elx_save(uuid, jsonb, jsonb), public.elx_user_save(uuid, text, text, text, jsonb, text),
  public.elx_user_del(uuid, text), public.elx_password(uuid, text, text) to anon, authenticated;

notify pgrst, 'reload schema';
