import type {CSSProperties} from 'react';
import {KHI_MAU, fxOf, type Gender, type OutfitId} from '../config/ngoaiHinh';

const BASE = '/assets/ngoai-hinh/khi';

/**
 * D-56b/c: hiệu ứng ngoại trang theo phẩm cấp và phong cách bộ đồ (bộ Phàm không có).
 * Lớp: quang (quầng sáng mờ), phat (Phật quang sau đầu), hat (hạt bay lên), vong (dải khí ôm quanh), xoay (cột khí xoắn),
 * kiem (kiếm ý: kiếm khí bay vòng quanh người, vòng trước thì đè lên nhân vật, vòng sau thì khuất sau lưng),
 * thuong (thương ý: thương khí phóng vút lên), long (lông hạc bay lả tả).
 * lop="sau" đặt TRƯỚC hiệu ứng tư chất / ảnh nhân vật (để tư chất và Nguyên Thần vẫn rõ); lop="truoc" chỉ bộ có "xoay".
 * Kiếm ý, thương ý, lông hạc nằm ngoài khối có transform để z-index so được với ảnh nhân vật (ảnh nhân vật z-index 2).
 * Chỉ để ngắm (INV-02, INV-10).
 */
export function KhiBayLuon({
  outfit,
  gender,
  lop,
  className = '',
}: {
  outfit: OutfitId;
  gender: Gender;
  lop: 'sau' | 'truoc';
  className?: string;
}) {
  const fx = fxOf(outfit, gender);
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
  const soHat = has('xoay') ? 5 : has('vong') || has('kiem') || has('thuong') ? 4 : 3;
  const soKiem = fx.so ?? 5;
  const banRong = has('quang') || has('xoay') || has('vong') || has('hat');
  return (
    <>
      {has('phat') && <span aria-hidden="true" className={`khi-phat ${className}`} style={style} />}
      {banRong && (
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
      )}
      {has('kiem') && (
        <span aria-hidden="true" className={`ky-vong ${className}`} style={style}>
          {Array.from({length: soKiem}, (_, k) => (
            <span key={k} className="ky-kiem" style={{'--k': k, '--n': soKiem} as CSSProperties}>
              <span className="ky-y">
                <img src={`${BASE}/kiem-${fx.mau}.webp`} alt="" draggable={false} />
              </span>
            </span>
          ))}
        </span>
      )}
      {has('thuong') && (
        <span aria-hidden="true" className={`ty-vong ${className}`} style={style}>
          {[0, 1, 2, 3, 4].map((k) => (
            <img key={k} src={`${BASE}/thuong-${fx.mau}.webp`} alt="" draggable={false} className="ty-thuong" style={{'--k': k} as CSSProperties} />
          ))}
        </span>
      )}
      {has('long') && (
        <span aria-hidden="true" className={`lh-vong ${className}`}>
          {[0, 1, 2, 3].map((k) => (
            <img key={k} src={`${BASE}/long-hac.webp`} alt="" draggable={false} className="lh-long" style={{'--k': k} as CSSProperties} />
          ))}
        </span>
      )}
    </>
  );
}
