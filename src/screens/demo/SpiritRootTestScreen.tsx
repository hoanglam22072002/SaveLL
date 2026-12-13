import {ArrowLeft, Hand, Sparkles} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {balance} from '../../config/balance';
import {rootKeyMultiplier, rootKeyName} from '../../config/linhCan';
import {useAppStore} from '../../store/useAppStore';

export function SpiritRootTestScreen() {
  const character = useAppStore((s) => s.snapshot?.character);
  const openDemoScreen = useAppStore((s) => s.openDemoScreen);
  const showToast = useAppStore((s) => s.showToast);

  const [daoName, setDaoName] = useState(character?.daoName ?? 'Lâm Đạo Hữu');
  const [phase, setPhase] = useState<'idle' | 'testing' | 'revealed'>('idle');
  const [secondsLeft, setSecondsLeft] = useState(4);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startTest = () => {
    if (phase === 'testing') return;
    setPhase('testing');
    setSecondsLeft(4);
    if (timerRef.current) clearInterval(timerRef.current);

    let remaining = 4;
    timerRef.current = setInterval(() => {
      remaining -= 1;
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        if (timerRef.current) clearInterval(timerRef.current);
        setPhase('revealed');
      }
    }, 1000);
  };

  const mockRootKey = character?.spiritRootKey ?? 'hoang_trung';
  const mockRoot = {name: rootKeyName(mockRootKey), multiplier: rootKeyMultiplier(mockRootKey)};

  return (
    <div className="fixed inset-0 z-50 mx-auto flex w-full max-w-[480px] flex-col overflow-y-auto bg-[#14161F] px-4 pt-3 pb-6">
      <header className="flex h-12 items-center justify-between">
        <button
          type="button"
          onClick={() => openDemoScreen(null)}
          className="flex min-h-[44px] items-center gap-1.5 px-1 text-sm text-[#F3EEE3]/80 hover:text-[#F3EEE3]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Quay lại</span>
        </button>
        <span className="text-xs font-medium text-[#3FA38A]">Trắc linh căn · Demo</span>
      </header>

      <div className="mt-4 flex flex-1 flex-col justify-between gap-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#F3EEE3]">
            Khởi tạo Đạo hiệu & Trắc linh căn
          </h1>
          <p className="mt-1.5 text-sm text-[#F3EEE3]/70">
            Kết quả bản mẫu dùng dữ liệu giả cố định (chưa kích hoạt random thật ở US-01).
          </p>

          <div className="mt-4">
            <label htmlFor="dao-name-input" className="block text-xs font-medium text-[#F3EEE3]/80">
              Đạo hiệu của bạn
            </label>
            <input
              id="dao-name-input"
              type="text"
              value={daoName}
              onChange={(e) => setDaoName(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#F3EEE3]/15 bg-[#1B1E2A] px-3.5 text-sm text-[#F3EEE3] outline-none focus:border-[#3FA38A]"
            />
          </div>

          {/* Trắc linh thạch */}
          <div className="mt-6 flex flex-col items-center rounded-2xl border border-[#3FA38A]/35 bg-[#1B1E2A] px-4 py-7 text-center">
            <div
              className={`flex h-28 w-28 items-center justify-center rounded-full border-2 ${
                phase === 'testing'
                  ? 'animate-spirit-soft border-[#D9A441] bg-[#3FA38A]/20'
                  : phase === 'revealed'
                    ? 'border-[#3FA38A] bg-[#3FA38A]/20'
                    : 'border-[#F3EEE3]/25 bg-[#14161F]'
              }`}
            >
              <Sparkles
                className={`h-10 w-10 ${
                  phase === 'revealed' || phase === 'testing' ? 'text-[#D9A441]' : 'text-[#3FA38A]'
                }`}
                aria-hidden="true"
              />
            </div>

            {phase === 'idle' && (
              <p className="mt-4 text-sm text-[#F3EEE3]/75">
                Chạm vào Trắc linh thạch để cảm ứng thiên địa linh khí.
              </p>
            )}

            {phase === 'testing' && (
              <div className="mt-4">
                <p className="font-display text-base font-semibold text-[#D9A441]">
                  Đang cảm ứng linh mạch...
                </p>
                <p className="tabular-nums mt-1 text-xs text-[#F3EEE3]/70">
                  Kết quả lộ diện sau {secondsLeft} giây
                </p>
              </div>
            )}

            {phase === 'revealed' && (
              <div className="mt-4 space-y-1.5">
                <p className="text-xs font-medium text-[#3FA38A]">Kết quả dữ liệu mẫu</p>
                <h2 className="font-display text-xl font-bold text-[#D9A441]">
                  {mockRoot.name} ({character?.primaryElement ?? 'Mộc'} chủ đạo)
                </h2>
                <p className="tabular-nums text-xs text-[#F3EEE3]/75">
                  Tốc độ tu luyện cơ bản: ×{mockRoot.multiplier.toFixed(2)} · Đạo hiệu: {daoName || 'Lâm Đạo Hữu'}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Nút bấm ở vùng ngón cái */}
        <div className="space-y-2.5">
          {phase !== 'revealed' ? (
            <button
              type="button"
              disabled={phase === 'testing'}
              onClick={startTest}
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#3FA38A] px-4 py-3 text-sm font-semibold text-[#14161F] disabled:opacity-60"
            >
              <Hand className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {phase === 'testing'
                  ? `Đang trắc linh căn (${secondsLeft}s)...`
                  : 'Đặt tay lên Trắc linh thạch'}
              </span>
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={startTest}
                className="min-h-[50px] rounded-xl border border-[#F3EEE3]/15 bg-[#1B1E2A] px-4 py-2.5 text-sm font-medium text-[#F3EEE3]"
              >
                Xem lại hiệu ứng
              </button>
              <button
                type="button"
                onClick={() => {
                  showToast('Đã xem xong Trắc linh căn mẫu — chuyển sang Thiết lập');
                  openDemoScreen('setup');
                }}
                className="min-h-[50px] rounded-xl bg-[#3FA38A] px-4 py-2.5 text-sm font-semibold text-[#14161F]"
              >
                Tiếp tục Thiết lập
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
