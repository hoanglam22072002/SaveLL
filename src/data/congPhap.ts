import {balance} from '../config/balance';
import {
  CP_CAPS,
  CP_ELEMENTS,
  CP_PHAMS,
  heFromId,
  cleanCpName,
  CP_SACH,
  sachCapTren,
  sachOf,
  thoiQuenSach,
  cpMultiplier,
  nextCap,
  type CpCap,
  type CpPham,
} from '../config/congPhap';
import {classInfo, gradeInfo, type QiClass, type QiGrade} from '../config/linhCan';
import type {ElementName} from '../types';

/**
 * D-47 — Công pháp (YT-13): mỗi thói quen gắn vào một cuốn công pháp.
 * Lưu: mỗi cuốn là một dòng inventory `cong-phap-<8 ký tự>` (item_type 'souvenir', meta.congPhap), thói quen và
 * nhật ký luyện nằm trong meta của cuốn đang luyện. Tự soi tuần ở dòng ẩn `cp-tu-soi`. Không cần migration.
 * Thưởng: CH ghi merit_ledger (reason 'mission' / 'undo' / 'purchase'), tu vi ghi cultivation_events kind 'daily' (INV-06).
 */
export const CP_PREFIX = 'cong-phap-';
export const CP_TU_SOI_ID = 'cp-tu-soi';
/** D-51: dấu đã nhận nhập môn (để lãng quên hết cuốn nhập môn cũng không nhận lại được). */
export const CP_NHAP_MON_ID = 'cp-nhap-mon';
const C = balance.congPhap;

export type CpSource = 'nhap-mon' | 'tan-thu' | 'tang-kinh' | 'ngo-dao';
/** 1 = bản 2 phút, 2 = bản đầy đủ. m, t = CH và tu vi đã thưởng cho ngày đó (để hủy đúng số). */
export interface CpLog {
  l: 1 | 2;
  m: number;
  t: number;
}
export interface ThoiQuen {
  ten: string;
  danhTinh: string;
  moc: string;
  ban2p: string;
  banDu: string;
  /** Thứ trong tuần sẽ luyện (0 = Chủ nhật). */
  ngay: number[];
  gio: string | null;
  tichTieu: boolean;
  batDau: string;
  log: Record<string, CpLog>;
  mocNhan: number[];
  tuChay: number | null;
  ngoDao: {day: string; ok: boolean; itemId?: string} | null;
  /** D-63: vị trí do người dùng tự xếp ở tab Hôm nay (nhỏ lên trước; chưa xếp thì đứng sau). */
  thuTu?: number;
}
export interface CpBookMeta {
  ten: string | null;
  /** D-49: mã cuốn hệ thống trong bộ 50 cuốn (`<dòng>-<cấp>`). Tàn thư và cuốn cũ trước D-49 không có. */
  ma?: string;
  /** D-48: nguyên tố của cuốn (cuốn cũ chưa có thì suy từ mã cuốn — heOf). */
  he?: ElementName;
  cap: CpCap;
  pham: CpPham;
  nguon: CpSource;
  tuDat: boolean;
  thoiQuen: ThoiQuen | null;
}
export interface CongPhap extends CpBookMeta {
  itemId: string;
  createdAt: string;
}
export type TuSoi = Record<string, {giu: string; lo: string; doi: string}>;
export interface CpRow {
  item_id: string;
  item_type: 'souvenir';
  equipped: boolean;
  meta: {congPhap: CpBookMeta};
}

// ---------- Ngày (giờ Việt Nam, chuỗi YYYY-MM-DD) ----------
function ms(day: string): number {
  const [y, m, d] = day.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}
export function addDays(day: string, n: number): string {
  return new Date(ms(day) + n * 86_400_000).toISOString().slice(0, 10);
}
export function weekday(day: string): number {
  return new Date(ms(day)).getUTCDay();
}
export function diffDays(a: string, b: string): number {
  return Math.round((ms(b) - ms(a)) / 86_400_000);
}
/** Thứ Hai đầu tuần của ngày đó (khóa tự soi tuần). */
export function weekKey(day: string): string {
  return addDays(day, -((weekday(day) + 6) % 7));
}

