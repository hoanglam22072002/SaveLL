-- D-26 Chế độ Admin (Thiên Đạo Lệnh) cho tài khoản thử nghiệm của Sponsor.
-- Quyền admin CHỈ cấp được bằng SQL này: người dùng chỉ được ĐỌC dòng của chính mình, không thêm/sửa/xóa được.

create table if not exists public.app_admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.app_admins enable row level security;
revoke all on public.app_admins from anon, authenticated;
grant select on public.app_admins to authenticated;
drop policy if exists app_admins_select_own on public.app_admins;
create policy app_admins_select_own on public.app_admins
  for select to authenticated using (user_id = (select auth.uid()));

-- Sổ CH và nhật ký tu vi nhận lý do 'admin' (gồm luôn 'achievement' của D-25).
alter table public.merit_ledger drop constraint if exists merit_ledger_reason_check;
alter table public.merit_ledger add constraint merit_ledger_reason_check
  check (reason in ('mission', 'fullDay', 'streak', 'purchase', 'undo', 'achievement', 'admin'));
alter table public.cultivation_events drop constraint if exists cultivation_events_kind_check;
alter table public.cultivation_events add constraint cultivation_events_kind_check
  check (kind in ('idle', 'daily', 'quest', 'expense', 'reconcile', 'penalty', 'breakthrough', 'duplicate', 'admin'));

-- Cấp quyền admin: thay EMAIL_DANG_NHAP bằng email anh dùng để đăng nhập app.
insert into public.app_admins (user_id)
select id from auth.users where email = 'EMAIL_DANG_NHAP'
on conflict (user_id) do nothing;

-- Kiểm tra: phải ra 1 dòng có email của anh.
select a.user_id, u.email from public.app_admins a join auth.users u on u.id = a.user_id;
