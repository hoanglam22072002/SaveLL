/**
 * D-24 — Đột phá đại cảnh giới bằng đan dược (có tỉ lệ thất bại) và đan tư chất (Tiến Phẩm, Tẩy Tủy).
 * Hàm thuần trên AppSnapshot để kho demo và kho Supabase dùng chung; random bằng crypto (INV-04: lưu trước khi hiện).
 */
import {balance} from '../config/balance';
import {activeSkill} from './nguyenThan';
import {cryptoRandom, makeRootKey, parseRootKey, QI_CLASSES, QI_GRADES, rollSpiritRoot, type SpiritRootKey} from '../config/linhCan';
import {realmInfo} from '../engine/realm';
import type {InventoryItem, MedalRarityKey} from '../types';
import type {AppSnapshot, VienManRecord} from './repository';

export interface Condition {
  label: string;
  detail: string;
  done: boolean;
}

type Trib = {minDeposits?: number; streakDays?: number; goalPeriods?: number; reconciles?: number; goalsCompleted?: number};

export function pillsOf(inv: readonly InventoryItem[], pillId: string): InventoryItem[] {
  return inv.filter((i) => i.itemType === 'pill' && i.meta?.pillId === pillId);
}

export function realmIdxOf(s: AppSnapshot): number {
  return Math.max(0, balance.realms.findIndex((r) => r.key === s.character.realmKey));
}

/** D-39: hệ số tỉ lệ độ kiếp theo tư chất (Thần ≈ 2% của Hoàng). */
export function tuChatSuccessMult(s: Pick<AppSnapshot, 'character'>): number {
  const bt = balance.breakthrough;
  const c = s.character;
  return bt.tuChatSuccessMult[c.qiClass] * bt.gradeSuccessMult[c.qiGrade];
}

/** D-39: tỉ lệ gặp Viên Mãn khi tới Đỉnh Phong. */
export function vienManChance(s: Pick<AppSnapshot, 'character' | 'nguyenThan'>): number {
  const v = balance.breakthrough.vienMan;
  // D-40: Nguyên Thần đang dùng có thể cộng cơ duyên Viên Mãn.
  return Math.min(1, v.chance[s.character.qiClass] + v.gradeBonus[s.character.qiGrade] + (activeSkill(s).vienManBonus ?? 0));
}

export function vienManOf(s: AppSnapshot): VienManRecord | undefined {
  return (s.vienMan ?? []).find((v) => v.realmKey === s.character.realmKey);
}

/** Tu vi cần để tới Viên Mãn của cảnh giới hiện tại (ngưỡng kế + extraSpan × khoảng cảnh giới). */
export function vienManTarget(s: AppSnapshot): number | null {
  const idx = realmIdxOf(s);
  const next = balance.realms[idx + 1];
  if (!next) return null;
  const span = next.threshold - balance.realms[idx].threshold;
  return Math.round(next.threshold + balance.breakthrough.vienMan.extraSpan * span);
}

/** Đỉnh Phong: đủ 100% tu vi tới ngưỡng cảnh giới kế. */
export function atDinhPhong(s: AppSnapshot): boolean {
  const next = balance.realms[realmIdxOf(s) + 1];
  return Boolean(next) && s.character.cultivationXp >= next.threshold;
}

/** Đang ở Viên Mãn: đã chọn tu tới Viên Mãn và đủ tu vi. */
export function atVienMan(s: AppSnapshot): boolean {
  const rec = vienManOf(s);
  const target = vienManTarget(s);
  return Boolean(rec?.hit && rec.chosen && target !== null && s.character.cultivationXp >= target);
}

/** Tên tiểu cảnh giới hiển thị (Viên Mãn ghi đè Đỉnh Phong). */
export function subRealmLabel(s: AppSnapshot): string {
  return atVienMan(s) ? 'Viên Mãn' : s.character.subRealmName;
}

/** Tới Đỉnh Phong mà chưa cảm ngộ Viên Mãn ở cảnh giới này. */
export function needsVienManRoll(s: AppSnapshot): boolean {
  return atDinhPhong(s) && !vienManOf(s);
}

export function planVienManRoll(s: AppSnapshot, rand: () => number = cryptoRandom): {ok: false; error: string} | {ok: true; record: VienManRecord; chance: number} {
  if (!atDinhPhong(s)) return {ok: false, error: 'Chưa tới Đỉnh Phong.'};
  if (vienManOf(s)) return {ok: false, error: 'Đã cảm ngộ ở cảnh giới này.'};
  const chance = vienManChance(s);
  return {ok: true, chance, record: {realmKey: s.character.realmKey, hit: rand() < chance, chosen: null, done: false}};
}

