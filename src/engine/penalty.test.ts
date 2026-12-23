import {describe, expect, it} from 'vitest';
import {balance} from '../config/balance';
import {penalty} from './penalty';

const TRUC_CO = 1; // ngưỡng 25.000 (D-40)

describe('penalty – E4 (BR-06)', () => {
  it('ví dụ GDD: rút 2tr / 10tr, đã tích 50.000 → trừ 3.000', () => {
    const r = penalty({tuvi: 75_000, realmIndex: TRUC_CO, withdrawn: 2_000_000, balanceBefore: 10_000_000, hasTho: false});
    expect(r.penalty).toBe(3_000);
    expect(r.tuviAfter).toBe(72_000);
  });

  it('hệ Thổ giảm 10%: 3.000 → 2.700', () => {
    const r = penalty({tuvi: 75_000, realmIndex: TRUC_CO, withdrawn: 2_000_000, balanceBefore: 10_000_000, hasTho: true});
    expect(r.penalty).toBe(2_700);
  });

  it('làm tròn xuống', () => {
    const r = penalty({tuvi: 25_000 + 1_001, realmIndex: TRUC_CO, withdrawn: 1, balanceBefore: 3, hasTho: false});
    expect(r.penalty).toBe(100); // 1/3 × 0,3 × 1.001 = 100,1
  });

  it('rút quá số dư: tỷ lệ kẹp về 1', () => {
    const r = penalty({tuvi: 75_000, realmIndex: TRUC_CO, withdrawn: 50_000_000, balanceBefore: 10_000_000, hasTho: false});
    expect(r.penalty).toBe(15_000);
  });

  it('chưa tích gì trong cảnh giới hoặc số dư trước = 0 → không phạt', () => {
    expect(penalty({tuvi: 25_000, realmIndex: TRUC_CO, withdrawn: 1_000, balanceBefore: 10_000, hasTho: false}).penalty).toBe(0);
    expect(penalty({tuvi: 50_000, realmIndex: TRUC_CO, withdrawn: 1_000, balanceBefore: 0, hasTho: false}).penalty).toBe(0);
  });

  it('INV-05: phạt không bao giờ làm rớt đại cảnh giới (quét mọi cảnh giới, nhiều mức rút)', () => {
    balance.realms.forEach((realm, idx) => {
      for (const extra of [0, 1, 777, 12_345, 5_000_000]) {
        for (const ratio of [0.01, 0.5, 1, 3]) {
          for (const hasTho of [false, true]) {
            const r = penalty({tuvi: realm.threshold + extra, realmIndex: idx, withdrawn: ratio * 1_000_000, balanceBefore: 1_000_000, hasTho});
            expect(r.tuviAfter).toBeGreaterThanOrEqual(realm.threshold);
            expect(r.penalty).toBeGreaterThanOrEqual(0);
          }
        }
      }
    });
  });
});
