/**
 * D-25 — Thành tựu: mốc một lần, đạt thì bấm nhận thưởng.
 * Lưu không cần SQL mới: mỗi thành tựu đã nhận là 1 dòng ẩn trong inventory (`thanh-tuu-<id>`, khóa chính chặn nhận 2 lần);
 * thưởng CH ghi merit_ledger (ref `thanh-tuu:<id>`), huân chương ghi bảng medals (from_realm = 'thanh-tuu'), đan dược là dòng pill.
 */
import {balance} from '../config/balance';
import {realmIndex} from '../config/baoCac';
import type {AchievementCategory} from '../config/thanhTuu';
import type {InventoryMeta, MedalRarityKey} from '../types';
import type {AppSnapshot} from './repository';
import type {DbRows} from './supabaseLogic';
import {TICH_TIEU_NOTE, TICH_TIEU_REASON, tichTieuStreak} from './tichTieu';

export const ACHIEVEMENT_ITEM_PREFIX = 'thanh-tuu-';
export const ACHIEVEMENT_REF_PREFIX = 'thanh-tuu:';

export type AchievementStat =
  | 'missionsDone' | 'fullDays' | 'streak7' | 'streakDays' | 'deposits' | 'incomes' | 'goalsDone'
  | 'realm' | 'purchases' | 'pets' | 'thanPets' | 'gearWorn' | 'medals' | 'daoAge' | 'claimed' | 'tichTieuBest';

/** Chỉ số cần đọc từ lịch sử (bảng) — phần còn lại lấy thẳng từ snapshot. */
export interface AchievementHistory {
  missionsDone: number;
  fullDays: number;
  streak7: number;
  deposits: number;
  incomes: number;
  goalsDone: number;
  purchases: number;
}

export interface AchievementDef {
  id: string;
  cat: AchievementCategory;
  stat: AchievementStat;
  need: number;
  merit: number;
  pill?: string;
  medal?: {id: string; name: string; rarity: MedalRarityKey};
  /** D-27: pháp tướng thưởng (không bán ở Tàng Bảo Các). */
  phapTuong?: string;
  /** D-40: Nguyên Thần thưởng (cấp khi nhận thưởng và cấp bù khi tải dữ liệu). */
  nguyenThan?: string;
}

export const ACHIEVEMENTS = balance.achievements as unknown as readonly AchievementDef[];

export function achievementDef(id: string): AchievementDef | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}

/** Huân chương thành tựu (thêm vào danh mục huân chương, buff theo độ hiếm). */
export function achievementMedals(): {id: string; name: string; rarity: MedalRarityKey}[] {
  return ACHIEVEMENTS.flatMap((a) => (a.medal ? [a.medal] : []));
}

const MISSION_REF = /^\d{4}-\d{2}-\d{2}:(checkIn|abstain|miniGoal|pushUps|reflection)$/;

/** Đếm từ các bảng Supabase (bản thật). */
export function historyFromRows(rows: DbRows): AchievementHistory {
  const net = new Map<string, number>();
  for (const m of rows.merit) {
    if (m.ref_id) net.set(m.ref_id, (net.get(m.ref_id) ?? 0) + m.delta);
  }
  const count = (re: RegExp) => [...net].filter(([ref, v]) => re.test(ref) && v > 0).length;
  return {
    missionsDone: count(MISSION_REF),
    fullDays: count(/:fullDay$/),
    streak7: count(/:streak7$/),
    // D-42: Tích Tiểu không tính là lần gửi.
    deposits: rows.balanceRecords.filter((r) => Number(r.amount) > Number(r.prev_amount) && r.reason !== TICH_TIEU_REASON).length,
    incomes: rows.incomeEvents.filter((e) => e.status === 'received').length,
    goalsDone: rows.goalsDone,
    purchases: rows.merit.filter((m) => m.reason === 'purchase').length,
  };
}

/** Ước lượng từ snapshot (bản demo không có lịch sử bảng). */
export function historyFromSnapshot(s: AppSnapshot): AchievementHistory {
  const done = s.missions.filter((m) => m.completed).length;
  return {
    missionsDone: done,
    fullDays: s.missions.length > 0 && done === s.missions.length ? 1 : 0,
    streak7: Math.floor(s.character.streakDays / 7),
    deposits: s.balanceRecords.filter((r) => r.delta > 0 && r.note !== TICH_TIEU_NOTE).length,
    incomes: s.incomeEvents.length,
    goalsDone: s.goal.completedCount,
    purchases: s.meritLedger.filter((m) => m.delta < 0).length,
  };
}

function petTier(meta: InventoryMeta | null | undefined, itemId: string): string {
  return (meta?.petId ?? itemId.replace(/^pet-/, '')).split('-')[0];
}

