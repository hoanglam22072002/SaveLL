-- D-27 Túi Đồ kiểu SIU: phân rã trang bị ra Điểm cống hiến → sổ CH nhận thêm lý do 'decompose'.
-- KHÔNG bắt buộc: chưa chạy thì app ghi lý do 'undo' (nhận ra phân rã nhờ ref_id 'phan-ra:…').
-- Khóa trang bị lưu ở inventory.meta.locked (không cần cột mới).
alter table public.merit_ledger drop constraint if exists merit_ledger_reason_check;
alter table public.merit_ledger add constraint merit_ledger_reason_check
  check (reason in ('mission', 'fullDay', 'streak', 'purchase', 'undo', 'achievement', 'admin', 'decompose'));

-- D-27 Pháp tướng nằm trong túi đồ (loại 'phap-tuong'). Chưa chạy thì app lưu dạng 'souvenir' kèm meta.phapTuongId.
alter table public.inventory drop constraint if exists inventory_item_type_check;
alter table public.inventory
  add constraint inventory_item_type_check
  check (item_type in ('frame', 'souvenir', 'background', 'outfit', 'pet', 'gear', 'pill', 'phap-tuong'));
create unique index if not exists inventory_one_equipped_phap_tuong on public.inventory (user_id) where equipped and item_type = 'phap-tuong';
