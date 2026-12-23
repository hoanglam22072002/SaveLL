import {describe, expect, it} from 'vitest';
import {averageIncome, cappedBalance, clampBuff, cultivationRate} from './rate';

describe('cultivationRate – E1 (GDD Công thức tu vi)', () => {
  it('tiêu chí US-02: 5.000.000đ, Hoàng Cấp Trung Phẩm, không buff → 70,7/giờ', () => {
    const r = cultivationRate({balance: 5_000_000, avgIncome: null, rootKey: 'hoang_trung', buff: 0});
    expect(r).toBeCloseTo(70.71, 1);
  });

  it('áp trần 24 × TN_tb: S = 50.000.000, TN_tb = 1.000.000 → như S = 24.000.000', () => {
    const capped = cultivationRate({balance: 50_000_000, avgIncome: 1_000_000, rootKey: 'hoang_trung', buff: 0});
    const same = cultivationRate({balance: 24_000_000, avgIncome: null, rootKey: 'hoang_trung', buff: 0});
    expect(capped).toBeCloseTo(same, 9);
    expect(cappedBalance(50_000_000, 1_000_000)).toBe(24_000_000);
  });

  it('chưa có khoản thu (TN_tb = null) thì không áp trần', () => {
    expect(cappedBalance(50_000_000, null)).toBe(50_000_000);
  });

  it('buff B = 0,5 bị kẹp về 0,30; buff âm coi là 0', () => {
    expect(clampBuff(0.5)).toBe(0.3);
    expect(clampBuff(-0.1)).toBe(0);
    const r = cultivationRate({balance: 5_000_000, avgIncome: null, rootKey: 'hoang_trung', buff: 0.5});
    expect(r).toBeCloseTo(70.7107 * 1.3, 3);
  });

  it('hệ số tư chất (D-41): Thần Cực ×4,32, Hoàng Hạ ×0,95', () => {
    const base = cultivationRate({balance: 5_000_000, avgIncome: null, rootKey: 'hoang_trung', buff: 0});
    expect(cultivationRate({balance: 5_000_000, avgIncome: null, rootKey: 'than_cuc', buff: 0})).toBeCloseTo(base * 4.32, 9);
    expect(cultivationRate({balance: 5_000_000, avgIncome: null, rootKey: 'hoang_ha', buff: 0})).toBeCloseTo(base * 0.95, 9);
  });

  it('Linh khí triều dâng nhân R × 2', () => {
    const base = cultivationRate({balance: 5_000_000, avgIncome: null, rootKey: 'hoang_trung', buff: 0});
    expect(cultivationRate({balance: 5_000_000, avgIncome: null, rootKey: 'hoang_trung', buff: 0, surge: true})).toBeCloseTo(base * 2, 9);
  });

  it('S ≤ 0 → R = 0', () => {
    expect(cultivationRate({balance: 0, avgIncome: null, rootKey: 'hoang_trung', buff: 0})).toBe(0);
    expect(cultivationRate({balance: -1_000, avgIncome: null, rootKey: 'than_cuc', buff: 0.3})).toBe(0);
  });

  it('TN_tb = trung bình 3 kỳ gần nhất; chưa có kỳ nào → null', () => {
    expect(averageIncome([])).toBeNull();
    expect(averageIncome([9_000_000, 1_000_000, 2_000_000, 3_000_000])).toBe(2_000_000);
  });
});
