/**
 * D-60b — Ngọn lửa đạo tâm (chuỗi tu hành), ảnh động Claude tự vẽ bằng code.
 * Màu theo số ngày (Sponsor chốt 29/12/2026): 1–10 trắng · 11–50 xanh lam · 51–100 vàng · 101–200 đỏ · từ 201 xanh lục.
 * Bậc càng cao hiệu ứng càng đẹp: lam thêm 2 ngọn phụ; vàng thêm vầng hào quang; đỏ thêm 4 ngọn phụ và nhiều tàn lửa;
 * xanh lục thêm vòng sáng xoay và sao lấp lánh. Chuỗi 0: lửa trắng xám, đứng yên.
 * Máy bật "giảm chuyển động" thì dùng khung đứng yên.
 */
const BASE = '/assets/ngoai-hinh/lua';
const MAU = ['trang', 'trang', 'lam', 'vang', 'do', 'xanh'] as const;
const CHU = ['text-[#F3EEE3]/45', 'text-[#eef3fb]', 'text-[#8ec5ff]', 'text-[#ffd76a]', 'text-[#ff8f6b]', 'text-[#9ff0c8]'];

export function luaBac(n: number): 0 | 1 | 2 | 3 | 4 | 5 {
  return n <= 0 ? 0 : n <= 10 ? 1 : n <= 50 ? 2 : n <= 100 ? 3 : n <= 200 ? 4 : 5;
}

/** Màu chữ số ngày đi kèm ngọn lửa. */
export function luaMau(n: number): string {
  return CHU[luaBac(n)];
}

export function LuaChuoi({n, size = 18, className = ''}: {n: number; size?: number; className?: string}) {
  const bac = luaBac(n);
  const ten = MAU[bac];
  return (
    <picture className={`lua-chuoi lua-b${bac} inline-flex shrink-0 ${className}`} style={{width: size, height: size}}>
      {bac > 0 && <source srcSet={`${BASE}/lua-${ten}-tinh.webp`} media="(prefers-reduced-motion: reduce)" />}
      <img src={`${BASE}/lua-${ten}${bac > 0 ? '' : '-tinh'}.webp`} alt="" aria-hidden="true" width={size} height={size} draggable={false} className="h-full w-full object-contain" />
    </picture>
  );
}
