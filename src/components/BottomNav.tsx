import {BookOpen, Mountain, ScrollText, Store, UserRound} from 'lucide-react';
import {claimableCount} from '../data/thanhTuu';
import {useAppStore, type MainTab} from '../store/useAppStore';

const TABS: {id: MainTab; label: string; icon: typeof Mountain}[] = [
  {id: 'dong-phu', label: 'Động phủ', icon: Mountain},
  {id: 'nhiem-vu', label: 'Nhiệm vụ', icon: ScrollText},
  {id: 'cong-phap', label: 'Công pháp', icon: BookOpen},
  {id: 'tang-bao-cac', label: 'Bảo các', icon: Store},
  {id: 'ho-so', label: 'Hồ sơ', icon: UserRound},
];

/** D-34: còn 4 tab; D-48: thêm tab Công pháp (5 tab). Cảnh giới mở từ Động phủ, Thành tựu nằm trong Hồ sơ (chấm đỏ phần thưởng chuyển sang Hồ sơ). */
const OWNER: Partial<Record<MainTab, MainTab>> = {'canh-gioi': 'dong-phu', 'thanh-tuu': 'ho-so'};

export function BottomNav() {
  const activeTab = useAppStore((s) => s.activeTab);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const claimable = useAppStore((s) => claimableCount(s.snapshot));

  return (
    <nav
      aria-label="Điều hướng chính"
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-[480px] -translate-x-1/2 border-t border-[#F3EEE3]/10 bg-[#14161F]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid h-16 grid-cols-5 items-center">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = (OWNER[activeTab] ?? activeTab) === tab.id;
          const badge = tab.id === 'ho-so' && claimable > 0 ? claimable : 0;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={active ? 'page' : undefined}
              aria-label={badge ? `${tab.label} (${badge} phần thưởng chờ nhận)` : undefined}
              className={`relative flex min-h-[48px] flex-col items-center justify-center gap-1 px-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-[#3FA38A] ${
                active
                  ? 'text-[#3FA38A]'
                  : 'text-[#F3EEE3]/60 hover:text-[#F3EEE3]/90'
              }`}
            >
              <span className="relative">
                <Icon
                  className="h-5 w-5 shrink-0"
                  strokeWidth={active ? 2.2 : 1.7}
                  aria-hidden="true"
                />
                {badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] rounded-full bg-rose-500 px-1 text-center text-[10.5px] leading-4 font-bold text-white shadow">
                    {badge}
                  </span>
                )}
              </span>
              <span className="whitespace-nowrap text-[11px] font-medium tracking-tight">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
