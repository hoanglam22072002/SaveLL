-- D-25 Thành tựu: cho phép sổ Điểm cống hiến ghi lý do 'achievement'.
-- KHÔNG bắt buộc: chưa chạy thì app ghi thưởng CH với lý do 'streak' (nhận ra thành tựu nhờ ref_id 'thanh-tuu:<id>').
-- Dấu "đã nhận" là dòng ẩn trong inventory (item_id 'thanh-tuu-<id>'), huân chương ghi bảng medals (from_realm 'thanh-tuu').
alter table public.merit_ledger drop constraint if exists merit_ledger_reason_check;
alter table public.merit_ledger add constraint merit_ledger_reason_check
  check (reason in ('mission', 'fullDay', 'streak', 'purchase', 'undo', 'achievement'));
