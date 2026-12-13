import {balance} from '../config/balance';

export interface PenaltyInput {
  /** TV: tu vi hiện tại. */
  tuvi: number;
  /** Đại cảnh giới hiện tại của nhân vật (chỉ số trong balance.realms). */
  realmIndex: number;
  /** S_rút: số tiền rút. */
  withdrawn: number;
  /** S_trước: số dư trước khi rút. */
  balanceBefore: number;
  /** Có hệ Thổ thì P giảm elementPerks.Tho.penaltyReduction. */
  hasTho: boolean;
}

export interface PenaltyResult {
  /** P: tu vi bị trừ (số nguyên, làm tròn xuống). */
  penalty: number;
  /** Tu vi sau phạt, không thấp hơn ngưỡng đại cảnh giới hiện tại (INV-05). */
  tuviAfter: number;
}

/** Sai số dấu phẩy động khi làm tròn xuống (vd 2999,9999999996 phải ra 3000). */
const FLOOR_EPSILON = 1e-9;

/**
 * Phạt tẩu hỏa nhập ma (BR-06):
 * P = floor(min(1, S_rút / S_trước) × penaltyRate × (TV − TV_ngưỡng)), hệ Thổ × (1 − penaltyReduction).
 * Các nhánh miễn phạt (nhập nhầm, điều chỉnh nhỏ, rút viên mãn, lượt miễn) làm ở US-07.
 */
export function penalty(input: PenaltyInput): PenaltyResult {
  const realm = balance.realms[input.realmIndex];
  if (!realm) throw new Error(`Đại cảnh giới không hợp lệ: ${input.realmIndex}`);
  const floorTuvi = realm.threshold;
  const accumulated = input.tuvi - floorTuvi;
  if (accumulated <= 0 || input.withdrawn <= 0 || input.balanceBefore <= 0) {
    return {penalty: 0, tuviAfter: input.tuvi};
  }
  const ratio = Math.min(1, input.withdrawn / input.balanceBefore);
  let raw = ratio * balance.withdraw.penaltyRate * accumulated;
  if (input.hasTho) raw *= 1 - balance.elementPerks.Tho.penaltyReduction;
  const p = Math.max(0, Math.min(Math.floor(raw + FLOOR_EPSILON), Math.floor(accumulated)));
  return {penalty: p, tuviAfter: Math.max(floorTuvi, input.tuvi - p)};
}
