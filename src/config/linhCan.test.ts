import {describe, expect, it} from 'vitest';
import {
  QI_CLASSES,
  QI_GRADES,
  comboProbability,
  makeRootKey,
  parseRootKey,
  rollSpiritRoot,
  rootKeyMultiplier,
  rootKeyName,
} from './linhCan';

describe('linh căn D-22 (hệ tư chất SIU)', () => {
  it('20 tổ hợp, tổng xác suất = 100%', () => {
    let sum = 0;
    for (const c of QI_CLASSES) for (const g of QI_GRADES) sum += comboProbability(c, g);
    expect(QI_CLASSES.length * QI_GRADES.length).toBe(20);
    expect(sum).toBeCloseTo(1, 9);
  });

  it('Thần Cực = 1 phần 100.000 như SIU', () => {
    expect(comboProbability('than', 'cuc')).toBeCloseTo(0.00001, 9);
  });

  it('khóa hai chiều và tên hiển thị', () => {
    expect(makeRootKey('dia', 'thuong')).toBe('dia_thuong');
    expect(parseRootKey('dia_thuong')).toEqual({qiClass: 'dia', qiGrade: 'thuong'});
    expect(parseRootKey('tam')).toBeNull();
    expect(rootKeyName('hoang_trung')).toBe('Hoàng Cấp Trung Phẩm');
  });

  it('H_lc = hệ số Phẩm Cấp × Phẩm Chất', () => {
    expect(rootKeyMultiplier('hoang_trung')).toBe(1);
    expect(rootKeyMultiplier('than_cuc')).toBeCloseTo(4.32, 9); // D-41
    expect(rootKeyMultiplier('hoang_ha')).toBeCloseTo(0.95, 9);
    expect(() => rootKeyMultiplier('ngu')).toThrow();
  });

  it('roll theo đúng ngưỡng: số nhỏ ra Thần, số lớn ra Hoàng', () => {
    const seq = (a: number, b: number) => {
      const xs = [a, b];
      return () => xs.shift()!;
    };
    expect(rollSpiritRoot(seq(0.0005, 0.99))).toEqual({qiClass: 'than', qiGrade: 'cuc'});
    expect(rollSpiritRoot(seq(0.5, 0.1))).toEqual({qiClass: 'hoang', qiGrade: 'ha'});
    expect(rollSpiritRoot(seq(0.05, 0.5))).toEqual({qiClass: 'dia', qiGrade: 'trung'});
  });

  it('roll bằng crypto luôn ra khóa hợp lệ', () => {
    for (let i = 0; i < 200; i += 1) {
      const r = rollSpiritRoot();
      expect(parseRootKey(makeRootKey(r.qiClass, r.qiGrade))).not.toBeNull();
    }
  });
});
