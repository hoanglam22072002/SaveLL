import type {CpAction} from '../data/congPhap';
import {create} from 'zustand';
import {repository, setSignedIn} from '../data';
import {loadAdminConfig, saveAdminConfig, setAdminState, type AdminAction, type AdminConfig} from '../data/admin';
import type {AchievementClaimResult, WithdrawResult, AppSnapshot, BreakthroughResult, RootPillKind, RootPillResult} from '../data/repository';
import type {InventoryItem} from '../types';
import {
  fetchCharacterDaoName,
  getSession,
  onAuthChange,
  signIn,
  signOut,
  requestPasswordReset,
  resendSignupEmail,
  updatePassword,
  signUp,
  type AuthSession,
} from '../lib/auth';

export type MainTab = 'dong-phu' | 'nhiem-vu' | 'cong-phap' | 'canh-gioi' | 'thanh-tuu' | 'tang-bao-cac' | 'ho-so';

export type DemoOverlayScreen =
  | null
  | 'onboarding-intro'
  | 'login'
  | 'spirit-root-test'
  | 'setup'
  | 'income-receive'
  | 'withdraw';

export interface ToastMessage {
  id: number;
  text: string;
}

interface AppStoreState {
  snapshot: AppSnapshot | null;
  loading: boolean;
  session: AuthSession | null;
  authReady: boolean;
  accountDaoName: string | null;
  accountCharacterLoading: boolean;
  accountCharacterError: string | null;
  activeTab: MainTab;
  /** Tab đang mở trong màn Hồ sơ (menu ảnh đại diện mở thẳng tới tab). */
  hoSoTab: string;
  setHoSoTab: (tab: string) => void;
  /** D-60: mục đang mở ở Công pháp (Hôm nay / Tàng Kinh / Thống kê) — lửa chuỗi ở ảnh đại diện mở thẳng Thống kê. */
  cpTab: 'hom-nay' | 'tang-kinh' | 'thong-ke';
  setCpTab: (tab: 'hom-nay' | 'tang-kinh' | 'thong-ke') => void;
  openHoSoTab: (tab: string) => void;
  demoScreen: DemoOverlayScreen;
  demoDrawerOpen: boolean;
  balanceSheetOpen: boolean;
  toast: ToastMessage | null;
  /** 'supabase' khi đang đọc/ghi dữ liệu thật (đã đăng nhập), 'mock' khi là dữ liệu mẫu. */
  repoKind: 'mock' | 'supabase';
  /** Món vừa khai mở từ hộp mù / trứng (D-23) — Tàng Bảo Các hiện cửa sổ kết quả. */
  lastOpened: InventoryItem | null;
  clearLastOpened: () => void;
  /** Đang hiện màn Khai Linh (tạo nhân vật lần đầu) — giữ mở tới khi bấm "Tiến vào". */
  setupFlowOpen: boolean;
  closeSetupFlow: () => void;
  reloadSnapshot: () => Promise<void>;
  init: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<{error: string | null}>;
  signUpWithEmail: (
    email: string,
    password: string,
  ) => Promise<{needsEmailConfirmation: boolean; error: string | null}>;
  signOutAccount: () => Promise<void>;
  /** D-43: quên mật khẩu, gửi lại email xác nhận, đặt mật khẩu mới (mở từ link email). */
  passwordRecovery: boolean;
  requestPasswordReset: (email: string) => Promise<{error: string | null}>;
  resendSignupEmail: (email: string) => Promise<{error: string | null}>;
  updatePassword: (password: string) => Promise<{error: string | null}>;
  refreshAccountCharacter: () => Promise<void>;
  setActiveTab: (tab: MainTab) => void;
  openDemoScreen: (screen: DemoOverlayScreen) => void;
  setDemoDrawerOpen: (open: boolean) => void;
  setBalanceSheetOpen: (open: boolean) => void;
  showToast: (text: string) => void;
  clearToast: () => void;
  toggleMissionMock: (missionId: string) => Promise<void>;
  updateBalanceMock: (newAmount: number) => Promise<void>;
  collectIdleQiMock: () => Promise<void>;
  toggleEquipItemMock: (itemId: string) => Promise<void>;
  buyItemMock: (itemId: string, qty?: number) => Promise<void>;
  /** D-27: phân rã / khóa trang bị trong Túi Đồ. */
  decomposeGear: (ids: string[]) => Promise<boolean>;
  toggleGearLock: (itemId: string) => Promise<void>;
  /** D-50: bỏ đi món trong túi (đã qua bước xác nhận ở giao diện). */
  discardItems: (ids: string[], label: string) => Promise<boolean>;
  /** D-27: các món vừa khai mở khi mua nhiều hộp mù / trứng một lần. */
  lastOpenedList: InventoryItem[];
  /** D-71: bán nhanh — phẩm cấp trang bị tự phân rã ngay khi mở bảo hộp (lưu trên máy). */
  autoSellTiers: string[];
  setAutoSellTiers: (tiers: string[]) => void;
  /** D-71: kết quả bán nhanh của lượt mở vừa rồi. */
  lastAutoSold: {count: number; merit: number} | null;
  updateGoalSettingsMock: (payload: {
    gender?: 'nam' | 'nu';
    daoName?: string;
    payDay: number;
    savePercent: number;
    goalName: string;
    goalTarget: number;
    initialBalance: number;
  }) => Promise<boolean>;
  receiveIncome: (amount: number) => Promise<boolean>;
  updateProfile: (p: {daoName: string; gender: 'nam' | 'nu'; avatarUrl: string | null}) => Promise<boolean>;
  breakthrough: (useHoMach: boolean) => Promise<BreakthroughResult | null>;
  useRootPill: (kind: RootPillKind) => Promise<RootPillResult | null>;
  /** D-26: tài khoản admin (cấp bằng SQL) và công tắc admin trên máy này. */
  isAdmin: boolean;
  adminCfg: AdminConfig;
  setAdminCfg: (patch: Partial<AdminConfig>) => void;
  adminAction: (a: AdminAction, okText: string) => Promise<boolean>;
  /** US-07: rút linh thạch. */
  withdraw: (amount: number, reasonId: string, useWaiver: boolean) => Promise<WithdrawResult | null>;
  /** D-25: nhận thưởng thành tựu. */
  claimAchievement: (id: string) => Promise<AchievementClaimResult | null>;
  /** D-36: chọn / bỏ danh hiệu đang dùng. */
  setTitle: (id: string | null) => Promise<void>;
  /** D-39: cảm ngộ / chọn Viên Mãn. */
  rollVienMan: () => Promise<void>;
  /** D-40: Nguyên Thần. spin trả về mã Nguyên Thần quay được (null nếu lỗi). */
  spinNguyenThan: () => Promise<string | null>;
  /** D-42: Tích Tiểu mỗi ngày. */
  setTichTieuEnabled: (enabled: boolean) => Promise<void>;
  tichTieu: (amount: number) => Promise<boolean>;
  buyBuaGiuChuoi: () => Promise<void>;
  buyNguyenThan: (id: string) => Promise<void>;
  equipNguyenThan: (id: string | null) => Promise<void>;
  /** D-45: mở Bảo Hạp Pháp Bảo (trả về mã các dòng vừa nhận để hiện kết quả); đeo / gỡ Pháp bảo. */
  openPhapBaoBox: (qty: number) => Promise<{ids: string[]; tienY: string | null} | null>;
  /** D-47: thao tác Công pháp; trả null nếu lỗi (đã báo toast). */
  congPhap: (a: CpAction) => Promise<{ids: string[]; note: string | null; ngoDaoOk?: boolean} | null>;
  equipPhapBao: (itemId: string | null) => Promise<void>;
  chooseVienMan: (chosen: boolean) => Promise<void>;
  /** D-31: bật/tắt hiện mình trên bảng xếp hạng. */
  setLeaderboardVisible: (show: boolean) => Promise<boolean>;
  exportJsonMock: () => Promise<string>;
  importJsonMock: (rawJson: string) => Promise<void>;
  resetDemoData: () => Promise<void>;
}

