import type {CSSProperties} from 'react';
import {KHI_MAU, khiOf, type OutfitId} from '../config/ngoaiHinh';

const BASE = '/assets/ngoai-hinh/khi';
const HAT = [0, 1, 2, 3, 4, 5];

/**
 * D-56: khí bay lượn quanh nhân vật mặc ngoại trang cao cấp.
 * Ảnh khí vẽ bằng Gemini (nền tách trong suốt, nhuộm màu theo bộ): lớp "xoay" (cột khí xoắn) và "vòng" (dải khí ôm quanh người).
 * lop="sau" đặt TRƯỚC ảnh nhân vật (nằm sau lưng); lop="truoc" đặt SAU ảnh nhân vật — chỉ hiện nửa dưới của vòng khí,
 * như dải khí vòng ra phía trước. Bộ đồ không có khí thì không vẽ gì. Chỉ để ngắm (INV-02, INV-10).
 */
export function KhiBayLuon({outfit, lop, className = ''}: {outfit: OutfitId; lop: 'sau' | 'truoc'; className?: string}) {
  const khi = khiOf(outfit);
  if (!khi) return null;
  const style = {'--khi-c': KHI_MAU[khi]} as CSSProperties;
  if (lop === 'truoc') {
    return (
      <span aria-hidden="true" className={`khi-bl khi-bl-truoc ${className}`} style={style}>
        <img src={`${BASE}/${khi}-vong.webp`} alt="" className="khi-bl-vong" draggable={false} />
      </span>
    );
  }
  return (
    <span aria-hidden="true" className={`khi-bl ${className}`} style={style}>
      <img src={`${BASE}/${khi}-xoay.webp`} alt="" className="khi-bl-xoay" draggable={false} />
      <img src={`${BASE}/${khi}-xoay.webp`} alt="" className="khi-bl-xoay khi-bl-xoay-2" draggable={false} />
      <img src={`${BASE}/${khi}-vong.webp`} alt="" className="khi-bl-vong" draggable={false} />
      {HAT.map((i) => (
        <i key={i} className="khi-bl-hat" style={{'--i': i} as CSSProperties} />
      ))}
    </span>
  );
}