// ---------- Random ----------
function rollFrom<K extends string>(rates: Partial<Record<K, number>>, order: K[], rand: () => number): K {
  let x = rand();
  for (const k of order) {
    const r = rates[k] ?? 0;
    if (r <= 0) continue;
    x -= r;
    if (x < 0) return k;
  }
  return order.filter((k) => (rates[k] ?? 0) > 0).pop() ?? order[0];
}
export function rollPham(cap: CpCap, rand: () => number): CpPham {
  const r = C.phamRates[cap];
  return rollFrom(Object.fromEntries(CP_PHAMS.map((p, i) => [p, r[i]])) as Record<CpPham, number>, CP_PHAMS, rand);
}
export function rollCap(rates: Partial<Record<CpCap, number>>, rand: () => number): CpCap {
  return rollFrom(rates, CP_CAPS, rand);
}
/** D-49: rút một cuốn hệ thống ở cấp đã quay, ưu tiên dòng chưa có ở cấp đó. */
export function pickSach(cap: CpCap, rand: () => number, owned: readonly string[] = []) {
  const all = CP_SACH.filter((x) => x.cap === cap);
  const fresh = all.filter((x) => !owned.includes(x.ma));
  const pool = fresh.length ? fresh : all;
  return pool[Math.min(pool.length - 1, Math.floor(rand() * pool.length))];
}
function sachRow(cap: CpCap, pham: CpPham, nguon: CpSource, rand: () => number, owned: string[]): CpRow {
  const x = pickSach(cap, rand, owned);
  owned.push(x.ma);
  return newBookRow({ten: x.ten, ma: x.ma, he: x.he, cap, pham, nguon, tuDat: false}, rand);
}
function suffix(rand: () => number): string {
  let s = '';
  for (let i = 0; i < 8; i += 1) s += '0123456789abcdefghijklmnopqrstuvwxyz'[Math.floor(rand() * 36)];
  return s;
}
export function newBookRow(book: Omit<CpBookMeta, 'thoiQuen'>, rand: () => number): CpRow {
  return {item_id: `${CP_PREFIX}${suffix(rand)}`, item_type: 'souvenir', equipped: false, meta: {congPhap: {...book, thoiQuen: null}}};
}

// ---------- Đọc ----------
export function cpFromRow(row: {item_id: string; obtained_at?: string; meta?: unknown}): CongPhap | null {
  if (!row.item_id.startsWith(CP_PREFIX)) return null;
  const m = ((row.meta ?? {}) as {congPhap?: CpBookMeta}).congPhap;
  if (!m || !CP_CAPS.includes(m.cap)) return null;
  return {...m, itemId: row.item_id, createdAt: row.obtained_at ?? ''};
}
export function tuSoiFromRows(rows: {item_id: string; meta?: unknown}[]): TuSoi {
  const r = rows.find((x) => x.item_id === CP_TU_SOI_ID);
  return (((r?.meta ?? {}) as {tuSoi?: TuSoi}).tuSoi ?? {}) as TuSoi;
}
export function metaOf(b: CongPhap): {congPhap: CpBookMeta} {
  return {congPhap: {ten: b.ten, ...(b.ma ? {ma: b.ma} : {}), he: heOf(b), cap: b.cap, pham: b.pham, nguon: b.nguon, tuDat: b.tuDat, thoiQuen: b.thoiQuen}};
}
export function heOf(b: Pick<CongPhap, 'he' | 'itemId'>): ElementName {
  return b.he && CP_ELEMENTS.includes(b.he) ? b.he : heFromId(b.itemId);
}
export function rollHe(rand: () => number): ElementName {
  return CP_ELEMENTS[Math.min(CP_ELEMENTS.length - 1, Math.floor(rand() * CP_ELEMENTS.length))];
}
/** D-48: linh căn có nguyên tố của cuốn. */
export function hopLinhCan(b: Pick<CongPhap, 'he' | 'itemId'>, elements: readonly string[]): boolean {
  return elements.includes(heOf(b));
}
export function bookName(b: Pick<CongPhap, 'ten' | 'nguon'>): string {
  return b.ten ?? (b.nguon === 'tan-thu' ? 'Tàn thư chưa ngộ' : 'Công pháp vô danh');
}

