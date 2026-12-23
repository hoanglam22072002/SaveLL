import {balance} from '../config/balance';
import {cryptoRandom} from '../config/linhCan';
import {NGUYEN_THAN, nguyenThanDef, NT_TIERS, type NguyenThanDef, type NguyenThanSkill, type StatKey} from '../config/nguyenThan';
import type {AppSnapshot} from './repository';

/** D-40 — dòng inventory lưu Nguyên Thần: `nguyen-than-<id>` (item_type 'souvenir', ẩn khỏi Túi đồ). */
export const NGUYEN_THAN_PREFIX = 'nguyen-than-';
export const STAT_KEYS_ALL: StatKey[] = ['khiHuyet', 'lucLuong', 'phongThu', 'tocDo', 'chiMang'];

export interface NguyenThanOwned {
  id: string;
  source: 'wheel' | 'shop' | 'achievement';
  /** % cộng thêm vào chỉ số gốc, vd {lucLuong: 0.084}. */
  rolls: Partial<Record<StatKey, number>>;
  equipped: boolean;
  obtainedAt: string;
}

export interface NguyenThanMeta {
  nguyenThan: {id: string; source: NguyenThanOwned['source']; rolls: NguyenThanOwned['rolls']};
}

const realmIdx = (key: string) => balance.realms.findIndex((r) => r.key === key);

export function ownedNguyenThan(s: Pick<AppSnapshot, 'nguyenThan'>): NguyenThanOwned[] {
  return s.nguyenThan ?? [];
}

export function equippedNguyenThan(s: Pick<AppSnapshot, 'nguyenThan'>): NguyenThanOwned | undefined {
  return ownedNguyenThan(s).find((n) => n.equipped);
}

/** Kỹ năng đang có tác dụng (của Nguyên Thần đang dùng). */
export function activeSkill(s: Pick<AppSnapshot, 'nguyenThan'>): NguyenThanSkill {
  return nguyenThanDef(equippedNguyenThan(s)?.id)?.skill ?? {};
}

export function nguyenThanUnlocked(s: Pick<AppSnapshot, 'character'>): boolean {
  return realmIdx(s.character.realmKey) >= realmIdx(balance.nguyenThan.unlockRealm);
}

/** Đã dùng lượt quay miễn phí chưa (mỗi người đúng 1 lần, khi lên Nguyên Anh). */
export function wheelUsed(s: Pick<AppSnapshot, 'nguyenThan'>): boolean {
  return ownedNguyenThan(s).some((n) => n.source === 'wheel');
}

export function canSpin(s: Pick<AppSnapshot, 'character' | 'nguyenThan'>): boolean {
  return nguyenThanUnlocked(s) && !wheelUsed(s);
}

/** Chỉ số ngẫu nhiên theo bậc: chọn statCount chỉ số khác nhau, mỗi cái trong statRange (làm tròn 0,1%). */
export function rollStats(def: NguyenThanDef, rand: () => number = cryptoRandom): NguyenThanOwned['rolls'] {
  const tier = NT_TIERS.find((t) => t.key === def.tier)!;
  const keys = [...STAT_KEYS_ALL];
  const out: NguyenThanOwned['rolls'] = {};
  for (let i = 0; i < tier.statCount && keys.length; i += 1) {
    const k = keys.splice(Math.floor(rand() * keys.length), 1)[0];
    const [lo, hi] = tier.statRange;
    out[k] = Math.round((lo + (hi - lo) * rand()) * 1000) / 1000;
  }
  return out;
}

/** Vòng quay: chọn bậc theo wheelRate, rồi chọn đều trong các Nguyên Thần 'wheel' của bậc đó. */
export function pickWheel(rand: () => number = cryptoRandom): NguyenThanDef {
  const pool = NT_TIERS.filter((t) => t.wheelRate > 0 && NGUYEN_THAN.some((n) => n.source === 'wheel' && n.tier === t.key));
  const total = pool.reduce((a, t) => a + t.wheelRate, 0);
  let x = rand() * total;
  let tier = pool[pool.length - 1];
  for (const t of pool) {
    x -= t.wheelRate;
    if (x < 0) {
      tier = t;
      break;
    }
  }
  const list = NGUYEN_THAN.filter((n) => n.source === 'wheel' && n.tier === tier.key);
  return list[Math.min(list.length - 1, Math.floor(rand() * list.length))];
}

