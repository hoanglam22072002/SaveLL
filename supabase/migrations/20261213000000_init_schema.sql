-- =====================================================================
-- Tích Tiểu Thành Tiên — schema khởi tạo (US-29)
-- Nguồn: SRS mục "Mô hình dữ liệu" (v0.7). Bất biến: INV-06, INV-08, INV-10.
-- Chạy 1 lần trên dự án Supabase trống: Dashboard → SQL Editor → dán toàn bộ file → Run.
-- Quy ước (PROJECT_RULES mục 3): giai đoạn MVP migration chỉ THÊM, không xóa/đổi tên cột.
--   Muốn đổi schema thì tạo file migration mới, không sửa file này.
-- Tiền lưu bằng bigint đơn vị đồng (đ). Tu vi lưu numeric vì tốc độ treo có phần lẻ.
-- =====================================================================

-- ---------- Nhân vật (1 người dùng = 1 nhân vật) ----------
create table public.characters (
  user_id          uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  dao_name         text not null check (char_length(dao_name) between 2 and 20),
  created_at       timestamptz not null default now(),
  root_tier        text not null,                 -- khóa linh căn trong balance.spiritRoots (lưu trước hiệu ứng, INV-04)
  root_elements    text[] not null check (cardinality(root_elements) between 1 and 5),
  realm            text not null default 'luyen-khi',
  sub_realm        smallint not null default 0 check (sub_realm between 0 and 2),  -- 0 Sơ kỳ, 1 Trung kỳ, 2 Hậu kỳ
  cultivation      numeric(20, 4) not null default 0 check (cultivation >= 0),     -- cache; tính lại được từ cultivation_events
  last_collect_at  timestamptz not null default now(),
  last_seen_at     timestamptz not null default now(),                             -- chống chỉnh lùi đồng hồ (BR-14)
  streak_days      integer not null default 0 check (streak_days >= 0),
  pity_counter     smallint not null default 0 check (pity_counter >= 0),
  marrow_pills     smallint not null default 0 check (marrow_pills >= 0),
  free_waivers_left smallint not null default 2 check (free_waivers_left between 0 and 2),
  updated_at       timestamptz not null default now()
);

-- ---------- Thiết lập tài chính ----------
create table public.finance_settings (
  user_id           uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  target_percent    numeric(4, 2) not null default 0.20 check (target_percent between 0.05 and 0.80),
  primary_source_id uuid,
  updated_at        timestamptz not null default now()
);

-- ---------- Nguồn thu và khoản thu (D-11) ----------
create table public.income_sources (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name         text not null check (char_length(name) between 1 and 40),
  day_of_month smallint not null check (day_of_month between 1 and 31),
  is_primary   boolean not null default false,
  active       boolean not null default true,
  created_at   timestamptz not null default now(),
  unique (user_id, id)
);
-- Mỗi người dùng đúng 1 nguồn chính (Lương).
create unique index income_sources_one_primary on public.income_sources (user_id) where is_primary;

alter table public.finance_settings
  add constraint finance_settings_primary_source_fk
  foreign key (user_id, primary_source_id) references public.income_sources (user_id, id);

create table public.income_events (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  source_id  uuid not null,
  period     text not null check (period ~ '^\d{4}-(0[1-9]|1[0-2])$'),   -- tháng nhận, dạng 2026-12
  at         timestamptz not null default now(),
  amount     bigint not null default 0 check (amount >= 0),
  status     text not null check (status in ('received', 'none', 'skipped')),
  foreign key (user_id, source_id) references public.income_sources (user_id, id),
  unique (source_id, period)                                          -- mỗi nguồn mỗi tháng 1 bản ghi (BR-15)
);

-- ---------- Nhật ký số dư (không sửa, không xóa; hoàn tác = thêm bản ghi undo) ----------
create table public.balance_records (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null default auth.uid() references auth.users (id) on delete cascade,
  at               timestamptz not null default now(),
  amount           bigint not null check (amount >= 0),
  prev_amount      bigint not null check (prev_amount >= 0),
  type             text not null check (type in ('deposit', 'withdraw', 'adjust', 'reconcile', 'undo')),
  reason           text,
  waived           boolean not null default false,
  penalty          numeric(20, 4) not null default 0 check (penalty >= 0),
  pending_over_cap bigint not null default 0 check (pending_over_cap >= 0),  -- phần vượt ngưỡng Tâm ma đang treo (BR-09)
  undo_of          uuid references public.balance_records (id)
);

-- ---------- Quỹ mục tiêu (MVP: 1 quỹ hoạt động) ----------
create table public.goals (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name         text not null check (char_length(name) between 1 and 60),
  amount       bigint not null check (amount > 0),
  deadline     date,
  status       text not null default 'active' check (status in ('active', 'done', 'cancelled')),
  completed_at timestamptz,
  created_at   timestamptz not null default now()
);
create unique index goals_one_active on public.goals (user_id) where status = 'active';

-- ---------- Nhật ký tu vi (INV-06: mọi thay đổi tu vi đều có bản ghi) ----------
create table public.cultivation_events (
  id      uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  at      timestamptz not null default now(),
  kind    text not null check (kind in ('idle', 'daily', 'quest', 'expense', 'reconcile', 'penalty', 'breakthrough', 'duplicate')),
  delta   numeric(20, 4) not null,
  ref_id  uuid
);