// ---------- Thống kê ----------
export function scheduled(h: ThoiQuen, day: string): boolean {
  return h.ngay.includes(weekday(day));
}
export function doneDays(h: ThoiQuen): number {
  return Object.keys(h.log).length;
}
export function stageOf(h: ThoiQuen) {
  const n = doneDays(h);
  const st = [...C.stages].reverse().find((s) => n >= s.fromDays) ?? C.stages[0];
  if (st.key === 'vien-man' && (h.tuChay ?? 0) < C.vienManAuto) return C.stages[3];
  return st;
}
export function stageIndex(h: ThoiQuen): number {
  return C.stages.findIndex((s) => s.key === stageOf(h).key);
}
export type HeatState = 'full' | 'mini' | 'miss' | 'off' | 'none' | 'today';
export interface HabitStats {
  doneDays: number;
  streak: number;
  best: number;
  saved: number;
  rate7: number;
  rate30: number;
  rate90: number;
  hoaHau: number;
  missedYesterday: boolean;
  brokenRisk: boolean;
  heat: {day: string; s: HeatState}[];
}
export function habitStats(h: ThoiQuen, today: string): HabitStats {
  let streak = 0;
  let best = 0;
  let missRun = 0;
  let saved = 0;
  let hoa = 0;
  const span = Math.max(0, diffDays(h.batDau, today));
  for (let i = 0; i <= span; i += 1) {
    const d = addDays(h.batDau, i);
    if (!scheduled(h, d)) continue;
    const lg = h.log[d];
    if (lg) {
      if (missRun === 1 && streak > 0) saved += 1;
      streak += 1;
      missRun = 0;
      best = Math.max(best, streak);
      hoa += (1 - hoa) * (lg.l === 2 ? C.hoaHau.full : C.hoaHau.mini);
    } else if (d !== today) {
      missRun += 1;
      if (missRun >= 2) streak = 0;
      hoa *= C.hoaHau.missKeep;
    }
  }
  const rate = (n: number) => {
    let sch = 0;
    let done = 0;
    for (let i = 0; i < n; i += 1) {
      const d = addDays(today, -i);
      if (diffDays(h.batDau, d) < 0 || !scheduled(h, d)) continue;
      if (h.log[d]) done += 1;
      if (h.log[d] || d !== today) sch += 1;
    }
    return sch ? done / sch : 0;
  };
  const heat: HabitStats['heat'] = [];
  for (let i = 83; i >= 0; i -= 1) {
    const d = addDays(today, -i);
    const lg = h.log[d];
    const s: HeatState = lg ? (lg.l === 2 ? 'full' : 'mini') : diffDays(h.batDau, d) < 0 ? 'none' : !scheduled(h, d) ? 'off' : d === today ? 'today' : 'miss';
    heat.push({day: d, s});
  }
  const yest = addDays(today, -1);
  const missedYesterday = diffDays(h.batDau, yest) >= 0 && scheduled(h, yest) && !h.log[yest];
  return {
    doneDays: doneDays(h),
    streak,
    best,
    saved,
    rate7: rate(7),
    rate30: rate(30),
    rate90: rate(90),
    hoaHau: Math.round(hoa * 100),
    missedYesterday,
    brokenRisk: missedYesterday && scheduled(h, today) && !h.log[today],
    heat,
  };
}
export function activeBooks(list: CongPhap[]): CongPhap[] {
  // D-63: theo thứ tự người dùng tự xếp; cuốn chưa xếp giữ thứ tự cũ ở cuối.
  return list
    .filter((b) => b.thoiQuen)
    .map((b, i) => ({b, k: b.thoiQuen!.thuTu ?? 10_000 + i}))
    .sort((x, y) => x.k - y.k)
    .map((x) => x.b);
}
/** Tỉ lệ hoàn thành 7 ngày gần nhất của tất cả Công pháp đang luyện. */
export function weekCompletion(list: CongPhap[], today: string): {done: number; total: number} {
  let done = 0;
  let total = 0;
  for (const b of activeBooks(list)) {
    const h = b.thoiQuen!;
    for (let i = 0; i < 7; i += 1) {
      const d = addDays(today, -i);
      if (diffDays(h.batDau, d) < 0 || !scheduled(h, d)) continue;
      if (h.log[d]) done += 1;
      if (h.log[d] || d !== today) total += 1;
    }
  }
  return {done, total};
}

// ---------- D-60: Chuỗi tu hành (gộp mọi Công pháp đang luyện) ----------
export interface TuHanhStats {
  /** Số ngày liên tục có luyện ít nhất 1 cuốn (hôm nay chưa luyện thì tính tới hôm qua, chưa đứt). */
  streak: number;
  /** Chuỗi tu hành dài nhất từng có. */
  best: number;
  /** Số ngày liên tục luyện đủ mọi cuốn có lịch (ngày không có lịch thì bỏ qua, không đứt). */
  vienMan: number;
  vienManBest: number;
  doneToday: boolean;
  /** 7 ngày gần nhất (cũ → mới): số cuốn đã luyện / số cuốn có lịch. */
  last7: {day: string; done: number; due: number}[];
  /** Tổng số ngày có luyện, tổng lượt luyện, tổng lần cứu chuỗi (luật không lỡ hai lần). */
  totalDays: number;
  totalLuot: number;
  saved: number;
  /** Tỉ lệ làm được theo thứ trong tuần (0 = Chủ nhật) trong 12 tuần gần nhất; null = không có lịch. */
  weekdayRate: (number | null)[];
  /** Lịch đạo tâm 84 ngày (cũ → mới): tỉ lệ cuốn đã luyện / cuốn có lịch; null = không có lịch và không luyện. */
  heat: {day: string; ratio: number | null}[];
}

