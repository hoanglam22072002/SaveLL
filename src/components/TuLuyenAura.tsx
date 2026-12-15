import type {CSSProperties} from 'react';
import {QI_CLASSES, QI_GRADES, type QiClass, type QiGrade} from '../config/linhCan';

/**
 * D-27 — Hiệu ứng tu luyện quanh nhân vật ngồi thiền ở Động phủ, khác nhau theo Phẩm Cấp tư chất, càng cao càng đẹp:
 *  Hoàng: quầng khí mờ + vài hạt linh khí bay lên.
 *  Huyền: + vòng linh quang xoay quanh người.
 *  Địa:   + trận pháp sáng dưới đất + vòng thứ hai xoay ngược + nhiều hạt hơn.
 *  Thiên: + vòng phù văn bát quái xoay dưới chân + cột sáng sau lưng.
 *  Thần:  + vầng hào quang thất sắc sau đầu, tia sáng toả tròn, sao lấp lánh, hạt bảy màu.
 * Phẩm Chất (Hạ → Cực) làm hiệu ứng đậm dần (biến --tc-i). Màu theo Phẩm Cấp (--aura, đặt ở lớp ngoài).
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
const RUNE = '乾坤震巽坎離艮兌';
const RAINBOW = ['#ff6b6b', '#ffb84d', '#ffe66b', '#7dff8a', '#6bd5ff', '#8a7dff', '#f07dff'];

export function TuLuyenAura({qiClass, qiGrade}: {qiClass: QiClass; qiGrade: QiGrade}) {
  const lv = QI_CLASSES.indexOf(qiClass); // 0 Hoàng … 4 Thần
  const g = QI_GRADES.indexOf(qiGrade); // 0 Hạ … 3 Cực
  const style = {'--tc-i': String(0.7 + g * 0.12)} as CSSProperties;
  const hat = HAT.slice(0, [4, 6, 8, 10, 12][lv]);
  return (
    <div aria-hidden="true" className={`tc-fx tc-fx-${lv}`} style={style}>
      {lv >= 3 && <span className="tc-cot-sang" />}
      {lv >= 4 && (
        <>
          <span className="tc-tia" />
          <span className="tc-hao-quang" />
        </>
      )}
      <span className="dp-aura" />
      {lv >= 2 && (
        <span className="tc-tran">
          <span className="tc-tran-xoay" />
        </span>
      )}
      {lv >= 3 && (
        <span className="tc-bat-quai">
          <svg viewBox="0 0 200 200" className="tc-bat-quai-xoay">
            <circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.75" />
            <circle cx="100" cy="100" r="74" fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="6 5" opacity="0.7" />
            <circle cx="100" cy="100" r="40" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
            {RUNE.split('').map((ch, i) => {
              const a = (i / 8) * Math.PI * 2;
              return (
                <text
                  key={ch}
                  x={100 + Math.sin(a) * 83}
                  y={100 - Math.cos(a) * 83 + 5}
                  textAnchor="middle"
                  fontSize="15"
                  fill="currentColor"
                  transform={`rotate(${(i / 8) * 360} ${100 + Math.sin(a) * 83} ${100 - Math.cos(a) * 83})`}
                >
                  {ch}
                </text>
              );
            })}
          </svg>
        </span>
      )}
      {lv >= 1 && <span className="dp-aura-ring" />}
      {lv >= 2 && <span className="tc-vong-nguoc" />}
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
