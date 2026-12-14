-- ============================================================
-- موقع ELG MAX — جداول الإعدادات والعملاء وطلبات التسجيل
-- شغّله مرة واحدة: Supabase → SQL Editor → New query → الصق → Run
-- منفصل تماماً عن جداول البرامج (elg_rows) — مابيلمسهاش
-- ============================================================

-- الأدمن الوحيد اللي يقدر يعدّل (إيميل حساب الدخول في Supabase Auth)
create or replace function public.site_is_admin() returns boolean
language sql stable as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'info@elgmax.com'
$$;

-- الإعدادات (ألوان، خطوط، بيانات التواصل)
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- العملاء اللي بيظهروا في الموقع
create table if not exists public.site_clients (
  id uuid primary key default gen_random_uuid(),
  name_ar text not null default '',
  name_en text not null default '',
  desc_ar text not null default '',
  desc_en text not null default '',
  logo_url text not null default '',
  website text not null default '',
  sort int not null default 100,
  visible boolean not null default true,
  created_at timestamptz not null default now()
);

-- طلبات التسجيل الجاية من الموقع
create table if not exists public.site_leads (
  id uuid primary key default gen_random_uuid(),
  name text not null default '',
  company text not null default '',
  phone text not null default '',
  activity text not null default '',
  program text not null default '',
  message text not null default '',
  status text not null default 'new',   -- new / contacted / client / rejected
  created_at timestamptz not null default now(),
  constraint site_leads_len check (length(name) <= 120 and length(company) <= 160 and length(phone) <= 40
    and length(activity) <= 160 and length(program) <= 120 and length(message) <= 2000)
);

alter table public.site_settings enable row level security;
alter table public.site_clients  enable row level security;
alter table public.site_leads    enable row level security;

drop policy if exists site_settings_read  on public.site_settings;
drop policy if exists site_settings_admin on public.site_settings;
create policy site_settings_read  on public.site_settings for select using (true);
create policy site_settings_admin on public.site_settings for all using (public.site_is_admin()) with check (public.site_is_admin());

drop policy if exists site_clients_read  on public.site_clients;
drop policy if exists site_clients_admin on public.site_clients;
create policy site_clients_read  on public.site_clients for select using (visible or public.site_is_admin());
create policy site_clients_admin on public.site_clients for all using (public.site_is_admin()) with check (public.site_is_admin());

-- أي زائر يقدر يبعت طلب (إضافة بس)، والأدمن بس اللي يشوف ويعدّل
drop policy if exists site_leads_insert on public.site_leads;
drop policy if exists site_leads_admin  on public.site_leads;
create policy site_leads_insert on public.site_leads for insert to anon, authenticated with check (status = 'new');
create policy site_leads_admin  on public.site_leads for all using (public.site_is_admin()) with check (public.site_is_admin());

grant select on public.site_settings, public.site_clients to anon, authenticated;
grant insert on public.site_leads to anon, authenticated;
grant all on public.site_settings, public.site_clients, public.site_leads to authenticated;

-- مخزن لوجوهات العملاء (قراءة للكل، رفع للأدمن بس)
insert into storage.buckets (id, name, public) values ('site', 'site', true)
on conflict (id) do update set public = true;

drop policy if exists site_files_read  on storage.objects;
drop policy if exists site_files_admin on storage.objects;
create policy site_files_read  on storage.objects for select using (bucket_id = 'site');
create policy site_files_admin on storage.objects for all to authenticated
  using (bucket_id = 'site' and public.site_is_admin()) with check (bucket_id = 'site' and public.site_is_admin());

-- العملاء الحاليين (مرة واحدة لو الجدول فاضي)
insert into public.site_clients (name_ar, name_en, desc_ar, desc_en, sort)
select * from (values
  ('الطراوي سبورت','El-Tarawy Sport','ملابس وأحذية رياضية — فروع ومتجر أونلاين','Sportswear retail — branches and online store',10),
  ('سبورت اكس','SportX','تكويد أصناف وباركود وربط شوبيفاي','Item coding, barcodes and Shopify sync',20),
  ('طازة','Taza','خضار وفاكهة — عروض وكروت أسعار','Fresh produce — offers and price cards',30),
  ('خير مصر جروب','Khair Misr Group','حسابات ومخازن وتصنيع وشيكات','Accounting, inventory, manufacturing and cheques',40),
  ('كروب تك','Crop Tech','فواتير بيع وشراء وقوائم مالية','Sales and purchase invoices, financial statements',50),
  ('كويك باك','Quick Pack','تقارير مالية من القيود','Financial reports from journal entries',60),
  ('دلتا','Delta','ميزانية وتقارير مالية','Balance sheet and financial reports',70),
  ('XOXO','XOXO','مستحضرات تجميل — ربحية ومخزون','Cosmetics — profitability and stock',80),
  ('بورتو','Porto','تحليلات مبيعات وربحية ومصروفات','Sales, profitability and expense analytics',90)
) v(name_ar, name_en, desc_ar, desc_en, sort)
where not exists (select 1 from public.site_clients);

insert into public.site_settings (key, value) values
  ('theme', '{"bg":"#060913","deep":"#0b1120","deep2":"#111b33","accent":"#fbbf24","cyan":"#38bdf8","fontAr":"IBM Plex Sans Arabic","fontHead":"Readex Pro","fontEn":"Inter"}'),
  ('contact', '{"whatsapp":"201003904042","phone":"01003904042","email":"info@elgmax.com"}')
on conflict (key) do nothing;

select 'تم ✅ — العملاء: ' || (select count(*) from public.site_clients) as result;
