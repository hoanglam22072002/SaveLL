import {balance} from './balance';
import {ACHIEVEMENT_TEXT} from './thanhTuu';

/** D-36 — Danh hiệu: mỗi thành tựu đã nhận cho 1 danh hiệu; người chơi tự chọn 1 danh hiệu đang dùng. */
export type TitleRarity = (typeof balance.title.rarityByMerit)[number]['key'];

export const TITLE_RARITIES = balance.title.rarityByMerit;

export function titleRarity(achievementId: string): TitleRarity {
  const def = balance.achievements.find((a) => a.id === achievementId);
  const merit = def ? def.merit : 0;
  return (TITLE_RARITIES.find((r) => merit <= r.maxMerit) ?? TITLE_RARITIES[TITLE_RARITIES.length - 1]).key;
}

export function titleRarityName(r: TitleRarity): string {
  return TITLE_RARITIES.find((x) => x.key === r)?.name ?? '';
}

export function titleText(achievementId: string): {title: string; chinese: string} | null {
  const t = ACHIEVEMENT_TEXT[achievementId];
  return t ? {title: t.title, chinese: t.chinese} : null;
}
