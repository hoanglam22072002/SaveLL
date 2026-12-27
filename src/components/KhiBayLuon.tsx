import type {CSSProperties} from 'react';
import {KHI_MAU, fxOf, type OutfitId} from '../config/ngoaiHinh';

const BASE = '/assets/ngoai-hinh/khi';

/**
 * D-56b: hiệu ứng ngoại trang theo phẩm cấp bộ đồ (bộ rẻ không có gì; bộ càng cao càng nhiều lớp, nhưng vẫn nhẹ).
 * Các lớp: quang (quầng sáng mờ sau người), phat (Phật quang tỏa sau đầu), hat (hạt bay lên), vong (dải khí ôm quanh),
 * xoay (cột khí xoắn). lop="sau" đặt TRƯỚC hiệu ứng tư chất / ảnh nhân vật để tư chất và Nguyên Thần vẫn nổi rõ;
 * lop="truoc" (chỉ bộ có "xoay") là nửa dưới dải khí vòng ra trước người, rất mờ. Chỉ để ngắm (INV-02, INV-10).
 */
export function KhiBayLuon({outfit, lop, className = ''}: {outfit: OutfitId; lop: 'sau' | 'truoc'; className?: string}) {
  const fx = fxOf(outfit);
  if (!fx) return null;
  const has = (k: (typeof fx.lop)[number]) => fx.lop.includes(k);
  const style = {'--khi-c': KHI_MAU[fx.mau]} as CSSProperties;
  if (lop === 'truoc') {
    if (!has('xoay')) return null;
    return (
      <span aria-hidden="true" className={`khi-bl khi-bl-truoc ${className}`} style={style}>
        <img src={`${BASE}/${fx.mau}-vong.webp`} alt="" className="khi-bl-vong" draggable={false} />
      </span>
    );
  }
  const soHat = has('xoay') ? 5 : has('vong') ? 4 : 3;
  return (
    <>
      {has('phat') && <span aria-hidden="true" className={`khi-phat ${className}`} style={style} />}
      <span aria-hidden="true" className={`khi-bl ${className}`} style={style}>
        {has('quang') && <span className="khi-bl-quang" />}
        {has('xoay') && (
          <>
            <img src={`${BASE}/${fx.mau}-xoay.webp`} alt="" className="khi-bl-xoay" draggable={false} />
            <img src={`${BASE}/${fx.mau}-xoay.webp`} alt="" className="khi-bl-xoay khi-bl-xoay-2" draggable={false} />
          </>
        )}
        {has('vong') && <img src={`${BASE}/${fx.mau}-vong.webp`} alt="" className="khi-bl-vong" draggable={false} />}
        {has('hat') &&
          Array.from({length: soHat}, (_, i) => (
            <i key={i} className="khi-bl-hat" style={{'--i': i, '--n': soHat} as CSSProperties} />
          ))}
      </span>
    </>
  );
}
