import {titleRarity, titleText} from '../config/danhHieu';

/** Ký hiệu hai bên theo độ hiếm (Phàm không có). */
const ORN: Record<string, string> = {pham: '', linh: '·', huyen: '✧', dia: '✦', thien: '❖'};

interface DanhHieuBadgeProps {
  id: string;
  size?: 'sm' | 'md' | 'lg';
  /** Danh hiệu chưa khai phá: hiện mờ, xám. */
  locked?: boolean;
  className?: string;
}

/** D-36 — Huy hiệu danh hiệu, mỗi độ hiếm một kiểu (CSS `.dh-*` trong index.css). */
export function DanhHieuBadge({id, size = 'md', locked = false, className = ''}: DanhHieuBadgeProps) {
  const t = titleText(id);
  if (!t) return null;
  const r = titleRarity(id);
  const orn = ORN[r];
  return (
    <span className={`dh dh-${r} dh-${size} ${locked ? 'dh-locked' : ''} ${className}`} title={t.chinese}>
      {orn && <span className="dh-orn" aria-hidden="true">{orn}</span>}
      <span className="dh-text">{t.title}</span>
      {orn && <span className="dh-orn" aria-hidden="true">{orn}</span>}
    </span>
  );
}
