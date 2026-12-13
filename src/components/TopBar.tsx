import {Layers} from 'lucide-react';
import {useAppStore} from '../store/useAppStore';

interface TopBarProps {
  title: string;
}


export function TopBar({title}: TopBarProps) {
  const setDemoDrawerOpen = useAppStore((s) => s.setDemoDrawerOpen);
  const openDemoScreen = useAppStore((s) => s.openDemoScreen);
  // Còn dùng dữ liệu giả (chưa đăng nhập) thì luôn hiện nhãn, để không tưởng số liệu đã lưu thật (US-42).
  const isDemoMode = useAppStore((s) => s.repoKind) === 'mock';

  return (
    <header className="sticky top-0 z-30 flex h-12 items-center justify-between border-b border-[#F3EEE3]/10 bg-[#14161F]/95 px-4 backdrop-blur-md">
      <div className="flex min-w-0 items-center gap-2">
        <span className="font-display truncate text-base font-semibold tracking-wide text-[#F3EEE3]">
          {title}
        </span>
        {isDemoMode && (
          <span className="shrink-0 text-[11px] font-medium text-[#3FA38A]">
            · Chế độ demo
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={() => (isDemoMode ? setDemoDrawerOpen(true) : openDemoScreen('income-receive'))}
        className="flex min-h-[44px] shrink-0 items-center gap-1.5 px-2 text-xs font-medium text-[#F3EEE3]/80 transition-colors hover:text-[#3FA38A] focus-visible:outline-2 focus-visible:outline-[#3FA38A]"
      >
        <Layers className="h-4 w-4 text-[#3FA38A]" aria-hidden="true" />
        <span className="whitespace-nowrap">{isDemoMode ? 'Màn hình demo' : 'Nhận lương'}</span>
      </button>
    </header>
  );
}
