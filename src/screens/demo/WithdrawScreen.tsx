import {AlertTriangle, ArrowLeft, Timer} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {balance} from '../../config/balance';
import {formatNumber, formatNumericInput, formatVnd} from '../../lib/format';
import {useAppStore} from '../../store/useAppStore';

// Danh sách lý do theo GDD mục "Rút tiền" và UC-04 (SRS).
const WITHDRAW_REASONS = [
  {id: 'goal', label: 'Chi quỹ mục tiêu (Rút viên mãn, BR-07)'},
  {id: 'health', label: 'Khẩn cấp sức khỏe'},
  {id: 'family', label: 'Gia đình'},
  {id: 'work', label: 'Công việc'},
  {id: 'unplanned', label: 'Tiêu không kế hoạch'},
  {id: 'other', label: 'Khác'},
] as const;

export function WithdrawScreen() {
  const snapshot = useAppStore((s) => s.snapshot);
  const openDemoScreen = useAppStore((s) => s.openDemoScreen);
  const showToast = useAppStore((s) => s.showToast);
  const withdraw = useAppStore((s) => s.withdraw);
  const repoKind = useAppStore((s) => s.repoKind);
  const [useWaiver, setUseWaiver] = useState(false);
  const [busy, setBusy] = useState(false);

  const [reason, setReason] = useState<string>(WITHDRAW_REASONS[4].id);
  const [amountDigits, setAmountDigits] = useState('500000');
  const [countdown, setCountdown] = useState<number>(balance.withdraw.meditationSeconds);
  const [meditating, setMeditating] = useState(false);
  const [meditationDone, setMeditationDone] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  if (!snapshot) return null;

  // Ước tính theo BR-06: P = min(1, S_rút / S_trước) × penaltyRate × (tu vi − ngưỡng đại cảnh giới hiện tại).
  // Bản chính thức (kèm thiên phú hệ Thổ, lượt miễn phạt) làm ở US-07 trong src/engine.
  const goalReached = snapshot.goal.currentAmount >= snapshot.goal.targetAmount;
  const isFulfilled = reason === 'goal' && goalReached;
  const withdrawAmount = Number(amountDigits || 0);
  const isMinorAdjust = withdrawAmount <= balance.withdraw.minorAdjust;
  const realm = balance.realms.find((r) => r.key === snapshot.character.realmKey);
  const xpInRealm = Math.max(0, snapshot.character.cultivationXp - (realm?.threshold ?? 0));
  const withdrawRatio =
    snapshot.currentBalance > 0 ? Math.min(1, withdrawAmount / snapshot.currentBalance) : 0;
  const projectedPenaltyPct = Math.round(balance.withdraw.penaltyRate * 100);
  const waiversLeft = snapshot.withdrawContext.freeWaiversRemaining;
  const waiving = useWaiver && waiversLeft > 0 && !isFulfilled && !isMinorAdjust;
  const noPenalty = isFulfilled || isMinorAdjust || waiving;
  const needMeditation = !noPenalty;
  const overBalance = withdrawAmount > snapshot.currentBalance;
  const canSubmit = withdrawAmount > 0 && !overBalance && (!needMeditation || meditationDone) && !busy;
  const projectedXpLoss =
    noPenalty
      ? 0
      : Math.floor(withdrawRatio * balance.withdraw.penaltyRate * xpInRealm);

  const startMeditation = () => {
    if (meditating || meditationDone) return;
    setMeditating(true);
    let left = balance.withdraw.meditationSeconds;
    setCountdown(left);

    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      left -= 1;
      setCountdown(left);
      if (left <= 0) {
        if (timerRef.current) clearInterval(timerRef.current);
        setMeditating(false);
        setMeditationDone(true);
      }
    }, 1000);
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
        <span className="text-xs font-medium text-[#3FA38A]">Rút linh thạch{repoKind === 'mock' ? ' · Demo' : ''}</span>
      </header>

      <div className="mt-3 flex flex-1 flex-col justify-between gap-5">
        <div className="space-y-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#F3EEE3]">
              Rút linh thạch khỏi Túi Càn Khôn
            </h1>
            <p className="tabular-nums mt-1 text-xs text-[#F3EEE3]/65">
              Số dư hiện tại: {formatVnd(snapshot.currentBalance)} · Lượt miễn phạt còn lại:{' '}
              <strong className="text-[#3FA38A]">
                {snapshot.withdrawContext.freeWaiversRemaining}/{balance.withdraw.freeWaiversPerQuarter}
              </strong>{' '}
              lượt quý này
            </p>
          </div>

          <div>
            <label htmlFor="withdraw-amount" className="block text-xs font-medium text-[#F3EEE3]/80">
              Số tiền dự kiến rút (đ)
            </label>
            <input
              id="withdraw-amount"
              type="text"
              inputMode="numeric"
              value={formatNumericInput(amountDigits)}
              onChange={(e) => setAmountDigits(e.target.value.replace(/\D/g, ''))}
              className="tabular-nums mt-1.5 min-h-[48px] w-full rounded-xl border border-[#F3EEE3]/15 bg-[#1B1E2A] px-3.5 text-lg font-bold text-[#F3EEE3] outline-none focus:border-[#3FA38A]"
            />
          </div>

          <fieldset className="space-y-2">
            <legend className="text-xs font-medium text-[#F3EEE3]/80">Chọn lý do rút</legend>
            {WITHDRAW_REASONS.map((opt) => (
              <label
                key={opt.id}
                className={`flex min-h-[46px] cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm ${
                  reason === opt.id
                    ? 'border-[#3FA38A] bg-[#1B1E2A] text-[#F3EEE3]'
                    : 'border-[#F3EEE3]/10 bg-[#1B1E2A]/60 text-[#F3EEE3]/75'
                }`}
              >
                <input
                  type="radio"
                  name="withdraw-reason"
                  checked={reason === opt.id}
                  onChange={() => setReason(opt.id)}
                  className="accent-[#3FA38A]"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </fieldset>

          {!isMinorAdjust && !isFulfilled && (
            <label
              className={`flex min-h-[46px] cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm ${
                waiving ? 'border-[#3FA38A] bg-[#1B1E2A] text-[#F3EEE3]' : 'border-[#F3EEE3]/10 bg-[#1B1E2A]/60 text-[#F3EEE3]/75'
              } ${waiversLeft <= 0 ? 'opacity-50' : ''}`}
            >
              <input
                type="checkbox"
                disabled={waiversLeft <= 0}
                checked={waiving}
                onChange={(e) => setUseWaiver(e.target.checked)}
                className="h-4 w-4 accent-[#3FA38A]"
              />
              <span>
                Dùng 1 lượt miễn phạt (còn {waiversLeft}/{balance.withdraw.freeWaiversPerQuarter} lượt quý này)
              </span>
            </label>
          )}

          {/* Mức phạt dự kiến */}
          <div className="rounded-2xl border border-[#D9A441]/40 bg-[#1B1E2A] p-4">
            <div className="flex items-center gap-2 text-[#D9A441]">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="text-xs font-semibold">Mức phạt dự kiến (BR-06, INV-05)</span>
            </div>
            <p className="tabular-nums mt-1.5 text-sm text-[#F3EEE3]">
              {isMinorAdjust
                ? `Điều chỉnh nhỏ (≤ ${formatVnd(balance.withdraw.minorAdjust)}): không phạt, không hỏi lý do.`
                : isFulfilled
                  ? 'Rút viên mãn: quỹ mục tiêu đã đạt 100%, không phạt.'
                  : waiving
                    ? 'Dùng lượt miễn phạt: không trừ tu vi, trừ 1 lượt của quý này.'
                    : `Nếu không dùng lượt miễn phạt: trừ khoảng ${formatNumber(projectedXpLoss)} tu vi (= ${Math.round(withdrawRatio * 100)}% số dư × ${projectedPenaltyPct}% × ${formatNumber(xpInRealm)} tu vi đã tích trong cảnh giới). Phạt không bao giờ làm rớt đại cảnh giới.`}
            </p>
            {reason === 'goal' && !goalReached && (
              <p className="mt-1 text-xs text-[#D9A441]">
                Quỹ mục tiêu chưa đạt 100% nên đây chưa phải Rút viên mãn, vẫn tính như rút thường.
              </p>
            )}
            <p className="tabular-nums mt-1 text-xs text-[#F3EEE3]/60">
              Số tiền rút dự kiến: {formatVnd(withdrawAmount)}
            </p>
            {overBalance && <p className="mt-1 text-xs font-semibold text-rose-300">Số tiền rút lớn hơn số dư hiện có.</p>}
          </div>
        </div>

        {/* Nút Tịnh tâm 30s + Chấp nhận tẩu hỏa ở nửa dưới màn hình */}
        <div className="space-y-2.5">
          {needMeditation && (
          <button
            type="button"
            disabled={meditationDone}
            onClick={startMeditation}
            className={`flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold ${
              meditationDone
                ? 'border-[#3FA38A]/60 bg-[#1B1E2A] text-[#3FA38A]'
                : 'border-[#3FA38A] bg-[#3FA38A] text-[#14161F]'
            }`}
          >
            <Timer className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              {meditationDone
                ? `Đã tịnh tâm đủ ${balance.withdraw.meditationSeconds} giây`
                : meditating
                  ? `Đang tịnh tâm... (${countdown} giây)`
                  : `Tịnh tâm ${balance.withdraw.meditationSeconds} giây`}
            </span>
          </button>
          )}

          <button
            type="button"
            disabled={!canSubmit}
            onClick={async () => {
              setBusy(true);
              const r = await withdraw(withdrawAmount, reason, waiving);
              setBusy(false);
              if (!r) return;
              showToast(
                r.minor
                  ? `Đã ghi điều chỉnh ${formatVnd(r.amount)} — không phạt`
                  : r.fulfilled
                    ? `Rút viên mãn ${formatVnd(r.amount)} — không phạt`
                    : r.waived
                      ? `Đã rút ${formatVnd(r.amount)}, dùng 1 lượt miễn phạt`
                      : `Đã rút ${formatVnd(r.amount)} — tẩu hỏa mất ${formatNumber(r.penalty)} tu vi`,
              );
              openDemoScreen(null);
            }}
            className={`min-h-[48px] w-full rounded-xl border px-4 py-2.5 text-sm font-semibold ${
              canSubmit
                ? 'border-[#D9A441] bg-[#D9A441] text-[#14161F]'
                : 'border-[#F3EEE3]/15 bg-[#1B1E2A] text-[#F3EEE3]/50'
            }`}
          >
            {busy ? 'Đang ghi…' : noPenalty ? 'Xác nhận rút' : meditationDone ? 'Chấp nhận tẩu hỏa' : 'Tịnh tâm xong mới rút được'}
          </button>
        </div>
      </div>
    </div>
  );
}
