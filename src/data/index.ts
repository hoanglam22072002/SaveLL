import {supabase} from '../lib/supabase';
import {MockRepository} from './mockRepository';
import type {AppSnapshot, Repository} from './repository';
import {SupabaseRepository} from './supabaseRepository';

/**
 * US-42 — Chọn kho dữ liệu: có Supabase + đã đăng nhập → dữ liệu thật (SupabaseRepository),
 * ngược lại → dữ liệu mẫu trong bộ nhớ (MockRepository, nhãn "Chế độ demo").
 * Cùng một biến môi trường Supabase cho máy Sponsor (.env.local), Vercel Preview (bản thử) và Production.
 */
const mock = new MockRepository();
const real = supabase ? new SupabaseRepository(supabase) : null;
let signedIn = false;

function current(): Repository {
  return signedIn && real ? real : mock;
}

/** Gọi khi phiên đăng nhập đổi (đăng nhập, đăng xuất, đổi tài khoản). */
export function setSignedIn(value: boolean): void {
  signedIn = value;
}

export const repository: Repository = {
  get kind() {
    return current().kind;
  },
  getSnapshot: (): Promise<AppSnapshot> => current().getSnapshot(),
  toggleMissionMock: (id) => current().toggleMissionMock(id),
  updateBalanceMock: (amount, note) => current().updateBalanceMock(amount, note),
  collectIdleQiMock: () => current().collectIdleQiMock(),
  toggleEquipItemMock: (id) => current().toggleEquipItemMock(id),
  buyItemMock: (id, qty) => current().buyItemMock(id, qty),
  decomposeGearMock: (ids) => current().decomposeGearMock(ids),
  toggleGearLockMock: (id) => current().toggleGearLockMock(id),
  discardItemsMock: (ids) => current().discardItemsMock(ids),
  updateGoalSettingsMock: (payload) => current().updateGoalSettingsMock(payload),
  receiveIncomeMock: (amount) => current().receiveIncomeMock(amount),
  updateProfileMock: (p) => current().updateProfileMock(p),
  breakthroughMock: (h) => current().breakthroughMock(h),
  useRootPillMock: (k) => current().useRootPillMock(k),
  getLeaderboard: (kind) => current().getLeaderboard(kind),
  setLeaderboardVisibleMock: (show) => current().setLeaderboardVisibleMock(show),
  claimAchievementMock: (id) => current().claimAchievementMock(id),
  setTitleMock: (id) => current().setTitleMock(id),
  rollVienManMock: () => current().rollVienManMock(),
  spinNguyenThanMock: () => current().spinNguyenThanMock(),
  buyNguyenThanMock: (id) => current().buyNguyenThanMock(id),
  equipNguyenThanMock: (id) => current().equipNguyenThanMock(id),
  openPhapBaoBoxMock: (qty) => current().openPhapBaoBoxMock(qty),
  equipPhapBaoMock: (itemId) => current().equipPhapBaoMock(itemId),
  congPhapMock: (a) => current().congPhapMock(a),
  setTichTieuEnabledMock: (e) => current().setTichTieuEnabledMock(e),
  tichTieuMock: (a) => current().tichTieuMock(a),
  buyBuaGiuChuoiMock: () => current().buyBuaGiuChuoiMock(),
  chooseVienManMock: (c) => current().chooseVienManMock(c),
  isAdmin: () => current().isAdmin(),
  withdrawMock: (a, r, w) => current().withdrawMock(a, r, w),
  adminActionMock: (a) => current().adminActionMock(a),
  exportJsonMock: () => current().exportJsonMock(),
  importJsonMock: (raw) => current().importJsonMock(raw),
  resetDemoData: () => current().resetDemoData(),
};
