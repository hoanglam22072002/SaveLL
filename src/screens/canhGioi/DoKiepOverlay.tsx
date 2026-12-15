import {useState, type CSSProperties} from 'react';
import {balance} from '../../config/balance';
import {ITEM_META, OUTFIT_OF_ITEM} from '../../config/baoCac';
import {tierColor} from '../../config/linhCan';
import {DEFAULT_GENDER, DEFAULT_OUTFIT_ID, meditateImage} from '../../config/ngoaiHinh';
import type {BreakthroughResult} from '../../data/repository';
import {breakthroughStatus, successRate} from '../../data/tuLuyen';
import {useAppStore} from '../../store/useAppStore';

/** Tia sét giáng xuống (vị trí, độ trễ cố định để hiệu ứng ổn định). */
const BOLTS = [
  {x: 36, d: 0.2, w: 1},
  {x: 56, d: 0.9, w: 1.3},
  {x: 44, d: 1.5, w: 1.6},
  {x: 30, d: 2.1, w: 1.1},
  {x: 50, d: 2.6, w: 1.8},
];
const BOLT_PATH = 'M30 0 L18 40 L32 44 L14 92 L28 96 L8 150';

/**
 * D-24 — Độ kiếp ba bước: (1) uống đan (bắt buộc đan cảnh giới, tùy chọn Hộ Mạch Đan),
 * (2) cảnh nhân vật ngồi thiền chống đỡ lôi kiếp giáng xuống, (3) kết quả.
 * Kết quả được random và LƯU ngay khi bấm uống đan (INV-04); hiệu ứng chỉ là trình diễn.
 */
