import {balance} from '../config/balance';

/**
 * D-31 — Bảng xếp hạng (YT-07). Ba bảng, tính trên toàn bộ người dùng đang bật "hiện trên bảng":
 *  - Phong Thần Bảng: đại cảnh giới cao hơn đứng trên; cùng cảnh giới thì tu vi nhiều hơn đứng trên.
 *  - Thiên Tài Bảng: Phẩm Cấp tư chất, rồi Phẩm Chất; bằng nhau thì tu vi nhiều hơn đứng trên.
 *  - Đạo Tâm Bảng: chuỗi ngày gửi linh thạch liên tục hiện tại (ngày giờ Việt Nam, tính đến hôm nay hoặc hôm qua);
 *    bằng nhau thì tổng số ngày có gửi nhiều hơn đứng trên. KHÔNG xét số tiền.
 * Riêng tư: bảng chỉ có đạo hiệu, giới tính, cảnh giới, tư chất, số ngày gửi — không có số tiền, không có số tu vi.
 * Bản Supabase tính bằng hàm SQL public.bang_xep_hang (cùng luật); bản demo dùng các hàm dưới đây.
 */
export type BxhKind = 'phong-than' | 'thien-tai' | 'dao-tam';

export const BXH_TABS: {id: BxhKind; name: string; chinese: string; rule: string}[] = [
  {id: 'phong-than', name: 'Phong Thần Bảng', chinese: '封神榜', rule: 'Xếp theo cảnh giới, cùng cảnh giới thì ai tu vi cao hơn đứng trên.'},
  {id: 'thien-tai', name: 'Thiên Tài Bảng', chinese: '天才榜', rule: 'Xếp theo tư chất: Phẩm Cấp trước, Phẩm Chất sau.'},
  {id: 'dao-tam', name: 'Đạo Tâm Bảng', chinese: '道心榜', rule: 'Xếp theo chuỗi ngày gửi linh thạch liên tục — không xét số tiền.'},
];

/** Số người hiện trên mỗi bảng. */
export const BXH_LIMIT = 50;

export interface BxhPlayer {
  userId: string;
  daoName: string;
  gender: 'nam' | 'nu';
  realmKey: string;
  /** Khóa tư chất dạng "thien_cuc". */
  rootKey: string;
  cultivation: number;
  /** Các ngày (giờ Việt Nam, YYYY-MM-DD) có ít nhất một lần gửi linh thạch. */
  depositDays: string[];
}

export interface BxhRow {
  rank: number;
  daoName: string;
  gender: 'nam' | 'nu';
  realmKey: string;
  rootKey: string;
  /** Chuỗi ngày gửi liên tục hiện tại. */
  chuoiNgayGui: number;
  /** Tổng số ngày có gửi. */
  soNgayGui: number;
  isMe: boolean;
}

export interface BxhResult {
  kind: BxhKind;
  rows: BxhRow[];
  /** Hạng của chính mình (kể cả khi ngoài top); null khi mình đang ẩn hoặc chưa có nhân vật. */
  me: BxhRow | null;
  /** Mình đang tắt hiện trên bảng. */
  hidden: boolean;
  /** Số người đang có mặt trên bảng. */
  total: number;
}

const REALM_KEYS = balance.realms.map((r) => r.key as string);
const CLASS_KEYS = balance.spiritRoot.classes.map((c) => c.key as string);
const GRADE_KEYS = balance.spiritRoot.grades.map((g) => g.key as string);

export function realmIdx(key: string): number {
  return Math.max(0, REALM_KEYS.indexOf(key));
}
export function rootIdx(rootKey: string): [number, number] {
  const [c, g] = rootKey.split('_');
  return [Math.max(0, CLASS_KEYS.indexOf(c ?? '')), Math.max(0, GRADE_KEYS.indexOf(g ?? ''))];
}

function addDays(day: string, n: number): string {
  const t = Date.parse(`${day}T00:00:00Z`) + n * 86_400_000;
  return new Date(t).toISOString().slice(0, 10);
}

/** Chuỗi ngày gửi liên tục hiện tại: tính lùi từ hôm nay (hoặc hôm qua nếu hôm nay chưa gửi). */
export function chuoiNgayGui(days: readonly string[], today: string): number {
  const set = new Set(days);
  let d = set.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (set.has(d)) {
    n += 1;
    d = addDays(d, -1);
  }
  return n;
}

interface Scored {
  p: BxhPlayer;
  keys: number[];
  chuoi: number;
  so: number;
}

function score(kind: BxhKind, p: BxhPlayer, today: string): Scored {
  const days = [...new Set(p.depositDays)];
  const chuoi = chuoiNgayGui(days, today);
  const so = days.length;
  const [c, g] = rootIdx(p.rootKey);
  const keys =
    kind === 'phong-than'
      ? [realmIdx(p.realmKey), p.cultivation]
      : kind === 'thien-tai'
        ? [c, g, p.cultivation]
        : [chuoi, so];
  return {p, keys, chuoi, so};
}

