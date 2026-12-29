/**
 * US-42 — Hàm thuần cho kho dữ liệu Supabase: các dòng bảng + `now` → AppSnapshot,
 * và "kế hoạch ghi" cho từng thao tác. Không gọi mạng ở đây để test được (giống engine).
 */
import {balance} from '../config/balance';
import {NGUYEN_THAN_PREFIX, ownedFromRow} from './nguyenThan';
import {PHAP_BAO_PREFIX, phapBaoFromRow} from './phapBao';
import {CP_NHAP_MON_ID, CP_PREFIX, CP_TU_SOI_ID, cpFromRow, tuSoiFromRows} from './congPhap';
import {stateFromRows, TICH_TIEU_CFG_ID, TICH_TIEU_NOTE, TICH_TIEU_REASON, tichTieuBuff} from './tichTieu';
import {ACHIEVEMENT_ITEM_PREFIX, ACHIEVEMENT_REF_PREFIX, achievementMedals, historyFromRows} from './thanhTuu';
import {DANH_HIEU_PREFIX} from './danhHieu';
import {
  cryptoRandom,
  makeRootKey,
  parseRootKey,
  rollSpiritRoot,
  rootKeyName,
  type SpiritRootKey,
} from '../config/linhCan';
import {averageIncome, cultivationRate} from '../engine/rate';
import {idleGain, HOUR_MS} from '../engine/idle';
import {penalty} from '../engine/penalty';
import {realmInfo} from '../engine/realm';
import type {
  BalanceRecord,
  DailyMission,
  DailyMissionKey,
  ElementName,
  Medal,
  MedalRarityKey,
  ShopItem,
  StreakDayStatus,
} from '../types';
import type {AppSnapshot} from './repository';
import {equippedFields, planEquipToggle, planPurchase, type PurchasePlan} from './shopLogic';
import type {InventoryMeta, InventoryType, InventoryItem} from '../types';

// ---------- Kiểu dòng bảng (theo supabase/migrations/20261213000000_init_schema.sql) ----------
export interface CharacterRow {
  user_id: string;
  dao_name: string;
  created_at: string;
  root_tier: string;
  root_elements: string[];
  realm: string;
  sub_realm: number;
  cultivation: number | string;
  last_collect_at: string;
  last_seen_at: string;
  streak_days: number;
  free_waivers_left: number;
  gender?: string | null;
  avatar_url?: string | null;
  /** D-31 (migration 20261222120000_bang_xep_hang.sql). */
  show_on_leaderboard?: boolean | null;
}
export interface FinanceRow {
  target_percent: number | string;
  primary_source_id: string | null;
}
export interface IncomeSourceRow {
  id: string;
  name: string;
  day_of_month: number;
  is_primary: boolean;
  active: boolean;
}
export interface IncomeEventRow {
  id: string;
  source_id: string;
  period: string;
  at: string;
  amount: number | string;
  status: 'received' | 'none' | 'skipped';
}
export interface BalanceRow {
  id: string;
  at: string;
  amount: number | string;
  prev_amount: number | string;
  type: 'deposit' | 'withdraw' | 'adjust' | 'reconcile' | 'undo';
  reason: string | null;
  penalty: number | string;
}
export interface GoalRow {
  id: string;
  name: string;
  amount: number | string;
  status: 'active' | 'done' | 'cancelled';
}
export interface MissionRow {
  date: string;
  mission_key: DailyMissionKey;
  status: 'open' | 'done';
}
export interface MeritRow {
  id: string;
  at: string;
  delta: number;
  reason: 'mission' | 'fullDay' | 'streak' | 'purchase' | 'undo' | 'achievement' | 'admin' | 'decompose';
  ref_id: string | null;
}
export interface MedalRow {
  medal_id: string;
  obtained_at: string;
  from_realm?: string | null;
}
export interface InventoryRow {
  item_id: string;
  item_type: InventoryType;
  obtained_at: string;
  equipped: boolean;
  meta?: InventoryMeta | null;
}

export interface DbRows {
  character: CharacterRow | null;
  finance: FinanceRow | null;
  incomeSources: IncomeSourceRow[];
  incomeEvents: IncomeEventRow[];
  /** Xếp tăng dần theo `at`. */
  balanceRecords: BalanceRow[];
  goal: GoalRow | null;
  goalsDone: number;
  /** Nhiệm vụ 7 ngày gần nhất (ngày giờ Việt Nam). */
  missions: MissionRow[];
  merit: MeritRow[];
  medals: MedalRow[];
  inventory: InventoryRow[];
}

