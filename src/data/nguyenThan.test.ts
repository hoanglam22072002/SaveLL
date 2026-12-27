import {describe, expect, it} from 'vitest';
import {balance} from '../config/balance';
import {NGUYEN_THAN, nguyenThanDef} from '../config/nguyenThan';
import {createInitialMockSnapshot} from './mockData';
import {canSpin, missingAchievementNguyenThan, pickWheel, planBuyNguyenThan, planSpin, rollStats} from './nguyenThan';
import {breakthroughStatus, planBreakthrough, tribulationPlan} from './tuLuyen';
import type {AppSnapshot} from './repository';

const seq = (...xs: number[]) => () => xs.shift() ?? 0;

function at(realmKey: string): AppSnapshot {
  const s = createInitialMockSnapshot();
  s.character.realmKey = realmKey as AppSnapshot['character']['realmKey'];
  s.character.cultivationXp = balance.realms.find((r) => r.key === realmKey)!.threshold;
  return s;
}

describe('D-40 Nguyên Thần', () => {
  it('chỉ quay được khi đã lên Nguyên Anh, và đúng 1 lần', () => {
    expect(planSpin(at('ket-dan'), seq(0)).ok).toBe(false);
    const s = at('nguyen-anh');
    expect(canSpin(s)).toBe(true);
    const p = planSpin(s, seq(0, 0, 0, 0, 0, 0));
    if (!p.ok) throw new Error(p.error);
    expect(p.equip).toBe(true);
    s.nguyenThan = [{...p.meta.nguyenThan, equipped: true, obtainedAt: ''}];
    expect(canSpin(s)).toBe(false);
    expect(planSpin(s, seq(0)).ok).toBe(false);
  });

  it('tỉ lệ bậc: Thường 78% · Hiếm 18% · Sử Thi 3,5% · Thần Thoại 0,5% · Độc Nhất không quay ra', () => {
    expect(nguyenThanDef(pickWheel(seq(0.0, 0))!.id)!.tier).toBe('thuong');
    expect(pickWheel(seq(0.7799, 0)).tier).toBe('thuong');
    expect(pickWheel(seq(0.781, 0)).tier).toBe('hiem');
    expect(pickWheel(seq(0.961, 0)).tier).toBe('su-thi');
    expect(pickWheel(seq(0.9951, 0)).tier).toBe('than-thoai');
    expect(pickWheel(seq(0.99999, 0.99999)).source).toBe('wheel');
    const wheelTiers = new Set(NGUYEN_THAN.filter((n) => n.source === 'wheel').map((n) => n.tier));
    expect(wheelTiers.has('doc-nhat')).toBe(false);
  });

  it('chỉ số ngẫu nhiên theo bậc: số chỉ số và khoảng % đúng, bậc cao tăng nhiều hơn', () => {
    for (const def of NGUYEN_THAN) {
      const tier = balance.nguyenThan.tiers.find((t) => t.key === def.tier)!;
      for (const r of [0, 0.5, 0.999]) {
        const rolls = rollStats(def, () => r);
        const vals = Object.values(rolls) as number[];
        expect(vals).toHaveLength(tier.statCount);
        vals.forEach((v) => {
          expect(v).toBeGreaterThanOrEqual(tier.statRange[0]);
          expect(v).toBeLessThanOrEqual(tier.statRange[1]);
        });
      }
    }
  });

  it('mua: đủ cảnh giới và CH; không mua trùng; Nguyên Thần vòng quay không bán', () => {
    const s = at('nguyen-anh');
    expect(planBuyNguyenThan(s, 'nt-xich-hoa', 1e9).ok).toBe(false);
    expect(planBuyNguyenThan(s, 'nt-tu-vi-de-tinh', 1e9).ok).toBe(false); // cần Hóa Thần
    expect(planBuyNguyenThan(s, 'nt-huyet-ma-chien-hon', 100).ok).toBe(false);
    const ok = planBuyNguyenThan(s, 'nt-huyet-ma-chien-hon', 30_000);
    expect(ok.ok && ok.cost).toBe(30_000);
    s.nguyenThan = [{id: 'nt-huyet-ma-chien-hon', source: 'shop', rolls: {}, equipped: false, obtainedAt: ''}];
    expect(planBuyNguyenThan(s, 'nt-huyet-ma-chien-hon', 1e9).ok).toBe(false);
  });

  it('thành tựu đã nhận → cấp bù Nguyên Thần Độc Nhất còn thiếu', () => {
    const s = at('hoa-than');
    s.claimedAchievements = [{id: 'hoa-than-van-dao', claimedAt: ''}];
    // D-45: Hóa Thần Vấn Đạo tặng cả Thanh Long Ngự Thiên (pháp tướng cũ).
    expect(missingAchievementNguyenThan(s).map((d) => d.id)).toEqual(['nt-thai-so-dao-thai', 'nt-thanh-long-ngu-thien']);
    s.nguyenThan = [{id: 'nt-thai-so-dao-thai', source: 'achievement', rolls: {}, equipped: false, obtainedAt: ''}];
    expect(missingAchievementNguyenThan(s).map((d) => d.id)).toEqual(['nt-thanh-long-ngu-thien']);
  });

  it('kỹ năng chỉ của Nguyên Thần đang dùng: + tỉ lệ độ kiếp, giảm tu vi mất, không rớt cảnh giới, bớt đạo lôi kiếp', () => {
    const s = at('nguyen-anh');
    s.character.cultivationXp = 1_000_000;
    s.inventory.push({itemId: 'pill-hoa-than-dan-1', purchasedAt: '', equipped: false, itemType: 'pill', meta: {pillId: 'hoa-than-dan'}});
    const before = breakthroughStatus(s)!.baseRate;
    const bolts = tribulationPlan(s).bolts;
    const failBefore = planBreakthrough(s, false, seq(0.99, 0.99), {skipConditions: true});
    s.nguyenThan = [{id: 'nt-thai-so-dao-thai', source: 'achievement', rolls: {}, equipped: true, obtainedAt: ''}];
    expect(breakthroughStatus(s)!.baseRate).toBeCloseTo(Math.min(0.95, before + 0.1), 9);
    const fail = planBreakthrough(s, false, seq(0.99, 0.99), {skipConditions: true});
    if (!fail.ok || !failBefore.ok) throw new Error('plan');
    expect(failBefore.dropped).toBe(true);
    expect(fail.dropped).toBe(false); // Đạo cơ tổn hại nhưng không rớt
    expect(fail.tuviLoss).toBeLessThan(failBefore.tuviLoss);
    s.nguyenThan = [{id: 'nt-hon-don-ban-co', source: 'achievement', rolls: {}, equipped: true, obtainedAt: ''}];
    expect(tribulationPlan(s).bolts).toBe(Math.max(6, bolts - 3));
    s.nguyenThan[0].equipped = false;
    expect(breakthroughStatus(s)!.baseRate).toBeCloseTo(before, 9);
  });
});
