import {create} from 'zustand';
import {repository} from '../data/mockRepository';
import type {AppSnapshot} from '../data/repository';

export type MainTab = 'dong-phu' | 'nhiem-vu' | 'canh-gioi' | 'tang-bao-cac' | 'ho-so';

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
  activeTab: MainTab;
  demoScreen: DemoOverlayScreen;
  demoDrawerOpen: boolean;
  balanceSheetOpen: boolean;
  toast: ToastMessage | null;
  init: () => Promise<void>;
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
  buyItemMock: (itemId: string) => Promise<void>;
  updateGoalSettingsMock: (payload: {
    daoName?: string;
    payDay: number;
    savePercent: number;
    goalName: string;
    goalTarget: number;
    initialBalance: number;
  }) => Promise<void>;
  exportJsonMock: () => Promise<string>;
  importJsonMock: (rawJson: string) => Promise<void>;
  resetDemoData: () => Promise<void>;
}

let toastTimer: ReturnType<typeof setTimeout> | null = null;

export const useAppStore = create<AppStoreState>((set, get) => ({
  snapshot: null,
  loading: true,
  activeTab: 'dong-phu',
  demoScreen: null,
  demoDrawerOpen: false,
  balanceSheetOpen: false,
  toast: null,

  init: async () => {
    set({loading: true});
    const data = await repository.getSnapshot();
    set({snapshot: data, loading: false});
  },

  setActiveTab: (tab) => set({activeTab: tab}),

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
    const next = await repository.toggleMissionMock(missionId);
    set({snapshot: next});
    get().showToast('Đã cập nhật trạng thái mẫu — logic chấm công thật sẽ làm ở US-31');
  },

  updateBalanceMock: async (newAmount) => {
    const next = await repository.updateBalanceMock(newAmount);
    set({snapshot: next, balanceSheetOpen: false});
    get().showToast('Đã cập nhật số dư giả — logic tính tu vi & ghi nhật ký sẽ làm ở US-05');
  },

  collectIdleQiMock: async () => {
    const next = await repository.collectIdleQiMock();
    set({snapshot: next});
    get().showToast('Đã thu linh khí mẫu — tính toán Tụ Linh Trận sẽ làm ở US-10');
  },

  toggleEquipItemMock: async (itemId) => {
    const next = await repository.toggleEquipItemMock(itemId);
    set({snapshot: next});
    get().showToast('Đã đổi trang bị trong chế độ demo — lưu thật sẽ làm ở US-33');
  },

  buyItemMock: async (itemId) => {
    const prev = get().snapshot;
    const item = prev?.shopItems.find((i) => i.id === itemId);
    if (prev && item && prev.character.meritPoints < item.price) {
      get().showToast('Chưa đủ Điểm cống hiến (CH) — mua đồ thật sẽ làm ở US-33');
      return;
    }
    const next = await repository.buyItemMock(itemId);
    set({snapshot: next});
    get().showToast('Đã mở khóa món đồ mẫu — giao dịch CH thật sẽ làm ở US-33');
  },

  updateGoalSettingsMock: async (payload) => {
    const next = await repository.updateGoalSettingsMock(payload);
    set({snapshot: next, demoScreen: null});
    get().showToast('Đã cập nhật thiết lập mẫu trên giao diện demo');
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
    const next = await repository.resetDemoData();
    set({snapshot: next});
    get().showToast('Đã khôi phục toàn bộ dữ liệu mẫu ban đầu');
  },
}));
