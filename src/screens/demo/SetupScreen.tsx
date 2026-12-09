import {ArrowLeft} from 'lucide-react';
import {useState, type FormEvent} from 'react';
import {balance} from '../../config/balance';
import {formatNumericInput, formatVnd} from '../../lib/format';
import {useAppStore} from '../../store/useAppStore';

export function SetupScreen() {
  const snapshot = useAppStore((s) => s.snapshot);
  const openDemoScreen = useAppStore((s) => s.openDemoScreen);
  const updateGoalSettingsMock = useAppStore((s) => s.updateGoalSettingsMock);

  const minPct = Math.round(balance.goal.minPercent * 100);
  const maxPct = Math.round(balance.goal.maxPercent * 100);
  const defaultPct = Math.round((snapshot?.goal.savePercent ?? balance.goal.defaultPercent) * 100);

  const [payDay, setPayDay] = useState(snapshot?.incomeSources[0]?.payDay ?? 10);
  const [savePercentInt, setSavePercentInt] = useState(defaultPct);
  const [goalName, setGoalName] = useState(snapshot?.goal.name ?? 'Quỹ dự phòng');
  const [goalTargetDigits, setGoalTargetDigits] = useState(
    String(snapshot?.goal.targetAmount ?? 15_000_000),
  );
  const [initialBalanceDigits, setInitialBalanceDigits] = useState(
    String(snapshot?.currentBalance ?? 3_500_000),
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await updateGoalSettingsMock({
      payDay: Math.min(31, Math.max(1, payDay)),
      savePercent: savePercentInt / 100,
      goalName,
      goalTarget: Number(goalTargetDigits || 0),
      initialBalance: Number(initialBalanceDigits || 0),
    });
  };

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
        <span className="text-xs font-medium text-[#3FA38A]">Thiết lập · Demo</span>
      </header>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-1 flex-col justify-between gap-6">
        <div className="space-y-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#F3EEE3]">
              Thiết lập lộ trình tu luyện
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-[#F3EEE3]/65">
              Không cần nhập mức lương cố định — hệ thống tính % mục tiêu trên thu nhập thực nhận mỗi kỳ.
            </p>
          </div>

          {/* Ngày lương (1-31) */}
          <div>
            <label htmlFor="setup-payday" className="block text-xs font-medium text-[#F3EEE3]/80">
              Ngày nhận lương hằng tháng (1–31)
            </label>
            <input
              id="setup-payday"
              type="number"
              min={1}
              max={31}
              value={payDay}
              onChange={(e) => setPayDay(Number(e.target.value))}
              className="tabular-nums mt-1.5 min-h-[48px] w-full rounded-xl border border-[#F3EEE3]/15 bg-[#1B1E2A] px-3.5 text-sm text-[#F3EEE3] outline-none focus:border-[#3FA38A]"
            />
          </div>

          {/* % mục tiêu (min..max từ balance.goal) */}
          <div className="rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-4">
            <div className="flex items-baseline justify-between">
              <label htmlFor="setup-percent" className="text-xs font-medium text-[#F3EEE3]/80">
                Tỷ lệ để dành mục tiêu ({minPct}% – {maxPct}%)
              </label>
              <span className="tabular-nums text-lg font-bold text-[#3FA38A]">
                {savePercentInt}%
              </span>
            </div>
            <input
              id="setup-percent"
              type="range"
              min={minPct}
              max={maxPct}
              step={1}
              value={savePercentInt}
              onChange={(e) => setSavePercentInt(Number(e.target.value))}
              className="mt-3 w-full accent-[#3FA38A]"
            />
          </div>

          {/* Quỹ mục tiêu */}
          <div>
            <label htmlFor="setup-goal-name" className="block text-xs font-medium text-[#F3EEE3]/80">
              Tên quỹ mục tiêu
            </label>
            <input
              id="setup-goal-name"
              type="text"
              value={goalName}
              onChange={(e) => setGoalName(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#F3EEE3]/15 bg-[#1B1E2A] px-3.5 text-sm text-[#F3EEE3] outline-none focus:border-[#3FA38A]"
            />
          </div>

          <div>
            <label htmlFor="setup-goal-target" className="block text-xs font-medium text-[#F3EEE3]/80">
              Đích quỹ mục tiêu (đ)
            </label>
            <input
              id="setup-goal-target"
              type="text"
              inputMode="numeric"
              value={formatNumericInput(goalTargetDigits)}
              onChange={(e) => setGoalTargetDigits(e.target.value.replace(/\D/g, ''))}
              className="tabular-nums mt-1.5 min-h-[48px] w-full rounded-xl border border-[#F3EEE3]/15 bg-[#1B1E2A] px-3.5 text-sm text-[#F3EEE3] outline-none focus:border-[#3FA38A]"
            />
          </div>

          {/* Số dư ban đầu */}
          <div>
            <label htmlFor="setup-init-bal" className="block text-xs font-medium text-[#F3EEE3]/80">
              Số dư tiết kiệm ban đầu (đ)
            </label>
            <input
              id="setup-init-bal"
              type="text"
              inputMode="numeric"
              value={formatNumericInput(initialBalanceDigits)}
              onChange={(e) => setInitialBalanceDigits(e.target.value.replace(/\D/g, ''))}
              className="tabular-nums mt-1.5 min-h-[48px] w-full rounded-xl border border-[#F3EEE3]/15 bg-[#1B1E2A] px-3.5 text-sm text-[#F3EEE3] outline-none focus:border-[#3FA38A]"
            />
            <p className="tabular-nums mt-1 text-xs text-[#F3EEE3]/55">
              Hiển thị: {formatVnd(Number(initialBalanceDigits || 0))}
            </p>
          </div>
        </div>

        <button
          type="submit"
          className="min-h-[52px] w-full rounded-xl bg-[#3FA38A] px-4 py-3 text-sm font-semibold text-[#14161F]"
        >
          Lưu thiết lập mẫu
        </button>
      </form>
    </div>
  );
}
