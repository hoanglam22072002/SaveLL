import {balance} from './balance';
import {ACHIEVEMENT_TEXT} from './thanhTuu';

/** D-36 — Danh hiệu: mỗi thành tựu đã nhận cho 1 danh hiệu; người chơi tự chọn 1 danh hiệu đang dùng. */
export type TitleRarity = (typeof balance.title.rarityByMerit)[number]['key'];

export const TITLE_RARITIES = balance.title.rarityByMerit;

export function titleRarity(achievementId: string): TitleRarity {
  const ex = extraTitle(achievementId);
  if (ex) return ex.rarity;
  const def = balance.achievements.find((a) => a.id === achievementId);
  const merit = def ? def.merit : 0;
  return (TITLE_RARITIES.find((r) => merit <= r.maxMerit) ?? TITLE_RARITIES[TITLE_RARITIES.length - 1]).key;
}

export function titleRarityName(r: TitleRarity): string {
  return TITLE_RARITIES.find((x) => x.key === r)?.name ?? '';
}

export function titleText(achievementId: string): {title: string; chinese: string} | null {
  const ex = extraTitle(achievementId);
  if (ex) return {title: ex.title, chinese: ex.chinese};
  const t = ACHIEVEMENT_TEXT[achievementId];
  return t ? {title: t.title, chinese: t.chinese} : null;
}

// ---------- D-60: danh hiệu ngoài thành tựu ----------
export type TitleGroup = 'canh-gioi' | 'chuoi' | 'cong-phap';
export interface ExtraTitle {
  id: string;
  title: string;
  chinese: string;
  rarity: TitleRarity;
  group: TitleGroup;
  hint: string;
  realm?: string;
  streak?: number;
  cp?: 'vien-man' | 'ngo-dao' | 'than' | 'than-vien-man';
}
export const TITLE_GROUP_NAME: Record<TitleGroup, string> = {
  'canh-gioi': 'Theo cảnh giới',
  chuoi: 'Theo chuỗi tu hành',
  'cong-phap': 'Theo Công pháp',
};
export const EXTRA_TITLES: ExtraTitle[] = [
  {id: 'dh-luyen-khi', title: 'Dẫn Khí Nhập Thể', chinese: '引气入体', rarity: 'pham', group: 'canh-gioi', realm: 'luyen-khi', hint: 'Đạt Luyện Khí'},
  {id: 'dh-truc-co', title: 'Trúc Cơ Đạo Đồ', chinese: '筑基道徒', rarity: 'pham', group: 'canh-gioi', realm: 'truc-co', hint: 'Đạt Trúc Cơ'},
  {id: 'dh-ket-dan', title: 'Kim Đan Chân Nhân', chinese: '金丹真人', rarity: 'linh', group: 'canh-gioi', realm: 'ket-dan', hint: 'Đạt Kết Đan'},
  {id: 'dh-nguyen-anh', title: 'Nguyên Anh Lão Tổ', chinese: '元婴老祖', rarity: 'linh', group: 'canh-gioi', realm: 'nguyen-anh', hint: 'Đạt Nguyên Anh'},
  {id: 'dh-hoa-than', title: 'Hóa Thần Tôn Giả', chinese: '化神尊者', rarity: 'huyen', group: 'canh-gioi', realm: 'hoa-than', hint: 'Đạt Hóa Thần'},
  {id: 'dh-luyen-hu', title: 'Luyện Hư Đại Năng', chinese: '炼虚大能', rarity: 'huyen', group: 'canh-gioi', realm: 'luyen-hu', hint: 'Đạt Luyện Hư'},
  {id: 'dh-hop-the', title: 'Hợp Thể Thánh Tôn', chinese: '合体圣尊', rarity: 'dia', group: 'canh-gioi', realm: 'hop-the', hint: 'Đạt Hợp Thể'},
  {id: 'dh-dai-thua', title: 'Đại Thừa Tiên Tôn', chinese: '大乘仙尊', rarity: 'dia', group: 'canh-gioi', realm: 'dai-thua', hint: 'Đạt Đại Thừa'},
  {id: 'dh-do-kiep', title: 'Độ Kiếp Thiên Quân', chinese: '渡劫天君', rarity: 'thien', group: 'canh-gioi', realm: 'do-kiep', hint: 'Đạt Độ Kiếp'},
  {id: 'dh-chuoi-7', title: 'Tâm Hỏa Sơ Nhiên', chinese: '心火初燃', rarity: 'pham', group: 'chuoi', streak: 7, hint: 'Chuỗi tu hành 7 ngày'},
  {id: 'dh-chuoi-21', title: 'Đạo Tâm Kiên Định', chinese: '道心坚定', rarity: 'linh', group: 'chuoi', streak: 21, hint: 'Chuỗi tu hành 21 ngày'},
  {id: 'dh-chuoi-66', title: 'Thói Quen Thành Đạo', chinese: '习惯成道', rarity: 'huyen', group: 'chuoi', streak: 66, hint: 'Chuỗi tu hành 66 ngày'},
  {id: 'dh-chuoi-100', title: 'Bách Nhật Bất Đoạn', chinese: '百日不断', rarity: 'dia', group: 'chuoi', streak: 100, hint: 'Chuỗi tu hành 100 ngày'},
  {id: 'dh-chuoi-365', title: 'Nhất Niên Như Nhất', chinese: '一年如一', rarity: 'thien', group: 'chuoi', streak: 365, hint: 'Chuỗi tu hành 365 ngày'},
  {id: 'dh-chuoi-1000', title: 'Thiên Thu Bất Diệt', chinese: '千秋不灭', rarity: 'than', group: 'chuoi', streak: 1000, hint: 'Chuỗi tu hành 1.000 ngày'},
  {id: 'dh-cp-vien-man', title: 'Công Pháp Viên Mãn', chinese: '功法圆满', rarity: 'huyen', group: 'cong-phap', cp: 'vien-man', hint: 'Một cuốn công pháp tới Viên Mãn'},
  {id: 'dh-cp-ngo-dao', title: 'Ngộ Đạo Giả', chinese: '悟道者', rarity: 'dia', group: 'cong-phap', cp: 'ngo-dao', hint: 'Ngộ đạo thành công lần đầu'},
  {id: 'dh-cp-than', title: 'Thần Cấp Truyền Nhân', chinese: '神级传人', rarity: 'thien', group: 'cong-phap', cp: 'than', hint: 'Có một cuốn công pháp Thần cấp'},
  {id: 'dh-cp-than-vien-man', title: 'Thần Công Đại Thành', chinese: '神功大成', rarity: 'than', group: 'cong-phap', cp: 'than-vien-man', hint: 'Luyện một cuốn Thần cấp tới Viên Mãn'},
];
export function extraTitle(id: string): ExtraTitle | undefined {
  return EXTRA_TITLES.find((t) => t.id === id);
}
