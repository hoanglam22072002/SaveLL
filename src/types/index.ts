import {balance} from '../config/balance';

export type RealmKey = (typeof balance.realms)[number]['key'];
export type {SpiritRootKey, QiClass, QiGrade} from '../config/linhCan';
import type {QiClass, QiGrade, SpiritRootKey} from '../config/linhCan';
export type ElementName = (typeof balance.elements)[number];
export type MedalRarityKey = (typeof balance.medal.rarities)[number]['key'];
export type ShopItemType = 'frame' | 'souvenir' | 'gear-box' | 'egg' | 'background' | 'outfit' | 'pill' | 'phap-tuong' | 'phap-bao' | 'cong-phap';
/** Loại đồ trong túi (bảng inventory.item_type). Hộp mù khi mua ra luôn 'gear' hoặc 'pet'. */
export type InventoryType = 'frame' | 'souvenir' | 'background' | 'outfit' | 'pet' | 'gear' | 'pill' | 'phap-tuong';
export type GearSlot =
  | 'vu_khi' | 'giap' | 'mu' | 'bao_tay' | 'giay' | 'ho_uyen' | 'day_chuyen' | 'ngoc_boi' | 'that_lung' | 'nhan';
/** D-76: 5 loại vũ khí (ô vu_khi). Đồ cũ không có trường này = Kiếm. */
export type WeaponType = 'kiem' | 'dao' | 'thuong' | 'cung' | 'truong';
export interface InventoryMeta {
  slot?: GearSlot;
  weaponType?: WeaponType;
  qiClass?: QiClass;
  qiGrade?: QiGrade;
  petId?: string;
  /** Viên đan: mã đan trong shop.catalog. */
  pillId?: string;
  /** Chỉ số trang bị (SIU), tính lúc mở hộp. */
  stats?: StatBlock;
  roll?: number;
  /** D-27: mã pháp tướng (dòng lưu dự phòng dạng souvenir khi CSDL chưa nhận loại 'phap-tuong'). */
  phapTuongId?: string;
  /** D-27: trang bị đã khóa (chống phân rã nhầm). */
  locked?: boolean;
  /** D-25: dòng ẩn đánh dấu thành tựu đã nhận. */
  achievementId?: string;
}
export interface StatBlock {
  khiHuyet: number;
  lucLuong: number;
  phongThu: number;
  tocDo: number;
  chiMang: number;
}

export interface Character {
  id: string;
  daoName: string;
  spiritRootKey: SpiritRootKey;
  spiritRootName: string;
  /** D-22: Phẩm Cấp và Phẩm Chất linh căn (hệ tư chất SIU). */
  qiClass: QiClass;
  qiGrade: QiGrade;
  /** D-23: giới tính nhân vật, chọn lúc Khai Linh (ảnh nam/nữ). */
  gender: 'nam' | 'nu';
  /** Ảnh đại diện riêng (null = mặt nhân vật). Ảnh tải lên lưu dạng JPEG 160px. */
  avatarUrl: string | null;
  primaryElement: ElementName;
  elements: ElementName[];
  realmKey: RealmKey;
  realmName: string;
  subRealmName: string;
  cultivationXp: number;
  daoAgeDays: number;
  meritPoints: number;
  streakDays: number;
  fullDayStreak7Count: number;
  equippedFrameId: string | null;
  equippedSouvenirIds: string[];
  /** D-23: nền Động phủ, ngoại trang, Linh Thú đang dùng (null = mặc định). */
  equippedBackgroundId: string | null;
  equippedOutfitId: string | null;
  equippedPetId: string | null;
  /** D-27: pháp tướng đang dùng (null = pháp tướng mặc định theo cảnh giới). */
  equippedPhapTuongId?: string | null;
  /** D-31: hiện đạo hiệu trên bảng xếp hạng (mặc định có; tự tắt được). */
  showOnLeaderboard?: boolean;
  createdAt: string;
}

export interface IncomeSource {
  id: string;
  name: string;
  payDay: number; // 1..31
  isActive: boolean;
}

export interface IncomeEvent {
  id: string;
  sourceId: string;
  sourceName: string;
  amount: number;
  suggestedSaveAmount: number;
  receivedAt: string;
}

export interface BalanceRecord {
  id: string;
  amount: number;
  delta: number;
  note: string;
  recordedAt: string;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  savePercent: number; // e.g. 0.20
  periodSavedAmount: number;
  periodTargetAmount: number;
  completedCount: number;
}

export type DailyMissionKey = 'checkIn' | 'abstain' | 'miniGoal' | 'pushUps' | 'reflection';

export interface DailyMission {
  id: string;
  key: DailyMissionKey;
  title: string;
  description: string;
  meritReward: number;
  completed: boolean;
  targetLabel?: string;
}

export interface MeritLedgerEntry {
  id: string;
  delta: number;
  reason: string;
  createdAt: string;
}

export interface Medal {
  id: string;
  name: string;
  rarityKey: MedalRarityKey;
  rarityName: string;
  buffPercent: number;
  owned: boolean;
  unlockedAt: string | null;
  /** Cảnh giới đột phá đã cho huân chương này (null với huân chương thành tựu / dữ liệu cũ). D-44. */
  fromRealm?: string | null;
}

export type ShopUnlockCondition =
  | null
  | {realm: RealmKey}
  | {fullDayStreak7: number};

export interface ShopItem {
  id: string;
  type: ShopItemType;
  name: string;
  price: number;
  unlock: ShopUnlockCondition;
}

export interface InventoryItem {
  itemId: string;
  purchasedAt: string;
  equipped: boolean;
  itemType: InventoryType;
  meta?: InventoryMeta | null;
}

export interface IdleArrayState {
  accumulatedHours: number;
  pendingCultivationXp: number;
  lastCollectedAt: string;
}

export interface StreakDayStatus {
  label: string;
  dateLabel: string;
  completed: boolean;
  isToday: boolean;
}

export interface WithdrawContext {
  freeWaiversRemaining: number;
  depositCount: number;
  reconcileCount: number;
}
