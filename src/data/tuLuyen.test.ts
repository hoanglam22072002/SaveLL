import {describe, expect, it} from 'vitest';
import {createInitialMockSnapshot} from './mockData';
import {balance} from '../config/balance';
import {breakthroughStatus, needsVienManRoll, planBreakthrough, planRootPill, planVienManRoll, rollMedal, subRealmLabel, tribulationPlan, tuChatSuccessMult, vienManTarget} from './tuLuyen';
import type {AppSnapshot} from './repository';

const seq = (...xs: number[]) => () => xs.shift() ?? 0;

function ready(): AppSnapshot {
  const s = createInitialMockSnapshot();
  s.character.cultivationXp = 25_000;
  s.character.daoAgeDays = 20;
  s.withdrawContext.depositCount = 2;
  s.inventory.push(
    {itemId: 'pill-truc-co-dan-1', purchasedAt: '', equipped: false, itemType: 'pill', meta: {pillId: 'truc-co-dan'}},
    {itemId: 'pill-ho-mach-dan-1', purchasedAt: '', equipped: false, itemType: 'pill', meta: {pillId: 'ho-mach-dan'}},
    {itemId: 'pill-tay-tuy-dan-1', purchasedAt: '', equipped: false, itemType: 'pill', meta: {pillId: 'tay-tuy-dan'}},
    {itemId: 'pill-tien-pham-dan-1', purchasedAt: '', equipped: false, itemType: 'pill', meta: {pillId: 'tien-pham-dan'}},
  );
  return s;
}

describe('D-24 đột phá bằng đan dược', () => {
  it('thiếu đan thì chưa đủ điều kiện', () => {
    const s = ready();
    s.inventory = s.inventory.filter((i) => i.meta?.pillId !== 'truc-co-dan');
    expect(breakthroughStatus(s)?.ready).toBe(false);
    expect(planBreakthrough(s, false).ok).toBe(false);
  });

  it('thành công: lên Trúc Cơ, tốn đan, có huân chương ≥ Phàm', () => {
    const p = planBreakthrough(ready(), false, seq(0.1, 0.0, 0.0));
    expect(p.ok && p.success).toBe(true);
    if (!p.ok) return;
    expect(p.newRealmKey).toBe('truc-co');
    expect(p.consume).toEqual(['pill-truc-co-dan-1']);
    expect(p.medal?.rarity).toBe('pham');
  });

  it('thất bại: mất đan và 5% tu vi vượt ngưỡng, không rớt cảnh giới', () => {
    const p = planBreakthrough(ready(), true, seq(0.99));
    expect(p.ok && p.success).toBe(false);
    if (!p.ok) return;
    // D-39: tỉ lệ = gốc 80% × tư chất Huyền Thượng (0,7 × 0,95) + Hộ Mạch 15%.
    expect(p.rate).toBeCloseTo(0.8 * 0.7 * 0.95 + 0.15, 9);
    expect(p.consume).toHaveLength(2);
    expect(p.newRealmKey).toBe('luyen-khi');
    expect(p.tuviLoss).toBe(1250);
  });

  it('D-44: đã từng nhận huân chương của cảnh giới đó (rớt rồi đột phá lại) thì không nhận thêm', () => {
    const s = ready();
    s.medals = s.medals.map((m, i) => (i === 0 ? {...m, owned: true, fromRealm: 'truc-co'} : m));
    const p = planBreakthrough(s, false, seq(0.1, 0.0, 0.0));
    expect(p.ok && p.success).toBe(true);
    if (!p.ok) return;
    expect(p.newRealmKey).toBe('truc-co');
    expect(p.medal).toBeNull();
  });

  it('huân chương không trùng cái đã có', () => {
    const m = rollMedal('thien', ['medal-thien-1'], seq(0, 0));
    expect(m?.medalId).toBe('medal-thien-2');
  });
});

describe('D-39 Đỉnh Phong, Viên Mãn, độ kiếp theo tư chất', () => {
  it('Thần Cực khó hơn Hoàng ~98%, nhưng không dưới 0,5% khi không có Hộ Mạch Đan', () => {
    const s = ready();
    s.character.qiClass = 'hoang';
    s.character.qiGrade = 'trung';
    const hoang = breakthroughStatus(s)!.baseRate;
    s.character.qiClass = 'than';
    s.character.qiGrade = 'cuc';
    expect(tuChatSuccessMult(s)).toBeCloseTo(0.02 * 0.9, 9);
    expect(breakthroughStatus(s)!.baseRate / hoang).toBeLessThan(0.03);
    // Độ Kiếp (bước cuối) với tư chất Thần Cực vẫn giữ tối thiểu 0,5%.
    s.character.realmKey = balance.realms[balance.realms.length - 2].key;
    s.character.cultivationXp = balance.realms[balance.realms.length - 1].threshold;
    expect(breakthroughStatus(s)!.baseRate).toBeGreaterThanOrEqual(balance.breakthrough.minSuccessRate);
  });

  it('tới Đỉnh Phong mới cảm ngộ Viên Mãn, kết quả theo tỉ lệ tư chất', () => {
    const s = ready();
    s.character.cultivationXp = balance.realms[1].threshold - 1;
    expect(needsVienManRoll(s)).toBe(false);
    expect(planVienManRoll(s, seq(0)).ok).toBe(false);
    s.character.cultivationXp = balance.realms[1].threshold;
    expect(needsVienManRoll(s)).toBe(true);
    const hit = planVienManRoll(s, seq(0));
    const miss = planVienManRoll(s, seq(0.999));
    expect(hit.ok && hit.record.hit).toBe(true);
    expect(miss.ok && miss.record.hit).toBe(false);
  });

  it('chọn tu tới Viên Mãn: phải đủ tu vi Viên Mãn, đạt thì hiện Viên Mãn và tỉ lệ +10%', () => {
    const s = ready();
    s.character.cultivationXp = balance.realms[1].threshold;
    s.vienMan = [{realmKey: s.character.realmKey, hit: true, chosen: true, done: false}];
    expect(breakthroughStatus(s)!.ready).toBe(false);
    const before = breakthroughStatus(s)!.baseRate;
    s.character.cultivationXp = vienManTarget(s)!;
    expect(subRealmLabel(s)).toBe('Viên Mãn');
    const st = breakthroughStatus(s)!;
    expect(st.ready).toBe(true);
    expect(st.baseRate).toBeCloseTo(Math.min(balance.breakthrough.maxSuccessRate, before + balance.breakthrough.vienMan.rateBonus), 9);
    const p = planBreakthrough(s, false, seq(0, 0, 0));
    expect(p.ok && p.success && p.vienManDone).toBe(true);
  });

  it('lôi kiếp kéo dài 35–50 giây, cảnh giới và tư chất cao thì lâu hơn', () => {
    const s = ready();
    s.character.qiClass = 'hoang';
    const low = tribulationPlan(s);
    expect(low.seconds).toBe(35);
    s.character.qiClass = 'than';
    s.character.realmKey = balance.realms[balance.realms.length - 2].key;
    const high = tribulationPlan(s);
    expect(high.seconds).toBe(50);
    expect(high.bolts).toBeGreaterThan(low.bolts);
  });
});

