import {describe, expect, it} from 'vitest';
import {hasCultivationForNextRealm, realmIndexByCultivation, realmInfo, realmOf} from './realm';

describe('realmOf – E4 (BR-02)', () => {
  it('đại cảnh giới theo ngưỡng', () => {
    expect(realmOf(0).name).toBe('Luyện Khí');
    expect(realmOf(24_999).name).toBe('Luyện Khí');
    expect(realmOf(25_000).name).toBe('Trúc Cơ');
    expect(realmOf(135_000).name).toBe('Kết Đan');
    expect(realmOf(30_000_000).name).toBe('Độ Kiếp');
  });

  it('biên tiểu cảnh giới Luyện Khí (khoảng 0 → 25.000, D-40): 32,9% / 33% / 66%', () => {
    expect(realmOf(8_225).subName).toBe('Sơ kỳ');
    expect(realmOf(8_250).subName).toBe('Trung kỳ');
    expect(realmOf(16_499).subName).toBe('Trung kỳ');
    expect(realmOf(16_500).subName).toBe('Hậu kỳ');
  });

  it('biên tiểu cảnh giới Trúc Cơ (khoảng 25.000 → 135.000, D-40)', () => {
    expect(realmOf(25_000 + 36_190).subName).toBe('Sơ kỳ'); // 32,9%
    expect(realmOf(25_000 + 36_300).subName).toBe('Trung kỳ'); // 33%
    expect(realmOf(25_000 + 72_600).subName).toBe('Hậu kỳ'); // 66%
  });

  it('BR-02 ví dụ mockData: 12.340 tu vi = 49% → Trung kỳ (ngưỡng D-40)', () => {
    const info = realmOf(12_340);
    expect(info.progress).toBeCloseTo(0.4936, 3);
    expect(info.subName).toBe('Trung kỳ');
  });

  it('D-39 bị chặn ở cổng: tu vi đủ ngưỡng kế là Đỉnh Phong cảnh giới hiện tại', () => {
    const info = realmInfo(25_000, 0);
    expect(info.name).toBe('Luyện Khí');
    expect(info.subName).toBe('Đỉnh Phong');
    expect(info.progress).toBe(1);
  });

  it('cảnh giới cuối (Độ Kiếp) không có ngưỡng kế: Đỉnh Phong, tiến độ 100%', () => {
    const info = realmOf(30_000_000);
    expect(info.nextThreshold).toBeNull();
    expect(info.subName).toBe('Đỉnh Phong');
    expect(info.progress).toBe(1);
  });

  it('chỉ trả "đủ tu vi" hay chưa cho đại cảnh giới kế', () => {
    expect(hasCultivationForNextRealm(24_999, 0)).toBe(false);
    expect(hasCultivationForNextRealm(25_000, 0)).toBe(true);
    expect(hasCultivationForNextRealm(99_999_999, realmIndexByCultivation(99_999_999))).toBe(false);
  });
});
