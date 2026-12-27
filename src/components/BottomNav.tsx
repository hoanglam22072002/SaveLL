import {claimableCount} from '../data/thanhTuu';
import {useAppStore, type MainTab} from '../store/useAppStore';

/** D-55: icon vẽ tay (cùng bộ ảnh tiêu đề tab ở TopBar) thay cho icon nét lucide. */
const TABS: {id: MainTab; label: string}[] = [
  {id: 'dong-phu', label: 'Động phủ'},
  {id: 'nhiem-vu', label: 'Nhiệm vụ'},
  {id: 'cong-phap', label: 'Công pháp'},
  {id: 'tang-bao-cac', label: 'Bảo các'},
  {id: 'ho-so', label: 'Hồ sơ'},
];
const tabIcon = (id: MainTab) => `/assets/ngoai-hinh/tab/${id}.webp`;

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
          const active = (OWNER[activeTab] ?? activeTab) === tab.id;
          const badge = tab.id === 'ho-so' && claimable > 0 ? claimable : 0;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={active ? 'page' : undefined}
              aria-label={badge ? `${tab.label} (${badge} phần thưởng chờ nhận)` : undefined}
              className={`group relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 px-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-[#3FA38A] ${
                active
                  ? 'text-[#7FD9BF]'
                  : 'text-[#F3EEE3]/55 hover:text-[#F3EEE3]/85'
              }`}
            >
              {active && (
                <span aria-hidden="true" className="absolute top-0 left-1/2 h-[3px] w-8 -translate-x-1/2 rounded-b-full bg-gradient-to-r from-[#3FA38A] via-[#D9A441] to-[#3FA38A]" />
              )}
              <span className="relative grid h-9 w-9 place-items-center">
                {active && (
                  <span aria-hidden="true" className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(63,163,138,0.45)_0%,rgba(217,164,65,0.12)_55%,transparent_72%)]" />
                )}
                <img
                  src={tabIcon(tab.id)}
                  alt=""
                  aria-hidden="true"
                  width={36}
                  height={36}
                  draggable={false}
                  className={`relative h-8 w-8 object-contain transition-all duration-200 ${
                    active
                      ? 'scale-110 drop-shadow-[0_2px_6px_rgba(63,163,138,0.55)]'
                      : 'opacity-60 grayscale-[55%] group-hover:opacity-90 group-hover:grayscale-0'
                  }`}
                />
                {badge > 0 && (
                  <span className="absolute -top-0.5 -right-1.5 min-w-[16px] rounded-full bg-rose-500 px-1 text-center text-[10.5px] leading-4 font-bold text-white shadow">
                    {badge}
                  </span>
                )}
              </span>
              <span className={`whitespace-nowrap text-[11px] tracking-tight ${active ? 'font-semibold' : 'font-medium'}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
