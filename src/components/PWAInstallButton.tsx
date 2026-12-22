import {Check, Download, Smartphone, X} from 'lucide-react';
import {useState} from 'react';
import {createPortal} from 'react-dom';
import {usePWAInstall} from '../lib/pwa';

/** D-37: `compact` = dòng gọn trong menu ảnh đại diện ("Cài app vào điện thoại"). */
export function PWAInstallButton({compact = false}: {compact?: boolean} = {}) {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return compact ? (
      <p className="flex items-center gap-2 px-3 py-1.5 text-[11px] text-[#3FA38A]">
        <Check className="h-3.5 w-3.5" aria-hidden="true" /> App đã cài trên màn hình chính
      </p>
    ) : (
      <p className="text-xs text-[#3FA38A]">
        Ứng dụng đã được cài đặt trên màn hình chính.
      </p>
    );
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      {compact ? (
        <button
          type="button"
          onClick={handleClick}
          className="flex w-full items-center gap-2 rounded-xl border border-[#3FA38A]/40 bg-[#3FA38A]/10 px-3 py-2 text-xs font-bold text-[#7fd6bf] transition hover:bg-[#3FA38A]/20"
        >
          <Smartphone className="h-3.5 w-3.5" aria-hidden="true" /> Cài app vào điện thoại
          <Download className="ml-auto h-3.5 w-3.5 opacity-70" aria-hidden="true" />
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#3FA38A]/45 bg-[#14161F] px-4 py-2.5 text-sm font-medium text-[#3FA38A] hover:bg-[#222635]"
        >
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Thêm vào màn hình chính (PWA)</span>
        </button>
      )}

      {showGuide && createPortal(
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#F3EEE3]/15 bg-[#1B1E2A] p-5">
            <div className="flex items-center justify-between">
              <h3 id="pwa-guide-title" className="font-display text-base font-semibold text-[#F3EEE3]">
                Cài đặt Tích Tiểu Thành Tiên
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Đóng hướng dẫn"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center text-[#F3EEE3]/70 hover:text-[#F3EEE3]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#F3EEE3]/80">
              {isIOS
                ? 'Trên Safari iOS: bấm nút Chia sẻ (Share) ở thanh dưới, sau đó chọn "Thêm vào MH chính" (Add to Home Screen).'
                : 'Mở menu trình duyệt (dấu ba chấm) và chọn "Cài đặt ứng dụng" hoặc "Thêm vào màn hình chính" để dùng như app độc lập.'}
            </p>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-4 min-h-[44px] w-full rounded-xl bg-[#3FA38A] px-4 py-2 text-sm font-semibold text-[#14161F]"
            >
              Đã hiểu
            </button>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
