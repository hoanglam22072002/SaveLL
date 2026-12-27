import type {AdminAction} from './admin';
import type {BxhKind, BxhResult} from './bangXepHang';
import type {AchievementHistory} from './thanhTuu';
import type {NguyenThanOwned} from './nguyenThan';
import type {PhapBaoOwned} from './phapBao';
import type {CongPhap, CpAction, TuSoi} from './congPhap';
import type {TichTieuState} from './tichTieu';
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
  /** D-30: tên mức thất bại và có rớt đại cảnh giới không. */
  failName?: string | null;
  dropped?: boolean;
  /** D-39: đột phá thành công từ Viên Mãn. */
  vienMan?: boolean;
}
export interface RootPillResult {
  success: boolean;
  rate: number;
  oldKey: string;
  newKey: string;
}
export type RootPillKind = 'tien-pham-dan' | 'tay-tuy-dan';

/** D-39 */
export interface VienManRecord {
  realmKey: string;
  hit: boolean;
  /** null = chưa chọn; true = tu tới Viên Mãn; false = đột phá ngay. */
  chosen: boolean | null;
  done: boolean;
}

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
  /** D-25: thành tựu đã nhận thưởng. */
  claimedAchievements?: {id: string; claimedAt: string}[];
  /** D-39: cảm ngộ Viên Mãn theo từng đại cảnh giới (hit = gặp Viên Mãn, chosen = chọn tu tới Viên Mãn, done = đã đột phá từ Viên Mãn). */
  vienMan?: VienManRecord[];
  /** D-40: Nguyên Thần đang sở hữu (tối đa 1 cái đang dùng). */
  nguyenThan?: NguyenThanOwned[];
  /** D-45: Pháp bảo đang sở hữu (tối đa 1 món đang đeo; trùng món vẫn giữ). */
  phapBao?: PhapBaoOwned[];
  /** D-42: Tích Tiểu mỗi ngày (cấu hình + các ngày đã Tích Tiểu). */
  tichTieu?: TichTieuState;
  /** D-47: các cuốn công pháp (thói quen + nhật ký luyện nằm trong cuốn đang luyện) và tự soi theo tuần. */
  congPhap?: CongPhap[];
  cpTuSoi?: TuSoi;
  /** D-51: đã nhận nhập môn Công pháp. */
  cpNhapMon?: boolean;
  /** D-36: danh hiệu đang dùng (mã thành tựu đã nhận) — null/undefined = chưa chọn. */
  equippedTitleId?: string | null;
  /** D-25: số liệu lịch sử để xét thành tựu (bản thật đếm từ bảng; bản demo ước lượng). */
  achievementHistory?: AchievementHistory;
}

export interface CpResult {
  snapshot: AppSnapshot;
  ids: string[];
  note: string | null;
  ngoDaoOk?: boolean;
}

export interface WithdrawResult {
  amount: number;
  penalty: number;
  fulfilled: boolean;
  waived: boolean;
  minor: boolean;
}

export interface AchievementClaimResult {
  title: string;
  merit: number;
  pills: string[];
  medalName: string | null;
  /** D-27: tên pháp tướng nhận được (nếu có). */
  phapTuongName?: string | null;
  /** D-40: tên Nguyên Thần nhận được (nếu có). */
  nguyenThanName?: string | null;
  /** D-45: tên Pháp bảo nhận được (nếu có). */
  phapBaoName?: string | null;
  /** D-57: tên ngoại trang nhận được (nếu có). */
  ngoaiTrangName?: string | null;
}