const DAY_MS = 86_400_000;
/** Dòng ẩn trong túi đồ giữ ảnh đại diện khi bảng characters chưa có cột avatar_url. */
export const AVATAR_ITEM_ID = 'ho-so-anh-dai-dien';
/** D-39: dòng ẩn lưu cảm ngộ Viên Mãn của từng đại cảnh giới (`vien-man-<realmKey>`, meta.vienMan). */
export const VIEN_MAN_PREFIX = 'vien-man-';
/** CSDL giới hạn sub_realm 0..2 (migration đầu); Đỉnh Phong (3) chỉ suy ra từ tu vi nên lưu tối đa 2. */
export const dbSubRealm = (i: number) => Math.min(2, Math.max(0, i));
/** Đồ lưu dự phòng dạng 'souvenir' khi CSDL chưa nhận loại mới (pill — D-24, phap-tuong — D-27): đọc lại đúng loại. */
export function normalizedType(i: {item_type: InventoryType; meta?: InventoryMeta | null}): InventoryType {
  if (i.meta?.pillId) return 'pill';
  if (i.meta?.phapTuongId) return 'phap-tuong';
  return i.item_type;
}
const VN_OFFSET_MS = 7 * HOUR_MS;

const n = (x: number | string | null | undefined): number => (x === null || x === undefined ? 0 : Number(x));

/** Ngày theo giờ Việt Nam, dạng YYYY-MM-DD (BR-14). */
export function vnDate(at: number): string {
  return new Date(at + VN_OFFSET_MS).toISOString().slice(0, 10);
}

export function realmIndexOfKey(key: string): number {
  const idx = balance.realms.findIndex((r) => r.key === key);
  return idx < 0 ? 0 : idx;
}

export function safeRootKey(raw: string): SpiritRootKey {
  const parsed = parseRootKey(raw);
  return parsed ? makeRootKey(parsed.qiClass, parsed.qiGrade) : 'hoang_trung';
}

export function currentBalanceOf(rows: Pick<DbRows, 'balanceRecords'>): number {
  const last = rows.balanceRecords[rows.balanceRecords.length - 1];
  return last ? n(last.amount) : 0;
}

export function meritTotal(rows: Pick<DbRows, 'merit'>): number {
  return rows.merit.reduce((s, m) => s + m.delta, 0);
}

function medalCatalog(): {id: string; name: string; rarity: MedalRarityKey; buff: number; rarityName: string}[] {
  const out: {id: string; name: string; rarity: MedalRarityKey; buff: number; rarityName: string}[] = [];
  for (const r of balance.medal.rarities) {
    balance.medal.list[r.key as MedalRarityKey].forEach((name, i) =>
      out.push({id: `medal-${r.key}-${i + 1}`, name, rarity: r.key, buff: r.buff, rarityName: r.name}),
    );
  }
  // D-25: huân chương thành tựu, buff theo độ hiếm.
  for (const m of achievementMedals()) {
    const r = balance.medal.rarities.find((x) => x.key === m.rarity)!;
    out.push({id: m.id, name: m.name, rarity: m.rarity, buff: r.buff, rarityName: r.name});
  }
  return out;
}

export function medalBuff(rows: Pick<DbRows, 'medals'>): number {
  const owned = new Set(rows.medals.map((m) => m.medal_id));
  return medalCatalog()
    .filter((m) => owned.has(m.id))
    .reduce((s, m) => s + m.buff, 0);
}

/** Tốc độ tu luyện hiện tại R (tu vi/giờ). Triều dâng (surge) làm ở US-14. */
export function rateOf(rows: DbRows): number {
  if (!rows.character) return 0;
  const incomes = rows.incomeEvents
    .filter((e) => e.status === 'received')
    .sort((a, b) => a.at.localeCompare(b.at))
    .map((e) => n(e.amount));
  return cultivationRate({
    balance: currentBalanceOf(rows),
    avgIncome: averageIncome(incomes),
    rootKey: safeRootKey(rows.character.root_tier),
    // D-42: buff chuỗi Tích Tiểu cộng chung, kẹp trần medal.buffCap trong cultivationRate.
    buff: medalBuff(rows) + tichTieuBuff({tichTieu: stateFromRows(rows.inventory, rows.balanceRecords)}),
  });
}

/** Tu vi treo từ lần thu trước tới `now` (mỗi lần đổi số dư đã tự thu nên chỉ có 1 đoạn tốc độ). */
export function pendingIdle(rows: DbRows, now: number) {
  const c = rows.character!;
  return idleGain({
    segments: [{from: Date.parse(c.last_collect_at), rate: rateOf(rows)}],
    lastCollectAt: Date.parse(c.last_collect_at),
    lastSeenAt: Date.parse(c.last_seen_at),
    now,
  });
}