describe('D-24 đan tư chất', () => {
  it('Tiến Phẩm thành công: Huyền Thượng → Huyền Cực', () => {
    const p = planRootPill(ready(), 'tien-pham-dan', seq(0.01));
    expect(p.ok && p.success && p.newKey).toBe('huyen_cuc');
  });

  it('Tiến Phẩm thất bại: giữ nguyên, vẫn mất đan', () => {
    const p = planRootPill(ready(), 'tien-pham-dan', seq(0.5));
    expect(p.ok && !p.success && p.newKey).toBe('huyen_thuong');
    expect(p.ok && p.consume).toBe('pill-tien-pham-dan-1');
  });

  it('Tẩy Tủy thành công thì random lại theo tỉ lệ Khai Linh', () => {
    const p = planRootPill(ready(), 'tay-tuy-dan', seq(0.1, 0.0005, 0.99));
    expect(p.ok && p.newKey).toBe('than_cuc');
  });

  it('từ Nguyên Anh trở lên bị khóa', () => {
    const s = ready();
    s.character.realmKey = 'nguyen-anh';
    expect(planRootPill(s, 'tay-tuy-dan').ok).toBe(false);
  });
});

describe('D-30 độ kiếp thất bại có thể rớt cảnh giới (sửa INV-05)', () => {
  const at = (realmKey: string, tuvi: number, pillId: string) => {
    const s = ready();
    s.character.realmKey = realmKey as AppSnapshot['character']['realmKey'];
    s.character.cultivationXp = tuvi;
    s.inventory.push({itemId: `pill-${pillId}-1`, purchasedAt: '', equipped: false, itemType: 'pill', meta: {pillId}});
    return s;
  };

  it('Đạo cơ tổn hại ở Nguyên Anh: mất 70% tổng tu vi, rớt về Kết Đan', () => {
    const p = planBreakthrough(at('nguyen-anh', 1_300_000, 'hoa-than-dan'), false, seq(0.99, 0.99), {skipConditions: true});
    expect(p.ok && !p.success).toBe(true);
    if (!p.ok) return;
    expect(p.failName).toBe('Đạo cơ tổn hại');
    expect(p.tuviLoss).toBe(910_000);
    expect(p.dropped).toBe(true);
    expect(p.newRealmKey).toBe('ket-dan');
  });

  it('Kinh mạch chấn động: chỉ mất 5% tu vi vượt ngưỡng, không rớt', () => {
    const p = planBreakthrough(at('nguyen-anh', 1_300_000, 'hoa-than-dan'), false, seq(0.99, 0.1), {skipConditions: true});
    if (!p.ok) throw new Error(p.error);
    expect(p.failName).toBe('Kinh mạch chấn động');
    expect(p.tuviLoss).toBe(41_000); // 5% × (1.300.000 − 480.000)
    expect(p.dropped).toBe(false);
    expect(p.newRealmKey).toBe('nguyen-anh');
  });

  it('rớt tối đa 1 đại cảnh giới: tu vi không xuống dưới ngưỡng cảnh giới liền dưới', () => {
    const p = planBreakthrough(at('luyen-hu', 5_000_000, 'hop-the-dan'), false, seq(0.99, 0.99), {skipConditions: true});
    if (!p.ok) throw new Error(p.error);
    expect(p.tuviLoss).toBe(3_000_000); // 70% = 3,5 tr nhưng không xuống dưới ngưỡng Hóa Thần 2 tr
    expect(p.newRealmKey).toBe('hoa-than');
  });

  it('Luyện Khí không có cảnh giới để rớt', () => {
    const p = planBreakthrough(ready(), false, seq(0.99, 0.99));
    if (!p.ok) throw new Error(p.error);
    expect(p.dropped).toBe(false);
    expect(p.newRealmKey).toBe('luyen-khi');
    expect(p.tuviLoss).toBe(17_500);
  });
});
