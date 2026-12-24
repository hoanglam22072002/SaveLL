/**
 * D-42 — Tích Tiểu mỗi ngày (tùy chọn). Hàm thuần: cấu hình + các ngày đã Tích Tiểu → chuỗi, buff, kế hoạch ghi.
 * Thưởng theo CHUỖI NGÀY, không theo số tiền (số tiền tự khai, dễ khai khống). Bùa Giữ Chuỗi kiểu Duolingo.
 * Không tính vào Đạo Tâm Bảng, điều kiện Thiên kiếp "nạp N lần" và thành tựu "lần gửi".
 */
import {balance} from '../config/balance';

export const TICH_TIEU_REASON = 'tich-tieu';
/** Chữ hiển thị ở lịch sử số dư (bản demo dùng chữ này để nhận ra dòng Tích Tiểu). */
export const TICH_TIEU_NOTE = 'Tích Tiểu mỗi ngày';
/** Dòng ẩn trong inventory giữ cấu hình (meta.tichTieu). */
export const TICH_TIEU_CFG_ID = 'tich-tieu-cfg';

export interface TichTieuCfg {
  enabled: boolean;
  /** Số tiền mặc định lần trước (đồng). */
  amount: number;
  /** Bùa Giữ Chuỗi đang có (0..maxFreezes). */
  freezes: number;
  /** Các ngày đã dùng bùa để giữ chuỗi (YYYY-MM-DD giờ VN). */
  covered: string[];
  /** Ngày bật lại gần nhất: chuỗi hiện tại chỉ tính từ ngày này. */
  resetAt: string | null;
  /** Đã nhận 2 bùa tặng lần đầu bật chưa. */
  giftGiven: boolean;
}

export interface TichTieuState {
  cfg: TichTieuCfg;
  /** Các ngày (giờ VN) có Tích Tiểu, không trùng, tăng dần. */
  days: string[];
}

const T = balance.tichTieu;
const VN_OFFSET_MS = 7 * 3_600_000;

export function vnDay(at: number): string {
  return new Date(at + VN_OFFSET_MS).toISOString().slice(0, 10);
}

export function addDays(day: string, n: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
}

export function defaultCfg(): TichTieuCfg {
  return {enabled: false, amount: T.minAmount, freezes: 0, covered: [], resetAt: null, giftGiven: false};
}

export function stateOf(s: {tichTieu?: TichTieuState}): TichTieuState {
  return s.tichTieu ?? {cfg: defaultCfg(), days: []};
}

/** Chuỗi: ngày Tích Tiểu thật + ngày dùng bùa nối liền nhau; độ dài chuỗi chỉ đếm ngày Tích Tiểu thật. */
export function tichTieuStreak(s: {tichTieu?: TichTieuState}, today: string = vnDay(Date.now())) {
  const {cfg, days} = stateOf(s);
  const real = new Set(days);
  const all = [...new Set([...days, ...cfg.covered])].sort();
  let best = 0;
  let current = 0;
  let run = 0;
  let prev: string | null = null;
  let lastActive: string | null = null;
  for (const d of all) {
    if (prev && addDays(prev, 1) === d) run = run + (real.has(d) ? 1 : 0);
    else run = real.has(d) ? 1 : 0;
    best = Math.max(best, run);
    prev = d;
    lastActive = d;
  }
  // Chuỗi hiện tại: đoạn kết thúc hôm nay hoặc hôm qua, chỉ tính từ ngày bật lại gần nhất.
  if (cfg.enabled && lastActive && lastActive >= addDays(today, -1)) {
    let d = lastActive;
    while (all.includes(d) && (!cfg.resetAt || d >= cfg.resetAt)) {
      if (real.has(d)) current += 1;
      d = addDays(d, -1);
    }
  }
  const doneToday = real.has(today);
  return {current, best, doneToday, lastActive};
}

