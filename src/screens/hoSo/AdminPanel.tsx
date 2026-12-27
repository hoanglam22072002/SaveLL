import {Crown, FlaskConical, Pill, RotateCcw, ShieldAlert, Sparkles, Trophy, Zap} from 'lucide-react';
import {useState, type ReactNode} from 'react';
import {balance} from '../../config/balance';
import {classInfo, gradeInfo, makeRootKey, parseRootKey, QI_CLASSES, QI_GRADES, type QiClass, type QiGrade} from '../../config/linhCan';
import {tuviTarget, type AdminAction, type Outcome} from '../../data/admin';
import {formatNumber} from '../../lib/format';
import {useAppStore} from '../../store/useAppStore';

/**
 * D-26 — Bảng Admin (Thiên Đạo Lệnh): chỉ hiện với tài khoản có trong bảng app_admins.
 * Thao tác ghi thật vào dữ liệu của chính tài khoản này để Sponsor thử mọi trường hợp.
 */
const card = 'rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-4 space-y-3';
const btn =
  'rounded-xl border border-[#F3EEE3]/15 bg-[#14161F] px-3 py-2 text-xs font-semibold text-[#F3EEE3] transition hover:border-[#D9A441]/50 disabled:opacity-40';
const select = 'min-w-0 flex-1 rounded-xl border border-[#F3EEE3]/15 bg-[#14161F] px-2 py-2 text-xs text-[#F3EEE3]';

function Section({icon, title, children}: {icon: ReactNode; title: string; children: ReactNode}) {
  return (
    <div className={card}>
      <h4 className="flex items-center gap-2 text-sm font-bold text-[#F3EEE3]">
        {icon} {title}
      </h4>
      {children}
    </div>
  );
}