/** Số lần đã đột phá từ Viên Mãn (mỗi lần chỉ số +statBonus). */
export function vienManDoneCount(s: Pick<AppSnapshot, 'vienMan'>): number {
  return (s.vienMan ?? []).filter((v) => v.done).length;
}

/** D-39: thời gian trình diễn lôi kiếp (giây) và số đạo lôi kiếp. */
export function tribulationPlan(s: AppSnapshot): {seconds: number; bolts: number} {
  const t = balance.breakthrough.tribulation;
  const nextIdx = realmIdxOf(s) + 1;
  const realmFrac = Math.min(1, Math.max(0, (nextIdx - 1) / Math.max(1, balance.realms.length - 2)));
  const classFrac = QI_CLASSES.indexOf(s.character.qiClass) / (QI_CLASSES.length - 1);
  const seconds = Math.round(t.minSec + (t.maxSec - t.minSec) * (t.realmWeight * realmFrac + (1 - t.realmWeight) * classFrac));
  const bolts = Math.max(6, Math.round(seconds / t.secPerBolt) + (atVienMan(s) ? t.vienManExtraBolts : 0) - (activeSkill(s).boltCut ?? 0));
  return {seconds, bolts};
}

/** Điều kiện đột phá lên đại cảnh giới kế tiếp. */
export function breakthroughStatus(s: AppSnapshot) {
  const idx = realmIdxOf(s);
  const next = balance.realms[idx + 1];
  if (!next) return null;
  const c = s.character;
  const cfg = balance.breakthrough.pills[next.key as keyof typeof balance.breakthrough.pills];
  const pillName = balance.shop.catalog.find((i) => i.id === cfg.pill)?.name ?? cfg.pill;
  const pillCount = pillsOf(s.inventory, cfg.pill).length;
  const conds: Condition[] = [
    {
      label: `Tu vi đạt ${next.threshold.toLocaleString('vi-VN')}`,
      detail: c.cultivationXp >= next.threshold ? 'Đã đủ tu vi' : `Còn thiếu ${(next.threshold - c.cultivationXp).toLocaleString('vi-VN')} tu vi`,
      done: c.cultivationXp >= next.threshold,
    },
  ];
  const strict = balance.breakthrough.requireAgeAndTribulation as boolean;
  if (strict) {
    conds.push({
      label: `Tuổi đạo tối thiểu ${next.minDaysAge} ngày`,
      detail: c.daoAgeDays >= next.minDaysAge ? 'Đã đủ tuổi đạo' : `Còn thiếu ${next.minDaysAge - c.daoAgeDays} ngày`,
      done: c.daoAgeDays >= next.minDaysAge,
    });
  }
  const t = (strict ? next.tribulation ?? {} : {}) as Trib;
  const add = (label: string, have: number, need: number, unit: string) =>
    conds.push({label, detail: have >= need ? 'Đã đạt' : `Còn thiếu ${need - have} ${unit}`, done: have >= need});
  if (t.minDeposits !== undefined) add(`Thiên kiếp: nạp tiết kiệm ${t.minDeposits} lần`, s.withdrawContext.depositCount, t.minDeposits, 'lần nạp');
  if (t.streakDays !== undefined) add(`Thiên kiếp: chuỗi ${t.streakDays} ngày điểm danh`, c.streakDays, t.streakDays, 'ngày');
  if (t.goalPeriods !== undefined) add(`Thiên kiếp: ${t.goalPeriods} kỳ lương đã ghi nhận`, s.incomeEvents.length, t.goalPeriods, 'kỳ');
  if (t.reconciles !== undefined) add(`Thiên kiếp: đối soát số dư ${t.reconciles} lần`, s.withdrawContext.reconcileCount, t.reconciles, 'lần');
  if (t.goalsCompleted !== undefined) add(`Thiên kiếp: hoàn thành ${t.goalsCompleted} mục tiêu`, s.goal.completedCount, t.goalsCompleted, 'mục tiêu');
  // D-39: đã chọn tu tới Viên Mãn thì phải đủ tu vi Viên Mãn mới đột phá.
  const rec = vienManOf(s);
  const vmTarget = vienManTarget(s);
  if (rec?.hit && rec.chosen && vmTarget !== null) {
    conds.push({
      label: `Viên Mãn: tu vi đạt ${vmTarget.toLocaleString('vi-VN')}`,
      detail: c.cultivationXp >= vmTarget ? 'Đã Viên Mãn' : `Còn thiếu ${(vmTarget - c.cultivationXp).toLocaleString('vi-VN')} tu vi`,
      done: c.cultivationXp >= vmTarget,
    });
  }
  conds.push({label: `Có 1 viên ${pillName}`, detail: pillCount > 0 ? `Đang có ${pillCount} viên` : 'Mua ở Tàng Bảo Các → Đan Dược', done: pillCount > 0});
  const hoMach = pillsOf(s.inventory, 'ho-mach-dan').length;
  const bt = balance.breakthrough;
  const vienMan = atVienMan(s);
  // D-39: tỉ lệ = gốc cảnh giới × hệ số tư chất, tối thiểu minSuccessRate; Viên Mãn cộng thêm rateBonus.
  // D-40: Nguyên Thần đang dùng cộng thêm điểm % (vẫn kẹp trần maxSuccessRate).
  const ntBonus = activeSkill(s).rateBonus ?? 0;
  const baseRate = Math.min(
    bt.maxSuccessRate,
    Math.max(bt.minSuccessRate, cfg.successRate * tuChatSuccessMult(s)) + (vienMan ? bt.vienMan.rateBonus : 0) + ntBonus,
  );
  return {
    next,
    pillId: cfg.pill,
    pillName,
    rawRate: cfg.successRate,
    ntBonus,
    vienMan,
    baseRate,
    hoMachCount: hoMach,
    conditions: conds,
    ready: conds.every((x) => x.done),
  };
}

