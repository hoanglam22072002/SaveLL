import {ArrowLeft, ArrowRight, Check, Hand, Sparkles} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {balance} from '../../config/balance';
import {rootKeyMultiplier, rootKeyName} from '../../config/linhCan';
import {formatNumericInput, formatVnd} from '../../lib/format';
import {useAppStore} from '../../store/useAppStore';

const TOTAL_STEPS = 7;

const GOAL_SUGGESTIONS = ['Quỹ dự phòng', 'Quỹ an tâm 6 tháng', 'Quỹ tự do'] as const;

export function OnboardingIntroScreen() {
  const snapshot = useAppStore((s) => s.snapshot);
  const openDemoScreen = useAppStore((s) => s.openDemoScreen);
  const updateGoalSettingsMock = useAppStore((s) => s.updateGoalSettingsMock);
  const showToast = useAppStore((s) => s.showToast);

  const minPct = Math.round(balance.goal.minPercent * 100);
  const maxPct = Math.round(balance.goal.maxPercent * 100);
  const defaultPct = Math.round(
    (snapshot?.goal.savePercent ?? balance.goal.defaultPercent) * 100,
  );

  const [step, setStep] = useState(0);
  const [daoName, setDaoName] = useState(snapshot?.character.daoName ?? 'Lâm Đạo Hữu');
  const [rootPhase, setRootPhase] = useState<'idle' | 'testing' | 'revealed'>('idle');
  const [secondsLeft, setSecondsLeft] = useState(4);
  const [payDay, setPayDay] = useState(snapshot?.incomeSources[0]?.payDay ?? 10);
  const [savePercentInt, setSavePercentInt] = useState(defaultPct);
  const [goalName, setGoalName] = useState(snapshot?.goal.name ?? 'Quỹ dự phòng');
  const [goalTargetDigits, setGoalTargetDigits] = useState(
    String(snapshot?.goal.targetAmount ?? 15_000_000),
  );
  const [initialBalanceDigits, setInitialBalanceDigits] = useState(
    String(snapshot?.currentBalance ?? 3_500_000),
  );

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const mockRootKey = snapshot?.character?.spiritRootKey ?? 'hoang_trung';
  const mockRoot = {name: rootKeyName(mockRootKey), multiplier: rootKeyMultiplier(mockRootKey)};

  const handleStartRootTest = () => {
    if (rootPhase === 'testing') return;
    setRootPhase('testing');
    setSecondsLeft(4);
    if (timerRef.current) clearInterval(timerRef.current);

    let remaining = 4;
    timerRef.current = setInterval(() => {
      remaining -= 1;
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        if (timerRef.current) clearInterval(timerRef.current);
        setRootPhase('revealed');
      }
    }, 1000);
  };

  const handleCompleteOnboarding = async () => {
    await updateGoalSettingsMock({
      daoName: daoName.trim() || 'Lâm Đạo Hữu',
      payDay: Math.min(31, Math.max(1, payDay)),
      savePercent: savePercentInt / 100,
      goalName: goalName.trim() || 'Quỹ dự phòng',
      goalTarget: Number(goalTargetDigits || 0),
      initialBalance: Number(initialBalanceDigits || 0),
    });
    showToast('Động phủ đã khai mở — bắt đầu giữ nhịp tích lũy nhé');
  };

  return (
    <div className="fixed inset-0 z-50 mx-auto flex w-full max-w-[480px] flex-col overflow-y-auto bg-[#14161F] px-5 pt-3 pb-6">
      {/* Header gọn nhẹ */}
      <header className="flex h-12 shrink-0 items-center justify-between">
        <button
          type="button"
          onClick={() => (step === 0 ? openDemoScreen(null) : setStep((s) => s - 1))}
          className="flex min-h-[44px] items-center gap-1.5 px-1 text-sm text-[#F3EEE3]/75 hover:text-[#F3EEE3]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{step === 0 ? 'Đóng' : 'Nhịp trước'}</span>
        </button>

        <span className="tabular-nums text-xs text-[#F3EEE3]/55">
          {step + 1} / {TOTAL_STEPS}
        </span>

        <button
          type="button"
          onClick={() => openDemoScreen(null)}
          className="flex min-h-[44px] items-center px-2 text-xs font-medium text-[#3FA38A] hover:underline"
        >
          Bỏ qua
        </button>
      </header>

      {/* Thanh tiến trình tĩnh nhẹ */}
      <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-[#1B1E2A]">
        <div
          className="h-full rounded-full bg-[#3FA38A] transition-[width] duration-300"
          style={{width: `${Math.round(((step + 1) / TOTAL_STEPS) * 100)}%`}}
        />
      </div>

      {/* Nội dung từng nhịp dẫn nhập cảm xúc */}
      <div className="mt-6 flex flex-1 flex-col justify-between gap-6">
        {step === 0 && (
          <div className="my-auto space-y-5">
            <p className="text-xs font-medium text-[#3FA38A]">Khởi hành</p>
            <h1 className="font-display text-2xl leading-snug font-bold text-[#F3EEE3]">
              Lương về rồi lại đi...
            </h1>
            <p className="text-base leading-relaxed text-[#F3EEE3]/85">
              Có bao giờ bạn nhìn lại cuối tháng và tự hỏi: mình đã làm việc chăm chỉ suốt 30 ngày, nhưng giữ lại được bao nhiêu cho chính mình?
            </p>
            <p className="border-t border-[#F3EEE3]/10 pt-4 text-sm leading-relaxed text-[#F3EEE3]/65">
              Không phải vì bạn tiêu hoang. Chỉ là cuộc sống ngoài kia quá ồn ào, còn việc tiết kiệm một mình lại quá dễ nản lòng.
            </p>
            {/* Slogan của app (D-19) — câu chốt trước khi sang nhịp "Mỗi đồng giữ lại là một viên Linh Thạch" */}
            <figure className="border-l-2 border-[#3FA38A] pl-4">
              <blockquote className="font-display text-xl leading-snug font-bold text-[#3FA38A]">
                Không có tiền tu cái gì tiên.
              </blockquote>
              <figcaption className="mt-1 text-xs text-[#F3EEE3]/55">— Tích Tiểu Thành Tiên</figcaption>
            </figure>
          </div>
        )}

        {step === 1 && (
          <div className="my-auto space-y-5">
            <p className="text-xs font-medium text-[#3FA38A]">Một nhịp thở khác</p>
            <h1 className="font-display text-2xl leading-snug font-bold text-[#F3EEE3]">
              Mỗi đồng giữ lại là một viên Linh Thạch
            </h1>
            <p className="text-base leading-relaxed text-[#F3EEE3]/85">
              Ở đây không có bảng tính khô khan hay lời trách móc. Mỗi khoản bạn chắt chiu đều âm thầm nuôi dưỡng nội lực — ngày nối ngày, ngay cả khi bạn đang ngủ.
            </p>
            <p className="border-t border-[#F3EEE3]/10 pt-4 text-sm leading-relaxed text-[#F3EEE3]/65">
              Tiền thật vẫn nằm nguyên trong tài khoản của bạn. Động phủ này chỉ ở đây để giữ nhịp cùng bạn.
            </p>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5 pt-2">
            <p className="text-xs font-medium text-[#3FA38A]">Bước 1 · Khai danh</p>
            <h1 className="font-display text-2xl leading-snug font-bold text-[#F3EEE3]">
              Bạn muốn được gọi là gì trong Động phủ?
            </h1>
            <p className="text-sm leading-relaxed text-[#F3EEE3]/75">
              Không phải chức danh công ty hay KPI hằng tuần. Hãy chọn một danh xưng cho phiên bản đang tự chăm sóc tương lai của chính bạn.
            </p>

            <div className="pt-2">
              <label htmlFor="intro-dao-name" className="block text-xs font-medium text-[#F3EEE3]/80">
                Đạo hiệu
              </label>
              <input
                id="intro-dao-name"
                type="text"
                value={daoName}
                onChange={(e) => setDaoName(e.target.value)}
                placeholder="Ví dụ: Lâm Đạo Hữu"
                className="mt-2 min-h-[50px] w-full rounded-xl border border-[#3FA38A]/45 bg-[#1B1E2A] px-4 text-base font-medium text-[#F3EEE3] outline-none focus:border-[#3FA38A]"
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5 pt-2">
            <p className="text-xs font-medium text-[#3FA38A]">Bước 2 · Cảm ứng cơ duyên</p>
            <h1 className="font-display text-2xl leading-snug font-bold text-[#F3EEE3]">
              Trắc linh căn của {daoName.trim() || 'bạn'}
            </h1>
            <p className="text-sm leading-relaxed text-[#F3EEE3]/75">
              Thiên địa cảm ứng theo cơ duyên, không phân sang hèn. Dù là Thiên linh căn hay Ngũ linh căn, người đi đường dài mới là người đến đích.
            </p>

            <div className="flex flex-col items-center rounded-2xl border border-[#3FA38A]/35 bg-[#1B1E2A] px-4 py-7 text-center">
              <div
                className={`flex h-24 w-24 items-center justify-center rounded-full border-2 ${
                  rootPhase === 'testing'
                    ? 'animate-spirit-soft border-[#D9A441] bg-[#3FA38A]/20'
                    : rootPhase === 'revealed'
                      ? 'border-[#3FA38A] bg-[#3FA38A]/20'
                      : 'border-[#F3EEE3]/25 bg-[#14161F]'
                }`}
              >
                <Sparkles
                  className={`h-9 w-9 ${
                    rootPhase === 'idle' ? 'text-[#3FA38A]' : 'text-[#D9A441]'
                  }`}
                  aria-hidden="true"
                />
              </div>

              {rootPhase === 'idle' && (
                <p className="mt-4 text-sm text-[#F3EEE3]/75">
                  Đặt tay lên Trắc linh thạch để nhận mệnh cách khởi đầu (bản mẫu).
                </p>
              )}

              {rootPhase === 'testing' && (
                <div className="mt-4">
                  <p className="font-display text-base font-semibold text-[#D9A441]">
                    Linh mạch đang dần hiển lộ...
                  </p>
                  <p className="tabular-nums mt-1 text-xs text-[#F3EEE3]/70">
                    Chờ thêm {secondsLeft} giây
                  </p>
                </div>
              )}

              {rootPhase === 'revealed' && (
                <div className="mt-4 space-y-1.5">
                  <p className="text-xs font-medium text-[#3FA38A]">Kết quả dữ liệu mẫu</p>
                  <h2 className="font-display text-xl font-bold text-[#D9A441]">
                    {mockRoot.name} · {snapshot?.character.primaryElement ?? 'Mộc'} chủ đạo
                  </h2>
                  <p className="text-xs leading-relaxed text-[#F3EEE3]/75">
                    Mộc chủ đạo — chậm rãi, bền bỉ, càng giữ lâu gốc rễ càng sâu (hệ số ×{mockRoot.multiplier.toFixed(2)}).
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5 pt-2">
            <p className="text-xs font-medium text-[#3FA38A]">Bước 3 · Chọn nhịp giữ mình</p>
            <h1 className="font-display text-2xl leading-snug font-bold text-[#F3EEE3]">
              Đặt một lời hẹn nhẹ nhàng với kỳ lương
            </h1>
            <p className="text-sm leading-relaxed text-[#F3EEE3]/75">
              Không cần bắt đầu bằng con số lớn, cũng không cần khai báo mức lương. Chỉ cần một tỷ lệ vừa đủ để bạn thấy bình yên khi giữ lại cho mình trước tiên.
            </p>

            <div className="space-y-4">
              <div>
                <label htmlFor="intro-payday" className="block text-xs font-medium text-[#F3EEE3]/80">
                  Ngày lương về hằng tháng (1–31)
                </label>
                <input
                  id="intro-payday"
                  type="number"
                  min={1}
                  max={31}
                  value={payDay}
                  onChange={(e) => setPayDay(Number(e.target.value))}
                  className="tabular-nums mt-1.5 min-h-[48px] w-full rounded-xl border border-[#F3EEE3]/15 bg-[#1B1E2A] px-3.5 text-sm text-[#F3EEE3] outline-none focus:border-[#3FA38A]"
                />
              </div>

              <div className="rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-4">
                <div className="flex items-baseline justify-between">
                  <label htmlFor="intro-percent" className="text-xs font-medium text-[#F3EEE3]/80">
                    Tỷ lệ để dành mỗi lần nhận thu nhập
                  </label>
                  <span className="tabular-nums text-lg font-bold text-[#3FA38A]">
                    {savePercentInt}%
                  </span>
                </div>
                <input
                  id="intro-percent"
                  type="range"
                  min={minPct}
                  max={maxPct}
                  step={1}
                  value={savePercentInt}
                  onChange={(e) => setSavePercentInt(Number(e.target.value))}
                  className="mt-3 w-full accent-[#3FA38A]"
                />
                <p className="tabular-nums mt-1.5 text-xs text-[#F3EEE3]/60">
                  Từ {minPct}% đến {maxPct}% trên thu nhập thực nhận
                </p>
              </div>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4 pt-2">
            <p className="text-xs font-medium text-[#3FA38A]">Bước 4 · Bến đỗ đầu tiên</p>
            <h1 className="font-display text-2xl leading-snug font-bold text-[#F3EEE3]">
              Khoản tiền này giữ lại để làm gì?
            </h1>
            <p className="text-sm leading-relaxed text-[#F3EEE3]/75">
              Một cái tên rõ ràng sẽ nhắc bạn nhớ vì sao mình dừng lại trước một cám dỗ nhất thời.
            </p>

            <div className="flex flex-wrap gap-2">
              {GOAL_SUGGESTIONS.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setGoalName(name)}
                  className={`min-h-[40px] rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                    goalName === name
                      ? 'border-[#3FA38A] bg-[#3FA38A]/15 text-[#3FA38A]'
                      : 'border-[#F3EEE3]/15 bg-[#1B1E2A] text-[#F3EEE3]/75'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>

            <div>
              <label htmlFor="intro-goal-name" className="block text-xs font-medium text-[#F3EEE3]/80">
                Tên quỹ mục tiêu
              </label>
              <input
                id="intro-goal-name"
                type="text"
                value={goalName}
                onChange={(e) => setGoalName(e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#F3EEE3]/15 bg-[#1B1E2A] px-3.5 text-sm text-[#F3EEE3] outline-none focus:border-[#3FA38A]"
              />
            </div>

            <div>
              <label htmlFor="intro-goal-target" className="block text-xs font-medium text-[#F3EEE3]/80">
                Đích quỹ mong muốn (đ)
              </label>
              <input
                id="intro-goal-target"
                type="text"
                inputMode="numeric"
                value={formatNumericInput(goalTargetDigits)}
                onChange={(e) => setGoalTargetDigits(e.target.value.replace(/\D/g, ''))}
                className="tabular-nums mt-1.5 min-h-[48px] w-full rounded-xl border border-[#F3EEE3]/15 bg-[#1B1E2A] px-3.5 text-sm text-[#F3EEE3] outline-none focus:border-[#3FA38A]"
              />
            </div>

            <div>
              <label htmlFor="intro-init-bal" className="block text-xs font-medium text-[#F3EEE3]/80">
                Số dư đã có sẵn hôm nay (đ)
              </label>
              <input
                id="intro-init-bal"
                type="text"
                inputMode="numeric"
                value={formatNumericInput(initialBalanceDigits)}
                onChange={(e) => setInitialBalanceDigits(e.target.value.replace(/\D/g, ''))}
                className="tabular-nums mt-1.5 min-h-[48px] w-full rounded-xl border border-[#F3EEE3]/15 bg-[#1B1E2A] px-3.5 text-sm text-[#F3EEE3] outline-none focus:border-[#3FA38A]"
              />
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="my-auto space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#D9A441]">
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Động phủ đã sẵn sàng</span>
            </div>
            <h1 className="font-display text-2xl leading-snug font-bold text-[#F3EEE3]">
              Chào mừng {daoName.trim() || 'Lâm Đạo Hữu'} nhập môn
            </h1>
            <p className="text-sm leading-relaxed text-[#F3EEE3]/80">
              Hôm nay bạn không cần phải giàu lên ngay — chỉ cần bắt đầu giữ lại một phần nhỏ cho tương lai bình an của chính mình.
            </p>

            <dl className="divide-y divide-[#F3EEE3]/10 rounded-2xl border border-[#3FA38A]/35 bg-[#1B1E2A] px-4 py-2 text-sm">
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-[#F3EEE3]/65">Linh căn</dt>
                <dd className="font-semibold text-[#D9A441]">
                  {mockRoot.name} ({snapshot?.character.primaryElement ?? 'Mộc'})
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-[#F3EEE3]/65">Nhịp giữ lại</dt>
                <dd className="tabular-nums font-semibold text-[#3FA38A]">
                  {savePercentInt}% vào ngày {payDay}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-[#F3EEE3]/65">{goalName.trim() || 'Quỹ dự phòng'}</dt>
                <dd className="tabular-nums font-semibold text-[#F3EEE3]">
                  {formatVnd(Number(initialBalanceDigits || 0))} / {formatVnd(Number(goalTargetDigits || 0))}
                </dd>
              </div>
            </dl>
          </div>
        )}

        {/* Khu vực nút chính ở nửa dưới màn hình (thumb zone) */}
        <div className="shrink-0 pt-2">
          {step === 0 && (
            <button
              type="button"
              onClick={() => setStep(1)}
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#3FA38A] px-4 py-3 text-sm font-semibold text-[#14161F]"
            >
              <span>Chậm lại một nhịp</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          {step === 1 && (
            <button
              type="button"
              onClick={() => setStep(2)}
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#3FA38A] px-4 py-3 text-sm font-semibold text-[#14161F]"
            >
              <span>Tôi muốn bắt đầu giữ nhịp</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          {step === 2 && (
            <button
              type="button"
              onClick={() => setStep(3)}
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#3FA38A] px-4 py-3 text-sm font-semibold text-[#14161F]"
            >
              <span>Khắc tên vào ngọc giản</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          {step === 3 && rootPhase !== 'revealed' && (
            <button
              type="button"
              disabled={rootPhase === 'testing'}
              onClick={handleStartRootTest}
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#3FA38A] px-4 py-3 text-sm font-semibold text-[#14161F] disabled:opacity-60"
            >
              <Hand className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {rootPhase === 'testing'
                  ? `Đang cảm ứng linh căn (${secondsLeft}s)...`
                  : 'Đặt tay lên Trắc linh thạch'}
              </span>
            </button>
          )}

          {step === 3 && rootPhase === 'revealed' && (
            <button
              type="button"
              onClick={() => setStep(4)}
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-4 py-3 text-sm font-semibold text-[#14161F]"
            >
              <span>Bước tiếp</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          {step === 4 && (
            <button
              type="button"
              onClick={() => setStep(5)}
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#3FA38A] px-4 py-3 text-sm font-semibold text-[#14161F]"
            >
              <span>Chọn bến đỗ đầu tiên</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          {step === 5 && (
            <button
              type="button"
              onClick={() => setStep(6)}
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#3FA38A] px-4 py-3 text-sm font-semibold text-[#14161F]"
            >
              <span>Khai mở Động phủ</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          {step === 6 && (
            <button
              type="button"
              onClick={handleCompleteOnboarding}
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-4 py-3 text-sm font-semibold text-[#14161F]"
            >
              <span>Bước vào Động phủ</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
