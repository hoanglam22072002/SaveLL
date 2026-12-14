/**
 * D-26 — Chế độ Admin để Sponsor thử mọi trường hợp trên tài khoản thật.
 * Quyền admin chỉ cấp được bằng SQL (bảng app_admins, người dùng không tự thêm được — RLS chỉ cho đọc dòng của mình).
 * Công tắc admin lưu trên máy (localStorage), chỉ có tác dụng khi tài khoản có quyền admin.
 */
import {balance} from '../config/balance';
import {cryptoRandom} from '../config/linhCan';

export type Outcome = 'real' | 'win' | 'lose';

export interface AdminConfig {
  /** Mua đồ không tốn CH, bỏ qua khóa mở bán. */
  freeShop: boolean;
  /** Đột phá chỉ cần có đan (bỏ tu vi, tuổi đạo, Thiên kiếp); đan tư chất dùng được ở mọi cảnh giới. */
  skipConditions: boolean;
  breakOutcome: Outcome;
  rootOutcome: Outcome;
}

export const DEFAULT_ADMIN_CONFIG: AdminConfig = {freeShop: true, skipConditions: true, breakOutcome: 'real', rootOutcome: 'real'};

let state: {enabled: boolean; cfg: AdminConfig} = {enabled: false, cfg: DEFAULT_ADMIN_CONFIG};

export function setAdminState(enabled: boolean, cfg: AdminConfig): void {
  state = {enabled, cfg};
}

/** Công tắc đang có hiệu lực (tắt hết khi không phải admin). */
export function adminFlags(): AdminConfig & {enabled: boolean} {
  return state.enabled ? {enabled: true, ...state.cfg} : {enabled: false, freeShop: false, skipConditions: false, breakOutcome: 'real', rootOutcome: 'real'};
}

/** Lần rút đầu (quyết định thành/bại) theo công tắc; các lần sau vẫn random thật (huân chương, tư chất mới). */
export function outcomeRand(outcome: Outcome, base: () => number = cryptoRandom): () => number {
  let first = true;
  return () => {
    if (first && outcome !== 'real') {
      first = false;
      return outcome === 'win' ? 0 : 0.999999;
    }
    first = false;
    return base();
  };
}

export type AdminAction =
  | {kind: 'grant-merit'; amount: number}
  | {kind: 'grant-pills'; count: number}
  | {kind: 'tuvi-next'}
  | {kind: 'set-realm'; realmKey: string}
  | {kind: 'set-root'; rootKey: string}
  | {kind: 'add-days'; days: number}
  | {kind: 'set-streak'; days: number}
  | {kind: 'reset-achievements'};

export const PILL_IDS = balance.shop.catalog.filter((i) => i.type === 'pill').map((i) => i.id);

/** Tu vi cần để đủ ngưỡng đại cảnh giới kế (ở cảnh giới cuối: +10% ngưỡng hiện tại). */
export function tuviTarget(realmIdx: number): number {
  const next = balance.realms[realmIdx + 1];
  if (next) return next.threshold;
  return Math.round(balance.realms[realmIdx].threshold * 1.1);
}

export function pillRows(count: number, rand: () => number = cryptoRandom) {
  const hex = () => Math.floor(rand() * 0xffffffff).toString(16).padStart(8, '0');
  return PILL_IDS.flatMap((pillId) =>
    Array.from({length: count}, () => ({item_id: `pill-${pillId}-${hex()}`, item_type: 'pill' as const, equipped: false, meta: {pillId}})),
  );
}

const CFG_KEY = 'tlt-admin-cfg';
export function loadAdminConfig(): AdminConfig {
  try {
    const raw = localStorage.getItem(CFG_KEY);
    return raw ? {...DEFAULT_ADMIN_CONFIG, ...(JSON.parse(raw) as Partial<AdminConfig>)} : DEFAULT_ADMIN_CONFIG;
  } catch {
    return DEFAULT_ADMIN_CONFIG;
  }
}
export function saveAdminConfig(cfg: AdminConfig): void {
  try {
    localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
  } catch {
    /* trình duyệt chặn lưu: công tắc chỉ giữ trong phiên này */
  }
}