const MISSION_META: Record<DailyMissionKey, {title: string; description: string}> = {
  checkIn: {title: 'Điểm danh', description: 'Khai mở động phủ, giữ nhịp tu hành mỗi ngày'},
  abstain: {title: 'Nhịn Tâm ma', description: 'Kiềm chế một khoản chi tiêu bốc đồng trong ngày'},
  miniGoal: {
    title: 'Tiểu mục tiêu tiết kiệm',
    description: `Để dành tối thiểu ${(balance.mission.miniGoal.default / 1000).toLocaleString('vi-VN')}k vào quỹ mục tiêu`,
  },
  pushUps: {title: 'Rèn thân – hít đất', description: `Hoàn thành ${balance.mission.pushUps.default} nhịp vận công rèn thể phách`},
  reflection: {title: 'Tự vấn cuối ngày', description: 'Nhìn lại dòng tiền hôm nay trước giờ tý'},
};
/** D-48: còn 3 nhiệm vụ ngày, không trùng thói quen bên Công pháp (hít đất, tiểu mục tiêu tiết kiệm chuyển sang Công pháp / Tích Tiểu). Dữ liệu cũ giữ nguyên. */
export const MISSION_KEYS: DailyMissionKey[] = ['checkIn', 'abstain', 'reflection'];

const MERIT_REASON: Record<MeritRow['reason'], string> = {
  mission: 'Hoàn thành nhiệm vụ ngày',
  fullDay: 'Viên mãn một ngày',
  streak: 'Chuỗi 7 ngày',
  purchase: 'Mua ở Tàng Bảo Các',
  undo: 'Bỏ đánh dấu nhiệm vụ',
  achievement: 'Thưởng thành tựu',
  admin: 'Admin cấp',
  decompose: 'Phân rã trang bị',
};

const BALANCE_NOTE: Record<BalanceRow['type'], string> = {
  deposit: 'Nạp linh thạch',
  withdraw: 'Rút linh thạch',
  adjust: 'Điều chỉnh nhỏ',
  reconcile: 'Đối soát',
  undo: 'Hoàn tác',
};

const WEEKDAY = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

function shopItems(): ShopItem[] {
  return balance.shop.catalog.map((item) => ({
    id: item.id,
    type: item.type,
    name: item.name,
    price: item.price,
    unlock: item.unlock ? ({...item.unlock} as ShopItem['unlock']) : null,
  }));
}

/** Snapshot an toàn khi đã đăng nhập mà chưa có nhân vật (needsSetup). */
export function emptySnapshot(now: number): AppSnapshot {
  const iso = new Date(now).toISOString();
  return {
    needsSetup: true,
    character: {
      id: 'chua-tao',
      daoName: 'Chưa tạo nhân vật',
      spiritRootKey: 'hoang_trung',
      spiritRootName: 'Chưa Khai Linh',
      qiClass: 'hoang',
      qiGrade: 'trung',
      gender: 'nam',
      avatarUrl: null,
      primaryElement: balance.elements[0],
      elements: [balance.elements[0]],
      realmKey: balance.realms[0].key,
      realmName: balance.realms[0].name,
      subRealmName: balance.subRealms[0].name,
      cultivationXp: 0,
      daoAgeDays: 0,
      meritPoints: 0,
      streakDays: 0,
      fullDayStreak7Count: 0,
      equippedFrameId: null,
      equippedSouvenirIds: [],
      equippedBackgroundId: null,
      equippedOutfitId: null,
      equippedPetId: null,
      createdAt: iso,
    },
    incomeSources: [],
    incomeEvents: [],
    balanceRecords: [],
    currentBalance: 0,
    goal: {
      id: 'chua-co',
      name: 'Chưa đặt mục tiêu',
      targetAmount: 0,
      currentAmount: 0,
      savePercent: balance.goal.defaultPercent,
      periodSavedAmount: 0,
      periodTargetAmount: 0,
      completedCount: 0,
    },
    missions: [],
    meritLedger: [],
    medals: [],
    shopItems: shopItems(),
    inventory: [],
    idleArray: {accumulatedHours: 0, pendingCultivationXp: 0, lastCollectedAt: iso},
    streakCalendar: [],
    withdrawContext: {freeWaiversRemaining: balance.withdraw.freeWaiversPerQuarter, depositCount: 0, reconcileCount: 0},
    claimedAchievements: [],
  };
}

