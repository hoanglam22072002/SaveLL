import {ArrowLeft, Coins} from 'lucide-react';
import {useState} from 'react';
import {balance} from '../../config/balance';
import {formatNumericInput, formatPercent, formatVnd} from '../../lib/format';
import {useAppStore} from '../../store/useAppStore';

export function IncomeReceiveModal() {
  const snapshot = useAppStore((s) => s.snapshot);
  const openDemoScreen = useAppStore((s) => s.openDemoScreen);
  const showToast = useAppStore((s) => s.showToast);

  const [step, setStep] = useState<'input' | 'grant'>('input');
  const [digits, setDigits] = useState('15000000');

  if (!snapshot) return null;

  const incomeAmount = Number(digits || 0);
  const suggestedSave = Math.round(incomeAmount * snapshot.goal.savePercent);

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
        <span className="text-xs font-medium text-[#3FA38A]">Thu nhập · Demo</span>
      </header>

      {step === 'input' ? (
        <div className="mt-4 flex flex-1 flex-col justify-between gap-6">
          <div>
            <p className="text-xs text-[#3FA38A]">
              Nguồn thu: {snapshot.incomeSources[0]?.name ?? 'Lương công ty'}
            </p>
            <h1 className="font-display mt-1 text-2xl font-bold text-[#F3EEE3]">
              Lương về bao nhiêu?
            </h1>
            <p className="mt-1.5 text-sm text-[#F3EEE3]/70">
              Nhập khoản thực nhận kỳ này để tính gợi ý phần để dành ({formatPercent(snapshot.goal.savePercent)}).
            </p>

            <div className="mt-5 rounded-2xl border border-[#3FA38A]/40 bg-[#1B1E2A] p-4">
              <label htmlFor="income-amount" className="block text-xs text-[#F3EEE3]/65">
                Số tiền thực nhận (đ)
              </label>
              <input
                id="income-amount"
                type="text"
                inputMode="numeric"
                value={formatNumericInput(digits)}
                onChange={(e) => setDigits(e.target.value.replace(/\D/g, ''))}
                className="tabular-nums mt-1.5 w-full bg-transparent text-2xl font-bold text-[#F3EEE3] outline-none"
              />
            </div>
          </div>

          <button
            type="button"
            disabled={incomeAmount <= 0}
            onClick={() => setStep('grant')}
            className="min-h-[52px] w-full rounded-xl bg-[#3FA38A] px-4 py-3 text-sm font-semibold text-[#14161F] disabled:opacity-50"
          >
            Tiếp tục
          </button>
        </div>
      ) : (
        <div className="mt-4 flex flex-1 flex-col justify-between gap-6">
          <div className="rounded-2xl border border-[#D9A441]/50 bg-[#1B1E2A] p-5">
            <div className="flex items-center gap-2 text-[#D9A441]">
              <Coins className="h-5 w-5" aria-hidden="true" />
              <span className="text-xs font-semibold">Tông môn phát bổng</span>
            </div>
            <h1 className="font-display mt-2 text-2xl font-bold text-[#F3EEE3]">
              Linh thạch kỳ này đã về
            </h1>
            <p className="tabular-nums mt-2 text-sm text-[#F3EEE3]/75">
              Thực nhận: <strong className="text-[#F3EEE3]">{formatVnd(incomeAmount)}</strong>
            </p>

            <div className="mt-4 rounded-xl border border-[#3FA38A]/35 bg-[#14161F] p-4">
              <p className="text-xs text-[#F3EEE3]/65">
                Gợi ý để dành ({formatPercent(snapshot.goal.savePercent)} × {formatVnd(incomeAmount)})
              </p>
              <p className="tabular-nums mt-1 text-2xl font-bold text-[#3FA38A]">
                {formatVnd(suggestedSave)}
              </p>
              <p className="mt-1 text-xs text-[#F3EEE3]/60">
                Bồi linh khí ×{balance.payday.surgeMultiplier} trong {balance.payday.surgeDays} ngày đầu kỳ lương.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setStep('input')}
              className="min-h-[50px] rounded-xl border border-[#F3EEE3]/15 bg-[#1B1E2A] px-4 py-2.5 text-sm font-medium text-[#F3EEE3]"
            >
              Sửa số tiền
            </button>
            <button
              type="button"
              onClick={() => {
                showToast('Đã xem Tông môn phát bổng — ghi nhận thu nhập thật sẽ làm ở US-27');
                openDemoScreen(null);
              }}
              className="min-h-[50px] rounded-xl bg-[#D9A441] px-4 py-2.5 text-sm font-semibold text-[#14161F]"
            >
              Xác nhận (US-27)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
