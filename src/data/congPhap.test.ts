import {describe, expect, it} from 'vitest';
import {balance} from '../config/balance';
import {
  addDays,
  cpFromRow,
  habitStats,
  icsFor,
  planCp,
  rewardOf,
  stageOf,
  weekKey,
  type CongPhap,
  type CpCtx,
  type CpPlan,
  type HabitInput,
  type ThoiQuen,
} from './congPhap';

const C = balance.congPhap;
const T = '2026-12-28'; // thứ Hai
const seq = (vals: number[]) => {
  let i = 0;
  return () => vals[i++ % vals.length];
};
const ctx = (books: CongPhap[], over: Partial<CpCtx> = {}): CpCtx => ({
  books,
  today: T,
  merit: 10_000,
  free: false,
  qiClass: 'hoang',
  qiGrade: 'trung',
  tichTieuToday: false,
  tuSoi: {},
  ...over,
});
const ok = (r: ReturnType<typeof planCp>): CpPlan => {
  if (!r.ok) throw new Error(r.error);
  return r.plan;
};
const asBooks = (p: CpPlan): CongPhap[] => p.inserts.map((r) => cpFromRow({...r, obtained_at: T})!);
const input = (over: Partial<HabitInput> = {}): HabitInput => ({
  ten: 'Đọc sách',
  danhTinh: 'Ta là người đọc sách',
  moc: 'Sau khi lên giường',
  ban2p: 'Đọc 1 trang',
  banDu: 'Đọc 10 trang',
  ngay: [0, 1, 2, 3, 4, 5, 6],
  gio: '21:30',
  tichTieu: false,
  ...over,
});
const habit = (over: Partial<ThoiQuen> = {}): ThoiQuen => ({
  ...input(),
  batDau: addDays(T, -10),
  log: {},
  mocNhan: [],
  tuChay: null,
  ngoDao: null,
  ...over,
});
const book = (over: Partial<CongPhap> = {}): CongPhap => ({
  itemId: 'cong-phap-aaaaaaaa',
  ten: 'Thanh Phong Quyết',
  cap: 'hoang',
  pham: 'trung',
  nguon: 'nhap-mon',
  tuDat: false,
  thoiQuen: null,
  createdAt: T,
  ...over,
});