export function buildSnapshot(rows: DbRows, now: number): AppSnapshot {
  const c = rows.character;
  if (!c) return emptySnapshot(now);

  const rootKey = safeRootKey(c.root_tier);
  const parsed = parseRootKey(rootKey)!;
  const realmIdx = realmIndexOfKey(c.realm);
  const tuvi = n(c.cultivation);
  const info = realmInfo(tuvi, realmIdx);
  const elements = (c.root_elements.length ? c.root_elements : [balance.elements[0]]) as ElementName[];
  const currentBalance = currentBalanceOf(rows);
  const percent = rows.finance ? n(rows.finance.target_percent) : balance.goal.defaultPercent;
  const shop = shopItems();
  const avatarRow = rows.inventory.find((i) => i.item_id === AVATAR_ITEM_ID);
  const isHidden = (id: string) =>
    id === AVATAR_ITEM_ID || id.startsWith(ACHIEVEMENT_ITEM_PREFIX) || id.startsWith(DANH_HIEU_PREFIX) || id.startsWith(VIEN_MAN_PREFIX) || id.startsWith(NGUYEN_THAN_PREFIX) || id.startsWith(PHAP_BAO_PREFIX) || id.startsWith(CP_PREFIX) || id === CP_TU_SOI_ID || id === CP_NHAP_MON_ID || id === TICH_TIEU_CFG_ID;
  const claimedAchievements = rows.inventory
    .filter((i) => i.item_id.startsWith(ACHIEVEMENT_ITEM_PREFIX))
    .map((i) => ({id: i.item_id.slice(ACHIEVEMENT_ITEM_PREFIX.length), claimedAt: i.obtained_at}));
  const inventory: InventoryItem[] = rows.inventory.filter((i) => !isHidden(i.item_id)).map((i) => ({
    itemId: i.item_id,
    purchasedAt: i.obtained_at,
    equipped: i.equipped,
    // Đan lưu dự phòng dạng souvenir khi CSDL chưa nhận loại 'pill' (migration D-24) — vẫn là đan.
    itemType: normalizedType(i),
    meta: i.meta ?? null,
  }));

  const sourceName = (id: string) => rows.incomeSources.find((s) => s.id === id)?.name ?? 'Nguồn thu';
  const received = rows.incomeEvents.filter((e) => e.status === 'received').sort((a, b) => a.at.localeCompare(b.at));
  const lastIncome = received[received.length - 1];

  const balanceRecords: BalanceRecord[] = rows.balanceRecords.map((r) => ({
    id: r.id,
    amount: n(r.amount),
    delta: n(r.amount) - n(r.prev_amount),
    note: r.reason === TICH_TIEU_REASON ? TICH_TIEU_NOTE : r.reason && r.reason !== 'chua-chon' ? r.reason : BALANCE_NOTE[r.type],
    recordedAt: r.at,
  }));
  const periodStart = lastIncome ? lastIncome.at : c.created_at;
  const periodSavedAmount = rows.balanceRecords
    .filter((r) => r.at >= periodStart)
    .reduce((s, r) => s + Math.max(0, n(r.amount) - n(r.prev_amount)), 0);

  const today = vnDate(now);
  const doneToday = new Set(
    rows.missions.filter((m) => m.date === today && m.status === 'done').map((m) => m.mission_key),
  );
  const missions: DailyMission[] = MISSION_KEYS.map((key) => ({
    id: `${today}:${key}`,
    key,
    title: MISSION_META[key].title,
    description: MISSION_META[key].description,
    meritReward: balance.mission.rewards[key],
    completed: doneToday.has(key),
  }));

  const checkInDays = new Set(
    rows.missions.filter((m) => m.mission_key === 'checkIn' && m.status === 'done').map((m) => m.date),
  );
  const streakCalendar: StreakDayStatus[] = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = vnDate(now - i * DAY_MS);
    const dow = new Date(`${d}T00:00:00Z`).getUTCDay();
    streakCalendar.push({
      label: WEEKDAY[dow],
      dateLabel: `${d.slice(8, 10)}/${d.slice(5, 7)}`,
      completed: checkInDays.has(d),
      isToday: i === 0,
    });
  }

  const ownedMedals = new Map(rows.medals.map((m) => [m.medal_id, m.obtained_at]));
  const medalRealm = new Map(rows.medals.map((m) => [m.medal_id, m.from_realm ?? null]));
  const medals: Medal[] = medalCatalog().map((m) => ({
    id: m.id,
    name: m.name,
    rarityKey: m.rarity,
    rarityName: m.rarityName,
    buffPercent: Math.round(m.buff * 100),
    owned: ownedMedals.has(m.id),
    unlockedAt: ownedMedals.get(m.id) ?? null,
    fromRealm: medalRealm.get(m.id) ?? null,
  }));

  const idle = pendingIdle(rows, now);

  return {
    needsSetup: false,
    character: {
      id: c.user_id,
      daoName: c.dao_name,
      spiritRootKey: rootKey,
      spiritRootName: rootKeyName(rootKey),
      qiClass: parsed.qiClass,
      qiGrade: parsed.qiGrade,
      gender: c.gender === 'nu' ? 'nu' : 'nam',
      avatarUrl: c.avatar_url ?? ((avatarRow?.meta as {avatarUrl?: string} | null)?.avatarUrl ?? null),
      primaryElement: elements[0],
      elements,
      realmKey: info.key as AppSnapshot['character']['realmKey'],
      realmName: info.name,
      subRealmName: info.subName,
      cultivationXp: Math.floor(tuvi),
      daoAgeDays: Math.max(0, Math.floor((now - Date.parse(c.created_at)) / DAY_MS)),
      meritPoints: meritTotal(rows),
      streakDays: c.streak_days,
      fullDayStreak7Count: 0,
      ...equippedFields(inventory),
      showOnLeaderboard: c.show_on_leaderboard !== false,
      createdAt: c.created_at,
    },
    incomeSources: rows.incomeSources.map((s) => ({id: s.id, name: s.name, payDay: s.day_of_month, isActive: s.active})),
    incomeEvents: received.map((e) => ({
      id: e.id,
      sourceId: e.source_id,
      sourceName: sourceName(e.source_id),
      amount: n(e.amount),
      suggestedSaveAmount: Math.round(n(e.amount) * percent),
      receivedAt: e.at,
    })),
    balanceRecords,
    currentBalance,
    goal: {
      id: rows.goal?.id ?? 'chua-co',
      name: rows.goal?.name ?? 'Chưa đặt mục tiêu',
      targetAmount: rows.goal ? n(rows.goal.amount) : 0,
      currentAmount: currentBalance,
      savePercent: percent,
      periodSavedAmount,
      periodTargetAmount: lastIncome ? Math.round(n(lastIncome.amount) * percent) : 0,
      completedCount: rows.goalsDone,
    },
    missions,
    meritLedger: rows.merit.map((m) => ({
      id: m.id,
      delta: m.delta,
      reason: m.ref_id?.startsWith(ACHIEVEMENT_REF_PREFIX)
        ? MERIT_REASON.achievement
        : m.ref_id?.startsWith('admin:')
          ? MERIT_REASON.admin
          : m.ref_id?.startsWith('phan-ra:')
            ? MERIT_REASON.decompose
            : MERIT_REASON[m.reason],
      createdAt: m.at,
    })),
    medals,
    shopItems: shop,
    inventory,
    idleArray: {
      accumulatedHours: Math.round(idle.hours * 10) / 10,
      pendingCultivationXp: Math.floor(idle.gain),
      lastCollectedAt: c.last_collect_at,
    },
    streakCalendar,
    withdrawContext: {
      freeWaiversRemaining: c.free_waivers_left,
      // D-42: Tích Tiểu không tính là lần nạp cho điều kiện Thiên kiếp.
      depositCount: rows.balanceRecords.filter((r) => r.type === 'deposit' && r.reason !== TICH_TIEU_REASON).length,
      reconcileCount: rows.balanceRecords.filter((r) => r.type === 'reconcile').length,
    },
    claimedAchievements,
    tichTieu: stateFromRows(rows.inventory, rows.balanceRecords),
    nguyenThan: rows.inventory.map((i) => ownedFromRow(i)).filter((x): x is NonNullable<typeof x> => x !== null),
    phapBao: rows.inventory.map((i) => phapBaoFromRow(i)).filter((x): x is NonNullable<typeof x> => x !== null),
    congPhap: rows.inventory.map((i) => cpFromRow(i)).filter((x): x is NonNullable<typeof x> => x !== null),
    cpTuSoi: tuSoiFromRows(rows.inventory),
    cpNhapMon: rows.inventory.some((i) => i.item_id === CP_NHAP_MON_ID),
    vienMan: rows.inventory
      .filter((i) => i.item_id.startsWith(VIEN_MAN_PREFIX))
      .map((i) => {
        const v = ((i.meta ?? {}) as {vienMan?: {hit?: boolean; chosen?: boolean | null; done?: boolean}}).vienMan ?? {};
        return {realmKey: i.item_id.slice(VIEN_MAN_PREFIX.length), hit: Boolean(v.hit), chosen: typeof v.chosen === 'boolean' ? v.chosen : null, done: Boolean(v.done)};
      }),
    // D-60: danh hiệu đang dùng có thể là danh hiệu thành tựu (`thanh-tuu-<id>`) hoặc danh hiệu cảnh giới/chuỗi/công pháp (`danh-hieu-<id>`)
    equippedTitleId: (() => {
      const r = rows.inventory.find((i) => (i.item_id.startsWith(ACHIEVEMENT_ITEM_PREFIX) || i.item_id.startsWith(DANH_HIEU_PREFIX)) && i.equipped);
      if (!r) return null;
      return r.item_id.startsWith(DANH_HIEU_PREFIX) ? r.item_id.slice(DANH_HIEU_PREFIX.length) : r.item_id.slice(ACHIEVEMENT_ITEM_PREFIX.length);
    })(),
    achievementHistory: historyFromRows(rows),
  };
}