function dayInfo(habits: ThoiQuen[], d: string): {done: number; due: number} {
  let done = 0;
  let due = 0;
  for (const h of habits) {
    if (diffDays(h.batDau, d) < 0) continue;
    const lg = h.log[d];
    if (lg) done += 1;
    if (scheduled(h, d) || lg) due += 1;
  }
  return {done, due};
}

export function tuHanhStats(list: CongPhap[], today: string): TuHanhStats {
  const habits = list.map((b) => b.thoiQuen).filter((h): h is ThoiQuen => Boolean(h));
  const days = new Set<string>();
  let totalLuot = 0;
  let saved = 0;
  for (const h of habits) {
    for (const d of Object.keys(h.log)) days.add(d);
    totalLuot += Object.keys(h.log).length;
    saved += habitStats(h, today).saved;
  }
  const start = habits.length ? habits.map((h) => h.batDau).sort()[0] : today;
  const span = Math.max(0, diffDays(start, today));
  // Chuỗi tu hành: ngày có ≥ 1 lượt luyện
  let run = 0;
  let best = 0;
  let vmRun = 0;
  let vmBest = 0;
  for (let i = 0; i <= span; i += 1) {
    const d = addDays(start, i);
    if (days.has(d)) {
      run += 1;
      best = Math.max(best, run);
    } else if (d !== today) run = 0;
    const {done, due} = dayInfo(habits, d);
    if (due > 0) {
      if (done >= due) {
        vmRun += 1;
        vmBest = Math.max(vmBest, vmRun);
      } else if (d !== today) vmRun = 0;
    }
  }
  const last7 = Array.from({length: 7}, (_, k) => {
    const d = addDays(today, k - 6);
    return {day: d, ...dayInfo(habits, d)};
  });
  const wd: {done: number; due: number}[] = Array.from({length: 7}, () => ({done: 0, due: 0}));
  const heat: TuHanhStats['heat'] = [];
  for (let i = 83; i >= 0; i -= 1) {
    const d = addDays(today, -i);
    const {done, due} = dayInfo(habits, d);
    heat.push({day: d, ratio: due ? done / due : null});
    if (d !== today || done > 0) {
      wd[weekday(d)].done += done;
      wd[weekday(d)].due += due;
    }
  }
  return {
    streak: run,
    best,
    vienMan: vmRun,
    vienManBest: vmBest,
    doneToday: days.has(today),
    last7,
    totalDays: days.size,
    totalLuot,
    saved,
    weekdayRate: wd.map((w) => (w.due ? w.done / w.due : null)),
    heat,
  };
}

/** D-60: chặng kế tiếp trên hành trình 66 ngày (mốc 7 / 21 / 44 / 66) và thưởng CH của mốc đó. */
export function nextMilestone(h: ThoiQuen): {at: number; left: number; merit: number} | null {
  const n = doneDays(h);
  const m = C.milestones.find((x) => n < x.days);
  return m ? {at: m.days, left: m.days - n, merit: m.merit} : null;
}

// ---------- Thưởng ----------
export function rewardOf(b: Pick<CongPhap, 'cap' | 'pham'>, level: 1 | 2, hop = false): {m: number; t: number} {
  const k = cpMultiplier(b.cap, b.pham) * (hop ? 1 + C.elementBonus : 1);
  const r = C.reward;
  return {m: Math.max(1, Math.round((level === 2 ? r.fullMerit : r.miniMerit) * k)), t: Math.round((level === 2 ? r.fullTuvi : r.miniTuvi) * k)};
}
export function tuviUsedToday(list: CongPhap[], today: string): number {
  return list.reduce((s, b) => s + (b.thoiQuen?.log[today]?.t ?? 0), 0);
}
export function ngoDaoChance(qiClass: QiClass, qiGrade: QiGrade): number {
  return C.ngoDao.base * classInfo(qiClass).multiplier * gradeInfo(qiGrade).multiplier;
}