describe('D-47 Công pháp', () => {
  it('nhập môn tặng 3 cuốn, tối đa Huyền cấp, chỉ một lần', () => {
    const p = ok(planCp(ctx([]), {kind: 'nhap-mon'}, Math.random));
    expect(p.inserts).toHaveLength(C.nhapMon.count);
    for (const b of asBooks(p)) {
      expect(['hoang', 'huyen']).toContain(b.cap);
      expect(b.ten).toBeTruthy();
    }
    expect(ok(planCp(ctx([]), {kind: 'nhap-mon'}, () => 0.999)).inserts.every((r) => r.meta.congPhap.cap === 'huyen')).toBe(true);
    expect(planCp(ctx(asBooks(p)), {kind: 'nhap-mon'}, Math.random).ok).toBe(false);
  });

  it('tàn thư 100 CH luôn Hoàng cấp, chưa tên; phải tự đặt tên khi lĩnh ngộ', () => {
    const p = ok(planCp(ctx([]), {kind: 'mua', loai: 'tan-thu'}, () => 0.999));
    expect(p.merits).toEqual([{delta: -C.tanThu.price, reason: 'purchase', ref: 'cong-phap:tan-thu'}]);
    const [b] = asBooks(p);
    expect(b.cap).toBe('hoang');
    expect(b.ten).toBeNull();
    expect(planCp(ctx([b]), {kind: 'linh-ngo', itemId: b.itemId, input: input()}, Math.random).ok).toBe(false);
    const q = ok(planCp(ctx([b]), {kind: 'linh-ngo', itemId: b.itemId, input: input({tenCongPhap: '  Dạ Độc   Quyết '})}, Math.random));
    expect(q.updates[0].meta.congPhap.ten).toBe('Dạ Độc Quyết');
    expect(q.updates[0].meta.congPhap.tuDat).toBe(true);
    expect(planCp(ctx([], {merit: 99}), {kind: 'mua', loai: 'tan-thu'}, Math.random).ok).toBe(false);
  });

  it('hộp Tàng Kinh Các 3.000 CH, không ra Thần', () => {
    const p = ok(planCp(ctx([]), {kind: 'mua', loai: 'tang-kinh'}, () => 0.99999));
    expect(p.merits[0].delta).toBe(-C.tangKinh.price);
    expect(asBooks(p)[0].cap).toBe('thien');
  });

  it('luyện: thưởng nhân hệ số cấp × phẩm, nâng từ bản 2 phút lên đầy đủ chỉ cộng phần chênh, hủy trả lại đúng số', () => {
    const b = book({cap: 'huyen', pham: 'cuc', thoiQuen: habit()});
    const full = rewardOf(b, 2);
    expect(full.m).toBe(Math.round(C.reward.fullMerit * 1.4 * 1.2));
    const p1 = ok(planCp(ctx([b]), {kind: 'luyen', itemId: b.itemId, level: 1}, Math.random));
    const b1 = {...b, ...p1.updates[0].meta.congPhap};
    const p2 = ok(planCp(ctx([b1]), {kind: 'luyen', itemId: b.itemId, level: 2}, Math.random));
    const mini = rewardOf(b, 1);
    expect(p2.merits[0].delta).toBe(full.m - mini.m);
    expect(p1.tuvi + p2.tuvi).toBe(full.t);
    const b2 = {...b, ...p2.updates[0].meta.congPhap};
    expect(planCp(ctx([b2]), {kind: 'luyen', itemId: b.itemId, level: 2}, Math.random).ok).toBe(false);
    const u = ok(planCp(ctx([b2]), {kind: 'huy-luyen', itemId: b.itemId}, Math.random));
    expect(u.merits[0]).toMatchObject({delta: -full.m, reason: 'undo'});
    expect(u.tuvi).toBe(-full.t);
  });

  it('tổng tu vi từ Công pháp mỗi ngày có trần (INV-02)', () => {
    const books = [0, 1, 2, 3, 4, 5].map((i) => book({itemId: `cong-phap-${i}`, cap: 'than', pham: 'cuc', thoiQuen: habit()}));
    let used = 0;
    let cur = books;
    for (const b of books) {
      const p = ok(planCp(ctx(cur), {kind: 'luyen', itemId: b.itemId, level: 2}, Math.random));
      used += p.tuvi;
      cur = cur.map((x) => (x.itemId === b.itemId ? {...x, ...p.updates[0].meta.congPhap} : x));
    }
    expect(used).toBe(C.reward.tuviMaxPerDay);
  });

  it('thói quen Tích Tiểu chỉ ghi nhận khi đã Tích Tiểu hôm nay; ngày ngoài lịch không ghi', () => {
    const b = book({thoiQuen: habit({tichTieu: true})});
    expect(planCp(ctx([b]), {kind: 'luyen', itemId: b.itemId, level: 2}, Math.random).ok).toBe(false);
    expect(planCp(ctx([b], {tichTieuToday: true}), {kind: 'luyen', itemId: b.itemId, level: 2}, Math.random).ok).toBe(true);
    const off = book({thoiQuen: habit({ngay: [0]})});
    expect(planCp(ctx([off]), {kind: 'luyen', itemId: off.itemId, level: 2}, Math.random).ok).toBe(false);
  });

  it('mốc 7 ngày thưởng CH một lần', () => {
    const log = Object.fromEntries([1, 2, 3, 4, 5, 6].map((i) => [addDays(T, -i), {l: 2 as const, m: 4, t: 6}]));
    const b = book({thoiQuen: habit({log})});
    const p = ok(planCp(ctx([b]), {kind: 'luyen', itemId: b.itemId, level: 1}, Math.random));
    expect(p.merits.find((m) => m.ref.endsWith('moc7'))?.delta).toBe(20);
    expect(p.updates[0].meta.congPhap.thoiQuen?.mocNhan).toEqual([7]);
  });

  it('"không lỡ hai lần": lỡ 1 ngày giữ chuỗi (cứu chuỗi), lỡ 2 ngày liền đứt chuỗi', () => {
    const d = (i: number) => addDays(T, -i);
    const l = {l: 2 as const, m: 4, t: 6};
    const s1 = habitStats(habit({batDau: d(5), log: {[d(5)]: l, [d(4)]: l, [d(2)]: l, [d(1)]: l}}), T);
    expect(s1.streak).toBe(4);
    expect(s1.saved).toBe(1);
    const s2 = habitStats(habit({batDau: d(6), log: {[d(6)]: l, [d(5)]: l, [d(2)]: l, [d(1)]: l}}), T);
    expect(s2.streak).toBe(2);
    expect(s2.best).toBe(2);
    expect(s2.heat).toHaveLength(84);
    expect(s2.heat[83]).toEqual({day: T, s: 'today'});
  });

  it('chỉ mở thêm Công pháp khi cái mới nhất tới Tiểu Thành; tối đa 5; Tích Tiểu không bị chặn', () => {
    const a = book({itemId: 'cong-phap-a', thoiQuen: habit()});
    const b = book({itemId: 'cong-phap-b'});
    expect(planCp(ctx([a, b]), {kind: 'linh-ngo', itemId: b.itemId, input: input()}, Math.random).ok).toBe(false);
    expect(planCp(ctx([a, b]), {kind: 'linh-ngo', itemId: b.itemId, input: input({tichTieu: true, ten: 'Tích Tiểu'})}, Math.random).ok).toBe(true);
    const log = Object.fromEntries(Array.from({length: 22}, (_, i) => [addDays(T, -i - 1), {l: 2 as const, m: 4, t: 6}]));
    const a22 = {...a, thoiQuen: habit({log, batDau: addDays(T, -30)})};
    expect(planCp(ctx([a22, b]), {kind: 'linh-ngo', itemId: b.itemId, input: input()}, Math.random).ok).toBe(true);
    const five = [0, 1, 2, 3, 4].map((i) => book({itemId: `cong-phap-${i}`, thoiQuen: habit({log, batDau: addDays(T, -30)})}));
    expect(planCp(ctx([...five, b]), {kind: 'linh-ngo', itemId: b.itemId, input: input()}, Math.random).ok).toBe(false);
  });

  it('Viên Mãn cần 66 ngày và tự chấm đã tự nhiên; ngộ đạo thành công ra cuốn cao hơn 1 cấp và chuyển tu', () => {
    const log = Object.fromEntries(Array.from({length: 66}, (_, i) => [addDays(T, -i - 1), {l: 2 as const, m: 4, t: 6}]));
    const h = habit({log, batDau: addDays(T, -80)});
    expect(stageOf(h).key).toBe('dai-thanh');
    const b = book({thoiQuen: {...h, tuChay: 4}});
    expect(stageOf(b.thoiQuen!).key).toBe('vien-man');
    const win = ok(planCp(ctx([b]), {kind: 'ngo-dao', itemId: b.itemId}, () => 0));
    expect(win.ngoDaoOk).toBe(true);
    const nb = asBooks(win)[0];
    expect(nb.cap).toBe('huyen');
    expect(nb.nguon).toBe('ngo-dao');
    expect(Object.keys(nb.thoiQuen!.log)).toHaveLength(66);
    expect(win.updates[0].meta.congPhap.thoiQuen).toBeNull();
    const lose = ok(planCp(ctx([b]), {kind: 'ngo-dao', itemId: b.itemId}, () => 0.99));
    expect(lose.ngoDaoOk).toBe(false);
    const after = {...b, ...lose.updates[0].meta.congPhap};
    expect(planCp(ctx([after]), {kind: 'ngo-dao', itemId: b.itemId}, () => 0).ok).toBe(false);
    const named = ok(planCp(ctx([nb]), {kind: 'dat-ten', itemId: nb.itemId, ten: 'Kiên Trì Chân Kinh'}, Math.random));
    expect(named.updates[0].meta.congPhap).toMatchObject({ten: 'Kiên Trì Chân Kinh', tuDat: true});
  });

  it('tư chất cao tăng tỉ lệ ngộ đạo', () => {
    const log = Object.fromEntries(Array.from({length: 66}, (_, i) => [addDays(T, -i - 1), {l: 2 as const, m: 4, t: 6}]));
    const b = book({thoiQuen: habit({log, batDau: addDays(T, -80), tuChay: 5})});
    const r = () => 0.03; // 3%: Hoàng Trung (2%) trượt, Huyền Thượng (2% × 1,4 × 1,1 = 3,08%) trúng
    expect(ok(planCp(ctx([b]), {kind: 'ngo-dao', itemId: b.itemId}, r)).ngoDaoOk).toBe(false);
    expect(ok(planCp(ctx([b], {qiClass: 'huyen', qiGrade: 'thuong'}), {kind: 'ngo-dao', itemId: b.itemId}, r)).ngoDaoOk).toBe(true);
  });

  it('chuyển tu giữ nguyên nhật ký', () => {
    const l = {[addDays(T, -1)]: {l: 2 as const, m: 4, t: 6}};
    const a = book({itemId: 'cong-phap-a', thoiQuen: habit({log: l})});
    const b = book({itemId: 'cong-phap-b', cap: 'dia'});
    const p = ok(planCp(ctx([a, b]), {kind: 'chuyen-tu', from: a.itemId, to: b.itemId}, Math.random));
    expect(p.updates.find((u) => u.itemId === b.itemId)!.meta.congPhap.thoiQuen!.log).toEqual(l);
    expect(p.updates.find((u) => u.itemId === a.itemId)!.meta.congPhap.thoiQuen).toBeNull();
  });

  it('xuất lịch nhắc .ics và khóa tuần', () => {
    const ics = icsFor([book({thoiQuen: habit({ngay: [1, 3]})})], T)!;
    expect(ics).toContain('RRULE:FREQ=WEEKLY;BYDAY=MO,WE');
    expect(ics).toContain('DTSTART;TZID=Asia/Ho_Chi_Minh:20261228T213000');
    expect(icsFor([book()], T)).toBeNull();
    expect(weekKey('2027-01-03')).toBe('2026-12-28');
  });
});