/** Đủ điều kiện đột phá; admin bỏ qua điều kiện thì chỉ cần có đan (D-26). */
export function canBreak(st: NonNullable<ReturnType<typeof breakthroughStatus>>, skipConditions: boolean): boolean {
  return st.ready || (skipConditions && st.conditions[st.conditions.length - 1].done);
}

export function successRate(base: number, useHoMach: boolean): number {
  return Math.min(balance.breakthrough.maxSuccessRate, base + (useHoMach ? balance.breakthrough.hoMachBonus : 0));
}

/** Chọn huân chương khi đột phá thành công: độ hiếm ≥ medalFloor của cảnh giới mới, chưa có. */
export function rollMedal(floor: string | null, ownedIds: readonly string[], rand: () => number) {
  const rar = balance.medal.rarities;
  const start = floor ? Math.max(0, rar.findIndex((r) => r.key === floor)) : 0;
  const pool = rar.slice(start);
  const total = pool.reduce((a, r) => a + r.rate, 0);
  let x = rand() * total;
  let picked = pool[pool.length - 1];
  for (const r of pool) {
    x -= r.rate;
    if (x < 0) {
      picked = r;
      break;
    }
  }
  const names = balance.medal.list[picked.key as MedalRarityKey];
  const free = names.map((_, i) => `medal-${picked.key}-${i + 1}`).filter((id) => !ownedIds.includes(id));
  if (!free.length) return null;
  return {medalId: free[Math.min(free.length - 1, Math.floor(rand() * free.length))], rarity: picked.key};
}

export type BreakthroughPlan =
  | {ok: false; error: string}
  | {
      ok: true;
      success: boolean;
      rate: number;
      consume: string[];
      newRealmKey: string;
      newRealmIdx: number;
      subIndex: number;
      tuviLoss: number;
      medal: {medalId: string; rarity: string} | null;
      fromRealm: string;
      /** D-39: đột phá thành công từ Viên Mãn (ghi done cho cảnh giới cũ). */
      vienManDone: boolean;
      /** D-30: mức thất bại (null khi thành công) và có rớt đại cảnh giới không. */
      failName: string | null;
      dropped: boolean;
    };

/** D-30: chọn mức thất bại theo tỉ lệ trong balance.breakthrough.failOutcomes. */
export function pickFailOutcome(x: number) {
  const list = balance.breakthrough.failOutcomes;
  const total = list.reduce((a, o) => a + o.rate, 0);
  let r = x * total;
  for (const o of list) {
    r -= o.rate;
    if (r < 0) return o;
  }
  return list[list.length - 1];
}

