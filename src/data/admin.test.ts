import {describe, expect, it} from 'vitest';
import {balance} from '../config/balance';
import {createInitialMockSnapshot} from './mockData';
import {outcomeRand, PILL_IDS, pillRows, setAdminState, DEFAULT_ADMIN_CONFIG, tuviTarget} from './admin';
import {breakthroughStatus, canBreak, planBreakthrough, planRootPill} from './tuLuyen';

describe('D-26 Admin', () => {
  it('ép kết quả chỉ ở lần rút đầu, sau đó random thật', () => {
    const win = outcomeRand('win', () => 0.5);
    expect([win(), win()]).toEqual([0, 0.5]);
    const lose = outcomeRand('lose', () => 0.5);
    expect(lose()).toBeGreaterThan(0.99);
    expect(outcomeRand('real', () => 0.3)()).toBe(0.3);
  });

  it('bỏ qua điều kiện: đột phá chỉ cần đan; không có đan vẫn bị chặn', () => {
    const s = createInitialMockSnapshot();
    const st = breakthroughStatus(s)!;
    expect(st.ready).toBe(false);
    expect(canBreak(st, true)).toBe(false);
    const pill = st.pillId;
    const withPill = {...s, inventory: [...s.inventory, {itemId: `pill-${pill}-1`, purchasedAt: '', equipped: false, itemType: 'pill' as const, meta: {pillId: pill}}]};
    expect(planBreakthrough(withPill, false, () => 0)).toMatchObject({ok: false});
    expect(planBreakthrough(withPill, false, outcomeRand('win'), {skipConditions: true})).toMatchObject({ok: true, success: true});
    expect(planBreakthrough(withPill, false, outcomeRand('lose'), {skipConditions: true})).toMatchObject({ok: true, success: false});
  });

  it('D-40: từ Nguyên Anh tư chất khóa chặt — admin bỏ qua điều kiện cũng không dùng được đan tư chất', () => {
    const s = createInitialMockSnapshot();
    const high = {
      ...s,
      character: {...s.character, realmKey: 'nguyen-anh' as const},
      inventory: [...s.inventory, {itemId: 'pill-tay-tuy-dan-1', purchasedAt: '', equipped: false, itemType: 'pill' as const, meta: {pillId: 'tay-tuy-dan'}}],
    };
    expect(planRootPill(high, 'tay-tuy-dan')).toMatchObject({ok: false});
    expect(planRootPill(high, 'tay-tuy-dan', outcomeRand('win'), {skipConditions: true})).toMatchObject({ok: false});
  });

  it('cấp đan đủ 11 loại, tu vi đích là ngưỡng kế', () => {
    expect(PILL_IDS).toHaveLength(11);
    expect(pillRows(2, () => 0.1)).toHaveLength(22);
    expect(tuviTarget(0)).toBe(balance.realms[1].threshold);
  });

  it('bản demo: mua miễn phí khi bật admin, không trừ CH', async () => {
    const {MockRepository} = await import('./mockRepository');
    const repo = new MockRepository();
    setAdminState(true, DEFAULT_ADMIN_CONFIG);
    try {
      const before = await repo.getSnapshot();
      const after = await repo.buyItemMock('do-kiep-dan');
      expect(after.character.meritPoints).toBe(before.character.meritPoints);
      expect(after.inventory.some((i) => i.meta?.pillId === 'do-kiep-dan')).toBe(true);
      const s2 = await repo.adminActionMock({kind: 'set-realm', realmKey: 'ket-dan'});
      expect(s2.character.realmKey).toBe('ket-dan');
      expect(s2.character.cultivationXp).toBeGreaterThanOrEqual(balance.realms[2].threshold);
    } finally {
      setAdminState(false, DEFAULT_ADMIN_CONFIG);
    }
  });
});

describe('Đột phá tạm chỉ cần tu vi + đan (requireAgeAndTribulation = false)', () => {
  it('đủ tu vi và có đan là đủ điều kiện, không xét tuổi đạo / Thiên kiếp', () => {
    const s = createInitialMockSnapshot();
    const next = balance.realms[1];
    const ready = {
      ...s,
      character: {...s.character, cultivationXp: next.threshold, daoAgeDays: 0, streakDays: 0},
      inventory: [...s.inventory, {itemId: 'pill-truc-co-dan-1', purchasedAt: '', equipped: false, itemType: 'pill' as const, meta: {pillId: 'truc-co-dan'}}],
    };
    const st = breakthroughStatus(ready)!;
    expect(st.conditions).toHaveLength(balance.breakthrough.requireAgeAndTribulation ? st.conditions.length : 2);
    expect(st.ready).toBe(!balance.breakthrough.requireAgeAndTribulation || st.ready);
  });
});

describe('D-30 admin ép bại nặng', () => {
  it("'drop' ép thất bại và ép mức nặng nhất, sau đó random thật", () => {
    const r = outcomeRand('drop', () => 0.3);
    expect([r(), r(), r()]).toEqual([0.999999, 0.999999, 0.3]);
  });
});
