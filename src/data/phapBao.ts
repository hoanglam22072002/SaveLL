import {balance} from '../config/balance';
import {cryptoRandom} from '../config/linhCan';
import {PHAP_BAO, PB_TIERS, phapBaoDef, type PhapBaoDef} from '../config/phapBao';
import type {StatKey} from '../config/nguyenThan';
import {STAT_KEYS_ALL} from './nguyenThan';
import type {AppSnapshot} from './repository';

/** D-45 — dòng inventory lưu Pháp bảo: `phap-bao-<mã>-<8 ký tự>` (item_type 'souvenir', meta.phapBao). Trùng món vẫn nhận. */
export const PHAP_BAO_PREFIX = 'phap-bao-';

export interface PhapBaoOwned {
  itemId: string;
  id: string;
  source: 'box' | 'achievement';
  rolls: Partial<Record<StatKey, number>>;
  equipped: boolean;
  obtainedAt: string;
}

export interface PhapBaoMeta {
  phapBao: {id: string; source: PhapBaoOwned['source']; rolls: PhapBaoOwned['rolls']};
}

export interface PhapBaoNewRow {
  item_id: string;
  item_type: 'souvenir';
  equipped: false;
  meta: PhapBaoMeta;
}

export function ownedPhapBao(s: Pick<AppSnapshot, 'phapBao'>): PhapBaoOwned[] {
  return s.phapBao ?? [];
}

export function equippedPhapBao(s: Pick<AppSnapshot, 'phapBao'>): PhapBaoOwned | undefined {
  return ownedPhapBao(s).find((p) => p.equipped);
}

/** Chỉ số ngẫu nhiên theo bậc: statCount chỉ số khác nhau, mỗi cái trong statRange (làm tròn 0,1%). */
export function rollPhapBao(def: PhapBaoDef, rand: () => number = cryptoRandom): PhapBaoOwned['rolls'] {
  const tier = PB_TIERS.find((t) => t.key === def.tier)!;
  const keys = [...STAT_KEYS_ALL];
  const out: PhapBaoOwned['rolls'] = {};
  for (let i = 0; i < tier.statCount && keys.length; i += 1) {
    const k = keys.splice(Math.floor(rand() * keys.length), 1)[0];
    const [lo, hi] = tier.statRange;
    out[k] = Math.round((lo + (hi - lo) * rand()) * 1000) / 1000;
  }
  return out;
}

/** Bảo Hạp: chọn bậc theo rate, rồi chọn đều trong các pháp bảo 'box' của bậc đó. */
export function pickBox(rand: () => number = cryptoRandom): PhapBaoDef {
  const pool = PB_TIERS.filter((t) => t.rate > 0 && PHAP_BAO.some((p) => p.source === 'box' && p.tier === t.key));
  const total = pool.reduce((a, t) => a + t.rate, 0);
  let x = rand() * total;
  let tier = pool[pool.length - 1];
  for (const t of pool) {
    x -= t.rate;
    if (x < 0) {
      tier = t;
      break;
    }
  }
  const list = PHAP_BAO.filter((p) => p.source === 'box' && p.tier === tier.key);
  return list[Math.min(list.length - 1, Math.floor(rand() * list.length))];
}

function suffix(rand: () => number): string {
  let s = '';
  for (let i = 0; i < 8; i += 1) s += '0123456789abcdefghijklmnopqrstuvwxyz'[Math.floor(rand() * 36)];
  return s;
}

export function newRow(def: PhapBaoDef, source: PhapBaoOwned['source'], rand: () => number = cryptoRandom): PhapBaoNewRow {
  return {
    item_id: `${PHAP_BAO_PREFIX}${def.id}-${suffix(rand)}`,
    item_type: 'souvenir',
    equipped: false,
    meta: {phapBao: {id: def.id, source, rolls: rollPhapBao(def, rand)}},
  };
}

export type OpenBoxPlan = {ok: false; error: string} | {ok: true; cost: number; rows: PhapBaoNewRow[]; defs: PhapBaoDef[]};

/** Mở qty Bảo Hạp: random crypto, kết quả lưu trước khi hiện hiệu ứng (INV-03/04). */
export function planOpenBox(qty: number, merit: number, free = false, rand: () => number = cryptoRandom): OpenBoxPlan {
  const n = Math.floor(qty);
  if (n < 1 || n > balance.phapBao.maxOpen) return {ok: false, error: `Mỗi lần mở 1 đến ${balance.phapBao.maxOpen} hộp.`};
  const cost = free ? 0 : n * balance.phapBao.boxPrice;
  if (merit < cost) return {ok: false, error: 'Không đủ Điểm cống hiến.'};
  const defs: PhapBaoDef[] = [];
  const rows: PhapBaoNewRow[] = [];
  for (let i = 0; i < n; i += 1) {
    const d = pickBox(rand);
    defs.push(d);
    rows.push(newRow(d, 'box', rand));
  }
  return {ok: true, cost, rows, defs};
}

/** Pháp bảo thưởng thành tựu đã nhận mà chưa có (cấp khi tải dữ liệu, một lần). */
export function missingAchievementPhapBao(s: Pick<AppSnapshot, 'claimedAchievements' | 'phapBao'>): PhapBaoDef[] {
  const claimed = new Set((s.claimedAchievements ?? []).map((c) => c.id));
  const owned = new Set(ownedPhapBao(s).map((p) => p.id));
  return PHAP_BAO.filter((p) => p.source === 'achievement' && p.achievement && claimed.has(p.achievement) && !owned.has(p.id));
}

/** % chỉ số của pháp bảo đang đeo cộng vào chỉ số gốc. */
export function phapBaoStatBonus(s: Pick<AppSnapshot, 'phapBao'>): Partial<Record<StatKey, number>> {
  return equippedPhapBao(s)?.rolls ?? {};
}

export function phapBaoFromRow(row: {item_id: string; equipped: boolean; obtained_at?: string; meta?: unknown}): PhapBaoOwned | null {
  if (!row.item_id.startsWith(PHAP_BAO_PREFIX)) return null;
  const m = (row.meta ?? {}) as Partial<PhapBaoMeta>;
  const id = m.phapBao?.id;
  if (!id || !phapBaoDef(id)) return null;
  return {itemId: row.item_id, id, source: m.phapBao?.source ?? 'box', rolls: m.phapBao?.rolls ?? {}, equipped: row.equipped, obtainedAt: row.obtained_at ?? ''};
}

/** D-45: pháp tướng cũ (dòng có meta.phapTuongId) → mã Nguyên Thần tương ứng. */
export function nguyenThanIdFromPhapTuong(ptId: string): string {
  return `nt-${ptId.replace(/^pt-/, '')}`;
}
