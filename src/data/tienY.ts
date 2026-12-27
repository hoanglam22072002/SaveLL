import {balance} from '../config/balance';
import {OUTFIT_OF_ITEM} from '../config/baoCac';
import {fxOf, outfitAvailable, type Gender, type OutfitFx} from '../config/ngoaiHinh';
import type {AppSnapshot} from './repository';

/**
 * D-57/57b — "Tiên y": ngoại trang có hiệu ứng (khí, hào quang). Chia 3 nguồn, mỗi bộ chỉ một nguồn:
 * - quay: chỉ ra từ Bảo Hạp Pháp Bảo (balance.phapBao.tienYPool, cơ duyên tienYRate mỗi hộp) — không bán;
 * - thanh-tuu: chỉ nhận khi đạt thành tựu khó (achievements[].outfit) — không bán;
 * - ban: bán ở Tàng Bảo Các (giá ×100), không quay ra.
 * Chỉ để ngắm, không đổi tu vi (INV-02, INV-10). Random crypto, lưu trước khi hiện (INV-03/04).
 */
type AchOutfit = {id: string; outfit?: string};
const ACH = balance.achievements as unknown as readonly AchOutfit[];
const POOL = balance.phapBao.tienYPool as readonly string[];

/** Mã catalog (`ngoai-trang-*`) của mọi bộ có hiệu ứng. */
export function tienYItems(): string[] {
  return Object.keys(OUTFIT_OF_ITEM).filter((k) => Boolean(fxOf(OUTFIT_OF_ITEM[k], 'nam') ?? fxOf(OUTFIT_OF_ITEM[k], 'nu')));
}

export function isTienY(itemId: string): boolean {
  return tienYItems().includes(itemId);
}

/** Thành tựu nào tặng bộ này. */
export function achievementOfOutfit(itemId: string): string | undefined {
  return ACH.find((a) => a.outfit === itemId)?.id;
}

/** Nguồn nhận của một bộ tiên y. */
export function nguonTienY(itemId: string): 'quay' | 'thanh-tuu' | 'ban' {
  if (POOL.includes(itemId)) return 'quay';
  if (achievementOfOutfit(itemId)) return 'thanh-tuu';
  return 'ban';
}

/** Bộ chỉ nhận bằng quay hoặc thành tựu thì không bán ở Tàng Bảo Các. */
export function khongBan(itemId: string): boolean {
  return nguonTienY(itemId) !== 'ban';
}

/** Phẩm cấp hiệu ứng của một bộ (để hiện nhãn, chọn trọng số cơ duyên). */
export function tienYPham(itemId: string, gender: Gender): OutfitFx['pham'] | undefined {
  const o = OUTFIT_OF_ITEM[itemId];
  return o ? fxOf(o, gender)?.pham : undefined;
}

/**
 * Mở n Bảo Hạp: mỗi hộp gieo một lần với tỉ lệ tienYRate; trúng thì chọn một bộ trong tienYPool CHƯA có, mặc được với giới tính
 * nhân vật, theo trọng số phẩm. Mỗi lần mở tối đa 1 bộ. Không trúng hoặc đã có đủ → null.
 */
export function rollTienY(n: number, owned: ReadonlySet<string>, gender: Gender, rand: () => number): string | null {
  const rate = balance.phapBao.tienYRate;
  let trung = false;
  for (let i = 0; i < n; i += 1) {
    if (rand() < rate) {
      trung = true;
      break;
    }
  }
  if (!trung) return null;
  const pool = POOL.filter((id) => OUTFIT_OF_ITEM[id] && !owned.has(id) && outfitAvailable(OUTFIT_OF_ITEM[id], gender));
  if (!pool.length) return null;
  const w = pool.map((id) => balance.phapBao.tienYWeights[tienYPham(id, gender) ?? 'linh']);
  let r = rand() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i += 1) {
    r -= w[i];
    if (r < 0) return pool[i];
  }
  return pool[pool.length - 1];
}

/** Ngoại trang thưởng của thành tựu đã nhận mà túi chưa có (cấp khi nhận thưởng / khi tải dữ liệu, một lần). */
export function missingAchievementOutfits(s: Pick<AppSnapshot, 'claimedAchievements' | 'inventory'>): {achievement: string; itemId: string}[] {
  const claimed = new Set((s.claimedAchievements ?? []).map((c) => c.id));
  const owned = new Set(s.inventory.filter((i) => i.itemType === 'outfit').map((i) => i.itemId));
  return ACH.filter((a) => a.outfit && claimed.has(a.id) && !owned.has(a.outfit)).map((a) => ({achievement: a.id, itemId: a.outfit!}));
}
