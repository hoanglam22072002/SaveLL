import {Download, X} from 'lucide-react';
import {useState} from 'react';
import {usePWAInstall} from '../lib/pwa';

export function PWAInstallButton() {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return (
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
      <button
        type="button"
        onClick={handleClick}
        className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#3FA38A]/45 bg-[#14161F] px-4 py-2.5 text-sm font-medium text-[#3FA38A] hover:bg-[#222635]"
      >
        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Thêm vào màn hình chính (PWA)</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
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
        </div>
      )}
    </>
  );
}
