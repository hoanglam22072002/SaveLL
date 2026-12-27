import {describe, expect, it} from 'vitest';
import {balance} from '../config/balance';
import {planPurchase} from './shopLogic';
import {achievementOfOutfit, isTienY, khongBan, missingAchievementOutfits, nguonTienY, rollTienY, tienYItems} from './tienY';

describe('D-57 tiên y (ngoại trang có hiệu ứng)', () => {
  it('chỉ bộ có hiệu ứng mới là tiên y; bộ bán có giá ×100', () => {
    expect(isTienY('ngoai-trang-thanh-sam')).toBe(false);
    expect(isTienY('ngoai-trang-huyet-sat')).toBe(true);
    const price = (id: string) => balance.shop.catalog.find((c) => c.id === id)?.price ?? 0;
    expect(price('ngoai-trang-kiem-tien')).toBe(350_000);
    expect(price('ngoai-trang-tu-van')).toBe(2000);
    for (const id of tienYItems().filter((x) => !khongBan(x))) expect(price(id)).toBeGreaterThanOrEqual(350_000);
  });

  it('mỗi bộ một nguồn: quay / thành tựu / bán; bộ quay và bộ thành tựu không bán', () => {
    expect(nguonTienY('ngoai-trang-huyet-sat')).toBe('quay');
    expect(nguonTienY('ngoai-trang-loi-dinh')).toBe('quay');
    expect(nguonTienY('ngoai-trang-thanh-long')).toBe('thanh-tuu');
    expect(nguonTienY('ngoai-trang-long-hoang')).toBe('thanh-tuu');
    expect(nguonTienY('ngoai-trang-kiem-tien')).toBe('ban');
    const r = planPurchase('ngoai-trang-huyet-sat', [], 99_999_999, 'do-kiep', 99);
    expect(r.ok).toBe(false);
    expect(planPurchase('ngoai-trang-kiem-tien', [], 99_999_999, 'do-kiep', 99).ok).toBe(true);
  });

  it('cơ duyên 0,01% mỗi hộp; không trúng thì không ra gì', () => {
    expect(balance.phapBao.tienYRate).toBe(0.0001);
    expect(rollTienY(10, new Set(), 'nam', () => 0.999)).toBeNull();
  });

  it('trúng thì chỉ ra bộ trong nhóm quay mà chưa có', () => {
    expect(rollTienY(1, new Set(['ngoai-trang-loi-dinh']), 'nu', () => 0)).toBe('ngoai-trang-huyet-sat');
    expect(rollTienY(1, new Set(['ngoai-trang-loi-dinh', 'ngoai-trang-huyet-sat']), 'nam', () => 0)).toBeNull();
    const ra = rollTienY(1, new Set(), 'nam', () => 0);
    expect(['ngoai-trang-loi-dinh', 'ngoai-trang-huyet-sat']).toContain(ra);
  });

  it('thành tựu khó tặng ngoại trang, cấp bù khi chưa có', () => {
    expect(achievementOfOutfit('ngoai-trang-thanh-long')).toBe('nhat-nien-tu-hanh');
    const miss = missingAchievementOutfits({claimedAchievements: [{id: 'nhat-nien-tu-hanh', claimedAt: ''}], inventory: []});
    expect(miss).toEqual([{achievement: 'nhat-nien-tu-hanh', itemId: 'ngoai-trang-thanh-long'}]);
    const has = missingAchievementOutfits({
      claimedAchievements: [{id: 'nhat-nien-tu-hanh', claimedAt: ''}],
      inventory: [{itemId: 'ngoai-trang-thanh-long', itemType: 'outfit', equipped: false, purchasedAt: ''}],
    });
    expect(has).toEqual([]);
  });
});
