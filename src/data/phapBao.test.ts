import {describe, expect, it} from 'vitest';
import {balance} from '../config/balance';
import {nguyenThanDef} from '../config/nguyenThan';
import {PHAP_BAO} from '../config/phapBao';
import {missingAchievementPhapBao, nguyenThanIdFromPhapTuong, phapBaoFromRow, pickBox, planOpenBox, rollPhapBao} from './phapBao';

const seq = (...xs: number[]) => () => xs.shift() ?? 0;

describe('D-45 Pháp bảo', () => {
  it('tỉ lệ hộp cộng đủ 100% và mỗi bậc có món trong hộp', () => {
    const total = balance.phapBao.tiers.reduce((a, t) => a + t.rate, 0);
    expect(total).toBeCloseTo(1, 9);
    for (const t of balance.phapBao.tiers) expect(PHAP_BAO.some((p) => p.source === 'box' && p.tier === t.key)).toBe(true);
  });

  it('chọn bậc theo tỉ lệ: số nhỏ ra Phàm, số sát 1 ra Thiên; món thành tựu không ra từ hộp', () => {
    expect(pickBox(seq(0, 0)).tier).toBe('pham');
    expect(pickBox(seq(0.9999, 0)).tier).toBe('thien');
    for (let i = 0; i < 200; i += 1) expect(pickBox(Math.random).source).toBe('box');
  });

  it('chỉ số đúng số lượng và trong khoảng của bậc', () => {
    const thien = PHAP_BAO.find((p) => p.tier === 'thien')!;
    const r = rollPhapBao(thien, Math.random);
    const vals = Object.values(r);
    expect(vals).toHaveLength(4);
    for (const v of vals) expect(v).toBeGreaterThanOrEqual(0.1), expect(v).toBeLessThanOrEqual(0.16);
  });

  it('mở hộp: trừ đúng CH, không đủ CH thì từ chối, mỗi dòng mã riêng', () => {
    expect(planOpenBox(1, 100)).toMatchObject({ok: false});
    expect(planOpenBox(11, 1e9)).toMatchObject({ok: false});
    const p = planOpenBox(10, 15_000, false, Math.random);
    expect(p.ok).toBe(true);
    if (!p.ok) return;
    expect(p.cost).toBe(15_000);
    expect(new Set(p.rows.map((r) => r.item_id)).size).toBe(10);
    expect(phapBaoFromRow({...p.rows[0], obtained_at: ''})?.id).toBe(p.defs[0].id);
  });

  it('thành tựu Tích Tiểu đã nhận thì cấp pháp bảo còn thiếu', () => {
    const miss = missingAchievementPhapBao({claimedAchievements: [{id: 'tich-tieu-bach-nhat', claimedAt: ''}], phapBao: []});
    expect(miss.map((m) => m.id)).toEqual(['pb-can-khon-dai']);
  });

  it('14 pháp tướng cũ đều có Nguyên Thần tương ứng', () => {
    for (const pt of balance.phapTuong) expect(nguyenThanDef(nguyenThanIdFromPhapTuong(pt.id))).toBeTruthy();
  });
});