-- ---------- Nhiệm vụ nhịn Tâm ma (1 bản ghi mỗi ngày) ----------
create table public.daily_quests (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date    date not null,                      -- ngày theo giờ Việt Nam (BR-14)
  demon   text not null check (char_length(demon) between 1 and 40),
  amount  bigint not null default 0 check (amount >= 0),
  status  text not null default 'open' check (status in ('open', 'done', 'failed')),
  primary key (user_id, date)
);

-- ---------- Chi tiêu ----------
create table public.expenses (
  id       uuid primary key default gen_random_uuid(),
  user_id  uuid not null default auth.uid() references auth.users (id) on delete cascade,
  at       timestamptz not null default now(),
  amount   bigint not null check (amount > 0),
  category text not null check (category in ('an-uong', 'di-lai', 'mua-sam', 'hoa-don', 'giai-tri', 'khac'))
);

-- ---------- Huân chương ----------
create table public.medals (
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  medal_id    text not null,
  rarity      text not null,
  obtained_at timestamptz not null default now(),
  from_realm  text not null,
  primary key (user_id, medal_id)
);

-- ---------- Đối soát (ảnh KHÔNG lên máy chủ — INV-01; chỉ lưu khóa IndexedDB trên máy) ----------
create table public.reconciles (
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  month          text not null check (month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  at             timestamptz not null default now(),
  amount         bigint not null check (amount >= 0),
  image_blob_key text,
  expires_at     timestamptz,
  primary key (user_id, month)
);

-- ---------- Linh khí triều dâng ----------
create table public.surges (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  start_at   timestamptz not null,
  end_at     timestamptz not null,
  multiplier numeric(4, 2) not null check (multiplier > 0),
  source     text not null check (source in ('payday', 'marrow')),
  check (end_at > start_at)
);

-- ---------- Nhiệm vụ ngày (D-14) ----------
create table public.daily_missions (
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date        date not null,
  mission_key text not null check (mission_key in ('checkIn', 'abstain', 'miniGoal', 'pushUps', 'reflection')),
  target      numeric(20, 2),
  status      text not null default 'open' check (status in ('open', 'done')),
  answer      text check (answer is null or char_length(answer) <= 200),
  done_at     timestamptz,
  primary key (user_id, date, mission_key)
);

-- ---------- Sổ Điểm cống hiến (INV-10: tách khỏi linh thạch và tu vi) ----------
create table public.merit_ledger (
  id      uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  at      timestamptz not null default now(),
  delta   integer not null check (delta <> 0),
  reason  text not null check (reason in ('mission', 'fullDay', 'streak', 'purchase', 'undo')),
  ref_id  text
);

-- Số dư CH = tổng delta, không bao giờ âm (BR-16, BR-17).
create function public.merit_ledger_no_negative()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  current_total bigint;
begin
  perform pg_advisory_xact_lock(hashtextextended(new.user_id::text, 0));
  select coalesce(sum(delta), 0) into current_total
  from public.merit_ledger
  where user_id = new.user_id;
  if current_total + new.delta < 0 then
    raise exception 'Điểm cống hiến không đủ (còn %, cần %)', current_total, -new.delta
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger merit_ledger_no_negative
  before insert on public.merit_ledger
  for each row execute function public.merit_ledger_no_negative();

-- ---------- Kho đồ Tàng Bảo Các ----------
create table public.inventory (
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  item_id     text not null,
  item_type   text not null check (item_type in ('frame', 'souvenir')),
  obtained_at timestamptz not null default now(),
  equipped    boolean not null default false,
  primary key (user_id, item_id)
);
-- Tối đa 1 khung đang trang bị (BR-17).
create unique index inventory_one_equipped_frame on public.inventory (user_id) where equipped and item_type = 'frame';

-- ---------- Index cho truy vấn theo thời gian ----------
create index balance_records_user_at    on public.balance_records (user_id, at);
create index cultivation_events_user_at on public.cultivation_events (user_id, at);
create index merit_ledger_user_at       on public.merit_ledger (user_id, at);
create index expenses_user_at           on public.expenses (user_id, at);
create index income_events_user_period  on public.income_events (user_id, period);
create index surges_user_start          on public.surges (user_id, start_at);

-- =====================================================================
-- RLS (INV-08): mọi bảng chỉ cho chủ sở hữu, user_id = auth.uid().
-- Khách chưa đăng nhập (anon) không có quyền gì trên bảng.
-- =====================================================================
do $$
declare
  t text;
  -- Bảng nhật ký: chỉ đọc + thêm, không sửa, không xóa (INV-06, NFR-05).
  append_only text[] := array['balance_records', 'cultivation_events', 'merit_ledger'];
  all_tables  text[] := array[
    'characters', 'finance_settings', 'income_sources', 'income_events', 'balance_records', 'goals',
    'cultivation_events', 'daily_quests', 'expenses', 'medals', 'reconciles', 'surges',
    'daily_missions', 'merit_ledger', 'inventory'
  ];
begin
  foreach t in array all_tables loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);

    execute format('grant select, insert on public.%I to authenticated', t);
    execute format(
      'create policy %I on public.%I for select to authenticated using (user_id = (select auth.uid()))',
      t || '_select_own', t);
    execute format(
      'create policy %I on public.%I for insert to authenticated with check (user_id = (select auth.uid()))',
      t || '_insert_own', t);

    if not (t = any (append_only)) then
      execute format('grant update, delete on public.%I to authenticated', t);
      execute format(
        'create policy %I on public.%I for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))',
        t || '_update_own', t);
      execute format(
        'create policy %I on public.%I for delete to authenticated using (user_id = (select auth.uid()))',
        t || '_delete_own', t);
    end if;
  end loop;
end;
$$;