export interface Repository {
  /** 'mock' = dữ liệu giả trong bộ nhớ (chưa lưu thật); 'supabase' = dữ liệu thật trên Supabase. */
  readonly kind: 'mock' | 'supabase';
  getSnapshot(): Promise<AppSnapshot>;
  toggleMissionMock(missionId: string): Promise<AppSnapshot>;
  updateBalanceMock(newAmount: number, note?: string): Promise<AppSnapshot>;
  collectIdleQiMock(): Promise<AppSnapshot>;
  toggleEquipItemMock(itemId: string): Promise<AppSnapshot>;
  /** D-27: mua nhiều cái một lần (đan, hộp mù, trứng). */
  buyItemMock(itemId: string, qty?: number): Promise<AppSnapshot>;
  /** D-27 (theo SIU): phân rã trang bị chưa mặc ra CH. */
  decomposeGearMock(ids: string[]): Promise<{snapshot: AppSnapshot; merit: number; count: number}>;
  /** D-27: khóa / mở khóa trang bị (chống phân rã nhầm). */
  toggleGearLockMock(itemId: string): Promise<AppSnapshot>;
  /** D-50: bỏ đi món trong túi (mất vĩnh viễn, không hoàn CH). */
  discardItemsMock(ids: string[]): Promise<AppSnapshot>;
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
  /** US-07: rút linh thạch (lý do, lượt miễn phạt, Rút viên mãn không phạt). */
  withdrawMock(amount: number, reasonId: string, useWaiver: boolean): Promise<{snapshot: AppSnapshot; result: WithdrawResult}>;
  /** D-26: tài khoản có quyền admin không (bảng app_admins). */
  isAdmin(): Promise<boolean>;
  /** D-26: thao tác admin để thử mọi trường hợp. */
  adminActionMock(a: AdminAction): Promise<AppSnapshot>;
  /** D-31: một bảng xếp hạng (top 50 + hạng của mình). */
  getLeaderboard(kind: BxhKind): Promise<BxhResult>;
  /** D-31: bật/tắt hiện đạo hiệu của mình trên bảng xếp hạng. */
  setLeaderboardVisibleMock(show: boolean): Promise<AppSnapshot>;
  /** D-25: nhận thưởng một thành tựu đã đạt. */
  claimAchievementMock(id: string): Promise<{snapshot: AppSnapshot; result: AchievementClaimResult}>;
  /** D-36: chọn danh hiệu đang dùng (chỉ trong số thành tựu đã nhận); null = bỏ danh hiệu. */
  setTitleMock(id: string | null): Promise<AppSnapshot>;
  /** D-39: cảm ngộ Viên Mãn khi tới Đỉnh Phong (random crypto, lưu trước khi hiện). */
  rollVienManMock(): Promise<AppSnapshot>;
  /** D-40: quay Nguyên Thần (1 lần miễn phí khi lên Nguyên Anh); kết quả lưu trước khi trả về (INV-04). */
  spinNguyenThanMock(): Promise<{snapshot: AppSnapshot; id: string}>;
  buyNguyenThanMock(id: string): Promise<AppSnapshot>;
  equipNguyenThanMock(id: string | null): Promise<AppSnapshot>;
  /** D-45: mở Bảo Hạp Pháp Bảo (random crypto, lưu trước khi trả về — INV-04); đeo / gỡ pháp bảo (theo itemId). */
  /** D-57: tienY = mã ngoại trang có hiệu ứng nhận thêm nhờ cơ duyên (nếu có). */
  openPhapBaoBoxMock(qty: number): Promise<{snapshot: AppSnapshot; ids: string[]; tienY?: string | null}>;
  equipPhapBaoMock(itemId: string | null): Promise<AppSnapshot>;
  /** D-47: mọi thao tác Công pháp (nhập môn, mua, lĩnh ngộ, luyện, chuyển tu, ngộ đạo…); random crypto, lưu trước khi trả về (INV-04). */
  congPhapMock(a: CpAction): Promise<CpResult>;
  /** D-42: bật/tắt Tích Tiểu, Tích Tiểu hôm nay (cộng số dư + CH nhiệm vụ), mua Bùa Giữ Chuỗi. */
  setTichTieuEnabledMock(enabled: boolean): Promise<AppSnapshot>;
  tichTieuMock(amount: number): Promise<AppSnapshot>;
  buyBuaGiuChuoiMock(): Promise<AppSnapshot>;
  /** D-39: gặp Viên Mãn — chọn tu tới Viên Mãn (true) hoặc bỏ, đột phá ngay (false). */
  chooseVienManMock(chosen: boolean): Promise<AppSnapshot>;
  exportJsonMock(): Promise<string>;
  importJsonMock(rawJson: string): Promise<AppSnapshot>;
  resetDemoData(): Promise<AppSnapshot>;
}
