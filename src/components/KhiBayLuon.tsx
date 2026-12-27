import type {CSSProperties} from 'react';
import {KHI_MAU, fxOf, type FxLop, type Gender, type OutfitId} from '../config/ngoaiHinh';

const BASE = '/assets/ngoai-hinh/khi';

/** Vị trí vật bay quanh người (bên trái tránh khoảng giữa thân vì Pháp bảo bay ở đó): x theo bề ngang nhân vật (0 = giữa), y theo chiều cao (0 = chân), r độ nghiêng,
 * z 1 = sau lưng / 3 = trước người (ảnh nhân vật z 2), s cỡ. */
type Diem = {x: number; y: number; r: number; z: 1 | 3; s: number};
const DIEM: Record<'kiem' | 'bang' | 'thuong' | 'lua', Diem[]> = {
  kiem: [
    {x: -0.6, y: 0.82, r: -14, z: 1, s: 0.9},
    {x: 0.62, y: 0.62, r: 12, z: 1, s: 0.85},
    {x: 0.5, y: 0.2, r: 8, z: 3, s: 1},
    {x: -0.48, y: 0.14, r: -8, z: 3, s: 0.9},
    {x: 0.12, y: 0.98, r: 4, z: 1, s: 0.7},
  ],
  bang: [
    {x: -0.55, y: 0.85, r: -10, z: 1, s: 0.85},
    {x: 0.6, y: 0.5, r: 12, z: 1, s: 1},
    {x: 0.5, y: 0.1, r: 6, z: 3, s: 0.7},
  ],
  thuong: [
    {x: -0.6, y: 0.1, r: -6, z: 1, s: 1.15},
    {x: 0.6, y: 0.45, r: 8, z: 1, s: 0.8},
    {x: -0.42, y: 0.85, r: -10, z: 1, s: 0.6},
    {x: 0.52, y: 0.02, r: 5, z: 3, s: 1},
  ],
  lua: [
    {x: -0.5, y: -0.02, r: -8, z: 1, s: 1},
    {x: 0.5, y: 0, r: 8, z: 1, s: 0.85},
    {x: -0.14, y: 0.02, r: -3, z: 1, s: 0.7},
    {x: 0.62, y: 0.28, r: 12, z: 3, s: 0.5},
  ],
};
const ANH: Record<keyof typeof DIEM, (mau: string) => string> = {
  kiem: (mau) => `${BASE}/kiem-${mau}.webp`,
  bang: () => `${BASE}/bang-tinh.webp`,
  thuong: (mau) => `${BASE}/thuong-${mau}.webp`,
  lua: () => `${BASE}/lua.webp`,
};

/**
 * D-56b/c/d: hiệu ứng ngoại trang theo phẩm cấp và phong cách bộ đồ (bộ Phàm không có).
 * Lớp: quang (quầng sáng mờ), phat (Phật quang sau đầu), hat (hạt bay lên), vong (dải khí ôm quanh), xoay (cột khí xoắn),
 * kiem (kiếm ý: kiếm khí lơ lửng quanh người, bay loạn nhẹ), thuong (thương ý: thương khí hiện ra to nhỏ rồi tan),
 * lua (hỏa diễm bập bùng dưới chân), bang (băng tinh lơ lửng), long (lông hạc bay).
 * lop="sau" đặt TRƯỚC hiệu ứng tư chất / ảnh nhân vật (để tư chất và Nguyên Thần vẫn rõ); lop="truoc" chỉ bộ có "xoay".
 * Vật bay nằm ngoài khối có transform để z-index so được với ảnh nhân vật (z-index 2). Chỉ để ngắm (INV-02, INV-10).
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
  const soHat = has('xoay') ? 5 : has('vong') || has('kiem') || has('thuong') || has('lua') ? 4 : 3;
  const banRong = has('quang') || has('xoay') || has('vong') || has('hat');
  const rai = (loai: keyof typeof DIEM, so?: number) => (
    <span key={loai} aria-hidden="true" className={`rai rai-${loai} ${className}`} style={style}>
      {DIEM[loai].slice(0, so ?? DIEM[loai].length).map((d, k) => (
        <img
          key={k}
          src={ANH[loai](fx.mau)}
          alt=""
          draggable={false}
          className="rai-x"
          style={{'--x': d.x, '--y': d.y, '--r': `${d.r}deg`, '--s': d.s, '--k': k, zIndex: d.z} as CSSProperties}
        />
      ))}
    </span>
  );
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
      {has('lua') && rai('lua')}
      {has('bang') && rai('bang', fx.so)}
      {has('kiem') && rai('kiem', fx.so)}
      {has('thuong') && rai('thuong')}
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
