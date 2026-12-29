import {describe, expect, it} from 'vitest';
import {addDays, nextMilestone, tuHanhStats, type CongPhap, type CpLog, type ThoiQuen} from './congPhap';
import {extraTitleViews, earnedExtraTitleIds, isExtraTitle} from './danhHieu';
import {titleRarity, titleText} from '../config/danhHieu';

const T = '2026-12-28'; // thứ Hai
const d = (n: number) => addDays(T, -n);
const L: CpLog = {l: 2, m: 4, t: 6};
const habit = (over: Partial<ThoiQuen> = {}): ThoiQuen => ({
  ten: 'Đọc sách',
  danhTinh: '',
  moc: '',
  ban2p: '',
  banDu: '',
  ngay: [0, 1, 2, 3, 4, 5, 6],
  gio: null,
  tichTieu: false,
  batDau: d(20),
  log: {},
  mocNhan: [],
  tuChay: null,
  ngoDao: null,
  ...over,
});
const book = (id: string, h: ThoiQuen | null, over: Partial<CongPhap> = {}): CongPhap => ({itemId: id, ten: 'X', cap: 'hoang', pham: 'trung', nguon: 'nhap-mon', tuDat: false, thoiQuen: h, createdAt: T, ...over});
const logs = (days: number[]) => Object.fromEntries(days.map((n) => [d(n), L]));

describe('D-60 chuỗi tu hành', () => {
  it('đếm ngày liên tục có luyện ≥ 1 cuốn; hôm nay chưa luyện chưa đứt', () => {
    const a = book('a', habit({log: logs([1, 2, 3])}));
    const b = book('b', habit({log: logs([4, 5])}));
    const s = tuHanhStats([a, b], T);
    expect(s.streak).toBe(5);
    expect(s.doneToday).toBe(false);
    expect(s.totalDays).toBe(5);
    expect(s.totalLuot).toBe(5);
    const s2 = tuHanhStats([book('a', habit({log: logs([0, 1, 3, 4, 5, 6])}))], T);
    expect(s2.streak).toBe(2);
    expect(s2.best).toBe(4);
  });
  it('ngày viên mãn đòi đủ mọi cuốn có lịch; ngày không có lịch không làm đứt', () => {
    const a = book('a', habit({log: logs([1, 2, 3])}));
    const b = book('b', habit({ngay: [1, 3, 5], log: logs([7])})); // T-7 là thứ Hai
    const s = tuHanhStats([a, b], T);
    // T-1 Chủ nhật (b không lịch, a đủ) ✓, T-2 thứ Bảy ✓, T-3 thứ Sáu (b có lịch, không luyện) ✗
    expect(s.vienMan).toBe(2);
    expect(s.last7).toHaveLength(7);
    expect(s.heat).toHaveLength(84);
  });
  it('mốc kế tiếp trên hành trình 66 ngày', () => {
    expect(nextMilestone(habit({log: logs([1, 2, 3])}))).toEqual({at: 7, left: 4, merit: 20});
    const all = Object.fromEntries(Array.from({length: 70}, (_, i) => [d(i + 1), L]));
    expect(nextMilestone(habit({log: all, batDau: d(80)}))).toBeNull();
  });
});

describe('D-60 danh hiệu ngoài thành tựu', () => {
  it('có tên, chữ Hán, độ hiếm riêng', () => {
    expect(isExtraTitle('dh-ket-dan')).toBe(true);
    expect(titleText('dh-ket-dan')?.title).toBe('Kim Đan Chân Nhân');
    expect(titleRarity('dh-do-kiep')).toBe('thien');
    expect(titleRarity('dh-luyen-khi')).toBe('pham');
  });
  it('tự khai phá theo cảnh giới, chuỗi tu hành và Công pháp', () => {
    const h = habit({log: logs([1, 2, 3, 4, 5, 6, 7])});
    const ids = earnedExtraTitleIds({character: {realmKey: 'ket-dan'}, congPhap: [book('a', h), book('b', null, {cap: 'than'})]}, T);
    expect(ids).toEqual(expect.arrayContaining(['dh-luyen-khi', 'dh-truc-co', 'dh-ket-dan', 'dh-chuoi-7', 'dh-cp-than']));
    expect(ids).not.toContain('dh-nguyen-anh');
    expect(ids).not.toContain('dh-chuoi-21');
    expect(ids).not.toContain('dh-cp-ngo-dao');
    const v = extraTitleViews({character: {realmKey: 'luyen-khi'}, congPhap: [book('a', h)]}, T).find((x) => x.def.id === 'dh-chuoi-21');
    expect(v?.progress).toBe('kỷ lục 7/21 ngày');
  });
});
