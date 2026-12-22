-- D-31 Bảng xếp hạng (YT-07): Phong Thần Bảng, Thiên Tài Bảng, Đạo Tâm Bảng.
-- Riêng tư: hàm chỉ trả đạo hiệu, giới tính, cảnh giới, tư chất, số ngày gửi — KHÔNG trả số tiền, số tu vi, ảnh đại diện.
-- Người chơi tự tắt "hiện trên bảng xếp hạng" (cột show_on_leaderboard); tắt thì không xuất hiện và không bị xếp hạng.
-- Chi phí 0đ (INV-09): tính khi mở bảng, giới hạn 50 dòng + dòng của chính mình; ứng dụng giữ kết quả 5 phút.

alter table public.characters add column if not exists show_on_leaderboard boolean not null default true;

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
