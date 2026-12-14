import {describe, expect, it} from 'vitest';
import {balance} from '../config/balance';
import {planEquipToggle, planPurchase, type OwnedItem} from './shopLogic';

const seq = (...xs: number[]) => () => xs.shift() ?? 0;

describe('D-23 Tàng Bảo Các', () => {
  it('tỷ lệ mỗi hộp mù cộng đủ 100%', () => {
    for (const cfg of Object.values(balance.blindBox.gear)) {
      expect((cfg.classRates as readonly number[]).reduce((a: number, b: number) => a + b, 0)).toBeCloseTo(1, 9);
      expect((cfg.gradeRates as readonly number[]).reduce((a: number, b: number) => a + b, 0)).toBeCloseTo(1, 9);
    }
    for (const d of Object.values(balance.blindBox.egg)) {
      expect(d.pham + d.linh + d.huyen + d.than).toBeCloseTo(1, 9);
    }
  });

  it('bảo hộp sơ cấp: ra 1 trang bị đúng ô, cấp, phẩm', () => {
    const p = planPurchase('bao-hop-so-cap', [], 500, 'luyen-khi', 0, seq(0.25, 0.95, 0.5, 0.1));
    expect(p.ok).toBe(true);
    if (!p.ok) return;
    expect(p.cost).toBe(100);
    expect(p.blindBox).toBe(true);
    expect(p.newItem.item_type).toBe('gear');
    expect(p.newItem.meta).toMatchObject({slot: 'mu', qiClass: 'dia', qiGrade: 'trung'});
    expect((p.newItem.meta?.stats?.phongThu ?? 0) + (p.newItem.meta?.stats?.khiHuyet ?? 0)).toBeGreaterThan(0);
  });

  it('bảo hộp sơ cấp không bao giờ ra Thiên/Thần (tỷ lệ 0)', () => {
    for (const r of [0.999999, 0.9999999999]) {
      const p = planPurchase('bao-hop-so-cap', [], 500, 'luyen-khi', 0, seq(0, r, 0, 0));
      expect(p.ok && p.newItem.meta?.qiClass).toBe('dia');
    }
  });

  it('trứng không nở trùng Linh Thú đã có', () => {
    const owned: OwnedItem[] = [{item_id: 'pet-pham-van-mao-tho', item_type: 'pet', equipped: false, meta: {petId: 'pham-van-mao-tho'}}];
    for (let i = 0; i < 30; i += 1) {
      const p = planPurchase('trung-so-cap', owned, 1000, 'luyen-khi', 0);
      expect(p.ok && p.newItem.meta?.petId).not.toBe('pham-van-mao-tho');
    }
  });

  it('chặn khi thiếu CH, chưa tới cảnh giới, hoặc đã có', () => {
    expect(planPurchase('bao-hop-so-cap', [], 50, 'luyen-khi', 0).ok).toBe(false);
    expect(planPurchase('bao-hop-trung-cap', [], 9999, 'luyen-khi', 0).ok).toBe(false);
    expect(planPurchase('bao-hop-trung-cap', [], 9999, 'truc-co', 0).ok).toBe(true);
    const owned: OwnedItem[] = [{item_id: 'nen-thien-cung', item_type: 'background', equipped: false}];
    expect(planPurchase('nen-thien-cung', owned, 9999, 'luyen-khi', 0).ok).toBe(false);
  });

  it('trang bị: nền/ngoại trang/linh thú chỉ 1 món; trang bị 1 món mỗi ô', () => {
    const owned: OwnedItem[] = [
      {item_id: 'nen-truc-lam-dinh', item_type: 'background', equipped: true},
      {item_id: 'nen-thien-cung', item_type: 'background', equipped: false},
      {item_id: 'g1', item_type: 'gear', equipped: true, meta: {slot: 'giap'}},
      {item_id: 'g2', item_type: 'gear', equipped: false, meta: {slot: 'giap'}},
      {item_id: 'g3', item_type: 'gear', equipped: true, meta: {slot: 'mu'}},
    ];
    expect(planEquipToggle(owned, 'nen-thien-cung')).toEqual({itemId: 'nen-thien-cung', equipped: true, unequip: ['nen-truc-lam-dinh']});
    expect(planEquipToggle(owned, 'g2')).toEqual({itemId: 'g2', equipped: true, unequip: ['g1']});
    expect(planEquipToggle(owned, 'g3')).toEqual({itemId: 'g3', equipped: false, unequip: []});
  });
});