export type SpinPlan = {ok: false; error: string} | {ok: true; def: NguyenThanDef; meta: NguyenThanMeta; equip: boolean};

export function planSpin(s: AppSnapshot, rand: () => number = cryptoRandom): SpinPlan {
  if (!nguyenThanUnlocked(s)) return {ok: false, error: 'Lên Nguyên Anh mới mở được vòng quay Nguyên Thần.'};
  if (wheelUsed(s)) return {ok: false, error: 'Đạo hữu đã dùng lượt quay Nguyên Thần.'};
  const def = pickWheel(rand);
  return {ok: true, def, meta: {nguyenThan: {id: def.id, source: 'wheel', rolls: rollStats(def, rand)}}, equip: !equippedNguyenThan(s)};
}

export type BuyNtPlan = {ok: false; error: string} | {ok: true; def: NguyenThanDef; cost: number; meta: NguyenThanMeta};

export function planBuyNguyenThan(s: AppSnapshot, id: string, merit: number, free = false, rand: () => number = cryptoRandom): BuyNtPlan {
  const def = nguyenThanDef(id);
  if (!def || def.source !== 'shop' || !def.price) return {ok: false, error: 'Nguyên Thần này không bán.'};
  if (ownedNguyenThan(s).some((n) => n.id === id)) return {ok: false, error: 'Đã sở hữu Nguyên Thần này.'};
  if (!free && def.unlockRealm && realmIdx(s.character.realmKey) < realmIdx(def.unlockRealm)) {
    return {ok: false, error: `Cần đạt ${balance.realms[realmIdx(def.unlockRealm)].name} mới mua được.`};
  }
  const cost = free ? 0 : def.price;
  if (merit < cost) return {ok: false, error: 'Không đủ Điểm cống hiến.'};
  return {ok: true, def, cost, meta: {nguyenThan: {id: def.id, source: 'shop', rolls: rollStats(def, rand)}}};
}

/** Nguyên Thần thưởng thành tựu đã nhận mà chưa có (cấp khi nhận thưởng và cấp bù khi tải dữ liệu). */
export function missingAchievementNguyenThan(s: Pick<AppSnapshot, 'claimedAchievements' | 'nguyenThan'>): NguyenThanDef[] {
  const claimed = new Set((s.claimedAchievements ?? []).map((c) => c.id));
  const owned = new Set(ownedNguyenThan(s).map((n) => n.id));
  return NGUYEN_THAN.filter((n) => n.source === 'achievement' && n.achievement && claimed.has(n.achievement) && !owned.has(n.id));
}

export function grantMeta(def: NguyenThanDef, rand: () => number = cryptoRandom): NguyenThanMeta {
  return {nguyenThan: {id: def.id, source: def.source, rolls: rollStats(def, rand)}};
}

/** Tổng % chỉ số Nguyên Thần đang dùng cộng vào chỉ số gốc. */
export function nguyenThanStatBonus(s: Pick<AppSnapshot, 'nguyenThan'>): Partial<Record<StatKey, number>> {
  return equippedNguyenThan(s)?.rolls ?? {};
}

export function ownedFromRow(row: {item_id: string; equipped: boolean; obtained_at?: string; meta?: unknown}): NguyenThanOwned | null {
  if (!row.item_id.startsWith(NGUYEN_THAN_PREFIX)) return null;
  const m = (row.meta ?? {}) as Partial<NguyenThanMeta>;
  const id = m.nguyenThan?.id ?? row.item_id.slice(NGUYEN_THAN_PREFIX.length);
  if (!nguyenThanDef(id)) return null;
  return {id, source: m.nguyenThan?.source ?? 'wheel', rolls: m.nguyenThan?.rolls ?? {}, equipped: row.equipped, obtainedAt: row.obtained_at ?? ''};
}
