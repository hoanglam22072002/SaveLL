import {Delete, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {formatNumericInput, formatVnd} from '../lib/format';
import {useAppStore} from '../store/useAppStore';

const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0', 'back'] as const;

export function BalanceSheetModal() {
  const isOpen = useAppStore((s) => s.balanceSheetOpen);
  const currentBalance = useAppStore((s) => s.snapshot?.currentBalance ?? 0);
  const setBalanceSheetOpen = useAppStore((s) => s.setBalanceSheetOpen);
  const updateBalanceMock = useAppStore((s) => s.updateBalanceMock);
  const showToast = useAppStore((s) => s.showToast);

  const [digits, setDigits] = useState('');

  useEffect(() => {
    if (isOpen) {
      setDigits(String(Math.max(0, Math.round(currentBalance))));
    }
  }, [isOpen, currentBalance]);

  if (!isOpen) return null;

  const numericValue = digits ? Number(digits) : 0;

  const handleKeyPress = (key: (typeof KEYPAD_KEYS)[number]) => {
    if (key === 'back') {
      setDigits((prev) => prev.slice(0, -1));
      return;
    }
    setDigits((prev) => {
      const next = prev === '0' ? key : `${prev}${key}`;
      if (next.length > 11) return prev;
      return next;
    });
  };

  const handleConfirm = async () => {
    if (!digits) {
      showToast('Vui lòng nhập số dư linh thạch');
      return;
    }
    await updateBalanceMock(numericValue);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="balance-sheet-title"
    >
      <div className="w-full max-w-[480px] rounded-t-3xl border-t border-[#F3EEE3]/15 bg-[#1B1E2A] px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#F3EEE3]/25" aria-hidden="true" />

        <div className="flex items-center justify-between">
          <h2 id="balance-sheet-title" className="font-display text-lg font-semibold text-[#F3EEE3]">
            Cập nhật số dư Túi Càn Khôn
          </h2>
          <button
            type="button"
            onClick={() => setBalanceSheetOpen(false)}
            aria-label="Đóng bàn phím nhập số dư"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#F3EEE3]/70 hover:text-[#F3EEE3]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-1 text-xs text-[#F3EEE3]/65">
          Chỉ nhập tổng số dư tiết kiệm hiện có (không cần số tài khoản ngân hàng).
        </p>

        {/* Duy nhất 1 ô số tự tách hàng nghìn */}
        <div className="mt-3 rounded-2xl border border-[#3FA38A]/45 bg-[#14161F] px-4 py-3.5">
          <span className="block text-xs text-[#F3EEE3]/60">Số dư mới (đ)</span>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <input
              type="text"
              inputMode="none"
              readOnly
              aria-label="Số dư linh thạch mới"
              value={digits ? formatNumericInput(digits) : '0'}
              className="tabular-nums w-full bg-transparent text-2xl font-bold text-[#F3EEE3] outline-none"
            />
            <span className="shrink-0 text-sm font-medium text-[#3FA38A]">đ</span>
          </div>
          <p className="mt-1 text-xs text-[#F3EEE3]/55 tabular-nums">
            Hiện tại: {formatVnd(currentBalance)}
          </p>
        </div>

        {/* Bàn phím số tối giản */}
        <div className="mt-3 grid grid-cols-3 gap-2">
          {KEYPAD_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handleKeyPress(key)}
              className="flex min-h-[48px] items-center justify-center rounded-xl border border-[#F3EEE3]/10 bg-[#14161F] text-lg font-semibold text-[#F3EEE3] tabular-nums active:scale-[0.98] hover:border-[#3FA38A]/40"
            >
              {key === 'back' ? (
                <Delete className="h-5 w-5 text-[#F3EEE3]/80" aria-label="Xóa một số" />
              ) : (
                key
              )}
            </button>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setDigits('')}
            className="min-h-[48px] rounded-xl border border-[#F3EEE3]/15 bg-[#14161F] px-4 py-2.5 text-sm font-medium text-[#F3EEE3]/85 hover:bg-[#222635]"
          >
            Xóa hết
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="min-h-[48px] rounded-xl bg-[#3FA38A] px-4 py-2.5 text-sm font-semibold text-[#14161F] hover:bg-[#49b399] active:scale-[0.99]"
          >
            Xác nhận (US-05)
          </button>
        </div>
      </div>
    </div>
  );
}