function cmp(a: Scored, b: Scored): number {
  for (let i = 0; i < a.keys.length; i++) {
    const d = (b.keys[i] ?? 0) - (a.keys[i] ?? 0);
    if (d !== 0) return d;
  }
  // Hòa hết thì xếp theo đạo hiệu cho ổn định.
  return a.p.daoName.localeCompare(b.p.daoName, 'vi');
}

/** Xếp hạng toàn bộ người chơi đang hiện; trả top `limit` và hạng của mình. */
export function rankPlayers(
  kind: BxhKind,
  players: readonly BxhPlayer[],
  myId: string | null,
  today: string,
  limit = BXH_LIMIT,
): BxhResult {
  const sorted = players.map((p) => score(kind, p, today)).sort(cmp);
  const toRow = (s: Scored, i: number): BxhRow => ({
    rank: i + 1,
    daoName: s.p.daoName,
    gender: s.p.gender,
    realmKey: s.p.realmKey,
    rootKey: s.p.rootKey,
    chuoiNgayGui: s.chuoi,
    soNgayGui: s.so,
    isMe: s.p.userId === myId,
  });
  const all = sorted.map(toRow);
  return {
    kind,
    rows: all.slice(0, limit),
    me: all.find((r) => r.isMe) ?? null,
    hidden: false,
    total: all.length,
  };
}

/** Dòng trả về từ hàm SQL bang_xep_hang (snake_case) → BxhRow. */
export interface BxhDbRow {
  rank: number | string;
  dao_name: string;
  gender: string;
  realm: string;
  root_tier: string;
  chuoi_ngay_gui: number | string;
  so_ngay_gui: number | string;
  is_me: boolean;
  total: number | string;
}

export function fromDbRows(kind: BxhKind, rows: readonly BxhDbRow[], hidden: boolean, limit = BXH_LIMIT): BxhResult {
  const mapped: BxhRow[] = rows.map((r) => ({
    rank: Number(r.rank),
    daoName: r.dao_name,
    gender: r.gender === 'nu' ? 'nu' : 'nam',
    realmKey: r.realm,
    rootKey: r.root_tier,
    chuoiNgayGui: Number(r.chuoi_ngay_gui),
    soNgayGui: Number(r.so_ngay_gui),
    isMe: Boolean(r.is_me),
  }));
  const top = mapped.filter((r) => r.rank <= limit).sort((a, b) => a.rank - b.rank);
  return {
    kind,
    rows: top,
    me: mapped.find((r) => r.isMe) ?? null,
    hidden,
    total: rows.length > 0 ? Number(rows[0].total) : 0,
  };
}
/** Dữ liệu demo (chế độ chưa đăng nhập): 12 đạo hữu giả để xem thử bảng. */
const DEMO: [string, 'nam' | 'nu', string, string, number, number, number][] = [
  // đạo hiệu, giới, cảnh giới, tư chất, tu vi, chuỗi ngày gửi, số ngày gửi thêm trước chuỗi
  ['Lăng Vân Tử', 'nam', 'hoa-than', 'dia_thuong', 1_450_000, 41, 120],
  ['Mộ Tuyết', 'nu', 'nguyen-anh', 'thien_ha', 620_000, 12, 60],
  ['Tiêu Dao Khách', 'nam', 'nguyen-anh', 'huyen_cuc', 455_000, 88, 30],
  ['Bạch Liên', 'nu', 'ket-dan', 'dia_cuc', 260_000, 25, 40],
  ['Thanh Phong', 'nam', 'ket-dan', 'hoang_cuc', 140_000, 64, 10],
  ['Huyền Nguyệt', 'nu', 'truc-co', 'than_ha', 85_000, 3, 15],
  ['Lạc Hà', 'nu', 'truc-co', 'huyen_trung', 61_000, 19, 22],
  ['Vân Du Tử', 'nam', 'truc-co', 'hoang_thuong', 30_500, 7, 5],
  ['Tĩnh Tâm', 'nu', 'luyen-khi', 'huyen_thuong', 18_000, 30, 0],
  ['Hồng Trần Khách', 'nam', 'luyen-khi', 'hoang_trung', 9_000, 0, 14],
  ['Kim Đan Lão Nhân', 'nam', 'luyen-khi', 'dia_ha', 4_200, 2, 2],
  ['Tiểu Ngư', 'nu', 'luyen-khi', 'hoang_ha', 800, 1, 0],
];

export function demoPlayers(today: string): BxhPlayer[] {
  return DEMO.map(([daoName, gender, realmKey, rootKey, cultivation, chuoi, them], i) => {
    const days: string[] = [];
    for (let k = 0; k < chuoi; k++) days.push(addDays(today, -k - (i % 2)));
    for (let k = 0; k < them; k++) days.push(addDays(today, -chuoi - 3 - k * 2));
    return {userId: `demo-${i}`, daoName, gender, realmKey, rootKey, cultivation, depositDays: days};
  });
}
