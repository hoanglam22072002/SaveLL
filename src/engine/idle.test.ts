import {describe, expect, it} from 'vitest';
import {HOUR_MS, idleGain} from './idle';
import {cultivationRate} from './rate';

const T0 = Date.UTC(2026, 11, 13, 1, 0, 0);
const R = cultivationRate({balance: 5_000_000, avgIncome: null, rootKey: 'hoang_trung', buff: 0});

describe('idleGain – E2 (BR-01)', () => {
  it('tiêu chí US-02: treo 1 giờ với 5.000.000đ Hoàng Cấp Trung Phẩm → +70,7', () => {
    const r = idleGain({segments: [{from: T0, rate: R}], lastCollectAt: T0, lastSeenAt: T0, now: T0 + HOUR_MS});
    expect(r.gain).toBeCloseTo(70.7, 1);
    expect(r.hours).toBe(1);
  });

  it('cộng theo từng đoạn khi đổi số dư', () => {
    const r = idleGain({
      segments: [{from: T0, rate: 10}, {from: T0 + 2 * HOUR_MS, rate: 40}],
      lastCollectAt: T0,
      lastSeenAt: T0,
      now: T0 + 5 * HOUR_MS,
    });
    expect(r.gain).toBeCloseTo(10 * 2 + 40 * 3, 9);
  });

  it('đoạn bắt đầu trước lần thu chỉ tính phần sau lần thu', () => {
    const r = idleGain({segments: [{from: T0, rate: 10}], lastCollectAt: T0 + HOUR_MS, lastSeenAt: T0 + HOUR_MS, now: T0 + 3 * HOUR_MS});
    expect(r.gain).toBeCloseTo(20, 9);
  });

  it('treo 100 giờ chỉ được 72 giờ', () => {
    const r = idleGain({segments: [{from: T0, rate: R}], lastCollectAt: T0, lastSeenAt: T0, now: T0 + 100 * HOUR_MS});
    expect(r.hours).toBe(72);
    expect(r.gain).toBeCloseTo(R * 72, 6);
  });

  it('đoạn mở sau mốc 72 giờ không được tính', () => {
    const r = idleGain({
      segments: [{from: T0, rate: 10}, {from: T0 + 80 * HOUR_MS, rate: 1_000}],
      lastCollectAt: T0,
      lastSeenAt: T0,
      now: T0 + 90 * HOUR_MS,
    });
    expect(r.gain).toBeCloseTo(720, 9);
  });
});

describe('idleGain – E3 chống chỉnh giờ (BR-14)', () => {
  it('đồng hồ lùi → cộng 0 và không dời mốc lastSeenAt', () => {
    const lastSeenAt = T0 + 5 * HOUR_MS;
    const r = idleGain({segments: [{from: T0, rate: R}], lastCollectAt: T0, lastSeenAt, now: T0 + 2 * HOUR_MS});
    expect(r.gain).toBe(0);
    expect(r.clockRewound).toBe(true);
    expect(r.lastSeenAt).toBe(lastSeenAt);
  });

  it('khi đồng hồ vượt lại mốc thì cộng bình thường, không nhiều hơn thời gian thật', () => {
    const lastSeenAt = T0 + 5 * HOUR_MS;
    const r = idleGain({segments: [{from: T0, rate: 10}], lastCollectAt: T0, lastSeenAt, now: T0 + 6 * HOUR_MS});
    expect(r.clockRewound).toBe(false);
    expect(r.gain).toBeCloseTo(60, 9);
    expect(r.lastSeenAt).toBe(T0 + 6 * HOUR_MS);
  });
});

describe('INV-02: không có khoản tu vi lớn tức thì', () => {
  it('nạp 1 tỷ rồi thu ngay → 0; tu vi treo luôn ≤ R × 72 giờ', () => {
    const big = cultivationRate({balance: 1_000_000_000, avgIncome: null, rootKey: 'than_cuc', buff: 0.3});
    const instant = idleGain({segments: [{from: T0, rate: big}], lastCollectAt: T0, lastSeenAt: T0, now: T0});
    expect(instant.gain).toBe(0);
    for (const hours of [0.5, 24, 72, 1_000]) {
      const r = idleGain({segments: [{from: T0, rate: big}], lastCollectAt: T0, lastSeenAt: T0, now: T0 + hours * HOUR_MS});
      expect(r.gain).toBeLessThanOrEqual(big * 72 + 1e-6);
    }
  });
});