let toastTimer: ReturnType<typeof setTimeout> | null = null;

function errText(e: unknown): string {
  return e instanceof Error ? e.message : 'Có lỗi không mong muốn, thử lại sau.';
}
let authUnsubscribe: (() => void) | null = null;

export const useAppStore = create<AppStoreState>((set, get) => ({
  snapshot: null,
  loading: true,
  session: null,
  authReady: false,
  accountDaoName: null,
  accountCharacterLoading: false,
  accountCharacterError: null,
  activeTab: 'dong-phu',
  hoSoTab: 'info',
  setHoSoTab: (tab) => set({hoSoTab: tab}),
  cpTab: 'hom-nay',
  setCpTab: (tab) => set({cpTab: tab}),
  openHoSoTab: (tab) => set({hoSoTab: tab, activeTab: 'ho-so'}),
  demoScreen: null,
  demoDrawerOpen: false,
  balanceSheetOpen: false,
  toast: null,
  repoKind: 'mock',
  isAdmin: false,
  adminCfg: loadAdminConfig(),
  setAdminCfg: (patch) => {
    const cfg = {...get().adminCfg, ...patch};
    saveAdminConfig(cfg);
    setAdminState(get().isAdmin, cfg);
    set({adminCfg: cfg});
  },
  adminAction: async (a, okText) => {
    try {
      const next = await repository.adminActionMock(a);
      set({snapshot: next});
      get().showToast(okText);
      return true;
    } catch (e) {
      get().showToast(errText(e));
      return false;
    }
  },
  setupFlowOpen: false,
  lastOpened: null,
  lastOpenedList: [],
  clearLastOpened: () => set({lastOpened: null, lastOpenedList: [], lastAutoSold: null}),
  autoSellTiers: (() => {
    try {
      const v = JSON.parse(localStorage.getItem('tlt-ban-nhanh') ?? '[]');
      return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
    } catch {
      return [];
    }
  })(),
  setAutoSellTiers: (tiers) => {
    try {
      localStorage.setItem('tlt-ban-nhanh', JSON.stringify(tiers));
    } catch {
      /* máy không cho lưu thì chỉ nhớ trong phiên */
    }
    set({autoSellTiers: tiers});
  },
  lastAutoSold: null,

  closeSetupFlow: () => set({setupFlowOpen: false, activeTab: 'dong-phu'}),

  reloadSnapshot: async () => {
    setSignedIn(Boolean(get().session));
    set({repoKind: repository.kind, loading: true});
    try {
      const data = await repository.getSnapshot();
      const isAdmin = await repository.isAdmin().catch(() => false);
      setAdminState(isAdmin, get().adminCfg);
      set({snapshot: data, isAdmin, loading: false, setupFlowOpen: get().setupFlowOpen || Boolean(data.needsSetup)});
    } catch (e) {
      set({loading: false});
      get().showToast(errText(e));
    }
  },

  init: async () => {
    set({loading: true});
    if (authUnsubscribe) {
      authUnsubscribe();
      authUnsubscribe = null;
    }
    authUnsubscribe = onAuthChange((nextSession, event) => {
      if (event === 'PASSWORD_RECOVERY') set({passwordRecovery: true});
      const prevUserId = get().session?.userId ?? null;
      const nextUserId = nextSession?.userId ?? null;
      const userChanged = prevUserId !== nextUserId;
      set({
        session: nextSession,
        authReady: true,
        ...(userChanged
          ? {
              accountDaoName: null,
              accountCharacterLoading: false,
              accountCharacterError: null,
            }
          : {}),
      });
      if (userChanged) {
        if (!nextSession) set({setupFlowOpen: false});
        void get().reloadSnapshot();
      }
      if (userChanged && nextSession) {
        void get().refreshAccountCharacter();
      }
    });

    const currentSession = await getSession();
    set({session: currentSession, authReady: true});
    await get().reloadSnapshot();
    if (currentSession) {
      void get().refreshAccountCharacter();
    }
  },

  signInWithEmail: async (email, password) => {
    const result = await signIn(email, password);
    if (result.error) {
      return {error: result.error};
    }
    set({
      session: result.session,
      authReady: true,
      demoScreen: null,
      accountDaoName: null,
      accountCharacterError: null,
    });
    void get().refreshAccountCharacter();
    void get().reloadSnapshot();
    return {error: null};
  },

  signUpWithEmail: async (email, password) => {
    const result = await signUp(email, password);
    if (result.error) {
      return {needsEmailConfirmation: false, error: result.error};
    }
    if (result.session) {
      set({
        session: result.session,
        authReady: true,
        demoScreen: null,
        accountDaoName: null,
        accountCharacterError: null,
      });
      void get().refreshAccountCharacter();
      void get().reloadSnapshot();
    }
    return {
      needsEmailConfirmation: result.needsEmailConfirmation,
      error: null,
    };
  },

  passwordRecovery: false,
  requestPasswordReset: (email) => requestPasswordReset(email),
  resendSignupEmail: (email) => resendSignupEmail(email),
  updatePassword: async (password) => {
    const r = await updatePassword(password);
    if (!r.error) {
      set({passwordRecovery: false});
      get().showToast('Đã đổi mật khẩu');
    }
    return r;
  },
  signOutAccount: async () => {
    const {error} = await signOut();
    if (error) {
      get().showToast(error);
      return;
    }
    set({
      session: null,
      accountDaoName: null,
      accountCharacterLoading: false,
      accountCharacterError: null,
      demoScreen: null,
      demoDrawerOpen: false,
      balanceSheetOpen: false,
      activeTab: 'dong-phu',
      setupFlowOpen: false,
    });
    void get().reloadSnapshot();
  },

  refreshAccountCharacter: async () => {
    const currentSession = get().session;
    if (!currentSession) {
      set({
        accountDaoName: null,
        accountCharacterLoading: false,
        accountCharacterError: null,
      });
      return;
    }
    const targetUserId = currentSession.userId;
    set({accountCharacterLoading: true, accountCharacterError: null});
    const {daoName, error} = await fetchCharacterDaoName();
    if (get().session?.userId !== targetUserId) return;
    set({
      accountDaoName: daoName,
      accountCharacterLoading: false,
      accountCharacterError: error,
    });
  },

  // D-34: Thành tựu nằm trong Hồ sơ (tab con); Cảnh giới mở từ Động phủ (màn phụ, thanh dưới vẫn sáng Động phủ).
  setActiveTab: (tab) => set(tab === 'thanh-tuu' ? {activeTab: 'ho-so', hoSoTab: 'thanh-tuu'} : {activeTab: tab}),

  openDemoScreen: (screen) => set({demoScreen: screen, demoDrawerOpen: false}),

  setDemoDrawerOpen: (open) => set({demoDrawerOpen: open}),

  setBalanceSheetOpen: (open) => set({balanceSheetOpen: open}),

  showToast: (text) => {
    if (toastTimer) clearTimeout(toastTimer);
    const id = Date.now();
    set({toast: {id, text}});
    toastTimer = setTimeout(() => {
      if (get().toast?.id === id) {
        set({toast: null});
      }
    }, 2800);
  },

  clearToast: () => {
    if (toastTimer) clearTimeout(toastTimer);
    set({toast: null});
  },

  toggleMissionMock: async (missionId) => {
    try {
      const prev = get().snapshot;
      const next = await repository.toggleMissionMock(missionId);
      set({snapshot: next});
      const dCH = next.character.meritPoints - (prev?.character.meritPoints ?? 0);
      const dTV = next.character.cultivationXp - (prev?.character.cultivationXp ?? 0);
      const parts = [dCH ? `${dCH > 0 ? '+' : ''}${dCH} CH` : '', dTV ? `${dTV > 0 ? '+' : ''}${dTV} tu vi` : ''].filter(Boolean);
      get().showToast(parts.length ? `Nhiệm vụ: ${parts.join(' · ')}` : 'Đã cập nhật nhiệm vụ');
    } catch (e) {
      get().showToast(errText(e));
    }
  },

  updateBalanceMock: async (newAmount) => {
    try {
      const next = await repository.updateBalanceMock(newAmount);
      set({snapshot: next, balanceSheetOpen: false});
      get().showToast(repository.kind === 'supabase' ? 'Đã lưu số dư và tu vi' : 'Đã cập nhật số dư mẫu (chế độ demo)');
    } catch (e) {
      get().showToast(errText(e));
    }
  },

  collectIdleQiMock: async () => {
    try {
      const prev = get().snapshot?.idleArray.pendingCultivationXp ?? 0;
      const next = await repository.collectIdleQiMock();
      set({snapshot: next});
      get().showToast(
        repository.kind === 'supabase' ? `Đã thu ${prev.toLocaleString('vi-VN')} tu vi` : 'Đã thu linh khí mẫu (chế độ demo)',
      );
    } catch (e) {
      get().showToast(errText(e));
    }
  },

  toggleEquipItemMock: async (itemId) => {
    try {
      const next = await repository.toggleEquipItemMock(itemId);
      set({snapshot: next});
      get().showToast(repository.kind === 'supabase' ? 'Đã đổi trang bị' : 'Đã đổi trang bị (chế độ demo)');
    } catch (e) {
      get().showToast(errText(e));
    }
  },

  buyItemMock: async (itemId, qty = 1) => {
    const prev = get().snapshot;
    const item = prev?.shopItems.find((i) => i.id === itemId);
    if (prev && item && !(get().isAdmin && get().adminCfg.freeShop) && prev.character.meritPoints < item.price * qty) {
      get().showToast('Chưa đủ Điểm cống hiến (CH)');
      return;
    }
    try {
      const before = new Set(prev?.inventory.map((i) => i.itemId) ?? []);
      let next = await repository.buyItemMock(itemId, qty);
      const gotAll = next.inventory.filter((i) => !before.has(i.itemId));
      let blindList = gotAll.filter((g) => g.itemType === 'gear' || g.itemType === 'pet');
      // D-71: bán nhanh — trang bị thuộc phẩm cấp đã chọn tự phân rã ngay sau khi mở (kết quả mở đã lưu trước, INV-04).
      let autoSold: {count: number; merit: number} | null = null;
      const tiers = get().autoSellTiers;
      const sellIds = itemId.startsWith('bao-hop-') && tiers.length ? blindList.filter((g) => g.itemType === 'gear' && !g.meta?.locked && g.meta?.qiClass && tiers.includes(g.meta.qiClass)).map((g) => g.itemId) : [];
      if (sellIds.length) {
        try {
          const r = await repository.decomposeGearMock(sellIds);
          next = r.snapshot;
          autoSold = {count: r.count, merit: r.merit};
          const sold = new Set(sellIds);
          blindList = blindList.filter((g) => !sold.has(g.itemId));
        } catch (e) {
          get().showToast(`Bán nhanh chưa được: ${errText(e)} — đồ vẫn trong Túi Đồ`);
        }
      }
      set({snapshot: next, lastOpened: blindList[0] ?? null, lastOpenedList: blindList, lastAutoSold: autoSold});
      if (!blindList.length && !autoSold) {
        const label = `${item?.name ?? 'bảo vật'}${qty > 1 ? ` ×${qty}` : ''}`;
        get().showToast(repository.kind === 'supabase' ? `Đã đổi ${label} — vào Túi Đồ để dùng` : `Đã đổi ${label} (chế độ demo)`);
      }
    } catch (e) {
      get().showToast(errText(e));
    }
  },

  updateGoalSettingsMock: async (payload) => {
    try {
      const next = await repository.updateGoalSettingsMock(payload);
      set({snapshot: next, demoScreen: null});
      if (!get().setupFlowOpen) {
        get().showToast(repository.kind === 'supabase' ? 'Đã lưu thiết lập' : 'Đã cập nhật thiết lập mẫu (chế độ demo)');
      }
      return true;
    } catch (e) {
      get().showToast(errText(e));
      return false;
    }
  },

  breakthrough: async (useHoMach) => {
    try {
      const {snapshot, result} = await repository.breakthroughMock(useHoMach);
      set({snapshot});
      return result;
    } catch (e) {
      get().showToast(errText(e));
      return null;
    }
  },

  useRootPill: async (kind) => {
    try {
      const {snapshot, result} = await repository.useRootPillMock(kind);
      set({snapshot});
      return result;
    } catch (e) {
      get().showToast(errText(e));
      return null;
    }
  },

  withdraw: async (amount, reasonId, useWaiver) => {
    try {
      const {snapshot, result} = await repository.withdrawMock(amount, reasonId, useWaiver);
      set({snapshot});
      return result;
    } catch (e) {
      get().showToast(errText(e));
      return null;
    }
  },

  decomposeGear: async (ids) => {
    try {
      const {snapshot, merit, count} = await repository.decomposeGearMock(ids);
      set({snapshot});
      get().showToast(`Đã phân rã ${count} trang bị, nhận ${merit} CH`);
      return true;
    } catch (e) {
      get().showToast(errText(e));
      return false;
    }
  },

  discardItems: async (ids, label) => {
    try {
      set({snapshot: await repository.discardItemsMock(ids)});
      get().showToast(`Đã bỏ ${label}`);
      return true;
    } catch (e) {
      get().showToast(errText(e));
      return false;
    }
  },

  toggleGearLock: async (itemId) => {
    try {
      set({snapshot: await repository.toggleGearLockMock(itemId)});
    } catch (e) {
      get().showToast(errText(e));
    }
  },

  setTichTieuEnabled: async (enabled) => {
    try {
      set({snapshot: await repository.setTichTieuEnabledMock(enabled)});
      get().showToast(enabled ? 'Đã bật Tích Tiểu mỗi ngày' : 'Đã tắt Tích Tiểu mỗi ngày');
    } catch (e) {
      get().showToast(errText(e));
    }
  },
  tichTieu: async (amount) => {
    try {
      set({snapshot: await repository.tichTieuMock(amount)});
      get().showToast('Tích Tiểu hôm nay xong — chuỗi được giữ');
      return true;
    } catch (e) {
      get().showToast(errText(e));
      return false;
    }
  },
  buyBuaGiuChuoi: async () => {
    try {
      set({snapshot: await repository.buyBuaGiuChuoiMock()});
      get().showToast('Đã mua 1 Bùa Giữ Chuỗi');
    } catch (e) {
      get().showToast(errText(e));
    }
  },
  spinNguyenThan: async () => {
    try {
      const r = await repository.spinNguyenThanMock();
      set({snapshot: r.snapshot});
      return r.id;
    } catch (e) {
      get().showToast(errText(e));
      return null;
    }
  },
  buyNguyenThan: async (id) => {
    try {
      set({snapshot: await repository.buyNguyenThanMock(id)});
      get().showToast('Đã thu phục Nguyên Thần');
    } catch (e) {
      get().showToast(errText(e));
    }
  },
  equipNguyenThan: async (id) => {
    try {
      set({snapshot: await repository.equipNguyenThanMock(id)});
    } catch (e) {
      get().showToast(errText(e));
    }
  },
  openPhapBaoBox: async (qty) => {
    try {
      const r = await repository.openPhapBaoBoxMock(qty);
      set({snapshot: r.snapshot});
      return {ids: r.ids, tienY: r.tienY ?? null};
    } catch (e) {
      get().showToast(errText(e));
      return null;
    }
  },
  congPhap: async (a) => {
    try {
      const r = await repository.congPhapMock(a);
      set({snapshot: r.snapshot});
      if (r.note) get().showToast(r.note);
      return {ids: r.ids, note: r.note, ngoDaoOk: r.ngoDaoOk};
    } catch (e) {
      get().showToast(errText(e));
      return null;
    }
  },
  equipPhapBao: async (itemId) => {
    try {
      set({snapshot: await repository.equipPhapBaoMock(itemId)});
      get().showToast(itemId ? 'Đã đeo Pháp bảo' : 'Đã gỡ Pháp bảo');
    } catch (e) {
      get().showToast(errText(e));
    }
  },
  rollVienMan: async () => {
    try {
      set({snapshot: await repository.rollVienManMock()});
    } catch (e) {
      get().showToast(errText(e));
    }
  },
  chooseVienMan: async (chosen) => {
    try {
      set({snapshot: await repository.chooseVienManMock(chosen)});
      get().showToast(chosen ? 'Đã chọn tu tới Viên Mãn' : 'Đã chọn đột phá ngay');
    } catch (e) {
      get().showToast(errText(e));
    }
  },
  setTitle: async (id) => {
    try {
      const next = await repository.setTitleMock(id);
      set({snapshot: next});
      get().showToast(id ? 'Đã đổi danh hiệu' : 'Đã bỏ danh hiệu');
    } catch (e) {
      get().showToast(errText(e));
    }
  },
  claimAchievement: async (id) => {
    try {
      const {snapshot, result} = await repository.claimAchievementMock(id);
      set({snapshot});
      return result;
    } catch (e) {
      get().showToast(errText(e));
      return null;
    }
  },

  setLeaderboardVisible: async (show) => {
    try {
      const next = await repository.setLeaderboardVisibleMock(show);
      set({snapshot: next});
      get().showToast(show ? 'Đã hiện đạo hiệu trên bảng xếp hạng.' : 'Đã ẩn đạo hiệu khỏi bảng xếp hạng.');
      return true;
    } catch (e) {
      get().showToast(errText(e));
      return false;
    }
  },

  updateProfile: async (p) => {
    try {
      const next = await repository.updateProfileMock(p);
      set({snapshot: next});
      get().showToast('Đã lưu hồ sơ');
      return true;
    } catch (e) {
      get().showToast(errText(e));
      return false;
    }
  },

  receiveIncome: async (amount) => {
    try {
      const next = await repository.receiveIncomeMock(amount);
      set({snapshot: next, demoScreen: null});
      get().showToast(repository.kind === 'supabase' ? 'Đã ghi nhận lương kỳ này' : 'Đã ghi nhận lương (chế độ demo)');
      return true;
    } catch (e) {
      get().showToast(errText(e));
      return false;
    }
  },

  exportJsonMock: async () => {
    return repository.exportJsonMock();
  },

  importJsonMock: async (rawJson) => {
    const next = await repository.importJsonMock(rawJson);
    set({snapshot: next});
    get().showToast('Đã khôi phục dữ liệu JSON mẫu');
  },

  resetDemoData: async () => {
    try {
      const next = await repository.resetDemoData();
      set({snapshot: next});
      get().showToast('Đã khôi phục toàn bộ dữ liệu mẫu ban đầu');
    } catch (e) {
      get().showToast(errText(e));
    }
  },
}));