export function planBreakthrough(
  s: AppSnapshot,
  useHoMach: boolean,
  rand: () => number = cryptoRandom,
  opts: {skipConditions?: boolean} = {},
): BreakthroughPlan {
  const st = breakthroughStatus(s);
  if (!st) return {ok: false, error: 'Đạo hữu đã ở cảnh giới cao nhất.'};
  if (!canBreak(st, Boolean(opts.skipConditions))) return {ok: false, error: 'Chưa đủ điều kiện đột phá.'};
  const hoMach = useHoMach && st.hoMachCount > 0;
  const rate = successRate(st.baseRate, hoMach);
  const consume = [pillsOf(s.inventory, st.pillId)[0].itemId];
  if (hoMach) consume.push(pillsOf(s.inventory, 'ho-mach-dan')[0].itemId);
  const idx = realmIdxOf(s);
  const success = rand() < rate;
  const tuvi = s.character.cultivationXp;
  if (success) {
    const owned = s.medals.filter((m) => m.owned).map((m) => m.id);
    // D-44: mỗi đại cảnh giới chỉ cho huân chương một lần — rớt cảnh giới (D-30) rồi đột phá lại thì không nhận thêm.
    const daNhan = s.medals.some((m) => m.owned && m.fromRealm === st.next.key);
    return {
      ok: true,
      success,
      rate,
      consume,
      newRealmKey: st.next.key,
      newRealmIdx: idx + 1,
      subIndex: realmInfo(tuvi, idx + 1).subIndex,
      tuviLoss: 0,
      medal: daNhan ? null : rollMedal(st.next.medalFloor, owned, rand),
      fromRealm: s.character.realmKey,
      vienManDone: st.vienMan,
      failName: null,
      dropped: false,
    };
  }
  // D-30: thất bại có 3 mức; chỉ mức nặng nhất có thể rớt và rớt tối đa 1 đại cảnh giới.
  const o = pickFailOutcome(rand());
  const floor = balance.realms[idx].threshold;
  // D-40: kỹ năng Nguyên Thần — giảm tu vi mất (failLossCut), không rớt cảnh giới (noDrop).
  const sk = activeSkill(s);
  const canDrop = o.canDrop && idx > 0 && !sk.noDrop;
  const minTuvi = canDrop ? balance.realms[idx - 1].threshold : floor;
  const raw = Math.floor((Math.max(0, tuvi - floor) * o.lossOfExcess + tuvi * o.lossOfTotal) * (1 - (sk.failLossCut ?? 0)));
  const loss = Math.min(raw, Math.max(0, tuvi - minTuvi));
  const dropped = canDrop && tuvi - loss < floor;
  const newIdx = dropped ? idx - 1 : idx;
  return {
    ok: true,
    success,
    rate,
    consume,
    newRealmKey: balance.realms[newIdx].key,
    newRealmIdx: newIdx,
    subIndex: realmInfo(tuvi - loss, newIdx).subIndex,
    tuviLoss: loss,
    medal: null,
    fromRealm: s.character.realmKey,
    vienManDone: false,
    failName: o.name,
    dropped,
  };
}

export type RootPillKind = 'tien-pham-dan' | 'tay-tuy-dan';

export function rootPillLocked(s: AppSnapshot): boolean {
  const lock = balance.realms.findIndex((r) => r.key === balance.rootPills.lockFromRealm);
  return realmIdxOf(s) >= lock;
}

/**
 * Tiến Phẩm Đan: thành công thì lên 1 bậc Phẩm Chất (Cực → Hạ của Phẩm Cấp kế). Thần Cực là đỉnh.
 * Tẩy Tủy Đan: thành công thì random lại cả tư chất theo đúng tỉ lệ Khai Linh (có thể tốt hơn hoặc tệ hơn).
 */
export function planRootPill(
  s: AppSnapshot,
  kind: RootPillKind,
  rand: () => number = cryptoRandom,
  opts: {skipConditions?: boolean} = {},
) {
  // D-40: từ Nguyên Anh khóa chặt tư chất — không đan nào đổi được, kể cả khi admin bỏ qua điều kiện.
  if (rootPillLocked(s)) return {ok: false as const, error: 'Từ Nguyên Anh trở lên tư chất đã định, không đan dược nào đổi được.'};
  const pill = pillsOf(s.inventory, kind)[0];
  if (!pill) return {ok: false as const, error: 'Chưa có viên đan này.'};
  const cur = parseRootKey(s.character.spiritRootKey);
  if (!cur) return {ok: false as const, error: 'Tư chất không hợp lệ.'};
  if (kind === 'tien-pham-dan' && cur.qiClass === 'than' && cur.qiGrade === 'cuc') {
    return {ok: false as const, error: 'Thần Cấp Cực Phẩm đã là đỉnh, không thể tiến phẩm.'};
  }
  const rate = kind === 'tien-pham-dan' ? balance.rootPills.tienPham.successRate : balance.rootPills.tayTuy.successRate;
  const success = rand() < rate;
  let newKey: SpiritRootKey = makeRootKey(cur.qiClass, cur.qiGrade);
  if (success && kind === 'tien-pham-dan') {
    const gi = QI_GRADES.indexOf(cur.qiGrade);
    const ci = QI_CLASSES.indexOf(cur.qiClass);
    newKey = gi < 3 ? makeRootKey(cur.qiClass, QI_GRADES[gi + 1]) : makeRootKey(QI_CLASSES[ci + 1], 'ha');
  }
  if (success && kind === 'tay-tuy-dan') {
    const r = rollSpiritRoot(rand);
    newKey = makeRootKey(r.qiClass, r.qiGrade);
  }
  return {ok: true as const, success, rate, consume: pill.itemId, oldKey: s.character.spiritRootKey, newKey};
}
