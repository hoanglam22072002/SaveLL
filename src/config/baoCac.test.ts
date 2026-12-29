import {describe, expect, it} from 'vitest';
import {gearImage, gearName, rollGear, WEAPON_TYPES} from './baoCac';

// D-76: 5 loại vũ khí — chỉ đổi tên + ảnh ô Vũ Khí.
describe('loại vũ khí', () => {
  it('đủ 5 loại, mặc định Kiếm', () => {
    expect(WEAPON_TYPES.map((w) => w.key)).toEqual(['kiem', 'dao', 'thuong', 'cung', 'truong']);
    expect(gearName('vu_khi', 'than', 'cuc')).toBe('Vĩnh Hằng Kiếm');
    expect(gearName('vu_khi', 'hoang', 'ha', 'cung')).toBe('Tàn Đồng Cung');
    expect(gearImage('vu_khi', 'dia', 'thuong')).toMatch(/dia\/thuong\/vu-khi\.webp$/);
    expect(gearImage('vu_khi', 'hoang', 'cuc', 'truong')).toMatch(/vu-khi-truong\.webp$/);
    expect(gearImage('giap', 'dia', 'thuong', 'truong')).toMatch(/giap\.webp$/);
    expect(gearImage('vu_khi', 'than', 'cuc', 'dao')).toMatch(/vu-khi\.webp$/); // bộ chưa có ảnh → Kiếm
  });
  it('mở hộp: ô Vũ Khí luôn có loại, ô khác không', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 400; i++) {
      const g = rollGear('bao-hop-so-cap', Math.random);
      if (!(g.meta.qiClass === 'hoang')) continue;
      if (g.meta.slot === 'vu_khi') { expect(g.meta).toHaveProperty('weaponType'); seen.add((g.meta as {weaponType: string}).weaponType); }
      else expect(g.meta).not.toHaveProperty('weaponType');
    }
    expect(seen.size).toBe(5);
  });
});
