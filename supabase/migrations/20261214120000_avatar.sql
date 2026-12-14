-- Ảnh đại diện riêng (như SIU): liên kết ảnh hoặc ảnh tải lên đã thu nhỏ (JPEG 160px). Chỉ thêm cột.
alter table public.characters add column if not exists avatar_url text check (avatar_url is null or char_length(avatar_url) <= 150000);