/** Lỡ ngày: tự dùng bùa cho mỗi ngày bị lỡ (tới hôm qua). Không đủ bùa thì đứt chuỗi, bùa giữ nguyên. */
export function planAutoFreeze(s: {tichTieu?: TichTieuState}, today: string = vnDay(Date.now())): TichTieuCfg | null {
  const st = stateOf(s);
  const {cfg} = st;
  if (!cfg.enabled) return null;
  const {lastActive} = tichTieuStreak(s, today);
  if (!lastActive || (cfg.resetAt && lastActive < cfg.resetAt)) return null;
  const missed: string[] = [];
  for (let d = addDays(lastActive, 1); d < today; d = addDays(d, 1)) missed.push(d);
  if (!missed.length || missed.length > cfg.freezes) return null;
  return {...cfg, freezes: cfg.freezes - missed.length, covered: [...cfg.covered, ...missed].slice(-400)};
}

/** Buff tốc độ tu luyện từ chuỗi (chung trần medal.buffCap với huân chương — INV-02). */
export function tichTieuBuff(s: {tichTieu?: TichTieuState}, today: string = vnDay(Date.now())): number {
  const {cfg} = stateOf(s);
  if (!cfg.enabled) return 0;
  return Math.min(T.maxBuff, Math.floor(tichTieuStreak(s, today).current / 7) * T.buffPerWeek);
}

export type TichTieuPlan = {ok: false; error: string} | {ok: true; amount: number; newBalance: number; merit: number; cfg: TichTieuCfg};

export function planTichTieu(s: {tichTieu?: TichTieuState}, amount: number, currentBalance: number, today: string = vnDay(Date.now())): TichTieuPlan {
  const st = stateOf(s);
  if (!st.cfg.enabled) return {ok: false, error: 'Chưa bật Tích Tiểu mỗi ngày.'};
  const amt = Math.round(Number(amount));
  if (!Number.isFinite(amt) || amt < T.minAmount) return {ok: false, error: `Tích Tiểu tối thiểu ${T.minAmount.toLocaleString('vi-VN')}đ.`};
  if (tichTieuStreak(s, today).doneToday) return {ok: false, error: 'Hôm nay đã Tích Tiểu rồi.'};
  return {ok: true, amount: amt, newBalance: Math.max(0, currentBalance) + amt, merit: T.missionMerit, cfg: {...st.cfg, amount: amt}};
}

export function planEnable(s: {tichTieu?: TichTieuState}, today: string = vnDay(Date.now())): TichTieuCfg {
  const {cfg} = stateOf(s);
  return {
    ...cfg,
    enabled: true,
    freezes: cfg.giftGiven ? cfg.freezes : Math.min(T.maxFreezes, T.giftFreezes),
    giftGiven: true,
    resetAt: today,
  };
}

export function planDisable(s: {tichTieu?: TichTieuState}): TichTieuCfg {
  return {...stateOf(s).cfg, enabled: false};
}

export type FreezePlan = {ok: false; error: string} | {ok: true; cost: number; cfg: TichTieuCfg};

/** Mua Bùa Giữ Chuỗi bằng CH (sửa INV-10, D-42): chỉ giữ chuỗi Tích Tiểu, không phải lượt miễn phạt rút tiền. */
export function planBuyFreeze(s: {tichTieu?: TichTieuState}, merit: number, free = false): FreezePlan {
  const {cfg} = stateOf(s);
  if (cfg.freezes >= T.maxFreezes) return {ok: false, error: `Chỉ giữ được tối đa ${T.maxFreezes} Bùa Giữ Chuỗi.`};
  const cost = free ? 0 : T.freezePrice;
  if (merit < cost) return {ok: false, error: 'Không đủ Điểm cống hiến.'};
  return {ok: true, cost, cfg: {...cfg, freezes: cfg.freezes + 1}};
}

/** Dựng trạng thái từ dòng cấu hình + lịch sử số dư (bản thật). */
export function stateFromRows(
  inventory: readonly {item_id: string; meta?: unknown}[],
  records: readonly {at: string; amount: number | string; prev_amount: number | string; type: string; reason?: string | null}[],
): TichTieuState {
  const row = inventory.find((i) => i.item_id === TICH_TIEU_CFG_ID);
  const saved = ((row?.meta ?? {}) as {tichTieu?: Partial<TichTieuCfg>}).tichTieu ?? {};
  const cfg = {...defaultCfg(), ...saved};
  const days = [
    ...new Set(
      records
        .filter((r) => r.type === 'deposit' && r.reason === TICH_TIEU_REASON && Number(r.amount) > Number(r.prev_amount))
        .map((r) => vnDay(Date.parse(r.at))),
    ),
  ].sort();
  return {cfg, days};
}
