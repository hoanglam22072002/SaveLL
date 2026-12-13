-- Giả lập tối thiểu phần Supabase mà migration dùng tới, CHỈ để chạy test trong PGlite.
-- Không chạy file này trên Supabase thật (ở đó auth, anon, authenticated đã có sẵn).
create role anon nologin;
create role authenticated nologin;

create schema auth;
create table auth.users (
  id    uuid primary key,
  email text
);

-- Giống Supabase: auth.uid() đọc "sub" của JWT người đang gọi.
create function auth.uid()
returns uuid
language sql
stable
as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;

grant usage on schema auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
grant usage on schema public to anon, authenticated;

-- Supabase mặc định cấp mọi quyền trên bảng public cho anon và authenticated;
-- migration phải tự thu hồi. Giả lập y như vậy để test bắt được nếu quên.
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant all on functions to anon, authenticated;
