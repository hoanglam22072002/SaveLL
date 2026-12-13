import {afterEach, describe, expect, it, vi} from 'vitest';
import {HOUR_MS} from './idle';
import {penalty} from './penalty';
import {cultivationRate} from './rate';
import {applyEvent, initialState, replay, type CultivationEvent, type CultivationState} from './replay';

const T0 = Date.UTC(2026, 11, 13, 1, 0, 0);
const h = (n: number) => T0 + n * HOUR_MS;

const events: CultivationEvent[] = [
  {type: 'balance', at: h(0), balance: 5_000_000},
  {type: 'collect', at: h(1)},
  {type: 'buff', at: h(3), buff: 0.05},
  {type: 'collect', at: h(5)},
  {type: 'income', at: h(6), amount: 100_000}, // trần 24 × 100.000 = 2.400.000
  {type: 'collect', at: h(10)},
  {type: 'collect', at: h(8)}, // đồng hồ lùi: bỏ qua
  {type: 'balance', at: h(9), balance: 9_000_000}, // đồng hồ vẫn lùi: đoạn mới mở từ h(10)
  {type: 'income', at: h(11), amount: 20_000_000},
  {type: 'collect', at: h(12)},
  {type: 'realm', at: h(12), realmIndex: 0},
  {type: 'penalty', at: h(13), withdrawn: 3_000_000},
  {type: 'balance', at: h(13), balance: 6_000_000},
  {type: 'collect', at: h(200)}, // chỉ 72 giờ
];

describe('replay – E5 (NFR-05, INV-06)', () => {
  it('replay chuỗi ≥ 10 sự kiện = cộng dồn từng bước bằng tay', () => {
    const tam = (balance: number, avgIncome: number | null, buff: number) =>
      cultivationRate({balance, avgIncome, rootKey: 'hoang_trung', buff});
    let tv = 0;
    tv += tam(5_000_000, null, 0) * 1; // h0 → h1
    tv += tam(5_000_000, null, 0) * 2 + tam(5_000_000, null, 0.05) * 2; // h1 → h5
    tv += tam(5_000_000, null, 0.05) * 1 + tam(5_000_000, 100_000, 0.05) * 4; // h5 → h10
    // h10 → h11: số dư 9tr nhưng trần TN_tb = 100.000; h11 → h12: TN_tb = (100.000 + 20.000.000) / 2
    tv += tam(9_000_000, 100_000, 0.05) * 1 + tam(9_000_000, 10_050_000, 0.05) * 1;
    tv = penalty({tuvi: tv, realmIndex: 0, withdrawn: 3_000_000, balanceBefore: 9_000_000, hasTho: false}).tuviAfter;
    // h12 → h13 vẫn 9tr, h13 → h84 là 6tr (tổng 72 giờ từ h12)
    tv += tam(9_000_000, 10_050_000, 0.05) * 1 + tam(6_000_000, 10_050_000, 0.05) * 71;

    const final = replay(initialState(T0, 'hoang_trung', false), events);
    expect(final.tuvi).toBeCloseTo(tv, 6);
    expect(final.lastCollectAt).toBe(h(200));
  });

  it('lưu trạng thái giữa chừng rồi áp tiếp cho cùng kết quả với replay một lần', () => {
    let s: CultivationState = initialState(T0, 'than_cuc', true);
    for (const e of events) {
      s = JSON.parse(JSON.stringify(applyEvent(s, e))) as CultivationState;
    }
    expect(s).toEqual(replay(initialState(T0, 'than_cuc', true), events));
  });

  it('đồng hồ lùi: thu 0 và tính lại từ nhật ký ra cùng kết quả', () => {
    const base = replay(initialState(T0, 'hoang_trung', false), events.slice(0, 6));
    const after = applyEvent(base, {type: 'collect', at: h(8)});
    expect(after).toEqual(base);
  });

  it('không sửa trạng thái đầu vào', () => {
    const init = initialState(T0, 'hoang_trung', false);
    const snapshot = JSON.stringify(init);
    replay(init, events);
    expect(JSON.stringify(init)).toBe(snapshot);
  });
});

describe('INV-03: engine không có ngẫu nhiên', () => {
  afterEach(() => vi.restoreAllMocks());

  it('chặn Math.random và crypto.getRandomValues mà engine vẫn chạy và cho cùng kết quả', () => {
    vi.spyOn(Math, 'random').mockImplementation(() => {
      throw new Error('engine không được dùng Math.random');
    });
    vi.spyOn(globalThis.crypto, 'getRandomValues').mockImplementation(() => {
      throw new Error('engine không được dùng crypto.getRandomValues');
    });
    const a = replay(initialState(T0, 'huyen_thuong', false), events);
    const b = replay(initialState(T0, 'huyen_thuong', false), events);
    expect(a).toEqual(b);
  });
});
