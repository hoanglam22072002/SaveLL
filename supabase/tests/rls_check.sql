-- =====================================================================
-- Kiểm tra RLS theo tiêu chí chấp nhận US-29 (INV-08)
-- Dùng 2 tài khoản thử A và B, chạy trong 1 transaction và ROLLBACK ở cuối: không để lại dữ liệu.
-- Cách chạy trên Supabase thật: Dashboard → SQL Editor → dán toàn bộ file → Run.
--   Đạt: dòng cuối hiện "US-29: RLS đạt". Không đạt: báo lỗi bắt đầu bằng "RLS LỖI".
-- File này cũng chạy tự động trong `npm test` (supabase/tests/rls.test.ts).
-- =====================================================================
begin;

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-4000-8000-00000000000a', 'rls-test-a@example.invalid'),
  ('bbbbbbbb-0000-4000-8000-00000000000b', 'rls-test-b@example.invalid');

-- ---------- Tài khoản A tạo dữ liệu ----------
set local role authenticated;
set local request.jwt.claim.sub = 'aaaaaaaa-0000-4000-8000-00000000000a';

insert into public.characters (dao_name, root_tier, root_elements) values ('Đạo hữu A', 'tam', array['Mộc', 'Thủy', 'Thổ']);
insert into public.income_sources (id, name, day_of_month, is_primary) values ('11111111-0000-4000-8000-000000000001', 'Lương', 10, true);
insert into public.finance_settings (target_percent, primary_source_id) values (0.20, '11111111-0000-4000-8000-000000000001');
insert into public.income_events (source_id, period, amount, status) values ('11111111-0000-4000-8000-000000000001', '2026-12', 15000000, 'received');
insert into public.balance_records (amount, prev_amount, type) values (5000000, 0, 'deposit');
insert into public.goals (name, amount) values ('Quỹ dự phòng', 15000000);
insert into public.cultivation_events (kind, delta) values ('idle', 70.7);
insert into public.merit_ledger (delta, reason, ref_id) values (50, 'mission', 'checkIn');
insert into public.inventory (item_id, item_type, equipped) values ('khung-truc-lam', 'frame', true);

-- ---------- Tài khoản B không đọc, không sửa, không ghi được dữ liệu của A ----------
set local request.jwt.claim.sub = 'bbbbbbbb-0000-4000-8000-00000000000b';

do $$
declare
  n bigint;
begin
  select (select count(*) from public.characters) + (select count(*) from public.finance_settings)
       + (select count(*) from public.income_sources) + (select count(*) from public.income_events)
       + (select count(*) from public.balance_records) + (select count(*) from public.goals)
       + (select count(*) from public.cultivation_events) + (select count(*) from public.merit_ledger)
       + (select count(*) from public.inventory)
    into n;
  if n <> 0 then
    raise exception 'RLS LỖI: tài khoản B đọc được % dòng của tài khoản A', n;
  end if;

  update public.characters set dao_name = 'Kẻ trộm' where true;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'RLS LỖI: tài khoản B sửa được nhân vật của A'; end if;

  delete from public.goals where true;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'RLS LỖI: tài khoản B xóa được quỹ mục tiêu của A'; end if;

  begin
    insert into public.balance_records (user_id, amount, prev_amount, type)
    values ('aaaaaaaa-0000-4000-8000-00000000000a', 1, 0, 'deposit');
    raise exception 'RLS LỖI: tài khoản B ghi được vào nhật ký số dư của A';
  exception when insufficient_privilege then null;
  end;
end;
$$;

-- ---------- Nhật ký chỉ thêm, không sửa/xóa (INV-06) và CH không âm (INV-10) ----------
set local request.jwt.claim.sub = 'aaaaaaaa-0000-4000-8000-00000000000a';

do $$
declare
  n bigint;
begin
  select count(*) into n from public.balance_records;
  if n <> 1 then raise exception 'RLS LỖI: tài khoản A không thấy đúng dữ liệu của mình (% dòng)', n; end if;

  begin
    update public.balance_records set amount = 0 where true;
    raise exception 'RLS LỖI: sửa được nhật ký số dư';
  exception when insufficient_privilege then null;
  end;

  begin
    delete from public.cultivation_events where true;
    raise exception 'RLS LỖI: xóa được nhật ký tu vi';
  exception when insufficient_privilege then null;
  end;

  begin
    insert into public.merit_ledger (delta, reason) values (-60, 'purchase');
    raise exception 'RLS LỖI: số dư Điểm cống hiến bị âm';
  exception when check_violation then null;
  end;

  begin
    insert into public.goals (name, amount) values ('Quỹ thứ hai', 1000000);
    raise exception 'RLS LỖI: có 2 quỹ mục tiêu cùng hoạt động';
  exception when unique_violation then null;
  end;
end;
$$;

-- ---------- Khách chưa đăng nhập (anon) không thấy bảng nào ----------
set local role anon;

do $$
begin
  begin
    perform count(*) from public.characters;
    raise exception 'RLS LỖI: khách chưa đăng nhập đọc được bảng characters';
  exception when insufficient_privilege then null;
  end;
end;
$$;

rollback;

select 'US-29: RLS đạt' as ket_qua;
