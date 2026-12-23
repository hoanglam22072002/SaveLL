import {describe, expect, it} from 'vitest';
import {hasCultivationForNextRealm, realmIndexByCultivation, realmInfo, realmOf} from './realm';

describe('realmOf – E4 (BR-02)', () => {
  it('đại cảnh giới theo ngưỡng', () => {
    expect(realmOf(0).name).toBe('Luyện Khí');
    expect(realmOf(19_999).name).toBe('Luyện Khí');
    expect(realmOf(20_000).name).toBe('Trúc Cơ');
    expect(realmOf(100_000).name).toBe('Kết Đan');
    expect(realmOf(30_000_000).name).toBe('Độ Kiếp');
  });

  it('biên tiểu cảnh giới Luyện Khí (khoảng 0 → 20.000): 32,9% / 33% / 66%', () => {
    expect(realmOf(6_580).subName).toBe('Sơ kỳ');
    expect(realmOf(6_600).subName).toBe('Trung kỳ');
    expect(realmOf(13_199).subName).toBe('Trung kỳ');
    expect(realmOf(13_200).subName).toBe('Hậu kỳ');
  });

  it('biên tiểu cảnh giới Trúc Cơ (khoảng 20.000 → 100.000)', () => {
    expect(realmOf(20_000 + 26_320).subName).toBe('Sơ kỳ'); // 32,9%
    expect(realmOf(20_000 + 26_400).subName).toBe('Trung kỳ'); // 33%
    expect(realmOf(20_000 + 52_800).subName).toBe('Hậu kỳ'); // 66%
  });

  it('BR-02 ví dụ mockData: 12.340 tu vi = 62% → Trung kỳ', () => {
    const info = realmOf(12_340);
    expect(info.progress).toBeCloseTo(0.617, 3);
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
    expect(hasCultivationForNextRealm(19_999, 0)).toBe(false);
    expect(hasCultivationForNextRealm(20_000, 0)).toBe(true);
    expect(hasCultivationForNextRealm(99_999_999, realmIndexByCultivation(99_999_999))).toBe(false);
  });
});
