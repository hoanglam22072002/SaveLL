import {Compass, ScrollText, Sparkles, Store, UserRound} from 'lucide-react';
import {useAppStore, type MainTab} from '../store/useAppStore';

const TABS: {id: MainTab; label: string; icon: typeof Compass}[] = [
  {id: 'dong-phu', label: 'Động phủ', icon: Compass},
  {id: 'nhiem-vu', label: 'Nhiệm vụ', icon: ScrollText},
  {id: 'canh-gioi', label: 'Cảnh giới', icon: Sparkles},
  {id: 'tang-bao-cac', label: 'Bảo các', icon: Store},
  {id: 'ho-so', label: 'Hồ sơ', icon: UserRound},
];

export function BottomNav() {
  const activeTab = useAppStore((s) => s.activeTab);
  const setActiveTab = useAppStore((s) => s.setActiveTab);

  return (
    <nav
      aria-label="Điều hướng chính"
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-[480px] -translate-x-1/2 border-t border-[#F3EEE3]/10 bg-[#14161F]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid h-16 grid-cols-5 items-center">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-1 px-1 transition-colors focus-visible:outline-2 focus-visible:outline-[#3FA38A] ${
                active
                  ? 'text-[#3FA38A]'
                  : 'text-[#F3EEE3]/60 hover:text-[#F3EEE3]/90'
              }`}
            >
              <Icon
                className="h-5 w-5 shrink-0"
                strokeWidth={active ? 2.2 : 1.7}
                aria-hidden="true"
              />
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
