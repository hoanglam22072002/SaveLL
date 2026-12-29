import {EXTRA_TITLES, type ExtraTitle} from '../config/danhHieu';
import {balance} from '../config/balance';
import {activeBooks, stageOf, tuHanhStats, type CongPhap} from './congPhap';

/**
 * D-60 — Danh hiệu ngoài thành tựu: theo đại cảnh giới, chuỗi tu hành, Công pháp.
 * Đạt hay chưa tính lại từ dữ liệu (cảnh giới hiện tại, chuỗi tu hành dài nhất, các cuốn công pháp) nên tự "cấp bù"
 * cho người đã đạt từ trước. Danh hiệu đang dùng lưu ở dòng ẩn `danh-hieu-<id>` (equipped). Chỉ để thể hiện.
 */
export const DANH_HIEU_PREFIX = 'danh-hieu-';

export function isExtraTitle(id: string): boolean {
  return id.startsWith('dh-');
}

interface TitleCtx {
  character: {realmKey: string};
  congPhap?: CongPhap[];
}

export interface ExtraTitleView {
  def: ExtraTitle;
  earned: boolean;
  /** Tiến độ để hiện khi chưa đạt, vd "đang 3/7 ngày". */
  progress: string | null;
}

export function extraTitleViews(s: TitleCtx, today: string): ExtraTitleView[] {
  const realmIdx = Math.max(0, balance.realms.findIndex((r) => r.key === s.character.realmKey));
  const books = s.congPhap ?? [];
  const best = tuHanhStats(activeBooks(books), today).best;
  const habits = books.map((b) => b.thoiQuen).filter((h): h is NonNullable<typeof h> => Boolean(h));
  const vienMan = habits.some((h) => stageOf(h).key === 'vien-man' || h.ngoDao !== null);
  const ngoDao = habits.some((h) => h.ngoDao?.ok) || books.some((b) => b.nguon === 'ngo-dao');
  const than = books.some((b) => b.cap === 'than');
  const thanVienMan = books.some((b) => b.cap === 'than' && b.thoiQuen && stageOf(b.thoiQuen).key === 'vien-man');
  return EXTRA_TITLES.map((def) => {
    if (def.realm) {
      const need = balance.realms.findIndex((r) => r.key === def.realm);
      return {def, earned: realmIdx >= need, progress: null};
    }
    if (def.streak) return {def, earned: best >= def.streak, progress: best < def.streak ? `kỷ lục ${best}/${def.streak} ngày` : null};
    const earned = def.cp === 'vien-man' ? vienMan : def.cp === 'ngo-dao' ? ngoDao : def.cp === 'than' ? than : def.cp === 'than-vien-man' ? thanVienMan : false;
    return {def, earned, progress: null};
  });
}

export function earnedExtraTitleIds(s: TitleCtx, today: string): string[] {
  return extraTitleViews(s, today)
    .filter((v) => v.earned)
    .map((v) => v.def.id);
}