// ---------- Kế hoạch ghi ----------
export interface SettingsInput {
  daoName?: string;
  payDay: number;
  savePercent: number;
  goalName: string;
  goalTarget: number;
  initialBalance: number;
  gender?: 'nam' | 'nu';
}

function clamp(x: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, x));
}

export function normalizeSettings(input: SettingsInput) {
  const daoName = (input.daoName ?? '').trim().slice(0, 20);
  return {
    daoName: daoName.length >= 2 ? daoName : 'Vô Danh Đạo Hữu',
    payDay: clamp(Math.round(input.payDay) || 1, 1, 31),
    savePercent: clamp(input.savePercent, balance.goal.minPercent, balance.goal.maxPercent),
    goalName: input.goalName.trim().slice(0, 60) || 'Quỹ mục tiêu',
    goalTarget: Math.max(1, Math.round(input.goalTarget) || 1),
    initialBalance: Math.max(0, Math.round(input.initialBalance) || 0),
  };
}

/** Khai Linh lần đầu: random tư chất (SIU) + 1 hệ Ngũ hành bản mệnh bằng crypto, lưu TRƯỚC khi hiện kết quả (INV-04). */
export function planNewCharacter(input: SettingsInput, now: number, rand: () => number = cryptoRandom) {
  const s = normalizeSettings(input);
  const root = rollSpiritRoot(rand);
  const element = balance.elements[Math.min(balance.elements.length - 1, Math.floor(rand() * balance.elements.length))];
  const iso = new Date(now).toISOString();
  return {
    settings: s,
    character: {
      dao_name: s.daoName,
      gender: input.gender === 'nu' ? 'nu' : 'nam',
      root_tier: makeRootKey(root.qiClass, root.qiGrade),
      root_elements: [element],
      realm: balance.realms[0].key,
      sub_realm: 0,
      cultivation: 0,
      last_collect_at: iso,
      last_seen_at: iso,
    },
    incomeSource: {name: 'Lương', day_of_month: s.payDay, is_primary: true, active: true},
    goal: {name: s.goalName, amount: s.goalTarget, status: 'active' as const},
    balanceRecord:
      s.initialBalance > 0
        ? {amount: s.initialBalance, prev_amount: 0, type: 'deposit' as const, reason: 'Số dư ban đầu', at: iso}
        : null,
  };
}

