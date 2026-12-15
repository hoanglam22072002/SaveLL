import {describe, expect, it} from 'vitest';
import {meditateImage, outfitAvailable, outfitImage} from './ngoaiHinh';

describe('D-29 ngoại trang chỉ dành cho nam', () => {
  it('Kiếm Tiên, Phật Tử chỉ mặc được khi là nam', () => {
    expect(outfitAvailable('kiem-tien', 'nam')).toBe(true);
    expect(outfitAvailable('phat-tu', 'nam')).toBe(true);
    expect(outfitAvailable('kiem-tien', 'nu')).toBe(false);
    expect(outfitAvailable('phat-tu', 'nu')).toBe(false);
    expect(outfitAvailable('long-hoang', 'nu')).toBe(true);
  });
  it('nhân vật nữ lỡ mang bộ chỉ-nam thì hiện bộ mặc định, không lỗi ảnh', () => {
    expect(outfitImage('kiem-tien', 'nu')).toContain('thanh-sam-nu.webp');
    expect(meditateImage('phat-tu', 'nu')).toContain('thien-thanh-sam-nu.webp');
    expect(outfitImage('kiem-tien', 'nam')).toContain('kiem-tien-nam.webp');
  });
});