// ---------- Kế hoạch ghi ----------
export interface CpCtx {
  books: CongPhap[];
  today: string;
  merit: number;
  free: boolean;
  qiClass: QiClass;
  qiGrade: QiGrade;
  tichTieuToday: boolean;
  tuSoi: TuSoi;
  /** D-48: nguyên tố linh căn của nhân vật (thưởng thêm khi luyện cuốn cùng nguyên tố). */
  elements?: readonly string[];
  /** D-51: đã từng nhận nhập môn (có dấu cp-nhap-mon). */
  daNhapMon?: boolean;
}
export interface HabitInput {
  ten: string;
  danhTinh: string;
  moc: string;
  ban2p: string;
  banDu: string;
  ngay: number[];
  gio: string | null;
  tichTieu: boolean;
  /** Tên công pháp tự đặt (bắt buộc với tàn thư chưa ngộ). */
  tenCongPhap?: string;
}
export type CpAction =
  | {kind: 'nhap-mon'}
  | {kind: 'mua'; loai: 'tan-thu' | 'tang-kinh'; soLuong?: number}
  | {kind: 'linh-ngo'; itemId: string; input: HabitInput}
  | {kind: 'sua'; itemId: string; input: HabitInput}
  | {kind: 'luyen'; itemId: string; level: 1 | 2}
  | {kind: 'huy-luyen'; itemId: string}
  | {kind: 'chuyen-tu'; from: string; to: string}
  | {kind: 'tu-chay'; itemId: string; score: number}
  | {kind: 'ngo-dao'; itemId: string}
  | {kind: 'dat-ten'; itemId: string; ten: string}
  | {kind: 'bo'; itemId: string}
  | {kind: 'tu-soi'; week: string; giu: string; lo: string; doi: string}
  | {kind: 'lang-quen'; itemIds: string[]}
  | {kind: 'sap-xep'; itemIds: string[]};
export interface CpPlan {
  inserts: CpRow[];
  updates: {itemId: string; meta: {congPhap: CpBookMeta}}[];
  tuSoi: TuSoi | null;
  merits: {delta: number; reason: 'mission' | 'undo' | 'purchase'; ref: string}[];
  tuvi: number;
  /** Mã cuốn mới (nhập môn, mua, ngộ đạo thành công) và kết quả hiển thị. */
  ids: string[];
  note: string | null;
  ngoDaoOk?: boolean;
  /** D-51: mã cuốn bị lãng quên (xóa) và có cần ghi dấu đã nhập môn không. */
  deletes: string[];
  nhapMonMark: boolean;
}
type Res = {ok: true; plan: CpPlan} | {ok: false; error: string};
const empty = (): CpPlan => ({inserts: [], updates: [], tuSoi: null, merits: [], tuvi: 0, ids: [], note: null, deletes: [], nhapMonMark: false});
const fail = (error: string): Res => ({ok: false, error});

function cleanHabit(input: HabitInput): {ok: true; h: Omit<ThoiQuen, 'batDau' | 'log' | 'mocNhan' | 'tuChay' | 'ngoDao'>} | {ok: false; error: string} {
  const t = (s: string, max: number) => s.replace(/\s+/g, ' ').trim().slice(0, max);
  const ten = t(input.ten, 40);
  if (ten.length < 2) return {ok: false, error: 'Đặt tên thói quen (ít nhất 2 ký tự).'};
  const ban2p = t(input.ban2p, 80);
  const banDu = t(input.banDu, 80);
  if (!ban2p) return {ok: false, error: 'Ghi bản 2 phút — phiên bản nhỏ nhất vẫn tính là đã làm.'};
  const moc = t(input.moc, 80);
  if (!moc) return {ok: false, error: 'Ghi mốc "Sau khi…" để thói quen bám vào việc quen sẵn.'};
  const ngay = [...new Set(input.ngay.filter((d) => d >= 0 && d <= 6))].sort();
  if (!ngay.length) return {ok: false, error: 'Chọn ít nhất 1 ngày trong tuần.'};
  const gio = input.gio && /^([01]\d|2[0-3]):[0-5]\d$/.test(input.gio) ? input.gio : null;
  return {ok: true, h: {ten, danhTinh: t(input.danhTinh, 80), moc, ban2p, banDu: banDu || ban2p, ngay, gio, tichTieu: input.tichTieu}};
}

