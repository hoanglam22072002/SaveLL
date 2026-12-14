-- D-24 — Đan dược nằm trong túi đồ (mỗi viên một dòng, meta.pillId). Chỉ nới ràng buộc loại đồ, không xóa cột.
alter table public.inventory drop constraint if exists inventory_item_type_check;
alter table public.inventory
  add constraint inventory_item_type_check
  check (item_type in ('frame', 'souvenir', 'background', 'outfit', 'pet', 'gear', 'pill'));