/** Thu tu vi treo tới `now`: sự kiện idle (nếu > 0) + bản vá characters. Đồng hồ lùi → không cộng, không dời mốc. */
export function planCollect(rows: DbRows, now: number) {
  const c = rows.character!;
  const idle = pendingIdle(rows, now);
  const realmIdx = realmIndexOfKey(c.realm);
  if (idle.clockRewound) {
    return {event: null, patch: null, tuviAfter: n(c.cultivation), gain: 0, clockRewound: true};
  }
  const tuviAfter = n(c.cultivation) + idle.gain;
  const iso = new Date(now).toISOString();
  return {
    event: idle.gain > 0 ? {kind: 'idle' as const, delta: idle.gain, at: iso} : null,
    patch: {
      cultivation: tuviAfter,
      sub_realm: dbSubRealm(realmInfo(tuviAfter, realmIdx).subIndex),
      last_collect_at: iso,
      last_seen_at: new Date(idle.lastSeenAt).toISOString(),
      updated_at: iso,
    },
    tuviAfter,
    gain: idle.gain,
    clockRewound: false,
  };
}

/**
 * Cập nhật số dư (US-05/06 phần cơ bản): tự thu trước, rồi phân loại
 * tăng → deposit; giảm ≤ withdraw.minorAdjust → adjust (không phạt); giảm lớn hơn → withdraw + phạt engine.
 * Chọn lý do/miễn phạt là US-07: tạm ghi reason 'chua-chon'.
 */
