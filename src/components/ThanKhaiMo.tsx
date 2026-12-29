import {useEffect, useRef, useState, type ReactNode} from 'react';
import {createPortal} from 'react-dom';

/**
 * D-62 — Màn khai mở đồ bậc cao. Ảnh hiệu ứng vẽ bằng Gemini (`public/assets/ngoai-hinh/than-pham/`).
 * - bac 'thien' (Thiên phẩm): cột sáng vàng giáng xuống, chớp trắng, pháp trận vàng xoay, tia sáng vàng, chữ vàng.
 * - bac 'than' (Thần phẩm, cao nhất): màn rung, cột sáng thất sắc đổi màu, chớp cầu vồng, sóng xung kích,
 *   tinh vân Hỗn Độn xoay + song long cầu vồng xoay ngược, bụi sao bảy màu, chữ cầu vồng.
 * Hiện đè lên màn kết quả; chạm để tiếp tục (sau ~1,5 giây) hoặc tự đóng sau 6,5 giây.
 * Máy bật "giảm chuyển động" thì bỏ chuyển động, chỉ hiện khung tĩnh.
 */
const BASE = '/assets/ngoai-hinh/than-pham';
const SAO = Array.from({length: 16}, (_, i) => ({x: 6 + ((i * 53) % 88), d: (i * 0.37) % 2.4, s: 3 + (i % 3) * 2}));
const MAU_THAN = ['#ff6b6b', '#ffb347', '#ffe66d', '#7bed9f', '#70d6ff', '#a29bfe', '#f78fb3'];

export type KhaiMoBac = 'thien' | 'than';

export interface ThanKhaiMoProps {
  /** Thiên phẩm hay Thần phẩm. */
  bac: KhaiMoBac;
  /** Hình vật phẩm (ảnh hoặc ô có sẵn). */
  visual: ReactNode;
  name: string;
  /** Dòng nhỏ dưới tên, vd "Trang bị · Thần Cấp Cực Phẩm". */
  label: string;
  /** Số món cùng bậc khác mở cùng lượt. */
  more?: number;
  onDone: () => void;
}

/** Giữ màn khai mở hiện một lần cho mỗi lượt mở: `key` đổi (lượt mở mới) thì hiện lại; null thì không hiện. */
export function useKhaiMo(key: unknown) {
  const [seen, setSeen] = useState<unknown>(null);
  return {show: key != null && seen !== key, dismiss: () => setSeen(key)};
}

export function ThanKhaiMo({bac, visual, name, label, more = 0, onDone}: ThanKhaiMoProps) {
  const [canClose, setCanClose] = useState(false);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const a = setTimeout(() => setCanClose(true), 1500);
    const b = setTimeout(() => done.current(), 6500);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, []);
  const than = bac === 'than';
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Khai mở ${than ? 'thần' : 'thiên'} phẩm: ${name}`}
      className={`tp-man ${than ? 'tp-than' : 'tp-thien'} fixed inset-0 z-[130] flex items-center justify-center overflow-hidden bg-black/90`}
      onClick={() => canClose && done.current()}
    >
      <img src={`${BASE}/cot-sang.webp`} alt="" aria-hidden="true" className="tp-cot" />
      <span aria-hidden="true" className="tp-chop" />
      {than && (
        <>
          <span aria-hidden="true" className="tp-song" />
          <span aria-hidden="true" className="tp-song tp-song2" />
        </>
      )}
      <div className="tp-rung relative flex flex-col items-center">
        <div className="relative flex h-[300px] w-[300px] items-center justify-center">
          {than ? (
            <>
              <img src={`${BASE}/hon-don.webp`} alt="" aria-hidden="true" className="tp-tran tp-hondon" />
              <img src={`${BASE}/song-long.webp`} alt="" aria-hidden="true" className="tp-tia tp-long" />
            </>
          ) : (
            <>
              <img src={`${BASE}/tia-sang.webp`} alt="" aria-hidden="true" className="tp-tia" />
              <img src={`${BASE}/phap-tran.webp`} alt="" aria-hidden="true" className="tp-tran" />
            </>
          )}
          {SAO.map((p, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="tp-sao"
              style={{
                left: `${p.x}%`,
                animationDelay: `${1 + p.d}s`,
                width: p.s,
                height: p.s,
                ...(than ? {background: MAU_THAN[i % 7], boxShadow: `0 0 10px 3px ${MAU_THAN[i % 7]}`} : null),
              }}
            />
          ))}
          <div className="tp-vat relative z-[2]">{visual}</div>
        </div>
        <div className="tp-chu mt-2 space-y-1 px-6 text-center">
          <div className="tp-tieude font-display text-sm font-bold tracking-[0.2em]">{than ? '✦ THẦN PHẨM GIÁNG THẾ ✦' : '✦ THIÊN PHẨM HIỆN THẾ ✦'}</div>
          <div className="tp-ten font-display text-2xl font-bold">{name}</div>
          <div className="tp-nhan text-xs font-semibold">{label}</div>
          {more > 0 && <div className="tp-nhan text-[11px] opacity-80">và {more} món {than ? 'thần' : 'thiên'} phẩm khác</div>}
          <div className={`pt-3 text-[11px] text-[#F3EEE3]/60 transition-opacity ${canClose ? 'opacity-100' : 'opacity-0'}`}>Chạm để tiếp tục</div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
