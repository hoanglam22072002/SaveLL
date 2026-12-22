import type {CSSProperties} from 'react';
import {QI_CLASSES, QI_GRADES, type QiClass, type QiGrade} from '../config/linhCan';

/**
 * Hiệu ứng tu luyện quanh nhân vật ngồi thiền ở Động phủ, theo Phẩm Cấp tư chất (càng cao càng đẹp).
 * D-32: dùng ảnh vẽ bằng Gemini (`/assets/ngoai-hinh/tu-chat/`) thay cho lớp vẽ bằng CSS của D-27:
 *  - khí tràng sau lưng: Hoàng sương vàng · Huyền lốc tím + vòng phù văn · Địa trận ngọc + đá bay ·
 *    Thiên cột sáng + bát quái + sấm · Thần hào quang thất sắc, kim long kim phượng, đài sen;
 *  - pháp ấn xoay dưới chân (ép dẹt theo phối cảnh).
 * Giữ hạt linh khí bay lên (bảy màu ở bậc Thần) và sao lấp lánh ở bậc Thần.
 * Phẩm Chất (Hạ → Cực) làm hiệu ứng đậm dần (biến --tc-i). Màu hạt theo Phẩm Cấp (--aura, đặt ở lớp ngoài).
 */
const HAT = [
  {x: 10, y: 34, d: 0, t: 3.2},
  {x: 86, y: 30, d: 0.6, t: 3.6},
  {x: 30, y: 8, d: 1.2, t: 3.4},
  {x: 68, y: 12, d: 1.8, t: 3.9},
  {x: 50, y: 0, d: 0.3, t: 3.1},
  {x: 18, y: 60, d: 2.2, t: 4.1},
  {x: 80, y: 64, d: 1.5, t: 3.7},
  {x: 40, y: 40, d: 2.7, t: 3.5},
  {x: 60, y: 46, d: 0.9, t: 4.0},
  {x: 5, y: 90, d: 3.0, t: 3.8},
  {x: 94, y: 94, d: 2.4, t: 3.3},
  {x: 46, y: 80, d: 1.9, t: 4.2},
];
const SAO = [
  {x: -18, y: 18, d: 0},
  {x: 108, y: 10, d: 0.6},
  {x: 112, y: 58, d: 1.2},
  {x: -22, y: 64, d: 1.8},
  {x: 50, y: -12, d: 0.9},
];
const RAINBOW = ['#ff6b6b', '#ffb84d', '#ffe66b', '#7dff8a', '#6bd5ff', '#8a7dff', '#f07dff'];

const TIER_KEYS = ['hoang', 'huyen', 'dia', 'thien', 'than'] as const;
const FX = '/assets/ngoai-hinh/tu-chat';

export function TuLuyenAura({qiClass, qiGrade, gon = false}: {qiClass: QiClass; qiGrade: QiGrade; gon?: boolean}) {
  const lv = Math.max(0, QI_CLASSES.indexOf(qiClass)); // 0 Hoàng … 4 Thần
  const g = Math.max(0, QI_GRADES.indexOf(qiGrade)); // 0 Hạ … 3 Cực
  // Phẩm Chất tăng dần từng bậc nhỏ: Hạ nhỏ và nhạt nhất; Trung chuẩn; Thượng thêm vòng pháp ấn thứ hai xoay ngược;
  // Cực thêm quầng sáng nhịp thở. Kèm cỡ, độ sáng, tốc độ xoay tăng dần (--tc-s, --tc-b, --tc-v).
  const style = {
    '--tc-i': String(0.7 + g * 0.1),
    '--tc-s': String(0.9 + g * 0.05),
    '--tc-b': String(0.92 + g * 0.08),
    '--tc-v': `${30 - g * 5}s`,
  } as CSSProperties;
  const hat = HAT.slice(0, [4, 6, 8, 10, 12][lv]);
  const tier = TIER_KEYS[lv];
  return (
    <div aria-hidden="true" className={`tc-fx tc-fx-${lv}${gon ? ' tc-fx-gon' : ''}`} style={style}>
      {g >= 3 && <span className="tc-cuc-quang" />}
      {g >= 2 && <img src={`${FX}/phap-an-${tier}.webp`} alt="" className="tc-phap-an tc-phap-an-2" />}
      <img src={`${FX}/phap-an-${tier}.webp`} alt="" className="tc-phap-an" />
      <img src={`${FX}/khi-trang-${tier}.webp`} alt="" className="tc-khi-trang" />
      {hat.map((k, i) => (
        <span
          key={i}
          className="dp-khi"
          style={{
            left: `${k.x}%`,
            bottom: `${k.y}px`,
            animationDelay: `${k.d}s`,
            animationDuration: `${k.t}s`,
            ...(lv >= 4 ? {['--aura' as string]: RAINBOW[i % RAINBOW.length]} : {}),
          }}
        />
      ))}
      {lv >= 4 &&
        SAO.map((p, i) => (
          <span key={`s${i}`} className="dp-sao" style={{left: `${p.x}%`, top: `${p.y}%`, animationDelay: `${p.d}s`}}>
            ✦
          </span>
        ))}
    </div>
  );
}