export function planBalanceUpdate(
  rows: DbRows,
  newAmount: number,
  now: number,
  note?: string,
  /** US-07: lý do rút; miễn phạt khi Rút viên mãn (INV-05) hoặc dùng lượt miễn phạt. */
  opts: {reason?: string; noPenalty?: boolean} = {},
) {
  const c = rows.character!;
  const amount = Math.max(0, Math.round(newAmount));
  const prev = currentBalanceOf(rows);
  const collect = planCollect(rows, now);
  const delta = amount - prev;
  const iso = new Date(now).toISOString();
  let type: BalanceRow['type'] = 'deposit';
  let p = 0;
  if (delta < 0 && -delta <= balance.withdraw.minorAdjust) type = 'adjust';
  else if (delta < 0) {
    type = 'withdraw';
    p = opts.noPenalty ? 0 : penalty({
      tuvi: collect.tuviAfter,
      realmIndex: realmIndexOfKey(c.realm),
      withdrawn: -delta,
      balanceBefore: prev,
      hasTho: c.root_elements.includes('Thổ'),
    }).penalty;
  } else if (delta === 0) type = 'adjust';
  const tuviAfter = collect.tuviAfter - p;
  return {
    collect,
    record: {
      amount,
      prev_amount: prev,
      type,
      reason: type === 'withdraw' ? opts.reason ?? 'chua-chon' : note ?? null,
      penalty: p,
      at: iso,
    },
    penaltyEvent: p > 0 ? {kind: 'penalty' as const, delta: -p, at: iso} : null,
    patch: {
      ...(collect.patch ?? {last_seen_at: c.last_seen_at, updated_at: iso}),
      cultivation: tuviAfter,
      sub_realm: dbSubRealm(realmInfo(tuviAfter, realmIndexOfKey(c.realm)).subIndex),
    },
  };
}

export const WITHDRAW_REASON_LABEL: Record<string, string> = {
  goal: 'Chi quỹ mục tiêu',
  health: 'Khẩn cấp sức khỏe',
  family: 'Gia đình',
  work: 'Công việc',
  unplanned: 'Tiêu không kế hoạch',
  other: 'Khác',
};

/**
 * US-07 — Rút linh thạch: kiểm tra số tiền, xét Rút viên mãn (lý do quỹ mục tiêu + quỹ đã đạt 100%, INV-05),
 * lượt miễn phạt (còn lượt thì không phạt, trừ 1 lượt), điều chỉnh nhỏ ≤ minorAdjust không phạt.
 */
export function planWithdraw(rows: DbRows, amount: number, reasonId: string, useWaiver: boolean, now: number) {
  const c = rows.character!;
  const prev = currentBalanceOf(rows);
  const amt = Math.round(amount);
  if (!(amt > 0)) return {ok: false as const, error: 'Nhập số tiền rút lớn hơn 0.'};
  if (amt > prev) return {ok: false as const, error: 'Số tiền rút lớn hơn số dư hiện có.'};
  const minor = amt <= balance.withdraw.minorAdjust;
  const goalAmount = rows.goal ? n(rows.goal.amount) : 0;
  const fulfilled = reasonId === 'goal' && goalAmount > 0 && prev >= goalAmount;
  const waived = !minor && !fulfilled && useWaiver && c.free_waivers_left > 0;
  if (useWaiver && !minor && !fulfilled && c.free_waivers_left <= 0) return {ok: false as const, error: 'Quý này đã hết lượt miễn phạt.'};
  const label = WITHDRAW_REASON_LABEL[reasonId] ?? 'Khác';
  const plan = planBalanceUpdate(rows, prev - amt, now, undefined, {
    reason: `${label}${fulfilled ? ' (Rút viên mãn)' : waived ? ' (Miễn phạt)' : ''}`,
    noPenalty: fulfilled || waived,
  });
  return {
    ok: true as const,
    ...plan,
    patch: waived ? {...plan.patch, free_waivers_left: c.free_waivers_left - 1} : plan.patch,
    result: {amount: amt, penalty: Number(plan.record.penalty), fulfilled, waived, minor},
  };
}

/**
 * Bấm nhiệm vụ ngày (D-24, luồng đầy đủ): xong → done + CH thưởng; Điểm danh nối chuỗi ngày và cộng tu vi,
 * Nhịn Tâm ma cộng tu vi (balance.dailyCultivation); đủ 5 nhiệm vụ → thưởng Viên mãn ngày; chuỗi chia hết 7 → thưởng chuỗi.
 * Bấm bỏ → đảo ngược đúng những gì đã cộng (reason 'undo', sự kiện tu vi âm).
 */
