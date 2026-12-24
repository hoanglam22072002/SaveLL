-- D-42 Tích Tiểu mỗi ngày: Đạo Tâm Bảng KHÔNG tính các lần Tích Tiểu (balance_records.reason = 'tich-tieu').
-- Chạy SAU migration D-31 (20261222120000_bang_xep_hang.sql). Chỉ thay hàm bang_xep_hang, không đổi bảng, không xóa dữ liệu.
-- Cấu hình Tích Tiểu lưu ở dòng ẩn inventory 'tich-tieu-cfg', nhiệm vụ ghi merit_ledger reason 'mission' — không cần bảng hay cột mới.

create or replace function public.bang_xep_hang(p_kind text, p_limit int default 50)
returns table (
  rank bigint,
  dao_name text,
  gender text,
  realm text,
  root_tier text,
  chuoi_ngay_gui int,
  so_ngay_gui int,
  is_me boolean,
  total bigint
)
language sql
stable
security definer
set search_path = public
as $$
  with lim as (
    select greatest(1, least(coalesce(p_limit, 50), 100)) as n
  ),
  hom_nay as (
    select (now() at time zone 'Asia/Ho_Chi_Minh')::date as t
  ),
  vis as (
    select c.user_id, c.dao_name, c.gender, c.realm, c.root_tier, c.cultivation
    from characters c
    where c.show_on_leaderboard
  ),
  ngay_gui as (
    select distinct b.user_id, (b.at at time zone 'Asia/Ho_Chi_Minh')::date as d
    from balance_records b
    join vis v on v.user_id = b.user_id
    where b.type = 'deposit'
      and coalesce(b.reason, '') <> 'tich-tieu'  -- D-42: Tích Tiểu mỗi ngày không tính vào Đạo Tâm Bảng
  ),
  dao as (
    select user_id, d, d - (row_number() over (partition by user_id order by d))::int as nhom
    from ngay_gui
  ),
  chuoi as (
    select user_id, max(d) as cuoi, count(*)::int as dai
    from dao
    group by user_id, nhom
  ),
  diem as (
    select
      v.*,
      coalesce((
        select ch.dai from chuoi ch, hom_nay h
        where ch.user_id = v.user_id and ch.cuoi >= h.t - 1
        order by ch.cuoi desc limit 1
      ), 0) as chuoi_hien_tai,
      (select count(*)::int from ngay_gui g where g.user_id = v.user_id) as tong_ngay,
      coalesce(array_position(array['luyen-khi','truc-co','ket-dan','nguyen-anh','hoa-than','luyen-hu','hop-the','dai-thua','do-kiep'], v.realm), 1) as canh_gioi,
      coalesce(array_position(array['hoang','huyen','dia','thien','than'], split_part(v.root_tier, '_', 1)), 1) as pham_cap,
      coalesce(array_position(array['ha','trung','thuong','cuc'], split_part(v.root_tier, '_', 2)), 1) as pham_chat
    from vis v
  ),
  xep as (
    select
      d.*,
      row_number() over (
        order by
          case p_kind when 'phong-than' then d.canh_gioi when 'thien-tai' then d.pham_cap else d.chuoi_hien_tai end desc,
          case p_kind when 'phong-than' then d.cultivation when 'thien-tai' then d.pham_chat else d.tong_ngay end desc,
          case p_kind when 'thien-tai' then d.cultivation else 0 end desc,
          d.dao_name
      ) as hang,
      count(*) over () as tong
    from diem d
    where p_kind in ('phong-than', 'thien-tai', 'dao-tam')
  )
  select x.hang, x.dao_name, x.gender, x.realm, x.root_tier, x.chuoi_hien_tai, x.tong_ngay,
         x.user_id = auth.uid(), x.tong
  from xep x, lim
  where x.hang <= lim.n or x.user_id = auth.uid()
  order by x.hang;
$$;

revoke all on function public.bang_xep_hang(text, int) from public, anon;
grant execute on function public.bang_xep_hang(text, int) to authenticated;

-- Kiểm tra nhanh (chạy khi đã đăng nhập trong app thì is_me mới đúng; trong SQL editor is_me luôn false):
-- select * from public.bang_xep_hang('phong-than', 10);
