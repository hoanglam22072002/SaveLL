import {Layers} from 'lucide-react';
import {repository} from '../data/mockRepository';
import {useAppStore} from '../store/useAppStore';

interface TopBarProps {
  title: string;
}

// Còn dùng dữ liệu giả thì luôn hiện nhãn, kể cả khi đã điền khóa Supabase,
// để người dùng không tưởng số liệu đã được lưu thật.
const isDemoMode = repository.kind === 'mock';

export function TopBar({title}: TopBarProps) {
  const setDemoDrawerOpen = useAppStore((s) => s.setDemoDrawerOpen);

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
        onClick={() => setDemoDrawerOpen(true)}
        className="flex min-h-[44px] shrink-0 items-center gap-1.5 px-2 text-xs font-medium text-[#F3EEE3]/80 transition-colors hover:text-[#3FA38A] focus-visible:outline-2 focus-visible:outline-[#3FA38A]"
      >
        <Layers className="h-4 w-4 text-[#3FA38A]" aria-hidden="true" />
        <span className="whitespace-nowrap">Màn hình demo</span>
      </button>
    </header>
  );
}
