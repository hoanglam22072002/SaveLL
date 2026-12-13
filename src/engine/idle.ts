import {balance} from '../config/balance';

/** Số mili giây trong 1 giờ (đổi đơn vị, không phải tham số cân bằng). */
export const HOUR_MS = 3_600_000;

/** Một đoạn tốc độ: từ `from` (ms) tới `from` của đoạn kế (hoặc tới lúc thu), tu vi tăng `rate` mỗi giờ. */
export interface RateSegment {
  from: number;
  rate: number;
}

export interface IdleInput {
  /** Các đoạn tốc độ, xếp tăng dần theo `from`. Đổi số dư hoặc buff thì mở đoạn mới. */
  segments: readonly RateSegment[];
  /** Lần thu tu vi trước (ms). */
  lastCollectAt: number;
  /** Thời điểm lớn nhất app từng thấy (ms), chống chỉnh giờ (BR-14). */
  lastSeenAt: number;
  /** Thời điểm hiện tại theo đồng hồ máy (ms). */
  now: number;
}

export interface IdleResult {
  /** Tu vi treo được cộng (số thực, không làm tròn). */
  gain: number;
  /** Số giờ thực sự được tính (sau khi kẹp idle.maxHours). */
  hours: number;
  /** Mốc lastSeenAt mới: không bao giờ lùi. */
  lastSeenAt: number;
  /** true khi đồng hồ máy đang lùi so với lastSeenAt: không cộng, không dời mốc. */
  clockRewound: boolean;
}

/**
 * Tu vi treo (BR-01) = Σ R_đoạn × số giờ của đoạn, chỉ trong cửa sổ
 * [lastCollectAt, lastCollectAt + idle.maxHours giờ] và không quá `now`.
 * Chống chỉnh giờ (BR-14): now < lastSeenAt thì cộng 0 và giữ nguyên mốc.
 */
export function idleGain(input: IdleInput): IdleResult {
  const {segments, lastCollectAt, lastSeenAt, now} = input;
  if (now < lastSeenAt) {
    return {gain: 0, hours: 0, lastSeenAt, clockRewound: true};
  }
  const start = lastCollectAt;
  const end = Math.min(now, lastCollectAt + balance.idle.maxHours * HOUR_MS);
  let gain = 0;
  if (end > start) {
    for (let i = 0; i < segments.length; i++) {
      const segStart = Math.max(segments[i].from, start);
      const segEnd = Math.min(i + 1 < segments.length ? segments[i + 1].from : end, end);
      if (segEnd > segStart && segments[i].rate > 0) {
        gain += (segments[i].rate * (segEnd - segStart)) / HOUR_MS;
      }
    }
  }
  return {
    gain,
    hours: Math.max(0, end - start) / HOUR_MS,
    lastSeenAt: now,
    clockRewound: false,
  };
}
