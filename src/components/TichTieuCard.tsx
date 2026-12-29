import {Check, Flame, Shield} from 'lucide-react';
import {VeIcon} from './VeIcon';
import {useState} from 'react';
import {balance} from '../config/balance';
import {stateOf, tichTieuBuff, tichTieuStreak} from '../data/tichTieu';
import {formatNumber} from '../lib/format';
import {useAppStore} from '../store/useAppStore';

const T = balance.tichTieu;
const MILESTONES = balance.achievements.filter((a) => a.stat === 'tichTieuBest').map((a) => a.need);

/**
 * D-42 — Tích Tiểu mỗi ngày (tùy chọn). Thưởng theo chuỗi ngày: +1% tốc độ mỗi 7 ngày (tối đa +10%), CH nhiệm vụ,
 * huân chương ở các mốc. Bùa Giữ Chuỗi tự dùng khi lỡ ngày.
 */
export function TichTieuCard() {
  const snapshot = useAppStore((s) => s.snapshot);
  const setEnabled = useAppStore((s) => s.setTichTieuEnabled);
  const doTichTieu = useAppStore((s) => s.tichTieu);
  const buyFreeze = useAppStore((s) => s.buyBuaGiuChuoi);
  const st = snapshot ? stateOf(snapshot) : null;
  const [amount, setAmount] = useState<string>(String(st?.cfg.amount ?? T.minAmount));
  const [busy, setBusy] = useState(false);
  const [confirmOff, setConfirmOff] = useState(false);
  if (!snapshot || !st) return null;
  const {cfg} = st;

  if (!cfg.enabled) {
    return (
      <section aria-label="Tích Tiểu mỗi ngày" className="flex items-center gap-3 rounded-2xl border border-amber-300/25 bg-[#1B1E2A] p-3">
        <VeIcon name="tich-tieu" className="h-10 w-10" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[#F3EEE3]">Tích Tiểu mỗi ngày</p>
          <p className="text-[11px] text-[#F3EEE3]/60">
            Mỗi ngày để dành từ {formatNumber(T.minAmount)}đ. Giữ chuỗi để tăng tốc tu luyện, nhận huân chương.
          </p>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await setEnabled(true);
            setBusy(false);
          }}
          className="shrink-0 rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-[#1B1E2A]"
        >
          Bật
        </button>
      </section>
    );
  }

  const sk = tichTieuStreak(snapshot);
  const buff = tichTieuBuff(snapshot);
  const toNext = buff < T.maxBuff ? 7 - (sk.current % 7) : 0;
  const nextMilestone = MILESTONES.find((m) => m > sk.best);
  const amt = Number(amount.replace(/\D/g, ''));

  return (
    <section aria-label="Tích Tiểu mỗi ngày" className="rounded-2xl border border-amber-300/40 bg-gradient-to-br from-amber-500/10 to-[#1B1E2A] p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="flex items-center gap-1.5 text-sm font-bold text-amber-200">
            <Flame className={`h-4 w-4 ${sk.doneToday ? 'text-orange-400' : 'text-[#F3EEE3]/40'}`} aria-hidden="true" />
            Tích Tiểu · chuỗi {sk.current} ngày
          </p>
          <p className="mt-0.5 text-[11px] text-[#F3EEE3]/65">
            Tốc độ tu luyện +{Math.round(buff * 100)}%
            {toNext > 0 ? ` · còn ${toNext} ngày lên +${Math.round((buff + T.buffPerWeek) * 100)}%` : ' (tối đa)'}
            {nextMilestone ? ` · mốc huân chương ${nextMilestone} ngày` : ''}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1" title="Bùa Giữ Chuỗi: lỡ ngày tự dùng 1 bùa">
          {Array.from({length: T.maxFreezes}, (_, i) => (
            <Shield key={i} className={`h-5 w-5 ${i < cfg.freezes ? 'fill-sky-400/40 text-sky-300' : 'text-[#F3EEE3]/20'}`} aria-hidden="true" />
          ))}
        </div>
      </div>

      {sk.doneToday ? (
        <p className="mt-3 flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500/15 px-3 py-2 text-sm font-semibold text-emerald-300">
          <Check className="h-4 w-4" aria-hidden="true" /> Hôm nay đã Tích Tiểu
        </p>
      ) : (
        <div className="mt-3 flex gap-2">
          <label className="flex min-w-0 flex-1 items-center rounded-lg border border-[#F3EEE3]/15 bg-[#14161F] px-2">
            <input
              inputMode="numeric"
              aria-label="Số tiền Tích Tiểu hôm nay"
              value={amt ? formatNumber(amt) : ''}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={formatNumber(T.minAmount)}
              className="min-w-0 flex-1 bg-transparent py-2 text-sm text-[#F3EEE3] outline-none"
            />
            <span className="text-xs text-[#F3EEE3]/60">đ</span>
          </label>
          <button
            type="button"
            disabled={busy || amt < T.minAmount}
            onClick={async () => {
              setBusy(true);
              await doTichTieu(amt);
              setBusy(false);
            }}
            className="shrink-0 rounded-lg bg-amber-400 px-3 text-sm font-bold text-[#1B1E2A] disabled:opacity-50"
          >
            Tích Tiểu
          </button>
        </div>
      )}
      {!sk.doneToday && amt > 0 && amt < T.minAmount && (
        <p className="mt-1 text-[11px] text-rose-300">Tối thiểu {formatNumber(T.minAmount)}đ.</p>
      )}

      <div className="mt-2 flex items-center justify-between text-[11px]">
        {cfg.freezes < T.maxFreezes ? (
          <button type="button" disabled={busy} onClick={() => void buyFreeze()} className="font-semibold text-sky-300 underline">
            Mua Bùa Giữ Chuỗi ({formatNumber(T.freezePrice)} CH)
          </button>
        ) : (
          <span className="text-[#F3EEE3]/60">Đủ {T.maxFreezes} Bùa Giữ Chuỗi</span>
        )}
        {confirmOff ? (
          <span className="flex gap-2">
            <button type="button" onClick={() => void setEnabled(false).then(() => setConfirmOff(false))} className="font-semibold text-rose-300">
              Tắt và mất chuỗi
            </button>
            <button type="button" onClick={() => setConfirmOff(false)} className="text-[#F3EEE3]/60">
              Thôi
            </button>
          </span>
        ) : (
          <button type="button" onClick={() => setConfirmOff(true)} className="text-[#F3EEE3]/60 underline">
            Tắt
          </button>
        )}
      </div>
      <p className="mt-1 text-[11px] text-[#F3EEE3]/40">
        Tiền Tích Tiểu cộng vào số dư như tiết kiệm thường. Thưởng theo số ngày kiên trì, không theo số tiền; không tính vào Đạo Tâm Bảng.
        +{T.missionMerit} CH mỗi ngày.
      </p>
    </section>
  );
}
