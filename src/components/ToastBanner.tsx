import {X} from 'lucide-react';
import {useAppStore} from '../store/useAppStore';

export function ToastBanner() {
  const toast = useAppStore((s) => s.toast);
  const clearToast = useAppStore((s) => s.clearToast);

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-[448px] -translate-x-1/2 items-center justify-between gap-2 rounded-xl border border-[#3FA38A]/45 bg-[#222635] px-4 py-2.5 text-xs font-medium text-[#F3EEE3] shadow-lg"
    >
      <span className="leading-relaxed">{toast.text}</span>
      <button
        type="button"
        onClick={clearToast}
        aria-label="Đóng thông báo"
        className="flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-lg text-[#F3EEE3]/70 hover:text-[#F3EEE3]"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
