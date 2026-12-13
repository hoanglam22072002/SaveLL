import {
  Banknote,
  BookOpenText,
  Calculator,
  Flame,
  KeyRound,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import {balance} from '../../config/balance';
import {useAppStore} from '../../store/useAppStore';

export function DemoDrawer() {
  const isOpen = useAppStore((s) => s.demoDrawerOpen);
  const setDemoDrawerOpen = useAppStore((s) => s.setDemoDrawerOpen);
  const openDemoScreen = useAppStore((s) => s.openDemoScreen);
  const setBalanceSheetOpen = useAppStore((s) => s.setBalanceSheetOpen);

  if (!isOpen) return null;

  const items = [
    {
      id: 'onboarding-intro',
      title: 'Lời dẫn nhập môn (Intro)',
      desc: 'Dẫn cảm xúc -> Đạo hiệu -> Trắc linh căn -> Thiết lập từ từ',
      icon: BookOpenText,
      action: () => openDemoScreen('onboarding-intro'),
    },
    {
      id: 'login',
      title: 'Đăng nhập',
      desc: 'Email + mật khẩu (chỉ giao diện · US-24)',
      icon: KeyRound,
      action: () => openDemoScreen('login'),
    },
    {
      id: 'spirit-root',
      title: 'Trắc linh căn',
      desc: 'Tạo nhân vật, hiệu ứng lộ kết quả 4 giây',
      icon: Sparkles,
      action: () => openDemoScreen('spirit-root-test'),
    },
    {
      id: 'setup',
      title: 'Thiết lập ban đầu',
      desc: 'Ngày lương, % mục tiêu, quỹ, số dư ban đầu',
      icon: SlidersHorizontal,
      action: () => openDemoScreen('setup'),
    },
    {
      id: 'income',
      title: 'Lương về bao nhiêu? & Phát bổng',
      desc: 'Gợi ý để dành theo % thực nhận (US-27)',
      icon: Banknote,
      action: () => openDemoScreen('income-receive'),
    },
    {
      id: 'balance',
      title: 'Bàn phím nhập số dư',
      desc: 'Bottom sheet 1 ô số tự tách hàng nghìn (US-05)',
      icon: Calculator,
      action: () => {
        setDemoDrawerOpen(false);
        setBalanceSheetOpen(true);
      },
    },
    {
      id: 'withdraw',
      title: 'Rút linh thạch',
      desc: `Lý do, miễn phạt, Tịnh tâm ${balance.withdraw.meditationSeconds} giây (US-07)`,
      icon: Flame,
      action: () => openDemoScreen('withdraw'),
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-drawer-title"
    >
      <div className="w-full max-w-[480px] rounded-t-3xl border-t border-[#F3EEE3]/15 bg-[#1B1E2A] px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#F3EEE3]/25" aria-hidden="true" />
        <div className="flex items-center justify-between">
          <div>
            <h2 id="demo-drawer-title" className="font-display text-base font-semibold text-[#F3EEE3]">
              Màn hình ngoài thanh tab (Demo)
            </h2>
            <p className="mt-0.5 text-xs text-[#F3EEE3]/65">
              Chọn màn hình phụ để xem giao diện mẫu ở US-01
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDemoDrawerOpen(false)}
            aria-label="Đóng danh sách màn hình demo"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center text-[#F3EEE3]/70 hover:text-[#F3EEE3]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-3 space-y-2">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.action}
                className="flex min-h-[54px] w-full items-center gap-3 rounded-2xl border border-[#F3EEE3]/10 bg-[#14161F] px-3.5 py-2.5 text-left transition-colors hover:border-[#3FA38A]/50"
              >
                <Icon className="h-5 w-5 shrink-0 text-[#3FA38A]" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#F3EEE3]">{item.title}</p>
                  <p className="truncate text-xs text-[#F3EEE3]/60">{item.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
