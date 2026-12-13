import {balance} from '../config/balance';
import {rootKeyMultiplier, type SpiritRootKey} from '../config/linhCan';

/** Khóa linh căn dạng `hoang_trung` (D-22, hệ tư chất SIU). */
export type {SpiritRootKey};

export interface RateInput {
  /** S: số dư hiện tại (đồng). */
  balance: number;
  /** TN_tb: thu nhập trung bình một kỳ; null khi chưa có khoản thu nào (không áp trần). */
  avgIncome: number | null;
  /** Linh căn quyết định H_lc. */
  rootKey: SpiritRootKey;
  /** B: tổng buff huân chương đã cộng (vd 0,05 = +5%). Bị kẹp trong [0, medal.buffCap]. */
  buff: number;
  /** Đang trong Linh khí triều dâng thì R × payday.surgeMultiplier. */
  surge?: boolean;
}

/** H_lc = hệ số Phẩm Cấp × hệ số Phẩm Chất (balance.spiritRoot, D-22). */
export function rootMultiplier(rootKey: SpiritRootKey): number {
  return rootKeyMultiplier(rootKey);
}

/** Kẹp tổng buff huân chương trong [0, medal.buffCap]. */
export function clampBuff(buff: number): number {
  if (!Number.isFinite(buff) || buff <= 0) return 0;
  return Math.min(buff, balance.medal.buffCap);
}

/**
 * TN_tb = trung bình income.averagePeriods kỳ thu gần nhất.
 * `incomes` xếp theo thời gian (cũ → mới). Rỗng thì trả null (chưa áp trần).
 */
export function averageIncome(incomes: readonly number[]): number | null {
  const recent = incomes.slice(-balance.income.averagePeriods);
  if (recent.length === 0) return null;
  return recent.reduce((sum, x) => sum + x, 0) / recent.length;
}

/** Số dư dùng để tính R sau khi áp trần rate.balanceCapIncomes × TN_tb. */
export function cappedBalance(s: number, avgIncome: number | null): number {
  if (!Number.isFinite(s) || s <= 0) return 0;
  if (avgIncome === null) return s;
  return Math.min(s, balance.rate.balanceCapIncomes * Math.max(0, avgIncome));
}

/**
 * Tốc độ tu luyện R (tu vi mỗi giờ), GDD "Công thức tu vi":
 * R = base × √(min(S, balanceCapIncomes × TN_tb) / unit) × H_lc × (1 + B) [× surgeMultiplier]
 */
export function cultivationRate(input: RateInput): number {
  const s = cappedBalance(input.balance, input.avgIncome);
  if (s <= 0) return 0;
  const r =
    balance.rate.base *
    Math.sqrt(s / balance.rate.unit) *
    rootMultiplier(input.rootKey) *
    (1 + clampBuff(input.buff));
  return input.surge ? r * balance.payday.surgeMultiplier : r;
}
