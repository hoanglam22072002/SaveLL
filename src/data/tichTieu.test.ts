import {describe, expect, it} from 'vitest';
import {balance} from '../config/balance';
import {createInitialMockSnapshot} from './mockData';
import {rateFromSnapshot} from './supabaseLogic';
import {statValue} from './thanhTuu';
import {
  addDays,
  planAutoFreeze,
  planBuyFreeze,
  planEnable,
  planTichTieu,
  stateFromRows,
  tichTieuBuff,
  tichTieuStreak,
  type TichTieuState,
} from './tichTieu';

const T = balance.tichTieu;
const TODAY = '2026-12-25';
const on = (days: string[], extra: Partial<TichTieuState['cfg']> = {}): {tichTieu: TichTieuState} => ({
  tichTieu: {cfg: {enabled: true, amount: 5000, freezes: 2, covered: [], resetAt: '2026-01-01', giftGiven: true, ...extra}, days},
});
const run = (n: number, end = TODAY) => Array.from({length: n}, (_, i) => addDays(end, -(n - 1 - i)));

describe('D-42 Tích Tiểu mỗi ngày', () => {
  it('bật lần đầu tặng 2 Bùa Giữ Chuỗi; bật lại không tặng thêm', () => {
    const first = planEnable({}, TODAY);
    expect(first).toMatchObject({enabled: true, freezes: T.giftFreezes, giftGiven: true, resetAt: TODAY});
    const again = planEnable({tichTieu: {cfg: {...first, enabled: false, freezes: 0}, days: []}}, TODAY);
    expect(again.freezes).toBe(0);
  });

  it('sàn 5.000đ, mỗi ngày 1 lần, cộng vào số dư, thưởng CH nhiệm vụ', () => {
    expect(planTichTieu(on([]), 4999, 100, TODAY).ok).toBe(false);
    const p = planTichTieu(on([]), 12000, 100, TODAY);
    expect(p).toMatchObject({ok: true, newBalance: 12100, merit: T.missionMerit});
    expect(planTichTieu(on([TODAY]), 12000, 100, TODAY).ok).toBe(false);
    expect(planTichTieu(on([], {enabled: false}), 12000, 100, TODAY).ok).toBe(false);
  });

  it('chuỗi và buff: +1% mỗi 7 ngày, tối đa +10%; chưa làm hôm nay vẫn giữ chuỗi tới hết ngày', () => {
    expect(tichTieuStreak(on(run(13)), TODAY).current).toBe(13);
    expect(tichTieuBuff(on(run(13)), TODAY)).toBeCloseTo(0.01, 9);
    expect(tichTieuBuff(on(run(14, addDays(TODAY, -1))), TODAY)).toBeCloseTo(0.02, 9);
    expect(tichTieuBuff(on(run(200)), TODAY)).toBeCloseTo(T.maxBuff, 9);
    expect(tichTieuBuff(on(run(14), {enabled: false}), TODAY)).toBe(0);
  });

  it('lỡ ngày: tự dùng bùa giữ chuỗi; ngày dùng bùa không cộng độ dài; hết bùa thì đứt chuỗi', () => {
    const days = run(7, addDays(TODAY, -3)); // lỡ 2 ngày (hôm kia, hôm qua)
    const cfg = planAutoFreeze(on(days), TODAY);
    expect(cfg).toMatchObject({freezes: 0, covered: [addDays(TODAY, -2), addDays(TODAY, -1)]});
    expect(tichTieuStreak(on(days, cfg!), TODAY).current).toBe(7);
    expect(tichTieuStreak(on([...days, TODAY], cfg!), TODAY).current).toBe(8);
    // Lỡ 3 ngày mà chỉ có 2 bùa → không dùng, chuỗi đứt, bùa giữ nguyên.
    const days3 = run(7, addDays(TODAY, -4));
    expect(planAutoFreeze(on(days3), TODAY)).toBeNull();
    expect(tichTieuStreak(on(days3), TODAY).current).toBe(0);
    expect(tichTieuStreak(on(days3), TODAY).best).toBe(7);
  });

  it('Bùa Giữ Chuỗi: tối đa 2, giá CH', () => {
    expect(planBuyFreeze(on([]), 1e9).ok).toBe(false);
    expect(planBuyFreeze(on([], {freezes: 1}), T.freezePrice - 1).ok).toBe(false);
    expect(planBuyFreeze(on([], {freezes: 1}), T.freezePrice)).toMatchObject({ok: true, cost: T.freezePrice, cfg: {freezes: 2}});
  });

  it('bản thật: chỉ dòng gửi reason tich-tieu là ngày Tích Tiểu; buff vào tốc độ tu luyện; thành tựu xét chuỗi dài nhất', () => {
    const st = stateFromRows(
      [{item_id: 'tich-tieu-cfg', meta: {tichTieu: {enabled: true, freezes: 1}}}],
      [
        {at: '2026-12-24T03:00:00Z', amount: 6000, prev_amount: 1000, type: 'deposit', reason: 'tich-tieu'},
        {at: '2026-12-24T05:00:00Z', amount: 9000, prev_amount: 6000, type: 'deposit', reason: null},
      ],
    );
    expect(st.days).toEqual(['2026-12-24']);
    expect(st.cfg).toMatchObject({enabled: true, freezes: 1, amount: T.minAmount});
    const s = createInitialMockSnapshot();
    const base = rateFromSnapshot(s);
    const today = new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);
    s.tichTieu = on(run(21, today)).tichTieu;
    expect(rateFromSnapshot(s)).toBeGreaterThan(base);
    expect(statValue(s, 'tichTieuBest')).toBe(21);
  });
});
