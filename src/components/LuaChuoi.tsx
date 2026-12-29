/**
 * D-60 — Ngọn lửa chuỗi tu hành (ảnh động tự vẽ, màu xanh ngọc).
 * Chuỗi 0: lửa xám đứng yên. 7+ ngày: quầng xanh; 30+: thêm quầng vàng nhạt; 100+: viền ánh kim.
 * Máy bật "giảm chuyển động" thì dùng khung đứng yên.
 */
const ANH = '/assets/ngoai-hinh/khi/lua-chuoi.webp';
const ANH_TINH = '/assets/ngoai-hinh/khi/lua-chuoi-tinh.webp';

export function luaBac(n: number): 0 | 1 | 2 | 3 | 4 {
  return n <= 0 ? 0 : n < 7 ? 1 : n < 30 ? 2 : n < 100 ? 3 : 4;
}

export function LuaChuoi({n, size = 18, className = ''}: {n: number; size?: number; className?: string}) {
  const bac = luaBac(n);
  return (
    <picture className={`lua-chuoi lua-b${bac} inline-flex shrink-0 ${className}`} style={{width: size, height: size}}>
      {bac > 0 && <source srcSet={ANH_TINH} media="(prefers-reduced-motion: reduce)" />}
      <img src={bac > 0 ? ANH : ANH_TINH} alt="" aria-hidden="true" width={size} height={size} draggable={false} className="h-full w-full object-contain" />
    </picture>
  );
}