export function statValue(s: AppSnapshot, stat: AchievementStat): number {
  const h = s.achievementHistory ?? historyFromSnapshot(s);
  switch (stat) {
    case 'streakDays':
      return s.character.streakDays;
    case 'realm':
      return realmIndex(s.character.realmKey);
    case 'pets':
      return s.inventory.filter((i) => i.itemType === 'pet').length;
    case 'thanPets':
      return s.inventory.filter((i) => i.itemType === 'pet' && petTier(i.meta, i.itemId) === 'than').length;
    case 'gearWorn':
      return s.inventory.filter((i) => i.itemType === 'gear' && i.equipped).length;
    case 'medals':
      return s.medals.filter((m) => m.owned).length;
    case 'daoAge':
      return s.character.daoAgeDays;
    case 'tichTieuBest':
      return tichTieuStreak(s).best;
    case 'claimed':
      // Thành tựu đặc biệt: đếm các thành tựu khác đã nhận.
      return (s.claimedAchievements ?? []).filter((c) => c.id !== 'vien-man-dao-qua').length;
    default:
      return h[stat];
  }
}

export interface AchievementView {
  def: AchievementDef;
  progress: number;
  unlocked: boolean;
  claimed: boolean;
  claimedAt: string | null;
}

export function achievementViews(s: AppSnapshot): AchievementView[] {
  const claimed = new Map((s.claimedAchievements ?? []).map((c) => [c.id, c.claimedAt]));
  return ACHIEVEMENTS.map((def) => {
    const progress = statValue(s, def.stat);
    const isClaimed = claimed.has(def.id);
    return {def, progress, unlocked: isClaimed || progress >= def.need, claimed: isClaimed, claimedAt: claimed.get(def.id) ?? null};
  });
}

export function claimableCount(s: AppSnapshot | null): number {
  if (!s || s.needsSetup) return 0;
  return achievementViews(s).filter((v) => v.unlocked && !v.claimed).length;
}

export interface ClaimPlan {
  marker: {item_id: string; item_type: 'souvenir'; equipped: false; meta: InventoryMeta & {achievementId: string}};
  merit: number;
  meritRef: string;
  pills: {item_id: string; item_type: 'pill'; meta: {pillId: string}}[];
  medal: {medal_id: string; rarity: MedalRarityKey} | null;
  phapTuong: {item_id: string; item_type: 'phap-tuong'; equipped: false; meta: {phapTuongId: string}} | null;
}

/**
 * D-37: pháp tướng thưởng của những thành tựu ĐÃ NHẬN mà túi đồ chưa có — xảy ra khi đạo hữu nhận thành tựu trước khi
 * D-27 thêm thưởng pháp tướng (bấm "Nhận" không bấm lại được). App tự cấp bù khi tải dữ liệu.
 */
export function missingPhapTuongRewards(s: Pick<AppSnapshot, 'claimedAchievements' | 'inventory'>): string[] {
  const claimed = new Set((s.claimedAchievements ?? []).map((c) => c.id));
  const out: string[] = [];
  for (const a of ACHIEVEMENTS) {
    const pt = 'phapTuong' in a ? a.phapTuong : undefined;
    if (pt && claimed.has(a.id) && !s.inventory.some((i) => i.itemId === pt) && !out.includes(pt)) out.push(pt);
  }
  return out;
}

export function planClaim(
  s: AppSnapshot,
  id: string,
  rand: () => number,
): {ok: false; error: string} | ({ok: true} & ClaimPlan) {
  const view = achievementViews(s).find((v) => v.def.id === id);
  if (!view) return {ok: false, error: 'Không tìm thấy thành tựu này.'};
  if (view.claimed) return {ok: false, error: 'Thành tựu này đã nhận thưởng rồi.'};
  if (!view.unlocked) return {ok: false, error: 'Chưa đạt điều kiện của thành tựu này.'};
  const {def} = view;
  const hex = () => Math.floor(rand() * 0xffffffff).toString(16).padStart(8, '0');
  const ownsMedal = def.medal ? s.medals.some((m) => m.id === def.medal!.id && m.owned) : false;
  return {
    ok: true,
    marker: {item_id: `${ACHIEVEMENT_ITEM_PREFIX}${def.id}`, item_type: 'souvenir', equipped: false, meta: {achievementId: def.id}},
    merit: def.merit,
    meritRef: `${ACHIEVEMENT_REF_PREFIX}${def.id}`,
    pills: def.pill ? [{item_id: `pill-${def.pill}-${hex()}`, item_type: 'pill', meta: {pillId: def.pill}}] : [],
    medal: def.medal && !ownsMedal ? {medal_id: def.medal.id, rarity: def.medal.rarity} : null,
    phapTuong:
      def.phapTuong && !s.inventory.some((i) => i.itemId === def.phapTuong)
        ? {item_id: def.phapTuong, item_type: 'phap-tuong', equipped: false, meta: {phapTuongId: def.phapTuong}}
        : null,
  };
}
