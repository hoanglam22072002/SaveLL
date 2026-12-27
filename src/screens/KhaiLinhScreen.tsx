import {Wand2} from 'lucide-react';
import {useState, type CSSProperties, type FormEvent} from 'react';
import {balance} from '../config/balance';
import {classInfo, flavorText, gradeInfo, rootNameStyle} from '../config/linhCan';
import {useAppStore} from '../store/useAppStore';
import {SIU_LOGO} from '../components/BrandHeader';
import {ThaiCuc} from '../components/ThaiCuc';

/**
 * Khai Linh lần đầu (US-42 + D-22): nhập thiết lập, rồi đốt hương làm nghi thức Khai Linh
 * kiểu SIU (KhaiLinhModal). Tư chất được random và LƯU lên Supabase trước khi hiện kết quả (INV-04).
 */
export function KhaiLinhScreen() {
  const snapshot = useAppStore((s) => s.snapshot);
  const updateGoalSettings = useAppStore((s) => s.updateGoalSettingsMock);
  const closeSetupFlow = useAppStore((s) => s.closeSetupFlow);

  const [step, setStep] = useState<'form' | 'ritual'>('form');
  const [spinning, setSpinning] = useState(false);
  const [done, setDone] = useState(false);
  const [form, setForm] = useState({
    daoName: '',
    gender: 'nam' as 'nam' | 'nu',
    payDay: 10,
    savePercent: Math.round(balance.goal.defaultPercent * 100),
    goalName: 'Quỹ dự phòng',
    goalTarget: 10_000_000,
    initialBalance: 0,
  });

  const character = snapshot?.character;
  const tc = 'text-[#F3EEE3]';
  const input =
    'mt-1 w-full rounded-xl border border-[#F3EEE3]/12 bg-[#14161F] px-3 py-2.5 text-sm text-[#F3EEE3] outline-none focus:border-[#3FA38A]';

  const onSubmitForm = (e: FormEvent) => {
    e.preventDefault();
    setStep('ritual');
  };

  const startRitual = () => {
    setSpinning(true);
    setTimeout(async () => {
      const ok = await updateGoalSettings({
        daoName: form.daoName,
        gender: form.gender,
        payDay: form.payDay,
        savePercent: form.savePercent / 100,
        goalName: form.goalName,
        goalTarget: form.goalTarget,
        initialBalance: form.initialBalance,
      });
      setSpinning(false);
      if (ok) setDone(true);
    }, 2000);
  };

  const style = done && character ? rootNameStyle(character.qiClass, character.qiGrade) : null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#0E1017]">
      <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col justify-center p-4">
        <div className="relative overflow-hidden rounded-3xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-6 text-center shadow-2xl">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-blue-500/10 via-transparent to-purple-950/20" />
          <div className="relative">
            {/* D-43: logo SIU ở nghi thức Khai Linh (bước bắt đầu sau khi đăng ký) */}
            <img src={SIU_LOGO} alt="Senior Intern Universe" className="mx-auto mb-4 h-16 w-16 rounded-full ring-2 ring-[#D9A441]/40" />
            <div className="text-[11px] font-bold uppercase tracking-widest text-[#F3EEE3]/60">Nghi Lễ Tu Đạo</div>
            <h2 className={`mb-2 text-2xl font-bold ${tc}`}>Nghi Thức Khai Linh Đạo Tâm</h2>

            {step === 'form' && (
              <form onSubmit={onSubmitForm} className="space-y-3 text-left">
                <p className="mb-2 text-center text-xs text-[#F3EEE3]/70">
                  Trước khi khai mở linh căn, đạo hữu ghi lại vài điều về túi linh thạch của mình.
                </p>
                <label className="block text-xs text-[#F3EEE3]/70">
                  Đạo hiệu (2–20 ký tự)
                  <input
                    className={input}
                    value={form.daoName}
                    minLength={2}
                    maxLength={20}
                    required
                    onChange={(e) => setForm({...form, daoName: e.target.value})}
                  />
                </label>
                <div className="text-xs text-[#F3EEE3]/70">
                  Nhân vật
                  <div className="mt-1 grid grid-cols-2 gap-2">
                    {(['nam', 'nu'] as const).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setForm({...form, gender: g})}
                        className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                          form.gender === g
                            ? 'border-[#3FA38A] bg-[#3FA38A]/20 text-[#F3EEE3]'
                            : 'border-[#F3EEE3]/12 bg-[#14161F] text-[#F3EEE3]/60'
                        }`}
                      >
                        {g === 'nam' ? 'Nam tu sĩ' : 'Nữ tu sĩ'}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block text-xs text-[#F3EEE3]/70">
                    Ngày nhận lương
                    <input
                      className={input}
                      type="number"
                      min={1}
                      max={31}
                      value={form.payDay}
                      onChange={(e) => setForm({...form, payDay: Number(e.target.value)})}
                    />
                  </label>
                  <label className="block text-xs text-[#F3EEE3]/70">
                    % để dành mỗi kỳ
                    <input
                      className={input}
                      type="number"
                      min={balance.goal.minPercent * 100}
                      max={balance.goal.maxPercent * 100}
                      value={form.savePercent}
                      onChange={(e) => setForm({...form, savePercent: Number(e.target.value)})}
                    />
                  </label>
                </div>
                <label className="block text-xs text-[#F3EEE3]/70">
                  Tên quỹ mục tiêu
                  <input
                    className={input}
                    value={form.goalName}
                    maxLength={60}
                    required
                    onChange={(e) => setForm({...form, goalName: e.target.value})}
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block text-xs text-[#F3EEE3]/70">
                    Số tiền mục tiêu (đ)
                    <input
                      className={input}
                      type="number"
                      min={1}
                      step={1000}
                      value={form.goalTarget}
                      onChange={(e) => setForm({...form, goalTarget: Number(e.target.value)})}
                    />
                  </label>
                  <label className="block text-xs text-[#F3EEE3]/70">
                    Số dư hiện có (đ)
                    <input
                      className={input}
                      type="number"
                      min={0}
                      step={1000}
                      value={form.initialBalance}
                      onChange={(e) => setForm({...form, initialBalance: Number(e.target.value)})}
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  className="mt-2 w-full rounded-full bg-[#F3EEE3] py-3 text-xs font-semibold text-[#14161F] transition hover:opacity-90"
                >
                  Tiếp tục tới nghi thức
                </button>
              </form>
            )}

            {step === 'ritual' && (
              <>
                <p className="mx-auto mb-6 max-w-md text-xs text-[#F3EEE3]/70">
                  Dẫn thiên địa linh khí gột rửa linh căn, chuyển hoá thân thể từ Phàm Nhân tiến lên Luyện Khí Kỳ. Tỷ lệ
                  xuất hiện ngẫu nhiên 1 trong 20 tổ hợp tư chất (5 Phẩm Cấp × 4 Phẩm Chất)!
                </p>
                <div className="mb-6 grid grid-cols-2 gap-2 rounded-2xl border border-[#F3EEE3]/10 bg-[#14161F] p-3.5 text-left text-[11px]">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">Tỷ lệ Phẩm Cấp:</span>
                    <ul className="mt-1 space-y-0.5 text-[#F3EEE3]/70">
                      {balance.spiritRoot.classes.map((c) => (
                        <li key={c.key}>
                          • {c.name}: {(c.rate * 100).toLocaleString('vi-VN', {maximumFractionDigits: 1})}%
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">Tỷ lệ Phẩm Chất:</span>
                    <ul className="mt-1 space-y-0.5 text-[#F3EEE3]/70">
                      <li>• Hạ / Trung / Thượng / Cực Phẩm</li>
                      <li className="text-[#F3EEE3]/60">
                        Phẩm Cấp càng cao thì càng khó ra Phẩm Chất tốt (VD Hoàng Cấp: 5% ra Cực Phẩm, Thần Cấp chỉ 1%)
                      </li>
                    </ul>
                  </div>
                </div>

                {spinning ? (
                  <div className="space-y-3 py-8">
                    <div className="mx-auto flex h-20 w-20 animate-spin items-center justify-center rounded-full border-4 border-blue-500 border-t-transparent">
                      <ThaiCuc className="h-9 w-9 text-sky-200" />
                    </div>
                    <p className="animate-pulse text-xs font-semibold text-cyan-300">
                      Đang ngưng tụ tinh hoa thiên địa... Khai mở Linh Căn
                    </p>
                  </div>
                ) : done && character && style ? (
                  <div className="space-y-4 py-4">
                    <div className="rounded-2xl border border-[#F3EEE3]/15 bg-[#14161F] p-4 shadow-xl">
                      <div className="mb-1 font-mono text-[11px] uppercase tracking-widest text-amber-300">
                        Tư Chất Khai Phá Thành Công
                      </div>
                      <div className={`text-2xl font-bold ${style.className}`} style={style.style as CSSProperties}>
                        {classInfo(character.qiClass).name} ({classInfo(character.qiClass).chinese}) —{' '}
                        {gradeInfo(character.qiGrade).name}
                      </div>
                      <p className="mt-2 text-xs italic text-[#F3EEE3]/70">
                        {flavorText(character.qiClass, character.qiGrade)}
                      </p>
                      <p className="mt-2 text-xs text-[#F3EEE3]/80">
                        Tốc độ tụ tu vi: ×
                        {(classInfo(character.qiClass).multiplier * gradeInfo(character.qiGrade).multiplier).toFixed(2)} ·
                        Bản mệnh hệ {character.primaryElement}
                      </p>
                    </div>
                    <button
                      onClick={closeSetupFlow}
                      className="w-full rounded-full bg-[#F3EEE3] py-3 text-xs font-semibold text-[#14161F] shadow-lg transition hover:opacity-90"
                    >
                      Tiến Vào Luyện Khí Sơ Kỳ
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={startRitual}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600 py-3.5 text-xs font-bold text-white shadow-xl transition hover:from-blue-500 hover:to-purple-500"
                  >
                    <Wand2 className="h-5 w-5" /> Đốt Hương Khai Linh Nghi Thức
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