export function planCp(ctx: CpCtx, a: CpAction, rand: () => number): Res {
  const p = empty();
  const find = (id: string) => ctx.books.find((b) => b.itemId === id);
  const put = (b: CongPhap) => p.updates.push({itemId: b.itemId, meta: metaOf(b)});
  switch (a.kind) {
    case 'nhap-mon': {
      if (ctx.daNhapMon || ctx.books.some((b) => b.nguon === 'nhap-mon')) return fail('Đạo hữu đã nhận công pháp nhập môn.');
      p.nhapMonMark = true;
      const owned = ctx.books.map((b) => b.ma ?? '').filter(Boolean);
      const dong: string[] = [];
      for (let i = 0; i < C.nhapMon.count; i += 1) {
        const cap = rollCap(C.nhapMon.capRates, rand);
        // 3 cuốn nhập môn khác dòng nhau
        const row = sachRow(cap, rollPham(cap, rand), 'nhap-mon', rand, [...owned, ...CP_SACH.filter((x) => dong.includes(x.dong)).map((x) => x.ma)]);
        dong.push(sachOf(row.meta.congPhap.ma)!.dong);
        p.inserts.push(row);
      }
      p.ids = p.inserts.map((r) => r.item_id);
      return {ok: true, plan: p};
    }
    case 'mua': {
      // D-49: mua nhiều cuốn một lượt (1 – maxMua), trừ CH một lần.
      const n = Math.max(1, Math.min(C.maxMua, Math.floor(a.soLuong ?? 1)));
      const cost = ctx.free ? 0 : (a.loai === 'tan-thu' ? C.tanThu.price : C.tangKinh.price) * n;
      if (ctx.merit < cost) return fail('Không đủ Điểm cống hiến.');
      const owned = ctx.books.map((b) => b.ma ?? '').filter(Boolean);
      for (let i = 0; i < n; i += 1) {
        if (a.loai === 'tan-thu') {
          const cap = C.tanThu.cap as CpCap;
          p.inserts.push(newBookRow({ten: null, he: rollHe(rand), cap, pham: rollPham(cap, rand), nguon: 'tan-thu', tuDat: false}, rand));
        } else {
          const cap = rollCap(C.tangKinh.capRates, rand);
          p.inserts.push(sachRow(cap, rollPham(cap, rand), 'tang-kinh', rand, owned));
        }
      }
      if (cost > 0) p.merits.push({delta: -cost, reason: 'purchase', ref: n > 1 ? `cong-phap:${a.loai}:x${n}` : `cong-phap:${a.loai}`});
      p.ids = p.inserts.map((r) => r.item_id);
      return {ok: true, plan: p};
    }
    case 'linh-ngo':
    case 'sua': {
      const b = find(a.itemId);
      if (!b) return fail('Không thấy cuốn công pháp này.');
      // D-49: cuốn hệ thống có sẵn thói quen và mức luyện; chỉ chỉnh danh tính, mốc, ngày luyện, giờ nhắc.
      const preset = b.ma && sachOf(b.ma) ? thoiQuenSach(b.ma, b.pham) : null;
      const input: HabitInput = preset
        ? {...a.input, ten: preset.ten, ban2p: preset.ban2p, banDu: preset.banDu, danhTinh: a.input.danhTinh.trim() || preset.danhTinh, moc: a.input.moc.trim() || preset.moc, tichTieu: false, tenCongPhap: undefined}
        : a.input;
      const c = cleanHabit(input);
      if (!c.ok) return fail(c.error);
      if (c.h.tichTieu && ctx.books.some((x) => x.itemId !== b.itemId && x.thoiQuen?.tichTieu)) return fail('Tích Tiểu đã gắn vào một cuốn khác.');
      let ten = b.ten;
      let tuDat = b.tuDat;
      if (input.tenCongPhap !== undefined && input.tenCongPhap.trim() && b.nguon === 'tan-thu' && !b.tuDat) {
        const n = cleanCpName(input.tenCongPhap);
        if (!n) return fail(`Tên công pháp 2–${C.nameMax} ký tự.`);
        ten = n;
        tuDat = true;
      }
      if (!ten) return fail('Tàn thư cần đạo hữu tự đặt tên công pháp khi ngộ.');
      if (a.kind === 'linh-ngo') {
        if (b.thoiQuen) return fail('Cuốn này đang luyện một thói quen rồi.');
        const active = activeBooks(ctx.books);
        if (active.length >= C.maxActive) return fail(`Tối đa ${C.maxActive} Công pháp luyện cùng lúc.`);
        put({...b, ten, tuDat, thoiQuen: {...c.h, batDau: ctx.today, log: {}, mocNhan: [], tuChay: null, ngoDao: null}});
      } else {
        if (!b.thoiQuen) return fail('Cuốn này chưa luyện thói quen nào.');
        put({...b, ten, tuDat, thoiQuen: {...b.thoiQuen, ...c.h}});
      }
      return {ok: true, plan: p};
    }
    case 'luyen': {
      const b = find(a.itemId);
      const h = b?.thoiQuen;
      if (!b || !h) return fail('Cuốn này chưa luyện thói quen nào.');
      if (!scheduled(h, ctx.today)) return fail('Hôm nay không nằm trong lịch luyện của thói quen này.');
      if (h.tichTieu && !ctx.tichTieuToday) return fail('Làm Tích Tiểu hôm nay trước rồi ghi nhận.');
      const old = h.log[ctx.today];
      if (old && old.l >= a.level) return fail('Hôm nay đã ghi nhận rồi.');
      const want = rewardOf(b, a.level, hopLinhCan(b, ctx.elements ?? []));
      const used = tuviUsedToday(ctx.books, ctx.today) - (old?.t ?? 0);
      const t = Math.max(0, Math.min(want.t, C.reward.tuviMaxPerDay - used));
      const dm = want.m - (old?.m ?? 0);
      const dt = t - (old?.t ?? 0);
      const log = {...h.log, [ctx.today]: {l: a.level, m: want.m, t}};
      const n = Object.keys(log).length;
      const mocNhan = [...h.mocNhan];
      for (const m of C.milestones) {
        if (n >= m.days && !mocNhan.includes(m.days)) {
          mocNhan.push(m.days);
          p.merits.push({delta: m.merit, reason: 'mission', ref: `cp:${b.itemId}:moc${m.days}`});
          p.note = `Đạt mốc ${m.days} ngày: +${m.merit} CH`;
        }
      }
      if (dm) p.merits.push({delta: dm, reason: 'mission', ref: `cp:${b.itemId}:${ctx.today}`});
      p.tuvi = dt;
      put({...b, thoiQuen: {...h, log, mocNhan}});
      return {ok: true, plan: p};
    }
    case 'huy-luyen': {
      const b = find(a.itemId);
      const h = b?.thoiQuen;
      const old = h?.log[ctx.today];
      if (!b || !h || !old) return fail('Hôm nay chưa ghi nhận.');
      const log = {...h.log};
      delete log[ctx.today];
      if (old.m) p.merits.push({delta: -old.m, reason: 'undo', ref: `cp:${b.itemId}:${ctx.today}`});
      p.tuvi = -old.t;
      put({...b, thoiQuen: {...h, log}});
      return {ok: true, plan: p};
    }
    case 'chuyen-tu': {
      const from = find(a.from);
      const to = find(a.to);
      if (!from?.thoiQuen || !to || from.itemId === to.itemId) return fail('Chọn cuốn đang luyện và cuốn muốn chuyển sang.');
      if (to.thoiQuen) return fail('Cuốn đích đang luyện thói quen khác.');
      if (!to.ten) return fail('Tàn thư phải ngộ (đặt tên) trước khi chuyển tu sang.');
      // D-49: cuốn hệ thống có thói quen cố định — chỉ chuyển tu giữa các cuốn cùng dòng (mức theo cuốn đích);
      // thói quen tự đặt chỉ chuyển sang cuốn không thuộc bộ hệ thống (tàn thư).
      const sTo = sachOf(to.ma);
      const sFrom = sachOf(from.ma);
      if (sTo && sFrom?.dong !== sTo.dong) return fail('Cuốn đích có thói quen riêng — chỉ chuyển tu sang cuốn cùng dòng thói quen.');
      if (!sTo && sFrom) return fail('Thói quen của cuốn hệ thống không chuyển sang tàn thư được.');
      const moi = sTo ? thoiQuenSach(sTo.ma, to.pham) : null;
      put({...to, thoiQuen: moi ? {...from.thoiQuen, ten: moi.ten, ban2p: moi.ban2p, banDu: moi.banDu} : from.thoiQuen});
      put({...from, thoiQuen: null});
      p.note = `Chuyển tu "${from.thoiQuen.ten}" sang ${to.ten}, giữ nguyên chuỗi ngày và Hỏa hầu.`;
      return {ok: true, plan: p};
    }
    case 'tu-chay': {
      const b = find(a.itemId);
      if (!b?.thoiQuen) return fail('Cuốn này chưa luyện thói quen nào.');
      const score = Math.round(a.score);
      if (score < 1 || score > 5) return fail('Chấm từ 1 đến 5.');
      put({...b, thoiQuen: {...b.thoiQuen, tuChay: score}});
      return {ok: true, plan: p};
    }
    case 'ngo-dao': {
      const b = find(a.itemId);
      const h = b?.thoiQuen;
      if (!b || !h) return fail('Cuốn này chưa luyện thói quen nào.');
      if (stageOf(h).key !== 'vien-man') return fail('Chỉ thói quen đã Viên Mãn mới ngộ đạo được.');
      if (h.ngoDao) return fail('Thói quen này đã ngộ đạo một lần.');
      if (b.cap === CP_CAPS[CP_CAPS.length - 1]) return fail('Thần cấp là đỉnh, không ngộ đạo thêm được.');
      const ok = rand() < ngoDaoChance(ctx.qiClass, ctx.qiGrade);
      if (!ok) {
        put({...b, thoiQuen: {...h, ngoDao: {day: ctx.today, ok: false}}});
        p.ngoDaoOk = false;
        return {ok: true, plan: p};
      }
      // D-49: lên cuốn cùng dòng ở cấp trên, thói quen khó hơn, luyện lại hành trình 66 ngày (ngộ đạo tiếp được tới Thần).
      // Tàn thư (thói quen tự đặt): lên cấp, giữ tên và thói quen của đạo hữu.
      const cap = nextCap(b.cap);
      const pham = rollPham(cap, rand);
      const tren = b.ma ? sachCapTren(b.ma) : null;
      const row = tren
        ? newBookRow({ten: tren.ten, ma: tren.ma, he: tren.he, cap, pham, nguon: 'ngo-dao', tuDat: false}, rand)
        : newBookRow({ten: b.ten, he: heOf(b), cap, pham, nguon: 'ngo-dao', tuDat: b.tuDat}, rand);
      const moi = tren ? thoiQuenSach(tren.ma, pham) : {ten: h.ten, ban2p: h.ban2p, banDu: h.banDu};
      row.meta.congPhap.thoiQuen = {...h, ten: moi.ten, ban2p: moi.ban2p, banDu: moi.banDu, batDau: ctx.today, log: {}, mocNhan: [], tuChay: null, ngoDao: null};
      p.inserts.push(row);
      put({...b, thoiQuen: null});
      p.ids = [row.item_id];
      p.ngoDaoOk = true;
      return {ok: true, plan: p};
    }
    case 'dat-ten': {
      const b = find(a.itemId);
      if (!b || b.nguon !== 'tan-thu') return fail('Chỉ tàn thư mới tự đặt tên được.');
      const n = cleanCpName(a.ten);
      if (!n) return fail(`Tên công pháp 2–${C.nameMax} ký tự.`);
      put({...b, ten: n, tuDat: true});
      return {ok: true, plan: p};
    }
    case 'sap-xep': {
      // D-63: người dùng tự xếp thứ tự thói quen ở tab Hôm nay. Chỉ ghi cuốn đổi vị trí.
      const ids = [...new Set(a.itemIds)];
      ids.forEach((id, i) => {
        const b = find(id);
        if (b?.thoiQuen && b.thoiQuen.thuTu !== i) put({...b, thoiQuen: {...b.thoiQuen, thuTu: i}});
      });
      return {ok: true, plan: p};
    }
    case 'bo': {
      const b = find(a.itemId);
      if (!b?.thoiQuen) return fail('Cuốn này chưa luyện thói quen nào.');
      put({...b, thoiQuen: null});
      return {ok: true, plan: p};
    }
    case 'lang-quen': {
      // D-51: lãng quên cuốn chưa luyện (mất vĩnh viễn, không hoàn CH). Cuốn đang luyện phải bỏ luyện trước.
      const ids = [...new Set(a.itemIds)];
      if (!ids.length) return fail('Chưa chọn cuốn nào.');
      for (const id of ids) {
        const b = find(id);
        if (!b) return fail('Không thấy cuốn công pháp này.');
        if (b.thoiQuen) return fail(`"${bookName(b)}" đang luyện — bỏ luyện trước rồi mới lãng quên.`);
      }
      p.deletes = ids;
      if (!ctx.daNhapMon && ids.some((id) => find(id)?.nguon === 'nhap-mon')) p.nhapMonMark = true;
      p.note = `Đã lãng quên ${ids.length} cuốn công pháp`;
      return {ok: true, plan: p};
    }
    case 'tu-soi': {
      const t = (s: string) => s.replace(/\s+/g, ' ').trim().slice(0, 200);
      p.tuSoi = {...ctx.tuSoi, [a.week]: {giu: t(a.giu), lo: t(a.lo), doi: t(a.doi)}};
      return {ok: true, plan: p};
    }
  }
}