function Toggle({label, hint, on, onChange}: {label: string; hint: string; on: boolean; onChange: (v: boolean) => void}) {
  return (
    <button onClick={() => onChange(!on)} className="flex w-full items-center justify-between gap-3 text-left">
      <span>
        <span className="block text-xs font-semibold text-[#F3EEE3]">{label}</span>
        <span className="block text-[11.5px] text-[#F3EEE3]/60">{hint}</span>
      </span>
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition ${on ? 'bg-[#3FA38A]' : 'bg-[#F3EEE3]/15'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform left-0.5 ${on ? 'translate-x-5' : 'translate-x-0'}`} />
      </span>
    </button>
  );
}

function OutcomePick({label, value, onChange, withDrop}: {label: string; value: Outcome; onChange: (v: Outcome) => void; withDrop?: boolean}) {
  const opts: {v: Outcome; t: string}[] = [
    {v: 'real', t: 'Tỉ lệ thật'},
    {v: 'win', t: 'Luôn thành công'},
    {v: 'lose', t: 'Luôn thất bại'},
    ...(withDrop ? [{v: 'drop' as Outcome, t: 'Bại nặng (rớt cảnh)'}] : []),
  ];
  return (
    <div>
      <div className="mb-1.5 text-xs font-semibold text-[#F3EEE3]">{label}</div>
      <div className={`grid gap-1.5 ${withDrop ? 'grid-cols-2' : 'grid-cols-3'}`}>
        {opts.map((o) => (
          <button
            key={o.v}
            onClick={() => onChange(o.v)}
            className={`rounded-lg border px-1 py-1.5 text-[11.5px] font-semibold ${
              value === o.v ? 'border-[#D9A441]/60 bg-[#D9A441]/15 text-[#E8C46A]' : 'border-[#F3EEE3]/10 text-[#F3EEE3]/60'
            }`}
          >
            {o.t}
          </button>
        ))}
      </div>
    </div>
  );
}

export function AdminPanel() {
  const snapshot = useAppStore((s) => s.snapshot);
  const cfg = useAppStore((s) => s.adminCfg);
  const setCfg = useAppStore((s) => s.setAdminCfg);
  const act = useAppStore((s) => s.adminAction);
  const [busy, setBusy] = useState(false);
  const c = snapshot?.character;
  const cur = c ? parseRootKey(c.spiritRootKey) : null;
  const [realm, setRealm] = useState<string>(c?.realmKey ?? 'luyen-khi');
  const [qiClass, setQiClass] = useState<QiClass>(cur?.qiClass ?? 'hoang');
  const [qiGrade, setQiGrade] = useState<QiGrade>(cur?.qiGrade ?? 'ha');
  const [streak, setStreak] = useState(String(c?.streakDays ?? 0));
  if (!snapshot || !c) return null;

  const idx = Math.max(0, balance.realms.findIndex((r) => r.key === c.realmKey));
  const run = async (a: AdminAction, ok: string) => {
    setBusy(true);
    await act(a, ok);
    setBusy(false);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-start gap-2.5 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-3 text-[11px] leading-snug text-rose-200">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          Thiên Đạo Lệnh — chỉ tài khoản admin thấy. Mọi thao tác ghi thật vào dữ liệu của tài khoản này (tu vi, cảnh giới, tư chất, tuổi đạo…).
          Muốn quay lại số liệu thật thì cần xóa dữ liệu và Khai Linh lại.
        </span>
      </div>

      <Section icon={<FlaskConical className="h-4 w-4 text-cyan-400" />} title="Công tắc thử nghiệm">
        <Toggle
          label="Tàng Bảo Các miễn phí"
          hint="Mua mọi món không tốn CH, bỏ khóa mở bán theo cảnh giới."
          on={cfg.freeShop}
          onChange={(v) => setCfg({freeShop: v})}
        />
        <Toggle
          label="Bỏ qua điều kiện"
          hint="Đột phá chỉ cần có đan; đan tư chất dùng được ở mọi cảnh giới."
          on={cfg.skipConditions}
          onChange={(v) => setCfg({skipConditions: v})}
        />
        <OutcomePick label="Kết quả đột phá" value={cfg.breakOutcome} onChange={(v) => setCfg({breakOutcome: v})} withDrop />
        <OutcomePick label="Kết quả đan tư chất (Tiến Phẩm / Tẩy Tủy)" value={cfg.rootOutcome} onChange={(v) => setCfg({rootOutcome: v})} />
      </Section>

      <Section icon={<Pill className="h-4 w-4 text-emerald-400" />} title="Tài nguyên">
        <div className="text-[11px] text-[#F3EEE3]/55">Đang có {formatNumber(c.meritPoints)} CH.</div>
        <div className="grid grid-cols-2 gap-2">
          <button disabled={busy} className={btn} onClick={() => void run({kind: 'grant-merit', amount: 100_000}, 'Đã cấp 100.000 CH')}>
            +100.000 CH
          </button>
          <button disabled={busy} className={btn} onClick={() => void run({kind: 'grant-merit', amount: 1_000_000}, 'Đã cấp 1.000.000 CH')}>
            +1.000.000 CH
          </button>
          <button
            disabled={busy}
            className={`${btn} col-span-2`}
            onClick={() => void run({kind: 'grant-pills', count: 5}, 'Đã cấp mỗi loại đan 5 viên')}
          >
            Nhận mỗi loại đan ×5 (11 loại)
          </button>
        </div>
      </Section>

      <Section icon={<Zap className="h-4 w-4 text-rose-400" />} title="Tu vi & cảnh giới">
        <button
          disabled={busy}
          className={`${btn} w-full`}
          onClick={() => void run({kind: 'tuvi-next'}, 'Đã nạp tu vi đủ ngưỡng kế')}
        >
          Nạp tu vi đủ ngưỡng kế ({formatNumber(tuviTarget(idx))})
        </button>
        <div className="flex gap-2">
          <select className={select} value={realm} onChange={(e) => setRealm(e.target.value)}>
            {balance.realms.map((r) => (
              <option key={r.key} value={r.key}>
                {r.name}
              </option>
            ))}
          </select>
          <button disabled={busy} className={btn} onClick={() => void run({kind: 'set-realm', realmKey: realm}, 'Đã đổi cảnh giới')}>
            Đặt cảnh giới
          </button>
        </div>
      </Section>

      <Section icon={<Sparkles className="h-4 w-4 text-purple-400" />} title="Tư chất">
        <div className="flex gap-2">
          <select className={select} value={qiClass} onChange={(e) => setQiClass(e.target.value as QiClass)}>
            {QI_CLASSES.map((k) => (
              <option key={k} value={k}>
                {classInfo(k).name}
              </option>
            ))}
          </select>
          <select className={select} value={qiGrade} onChange={(e) => setQiGrade(e.target.value as QiGrade)}>
            {QI_GRADES.map((k) => (
              <option key={k} value={k}>
                {gradeInfo(k).name}
              </option>
            ))}
          </select>
        </div>
        <button
          disabled={busy}
          className={`${btn} w-full`}
          onClick={() => void run({kind: 'set-root', rootKey: makeRootKey(qiClass, qiGrade)}, 'Đã đổi tư chất')}
        >
          Đặt tư chất
        </button>
      </Section>

      <Section icon={<Crown className="h-4 w-4 text-amber-400" />} title="Tuổi đạo & chuỗi điểm danh">
        <div className="text-[11px] text-[#F3EEE3]/55">
          Tuổi đạo {c.daoAgeDays} ngày · chuỗi {c.streakDays} ngày
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[30, 100, 365].map((d) => (
            <button key={d} disabled={busy} className={btn} onClick={() => void run({kind: 'add-days', days: d}, `Tuổi đạo +${d} ngày`)}>
              +{d} ngày
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            inputMode="numeric"
            value={streak}
            onChange={(e) => setStreak(e.target.value.replace(/\D/g, ''))}
            className={select}
            aria-label="Số ngày chuỗi điểm danh"
          />
          <button
            disabled={busy}
            className={btn}
            onClick={() => void run({kind: 'set-streak', days: Number(streak || 0)}, 'Đã đặt chuỗi điểm danh')}
          >
            Đặt chuỗi
          </button>
        </div>
      </Section>

      <Section icon={<Trophy className="h-4 w-4 text-[#E8C46A]" />} title="Thành tựu">
        <button
          disabled={busy}
          className={`${btn} flex w-full items-center justify-center gap-1.5`}
          onClick={() => void run({kind: 'reset-achievements'}, 'Đã đặt lại thành tựu — nhận lại được')}
        >
          <RotateCcw className="h-3.5 w-3.5" /> Đặt lại thành tựu đã nhận
        </button>
        <p className="text-[11.5px] text-[#F3EEE3]/60">Thưởng đã nhận (CH, đan, huân chương) vẫn giữ; huân chương đã có thì lần sau không cấp lại.</p>
        <button
          disabled={busy}
          className={`${btn} flex w-full items-center justify-center gap-1.5`}
          onClick={() => void run({kind: 'reset-nguyen-than'}, 'Đã xóa Nguyên Thần — quay lại được')}
        >
          <RotateCcw className="h-3.5 w-3.5" /> Xóa Nguyên Thần, cho quay lại (D-40)
        </button>
      </Section>
    </div>
  );
}