export function DoKiepOverlay({onClose}: {onClose: () => void}) {
  const snapshot = useAppStore((s) => s.snapshot)!;
  const breakthrough = useAppStore((s) => s.breakthrough);
  const [hoMach, setHoMach] = useState(false);
  const [step, setStep] = useState<'prepare' | 'tribulation' | 'result'>('prepare');
  const [result, setResult] = useState<BreakthroughResult | null>(null);

  const st = breakthroughStatus(snapshot);
  if (!st) return null;
  const c = snapshot.character;
  const rate = successRate(st.baseRate, hoMach && st.hoMachCount > 0);
  const outfit = (c.equippedOutfitId ? OUTFIT_OF_ITEM[c.equippedOutfitId] : undefined) ?? DEFAULT_OUTFIT_ID;
  const figure = meditateImage(outfit, c.gender ?? DEFAULT_GENDER);

  const start = async () => {
    setStep('tribulation');
    const [r] = await Promise.all([breakthrough(hoMach), new Promise((ok) => setTimeout(ok, 3600))]);
    if (!r) return onClose();
    setResult(r);
    setStep('result');
  };

  const pill = (id: string, count: number, label: string, required: boolean) => (
    <div className="flex items-center gap-3 rounded-xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-2.5 text-left">
      <img src={ITEM_META[id]?.image} alt="" className="h-12 w-12 shrink-0 rounded-lg bg-[#14161F] object-contain" />
      <div className="min-w-0 flex-1">
        <div className="text-sm font-bold text-[#F3EEE3]">{label}</div>
        <div className="text-[10px] text-[#F3EEE3]/55">
          {required ? 'Bắt buộc' : '+15% tỉ lệ, tùy chọn'} · đang có {count} viên
        </div>
      </div>
      {required ? (
        <span className="rounded-lg bg-amber-500/20 px-2 py-1 text-[10px] font-bold text-amber-300">Uống</span>
      ) : (
        <input type="checkbox" disabled={!count} checked={hoMach && count > 0} onChange={(e) => setHoMach(e.target.checked)} className="h-5 w-5" />
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
      {step === 'prepare' && (
        <div className="w-full max-w-sm space-y-4 rounded-3xl border border-amber-500/40 bg-[#14161F] p-5 text-center shadow-2xl">
          <div className="font-mono text-[10px] tracking-widest text-amber-300 uppercase">Chuẩn bị độ kiếp</div>
          <h3 className="text-lg font-bold text-[#F3EEE3]">Uống đan trước khi nghênh lôi kiếp</h3>
          <div className="space-y-2">
            {pill(st.pillId, 1, st.pillName, true)}
            {pill('ho-mach-dan', st.hoMachCount, 'Hộ Mạch Đan', false)}
          </div>
          <div className="rounded-xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-3">
            <div className="text-[10px] tracking-wider text-[#F3EEE3]/50 uppercase">Tỉ lệ vượt kiếp</div>
            <div className="font-mono text-2xl font-bold text-amber-300">{Math.round(rate * 100)}%</div>
            <div className="mt-1 space-y-0.5 text-left text-[10px] text-[#F3EEE3]/55">
              <div className="text-center text-[#F3EEE3]/50">Nếu thất bại (luôn mất đan):</div>
              {balance.breakthrough.failOutcomes.map((o) => (
                <div key={o.key} className={o.canDrop ? 'font-semibold text-rose-300' : ''}>
                  • {Math.round(o.rate * 100)}% {o.name}: mất{' '}
                  {o.lossOfTotal ? `${Math.round(o.lossOfTotal * 100)}% tổng tu vi` : `${Math.round(o.lossOfExcess * 100)}% tu vi vượt ngưỡng`}
                  {o.canDrop ? ' — có thể rớt 1 đại cảnh giới' : ''}
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={onClose} className="rounded-xl border border-[#F3EEE3]/15 py-2.5 text-xs font-semibold text-[#F3EEE3]/70">
              Để sau
            </button>
            <button
              onClick={() => void start()}
              className="rounded-xl bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 py-2.5 text-xs font-bold text-white shadow-lg"
            >
              Uống đan · Độ kiếp
            </button>
          </div>
        </div>
      )}

      {step === 'tribulation' && (
        <div className="do-kiep-canh relative h-[78vh] max-h-[620px] w-full max-w-[420px] overflow-hidden rounded-3xl border border-violet-400/30">
          <div className="do-kiep-may" aria-hidden="true" />
          {BOLTS.map((b, i) => (
            <svg
              key={i}
              aria-hidden="true"
              viewBox="0 0 40 150"
              className="do-kiep-set absolute top-[6%]"
              style={{left: `${b.x}%`, width: 40 * b.w, height: `${55 + b.w * 8}%`, animationDelay: `${b.d}s`}}
              preserveAspectRatio="none"
            >
              <path d={BOLT_PATH} fill="none" stroke="#e9d5ff" strokeWidth="4" strokeLinejoin="bevel" />
              <path d={BOLT_PATH} fill="none" stroke="#ffffff" strokeWidth="1.6" strokeLinejoin="bevel" />
            </svg>
          ))}
          <div className="do-kiep-chop" aria-hidden="true" />
          <div className="absolute inset-x-0 bottom-6 flex justify-center">
            <div className="relative" style={{'--aura': tierColor(c.qiClass)} as CSSProperties}>
              <span aria-hidden="true" className="dp-aura" />
              <span aria-hidden="true" className="dp-aura-ring" />
              <img src={figure} alt={`${c.daoName} đang chống đỡ lôi kiếp`} className="do-kiep-nhan-vat relative h-[210px] w-auto" />
            </div>
          </div>
          <p className="absolute inset-x-0 top-4 animate-pulse text-center text-xs font-semibold text-violet-200">
            Lôi kiếp {st.next.name} giáng xuống... vận đan hộ thể!
          </p>
        </div>
      )}

      {step === 'result' && result && (
        <div
          className={`w-full max-w-xs space-y-4 rounded-3xl border bg-[#14161F] p-6 text-center shadow-2xl ${
            result.success ? 'border-amber-400/60 shadow-amber-500/20' : 'border-rose-500/50'
          }`}
        >
          <div className={`font-mono text-[10px] tracking-widest uppercase ${result.success ? 'text-amber-300' : 'text-rose-300'}`}>
            {result.success ? 'Độ Kiếp Thành Công' : 'Độ Kiếp Thất Bại'}
          </div>
          <img src={figure} alt="" className={`mx-auto h-36 w-auto ${result.success ? 'do-kiep-thanh' : 'opacity-70 grayscale-[40%]'}`} />
          <p className={`text-lg font-bold ${result.dropped ? 'text-rose-300' : 'text-[#F3EEE3]'}`}>
            {result.success ? `Bước vào ${result.realmName}!` : result.failName ?? 'Kinh mạch phản phệ'}
          </p>
          <p className="text-xs text-[#F3EEE3]/70">
            {result.success
              ? result.medalName
                ? `Nhận huân chương ${result.medalName} — tốc độ tu luyện tăng.`
                : 'Tâm cảnh viên mãn.'
              : result.dropped
                ? `Mất đan và ${result.tuviLoss.toLocaleString('vi-VN')} tu vi — cảnh giới rớt về ${result.realmName}. Tu lại từ đây, đạo tâm chưa mất.`
                : `Mất đan và ${result.tuviLoss.toLocaleString('vi-VN')} tu vi. Tích lũy thêm rồi thử lại.`}
          </p>
          <button onClick={onClose} className="w-full rounded-full bg-[#F3EEE3] py-2.5 text-xs font-semibold text-[#14161F]">
            Tiếp tục tu luyện
          </button>
        </div>
      )}
    </div>
  );
}