// ---------- Nhắc nhở: xuất lịch .ics (không cần máy chủ, INV-09) ----------
const BYDAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
function icsEscape(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/[,;]/g, (m) => `\\${m}`).replace(/\n/g, '\\n');
}
export function icsFor(list: CongPhap[], today: string): string | null {
  const ev = activeBooks(list).filter((b) => b.thoiQuen!.gio);
  if (!ev.length) return null;
  const d = today.replace(/-/g, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Tich Tieu Thanh Tien//Cong phap//VI', 'CALSCALE:GREGORIAN'];
  for (const b of ev) {
    const h = b.thoiQuen!;
    const [hh, mm] = h.gio!.split(':');
    lines.push(
      'BEGIN:VEVENT',
      `UID:${b.itemId}@tich-tieu-thanh-tien`,
      `DTSTAMP:${d}T000000Z`,
      `DTSTART;TZID=Asia/Ho_Chi_Minh:${d}T${hh}${mm}00`,
      'DURATION:PT15M',
      `RRULE:FREQ=WEEKLY;BYDAY=${h.ngay.map((x) => BYDAY[x]).join(',')}`,
      `SUMMARY:${icsEscape(`Luyện ${h.ten}`)}`,
      `DESCRIPTION:${icsEscape(`${h.moc}, ta sẽ: ${h.ban2p}. Công pháp: ${b.ten ?? ''}`)}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${icsEscape(h.ten)}`,
      'TRIGGER:PT0M',
      'END:VALARM',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

