import {titleRarity, titleText} from '../config/danhHieu';


interface DanhHieuBadgeProps {
  id: string;
  size?: 'sm' | 'md' | 'lg';
  /** Danh hiệu chưa khai phá: hiện mờ, xám. */
  locked?: boolean;
  className?: string;
}

/** D-36/D-67 — Huy hiệu danh hiệu: tấm biển vẽ theo độ hiếm Phàm → Thần (CSS `.dh-*` trong index.css, ảnh `danh-hieu/dh-<bậc>.webp`). */
export function DanhHieuBadge({id, size = 'md', locked = false, className = ''}: DanhHieuBadgeProps) {
  const t = titleText(id);
  if (!t) return null;
  const r = titleRarity(id);
  return (
    <span className={`dh dh-${r} dh-${size} ${locked ? 'dh-locked' : ''} ${className}`} title={t.chinese}>
      <span className="dh-text">{t.title}</span>
    </span>
  );
}
