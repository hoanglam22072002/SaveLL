import {balance} from './balance';
import type {StatBlock} from '../types';

/**
 * D-40 — Nguyên Thần. Số liệu (bậc, tỉ lệ, chỉ số, kỹ năng, giá) ở `balance.nguyenThan`; ở đây chỉ chữ và ảnh.
 * Ảnh vẽ bằng Gemini trên nền đen, hiển thị bằng mix-blend-mode: screen.
 */
export type NguyenThanTierKey = (typeof balance.nguyenThan.tiers)[number]['key'];
export type NguyenThanSource = 'wheel' | 'shop' | 'achievement';
export type StatKey = keyof StatBlock;

export interface NguyenThanSkill {
  rateBonus?: number;
  vienManBonus?: number;
  failLossCut?: number;
  boltCut?: number;
  noDrop?: boolean;
}

export interface NguyenThanDef {
  id: string;
  tier: NguyenThanTierKey;
  source: NguyenThanSource;
  price?: number;
  unlockRealm?: string;
  achievement?: string;
  skill: NguyenThanSkill;
  name: string;
  chinese: string;
  lore: string;
  skillName: string;
  /** Tác dụng khi có chiến đấu (làm sau). */
  combat: string;
}

const TEXT: Record<string, {name: string; chinese: string; lore: string; skillName: string; combat: string}> = {
  'nt-thanh-moc': {name: 'Thanh Mộc Nguyên Thần', chinese: '青木元神', lore: 'Nguyên thần mang mộc khí, sinh sôi bền bỉ.', skillName: 'Mộc Linh Hộ Thể', combat: 'Hồi Khí Huyết chậm mỗi lượt.'},
  'nt-huyen-thuy': {name: 'Huyền Thủy Nguyên Thần', chinese: '玄水元神', lore: 'Tâm tĩnh như nước, soi thấu cơ duyên.', skillName: 'Thủy Kính Minh Tâm', combat: 'Lượt đầu tăng né tránh.'},
  'nt-xich-hoa': {name: 'Xích Hỏa Nguyên Thần', chinese: '赤火元神', lore: 'Lửa luyện thân, càng đốt càng vững.', skillName: 'Hỏa Luyện Kim Thân', combat: 'Đòn đánh kèm thiêu đốt nhẹ.'},
  'nt-loi-dinh-kiem-hon': {name: 'Lôi Đình Kiếm Hồn', chinese: '雷霆剑魂', lore: 'Kiếm hồn hút lôi, coi thiên kiếp như đá mài kiếm.', skillName: 'Dẫn Lôi Nhập Kiếm', combat: 'Có tỉ lệ phóng kiếm lôi đánh thêm một đòn.'},
  'nt-bang-phach-tien-hon': {name: 'Băng Phách Tiên Hồn', chinese: '冰魄仙魂', lore: 'Băng tâm bất động, đạo cơ khó tổn.', skillName: 'Băng Tâm Bất Động', combat: 'Giảm sát thương nhận vào, có tỉ lệ đóng băng.'},
  'nt-kim-bang-chien-hon': {name: 'Kim Bằng Chiến Hồn', chinese: '金鹏战魂', lore: 'Kim Bằng giương cánh, phá mây kiếp mà lên.', skillName: 'Côn Bằng Phá Kiếp', combat: 'Tốc độ hành động tăng mạnh ở lượt đầu.'},
  'nt-huyet-ma-chien-hon': {name: 'Huyết Ma Chiến Hồn', chinese: '血魔战魂', lore: 'Đốt huyết khí đổi lấy đốn ngộ, ma mà không loạn.', skillName: 'Huyết Tế Thăng Hoa', combat: 'Khí Huyết càng thấp, Lực Lượng càng cao.'},
  'nt-thai-at-kim-tien': {name: 'Thái Ất Kim Tiên', chinese: '太乙金仙', lore: 'Kim tiên hộ đạo, thiên kiếp cũng phải nể ba phần.', skillName: 'Kim Tiên Hộ Đạo', combat: 'Mở đầu trận có khiên kim quang.'},
  'nt-tu-vi-de-tinh': {name: 'Tử Vi Đế Tinh', chinese: '紫微帝星', lore: 'Đế tinh chiếu mệnh, vận khí hội tụ.', skillName: 'Đế Tinh Chiếu Mệnh', combat: 'Tăng Chí Mạng cho cả trận.'},
  'nt-thai-so-dao-thai': {name: 'Thái Sơ Đạo Thai', chinese: '太初道胎', lore: 'Đạo thai từ thuở hồng hoang, đạo cơ bất diệt.', skillName: 'Đạo Thai Bất Diệt', combat: 'Một lần mỗi trận: gục thì hồi lại một nửa Khí Huyết.'},
  'nt-hon-don-ban-co': {name: 'Hỗn Độn Bàn Cổ', chinese: '混沌盘古', lore: 'Khai thiên tích địa, vạn kiếp không diệt.', skillName: 'Khai Thiên Tích Địa', combat: 'Đòn cuối mỗi trận chém xuyên mọi Phòng Thủ.'},
};

export const NGUYEN_THAN: readonly NguyenThanDef[] = (balance.nguyenThan.roster as unknown as Omit<NguyenThanDef, keyof (typeof TEXT)[string]>[]).map(
  (r) => ({...r, ...TEXT[r.id]}),
);

export const NT_TIERS = balance.nguyenThan.tiers;

export function nguyenThanDef(id: string | null | undefined): NguyenThanDef | undefined {
  return id ? NGUYEN_THAN.find((n) => n.id === id) : undefined;
}

export function tierInfo(key: NguyenThanTierKey) {
  return NT_TIERS.find((t) => t.key === key)!;
}

export function tierIndex(key: NguyenThanTierKey): number {
  return NT_TIERS.findIndex((t) => t.key === key);
}

export function nguyenThanImage(id: string): string {
  return `/assets/ngoai-hinh/nguyen-than/${id}.webp`;
}

/** Mô tả kỹ năng thành chữ (dùng ở thẻ, vòng quay, Hồ sơ). */
export function skillLines(s: NguyenThanSkill): string[] {
  const out: string[] = [];
  const pct = (x: number) => `${Math.round(x * 100)}%`;
  if (s.rateBonus) out.push(`Tỉ lệ độ kiếp +${pct(s.rateBonus)}`);
  if (s.vienManBonus) out.push(`Cơ duyên Viên Mãn +${pct(s.vienManBonus)}`);
  if (s.failLossCut) out.push(`Độ kiếp bại mất ít hơn ${pct(s.failLossCut)} tu vi`);
  if (s.boltCut) out.push(`Lôi kiếp bớt ${s.boltCut} đạo`);
  if (s.noDrop) out.push('Đạo cơ tổn hại không rớt cảnh giới');
  return out;
}
