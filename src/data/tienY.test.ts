import {describe, expect, it} from 'vitest';
import {balance} from '../config/balance';
import {achievementOfOutfit, isTienY, missingAchievementOutfits, rollTienY, tienYItems} from './tienY';

describe('D-57 tiên y (ngoại trang có hiệu ứng)', () => {
  it('chỉ bộ có hiệu ứng mới là tiên y, giá gấp 100 lần', () => {
    expect(isTienY('ngoai-trang-thanh-sam')).toBe(false);
    expect(isTienY('ngoai-trang-kim-lan')).toBe(false);
    expect(isTienY('ngoai-trang-huyet-sat')).toBe(true);
    const price = (id: string) => balance.shop.catalog.find((c) => c.id === id)?.price ?? 0;
    expect(price('ngoai-trang-huyet-sat')).toBe(1_500_000);
    expect(price('ngoai-trang-kiem-tien')).toBe(350_000);
    expect(price('ngoai-trang-tu-van')).toBe(2000);
    for (const id of tienYItems()) expect(price(id)).toBeGreaterThanOrEqual(350_000);
  });

  it('không trúng thì không ra gì', () => {
    expect(rollTienY(10, new Set(), 'nam', () => 0.999)).toBeNull();
  });

  it('trúng thì ra một bộ chưa có, mặc được với giới tính', () => {
    const owned = new Set(tienYItems().filter((id) => id !== 'ngoai-trang-phat-tu' && id !== 'ngoai-trang-bang-ngoc'));
    // nữ không mặc được Phật Tử → chỉ còn Băng Ngọc
    expect(rollTienY(1, owned, 'nu', () => 0)).toBe('ngoai-trang-bang-ngoc');
    const all = new Set(tienYItems());
    expect(rollTienY(1, all, 'nam', () => 0)).toBeNull();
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
