import type {
  BalanceRecord,
  Character,
  DailyMission,
  Goal,
  IdleArrayState,
  IncomeEvent,
  IncomeSource,
  InventoryItem,
  Medal,
  MeritLedgerEntry,
  ShopItem,
  StreakDayStatus,
  WithdrawContext,
} from '../types';

export interface BreakthroughResult {
  success: boolean;
  rate: number;
  realmName: string;
  tuviLoss: number;
  medalName: string | null;
}
export interface RootPillResult {
  success: boolean;
  rate: number;
  oldKey: string;
  newKey: string;
}
export type RootPillKind = 'tien-pham-dan' | 'tay-tuy-dan';

export interface AppSnapshot {
  /** true khi đã đăng nhập nhưng chưa có nhân vật — giao diện dẫn sang Khai Linh (US-42). */
  needsSetup?: boolean;
  character: Character;
  incomeSources: IncomeSource[];
  incomeEvents: IncomeEvent[];
  balanceRecords: BalanceRecord[];
  currentBalance: number;
  goal: Goal;
  missions: DailyMission[];
  meritLedger: MeritLedgerEntry[];
  medals: Medal[];
  shopItems: ShopItem[];
  inventory: InventoryItem[];
  idleArray: IdleArrayState;
  streakCalendar: StreakDayStatus[];
  withdrawContext: WithdrawContext;
}

export interface Repository {
  /** 'mock' = dữ liệu giả trong bộ nhớ (chưa lưu thật); 'supabase' = dữ liệu thật trên Supabase. */
  readonly kind: 'mock' | 'supabase';
  getSnapshot(): Promise<AppSnapshot>;
  toggleMissionMock(missionId: string): Promise<AppSnapshot>;
  updateBalanceMock(newAmount: number, note?: string): Promise<AppSnapshot>;
  collectIdleQiMock(): Promise<AppSnapshot>;
  toggleEquipItemMock(itemId: string): Promise<AppSnapshot>;
  buyItemMock(itemId: string): Promise<AppSnapshot>;
  updateGoalSettingsMock(payload: {
    daoName?: string;
    payDay: number;
    savePercent: number;
    goalName: string;
    goalTarget: number;
    initialBalance: number;
  }): Promise<AppSnapshot>;
  /** Báo nhận lương kỳ này (US-27): ghi income_events của nguồn chính. */
  receiveIncomeMock(amount: number): Promise<AppSnapshot>;
  /** Đổi đạo hiệu, giới tính, ảnh đại diện (như SIU). */
  updateProfileMock(p: {daoName: string; gender: 'nam' | 'nu'; avatarUrl: string | null}): Promise<AppSnapshot>;
  /** D-24: đột phá đại cảnh giới bằng đan (có tỉ lệ thất bại). */
  breakthroughMock(useHoMach: boolean): Promise<{snapshot: AppSnapshot; result: BreakthroughResult}>;
  /** D-24: dùng đan tư chất (Tiến Phẩm / Tẩy Tủy). */
  useRootPillMock(kind: RootPillKind): Promise<{snapshot: AppSnapshot; result: RootPillResult}>;
  exportJsonMock(): Promise<string>;
  importJsonMock(rawJson: string): Promise<AppSnapshot>;
  resetDemoData(): Promise<AppSnapshot>;
}