export function planToggleMission(rows: DbRows, key: DailyMissionKey, now: number) {
  const c = rows.character!;
  const date = vnDate(now);
  const yesterday = vnDate(now - DAY_MS);
  const iso = new Date(now).toISOString();
  const doneToday = new Set(rows.missions.filter((m) => m.date === date && m.status === 'done').map((m) => m.mission_key));
  const wasDone = doneToday.has(key);
  const nowDone = !wasDone;
  const sign = nowDone ? 1 : -1;
  const merits: {delta: number; reason: MeritRow['reason']; ref_id: string; at: string}[] = [];
  const reward = balance.mission.rewards[key];
  merits.push({delta: sign * reward, reason: nowDone ? 'mission' : 'undo', ref_id: `${date}:${key}`, at: iso});

  const netMerit = (ref: string) => rows.merit.filter((m) => m.ref_id === ref).reduce((t, m) => t + m.delta, 0);
  let streak = c.streak_days;
  let tuviDelta = 0;
  const dc = balance.dailyCultivation;
  if (key === 'checkIn') {
    if (nowDone) {
      const hadYesterday = rows.missions.some((m) => m.date === yesterday && m.mission_key === 'checkIn' && m.status === 'done');
      streak = hadYesterday ? c.streak_days + 1 : 1;
      tuviDelta = Math.min(dc.checkInMax, dc.checkInBase + dc.checkInPerStreakDay * streak);
      const ref7 = `${date}:streak7`;
      if (streak % 7 === 0 && netMerit(ref7) <= 0) merits.push({delta: balance.mission.rewards.streak7, reason: 'streak', ref_id: ref7, at: iso});
    } else {
      tuviDelta = -Math.min(dc.checkInMax, dc.checkInBase + dc.checkInPerStreakDay * c.streak_days);
      streak = Math.max(0, c.streak_days - 1);
      const ref7 = `${date}:streak7`;
      if (netMerit(ref7) > 0) merits.push({delta: -balance.mission.rewards.streak7, reason: 'undo', ref_id: ref7, at: iso});
    }
  }
  if (key === 'abstain') tuviDelta = sign * dc.abstain;

  const after = new Set(doneToday);
  if (nowDone) after.add(key);
  else after.delete(key);
  const refFull = `${date}:fullDay`;
  const allDone = MISSION_KEYS.every((k) => after.has(k));
  if (allDone && netMerit(refFull) <= 0) merits.push({delta: balance.mission.rewards.fullDay, reason: 'fullDay', ref_id: refFull, at: iso});
  if (!allDone && netMerit(refFull) > 0) merits.push({delta: -balance.mission.rewards.fullDay, reason: 'undo', ref_id: refFull, at: iso});

  const tuviBefore = n(c.cultivation);
  const tuviAfter = Math.max(0, tuviBefore + tuviDelta);
  return {
    mission: {date, mission_key: key, status: nowDone ? ('done' as const) : ('open' as const), done_at: nowDone ? iso : null},
    merits,
    /** Giữ tên cũ cho mã gọi trước đây: phần thưởng của chính nhiệm vụ. */
    merit: merits[0],
    event: tuviDelta !== 0 ? {kind: 'daily' as const, delta: tuviAfter - tuviBefore, at: iso} : null,
    patch: {
      streak_days: streak,
      cultivation: tuviAfter,
      sub_realm: dbSubRealm(realmInfo(tuviAfter, realmIndexOfKey(c.realm)).subIndex),
      updated_at: iso,
    },
    nowDone,
    fullDay: allDone && nowDone && netMerit(refFull) <= 0,
  };
}

/** Mua ở Tàng Bảo Các (D-23): kiểm tra mở bán, CH, hộp mù random bằng crypto. */
export function planBuy(rows: DbRows, itemId: string, rand?: () => number): PurchasePlan {
  return planPurchase(itemId, rows.inventory, meritTotal(rows), rows.character?.realm ?? 'luyen-khi', 0, rand);
}

/** Trang bị/gỡ: khung, nền, ngoại trang, Linh Thú chỉ 1 món; trang bị 1 món mỗi ô. */
export function planEquip(rows: DbRows, itemId: string) {
  return planEquipToggle(rows.inventory, itemId);
}

/** Dùng cho màn Hồ sơ: tốc độ tu luyện từ snapshot (không cần dòng bảng). */
export function rateFromSnapshot(s: AppSnapshot): number {
  const buff = s.medals.filter((m) => m.owned).reduce((acc, m) => acc + m.buffPercent / 100, 0) + tichTieuBuff(s);
  return cultivationRate({
    balance: s.currentBalance,
    avgIncome: averageIncome(s.incomeEvents.map((e) => e.amount)),
    rootKey: s.character.spiritRootKey,
    buff,
  });
}
