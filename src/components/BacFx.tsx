import type {CSSProperties} from 'react';

/**
 * D-46 — hiệu ứng theo bậc, 5 tầng, dùng chung cho Nguyên Thần và Pháp bảo (bậc càng cao càng nhiều lớp):
 * 1 (Thường / Phàm): viền tĩnh màu bậc.
 * 2 (Hiếm / Linh): viền sáng + quầng trong + vệt sáng quét chéo.
 * 3 (Sử Thi / Huyền): thêm viền xoay (conic) + quầng ngoài.
 * 4 (Thần Thoại / Địa): thêm tia sáng xoay sau vật phẩm + hạt linh quang bay lên + nhịp sáng.
 * 5 (Độc Nhất / Thiên): viền vàng trắng xoay nhanh, tia sáng hai lớp, nhiều hạt hơn.
 * Tắt chuyển động khi máy bật "giảm chuyển động".
 */
export type BacRung = 1 | 2 | 3 | 4 | 5;

export function toRung(index: number): BacRung {
  return Math.min(5, Math.max(1, index + 1)) as BacRung;
}

/** Class + biến CSS cho khung có viền theo bậc. `nen` là màu nền bên trong viền. */
export function bacFrame(rung: BacRung, color: string, nen = '#0E1017'): {className: string; style: CSSProperties} {
  return {className: `bac bac-r${rung}`, style: {['--bac' as string]: color, ['--bac-nen' as string]: nen}};
}

const HAT = [
  {l: 16, d: 0, s: 1},
  {l: 64, d: 0.6, s: 1.15},
  {l: 40, d: 1.3, s: 0.8},
  {l: 84, d: 1.9, s: 0.95},
  {l: 28, d: 2.4, s: 0.7},
  {l: 54, d: 2.9, s: 1},
];

/** Lớp nằm SAU ảnh vật phẩm (quầng, tia sáng). Ảnh phải có `relative z-[1]`. */
export function BacSau({rung}: {rung: BacRung}) {
  if (rung < 2) return null;
  return (
    <>
      <span aria-hidden="true" className="bac-hao-mo" />
      {rung >= 4 && <span aria-hidden="true" className={`bac-tia-sang ${rung === 5 ? 'bac-tia-sang-5' : ''}`} />}
    </>
  );
}

/** Lớp nằm TRƯỚC ảnh (vệt quét, hạt linh quang). `hat=false` cho ô quá nhỏ. */
export function BacTruoc({rung, hat = true, quet = true}: {rung: BacRung; hat?: boolean; quet?: boolean}) {
  if (rung < 2) return null;
  return (
    <>
      {quet && <span aria-hidden="true" className="bac-quet" />}
      {rung >= 4 &&
        hat &&
        HAT.slice(0, rung === 5 ? 6 : 4).map((h, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="bac-hat"
            style={{left: `${h.l}%`, animationDelay: `${h.d}s`, ['--s' as string]: String(h.s)}}
          />
        ))}
    </>
  );
}

/** Bùng sáng khi vừa nhận vật phẩm (màn kết quả): tầng 3 vòng nổ, tầng 4+ thêm chớp màu, tầng 5 thêm tia sáng lớn. */
export function BacBung({rung}: {rung: BacRung}) {
  if (rung < 3) return null;
  return (
    <>
      {rung >= 5 && <span aria-hidden="true" className="bac-tia-sang bac-tia-sang-5 bac-bung-tia" />}
      <span aria-hidden="true" className="bac-no" />
      {rung >= 4 && <span aria-hidden="true" className="bac-no bac-no-2" />}
    </>
  );
}
