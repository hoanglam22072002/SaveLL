-- D-27 Túi Đồ kiểu SIU: phân rã trang bị ra Điểm cống hiến → sổ CH nhận thêm lý do 'decompose'.
-- KHÔNG bắt buộc: chưa chạy thì app ghi lý do 'undo' (nhận ra phân rã nhờ ref_id 'phan-ra:…').
-- Khóa trang bị lưu ở inventory.meta.locked (không cần cột mới).
alter table public.merit_ledger drop constraint if exists merit_ledger_reason_check;
alter table public.merit_ledger add constraint merit_ledger_reason_check
  check (reason in ('mission', 'fullDay', 'streak', 'purchase', 'undo', 'achievement', 'admin', 'decompose'));
