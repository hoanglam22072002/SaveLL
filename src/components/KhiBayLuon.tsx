import type {CSSProperties} from 'react';
import {KHI_MAU, fxOf, type FxLop, type Gender, type OutfitId} from '../config/ngoaiHinh';

const BASE = '/assets/ngoai-hinh/khi';

/** D-56e: hào quang sau lưng theo binh khí / phong cách (ảnh Gemini, nền tách trong suốt). */
const HAO_QUANG: Partial<Record<FxLop, (mau: string) => string>> = {
  kiem: (mau) => `${BASE}/hq-kiem-${mau}.webp`, // kiếm trận: vòng kiếm khí xòe như nan quạt
  thuong: (mau) => `${BASE}/hq-thuong-${mau}.webp`, // thương ý: tia thương khí tỏa ra
  lua: () => `${BASE}/hq-lua.webp`, // vòng lửa phượng hoàng
  bang: () => `${BASE}/hq-bang.webp`, // vòng băng tinh như hoa tuyết
};

/**
 * D-56b→e: hiệu ứng ngoại trang theo phẩm cấp và phong cách bộ đồ (bộ Phàm không có).
 * Lớp: quang (quầng sáng mờ), phat (Phật quang sau đầu), hat (hạt bay lên), vong (dải khí ôm quanh), xoay (cột khí xoắn),
 * kiem / thuong / lua / bang (hào quang sau lưng: kiếm trận, thương ý, vòng lửa, vòng băng), long (lông hạc bay).
 * lop="sau" đặt TRƯỚC hiệu ứng tư chất / ảnh nhân vật (để tư chất và Nguyên Thần vẫn rõ); lop="truoc" chỉ bộ có "xoay".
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
  const has = (k: FxLop) => fx.lop.includes(k);
  const style = {'--khi-c': KHI_MAU[fx.mau]} as CSSProperties;
  if (lop === 'truoc') {
    if (!has('xoay')) return null;
    return (
      <span aria-hidden="true" className={`khi-bl khi-bl-truoc ${className}`} style={style}>
        <img src={`${BASE}/${fx.mau}-vong.webp`} alt="" className="khi-bl-vong" draggable={false} />
      </span>
    );
  }
  const haoQuang = (Object.keys(HAO_QUANG) as FxLop[]).find((k) => has(k));
  const soHat = has('xoay') ? 5 : has('vong') || haoQuang ? 4 : 3;
  const banRong = has('quang') || has('xoay') || has('vong') || has('hat');
  return (
    <>
      {has('phat') && <span aria-hidden="true" className={`khi-phat ${className}`} style={style} />}
      {haoQuang && (
        <span aria-hidden="true" className={`hq hq-${haoQuang} hq-p-${fx.pham} ${className}`}>
          <img src={HAO_QUANG[haoQuang]!(fx.mau)} alt="" draggable={false} />
        </span>
      )}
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
