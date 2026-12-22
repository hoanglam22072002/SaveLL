import {useState, type CSSProperties} from 'react';
import {balance} from '../../config/balance';
import {ITEM_META, OUTFIT_OF_ITEM} from '../../config/baoCac';
import {tierColor} from '../../config/linhCan';
import {DEFAULT_GENDER, DEFAULT_OUTFIT_ID, meditateImage} from '../../config/ngoaiHinh';
import type {BreakthroughResult} from '../../data/repository';
import {breakthroughStatus, successRate} from '../../data/tuLuyen';
import {useAppStore} from '../../store/useAppStore';

/** D-32: ảnh lôi kiếp vẽ bằng Gemini (nền đen đã đổi thành trong suốt). */
const LK = '/assets/ngoai-hinh/loi-kiep';
/** Từ Hóa Thần trở lên lôi kiếp đổi sang sét vàng có rồng (cửu thiên huyền lôi). */
const GOLD_FROM = balance.realms.findIndex((r) => r.key === 'hoa-than');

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
  /** Cảnh giới đang độ kiếp, chốt lúc bấm (kết quả lưu xong trước khi hiệu ứng chạy hết thì st.next đã sang cảnh kế). */
  const [target, setTarget] = useState<string | null>(null);

  const st = breakthroughStatus(snapshot);
  if (!st) return null;
  const c = snapshot.character;
  const rate = successRate(st.baseRate, hoMach && st.hoMachCount > 0);
  const outfit = (c.equippedOutfitId ? OUTFIT_OF_ITEM[c.equippedOutfitId] : undefined) ?? DEFAULT_OUTFIT_ID;
  const figure = meditateImage(outfit, c.gender ?? DEFAULT_GENDER);
  const targetName = target ?? st.next.name;
  const golden = balance.realms.findIndex((r) => r.name === targetName) >= GOLD_FROM;

  const start = async () => {
    setTarget(st.next.name);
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
          <img src={`${LK}/nen.webp`} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
          <img
            src={`${LK}/${golden ? 'set-vang' : 'set-tim'}.webp`}
            alt=""
            aria-hidden="true"
            className="lk-set absolute left-1/2 top-0 h-[74%] w-auto max-w-none -translate-x-1/2"
          />
          <div className="do-kiep-chop" aria-hidden="true" />
          <div className="absolute inset-x-0 bottom-[9%] flex justify-center">
            <div className="relative" style={{'--aura': tierColor(c.qiClass)} as CSSProperties}>
              <img src={`${LK}/tran-loi-van.webp`} alt="" aria-hidden="true" className="lk-tran" />
              <img src={`${LK}/vong-no.webp`} alt="" aria-hidden="true" className="lk-vong-no" />
              <img src={figure} alt={`${c.daoName} đang chống đỡ lôi kiếp`} className="do-kiep-nhan-vat relative h-[170px] w-auto" />
            </div>
          </div>
          <p className="absolute inset-x-0 top-4 animate-pulse text-center text-xs font-semibold text-violet-200">
            Lôi kiếp {targetName} giáng xuống... vận đan hộ thể!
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
          <div className="relative mx-auto flex h-48 w-full items-end justify-center overflow-hidden rounded-2xl">
            <img
              src={`${LK}/${result.success ? 'thanh-cong' : 'that-bai'}.webp`}
              alt=""
              aria-hidden="true"
              className={result.success ? 'lk-thanh-cong' : 'lk-that-bai'}
            />
            <img src={figure} alt="" className={`relative h-36 w-auto ${result.success ? 'do-kiep-thanh' : 'opacity-70 grayscale-[40%]'}`} />
          </div>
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
