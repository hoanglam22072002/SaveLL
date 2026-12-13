-- D-23 — Tàng Bảo Các kiểu SIU: túi đồ chứa thêm nền Động phủ, ngoại trang, Linh Thú, trang bị.
-- Chỉ THÊM (nới ràng buộc loại đồ + thêm cột meta), không xóa hay đổi tên cột. RLS giữ nguyên (INV-08).
alter table public.inventory drop constraint if exists inventory_item_type_check;
alter table public.inventory
  add constraint inventory_item_type_check
  check (item_type in ('frame', 'souvenir', 'background', 'outfit', 'pet', 'gear'));

-- Trang bị: ô (slot), Phẩm Cấp, Phẩm Chất; Linh Thú: mã Linh Thú. Chỉ để hiển thị, không tăng tu vi (INV-10).
alter table public.inventory add column if not exists meta jsonb;

-- Mỗi người chỉ dùng 1 nền, 1 ngoại trang, 1 Linh Thú; trang bị 1 món mỗi ô.
create unique index if not exists inventory_one_equipped_background on public.inventory (user_id) where equipped and item_type = 'background';
create unique index if not exists inventory_one_equipped_outfit on public.inventory (user_id) where equipped and item_type = 'outfit';
create unique index if not exists inventory_one_equipped_pet on public.inventory (user_id) where equipped and item_type = 'pet';
create unique index if not exists inventory_one_equipped_gear_slot on public.inventory (user_id, (meta ->> 'slot')) where equipped and item_type = 'gear';

-- Giới tính nhân vật chọn lúc Khai Linh (ảnh nam/nữ). Cột mới có mặc định, không đổi dữ liệu cũ.
alter table public.characters add column if not exists gender text not null default 'nam' check (gender in ('nam', 'nu'));
