import {useEffect, useRef, useState, type CSSProperties} from 'react';
import {balance} from '../../config/balance';
import {ITEM_META, OUTFIT_OF_ITEM} from '../../config/baoCac';
import {tierColor} from '../../config/linhCan';
import {DEFAULT_GENDER, DEFAULT_OUTFIT_ID, meditateImage} from '../../config/ngoaiHinh';
import type {BreakthroughResult} from '../../data/repository';
import {breakthroughStatus, successRate, tribulationPlan} from '../../data/tuLuyen';
import {useAppStore} from '../../store/useAppStore';

/** D-32: ảnh lôi kiếp vẽ bằng Gemini (nền đen đã đổi thành trong suốt). */
const LK = '/assets/ngoai-hinh/loi-kiep';
/** Từ Hóa Thần trở lên lôi kiếp đổi sang sét vàng có rồng (cửu thiên huyền lôi). */
const GOLD_FROM = balance.realms.findIndex((r) => r.key === 'hoa-than');

/** D-39: các hướng sét đánh vào người (ảnh Gemini 23/12; hướng ngược lại dùng ảnh lật ngang). */
type Dir = 'top' | 'tl' | 'tr' | 'l' | 'r' | 'hoi-tu';
const DIR_ORDER: Dir[] = ['top', 'tl', 'r', 'hoi-tu', 'tr', 'l', 'top', 'r', 'tl', 'hoi-tu', 'l', 'tr'];

function boltImage(dir: Dir, golden: boolean): {src: string; cls: string; flip: boolean} {
  if (dir === 'top') return {src: `${LK}/${golden ? 'set-vang' : 'set-tim'}.webp`, cls: 'lk-b-top', flip: false};
  if (dir === 'hoi-tu') return {src: `${LK}/hoi-tu-tim.webp`, cls: `lk-b-hoitu${golden ? ' lk-vang' : ''}`, flip: false};
  if (dir === 'tl' || dir === 'tr') {
    // cheo-tim: trái trên → phải dưới; cheo-vang: phải trên → trái dưới.
    const src = `${LK}/${golden ? 'cheo-vang' : 'cheo-tim'}.webp`;
    const flip = golden ? dir === 'tl' : dir === 'tr';
    return {src, cls: dir === 'tl' ? 'lk-b-tl' : 'lk-b-tr', flip};
  }
  // ngang-tim: trái → phải; ngang-vang: phải → trái.
  const src = `${LK}/${golden ? 'ngang-vang' : 'ngang-tim'}.webp`;
  const flip = golden ? dir === 'l' : dir === 'r';
  return {src, cls: dir === 'l' ? 'lk-b-l' : 'lk-b-r', flip};
}

/**
 * D-24 — Độ kiếp ba bước: (1) uống đan (bắt buộc đan cảnh giới, tùy chọn Hộ Mạch Đan),
 * (2) cảnh nhân vật ngồi thiền chống đỡ lôi kiếp giáng xuống, (3) kết quả.
 * Kết quả được random và LƯU ngay khi bấm uống đan (INV-04); hiệu ứng chỉ là trình diễn.
 */
/** Tỉ lệ nhỏ hiện 1 chữ số thập phân (vd 1,4%, 0,5%). */
export function fmtRate(r: number): string {
  const p = r * 100;
  return p < 10 ? `${p.toFixed(1).replace('.', ',')}%` : `${Math.round(p)}%`;
}

export function DoKiepOverlay({onClose}: {onClose: () => void}) {
  const snapshot = useAppStore((s) => s.snapshot)!;
  const breakthrough = useAppStore((s) => s.breakthrough);
  const [hoMach, setHoMach] = useState(false);
  const [step, setStep] = useState<'prepare' | 'tribulation' | 'result'>('prepare');
  const [result, setResult] = useState<BreakthroughResult | null>(null);
  /** Cảnh giới đang độ kiếp, chốt lúc bấm (kết quả lưu xong trước khi hiệu ứng chạy hết thì st.next đã sang cảnh kế). */
  const [target, setTarget] = useState<string | null>(null);
  const isAdmin = useAppStore((s) => s.isAdmin);
  /** D-39: thời lượng lôi kiếp (giây) và số đạo, chốt lúc bấm. */
  const [plan, setPlan] = useState<{seconds: number; bolts: number} | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const skipRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (step !== 'tribulation') return;
    const t0 = Date.now();
    const id = window.setInterval(() => setElapsed((Date.now() - t0) / 1000), 100);
    return () => window.clearInterval(id);
  }, [step]);

  const st = breakthroughStatus(snapshot);
  if (!st) return null;
  const c = snapshot.character;
  const rate = successRate(st.baseRate, hoMach && st.hoMachCount > 0);
  const outfit = (c.equippedOutfitId ? OUTFIT_OF_ITEM[c.equippedOutfitId] : undefined) ?? DEFAULT_OUTFIT_ID;
  const figure = meditateImage(outfit, c.gender ?? DEFAULT_GENDER);
  const targetName = target ?? st.next.name;
  const golden = balance.realms.findIndex((r) => r.name === targetName) >= GOLD_FROM;

  const start = async () => {
    const tp = tribulationPlan(snapshot);
    setTarget(st.next.name);
    setPlan(tp);
    setElapsed(0);
    setStep('tribulation');
    // Kết quả random + LƯU ngay khi bấm (INV-04); 35–50 giây lôi kiếp chỉ là trình diễn.
    const wait = new Promise<void>((ok) => {
      const id = window.setTimeout(ok, tp.seconds * 1000);
      skipRef.current = () => {
        window.clearTimeout(id);
        ok();
      };
    });
    const [r] = await Promise.all([breakthrough(hoMach), wait]);
    skipRef.current = null;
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
            <div className="font-mono text-2xl font-bold text-amber-300">{fmtRate(rate)}</div>
            <div className="text-[10px] text-[#F3EEE3]/50">
              Gốc {Math.round(st.rawRate * 100)}% × tư chất{st.vienMan ? ` + Viên Mãn ${Math.round(balance.breakthrough.vienMan.rateBonus * 100)}%` : ''}
              {' · '}lôi kiếp ~{tribulationPlan(snapshot).seconds} giây
            </div>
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

      {step === 'tribulation' && plan && (() => {
        // D-39: các đạo lôi kiếp rải đều trong thời lượng, mỗi đạo một hướng; trúng người thì chớp sáng, rung cảnh.
        const lead = 1.2;
        const gap = Math.max(1.2, (plan.seconds - lead - 1.5) / plan.bolts);
        const idx = Math.min(plan.bolts - 1, Math.floor(Math.max(0, elapsed - lead) / gap));
        const striking = elapsed >= lead;
        const dir = DIR_ORDER[idx % DIR_ORDER.length];
        const bolt = boltImage(dir, golden);
        const left = Math.max(0, Math.ceil(plan.seconds - elapsed));
        return (
          <div className="do-kiep-canh relative h-[78vh] max-h-[620px] w-full max-w-[420px] overflow-hidden rounded-3xl border border-violet-400/30">
            <div key={striking ? idx : 'cho'} className={`absolute inset-0 ${striking ? 'lk-rung' : ''}`}>
              <img src={`${LK}/nen.webp`} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
              {striking && (
                <>
                  <img
                    src={bolt.src}
                    alt=""
                    aria-hidden="true"
                    className={`lk-strike ${bolt.cls}`}
                    style={bolt.flip ? {transform: 'scaleX(-1)'} : undefined}
                  />
                  <div className="lk-chop-trang" aria-hidden="true" />
                </>
              )}
              <div className="absolute inset-x-0 bottom-[9%] flex justify-center">
                <div className="relative" style={{'--aura': tierColor(c.qiClass)} as CSSProperties}>
                  <img src={`${LK}/tran-loi-van.webp`} alt="" aria-hidden="true" className="lk-tran" />
                  <img src={`${LK}/vong-no.webp`} alt="" aria-hidden="true" className="lk-vong-no" />
                  <img src={figure} alt={`${c.daoName} đang chống đỡ lôi kiếp`} className="do-kiep-nhan-vat relative h-[170px] w-auto" />
                  {striking && <img src={`${LK}/no-set.webp`} alt="" aria-hidden="true" className="lk-impact" />}
                </div>
              </div>
            </div>
            <div className="absolute inset-x-0 top-0 space-y-1.5 bg-gradient-to-b from-black/70 to-transparent px-4 pt-3 pb-6 text-center">
              <p className="text-xs font-semibold text-violet-100">
                Lôi kiếp {targetName} · đạo {striking ? idx + 1 : 0}/{plan.bolts}
              </p>
              <div className="mx-auto h-1.5 w-3/4 overflow-hidden rounded-full bg-white/15">
                <div
                  className={`h-full rounded-full ${golden ? 'bg-amber-300' : 'bg-violet-300'}`}
                  style={{width: `${Math.min(100, (elapsed / plan.seconds) * 100)}%`}}
                />
              </div>
              <p className="text-[10px] text-white/60">Vận đan hộ thể... còn {left} giây</p>
            </div>
            {isAdmin && (
              <button
                onClick={() => skipRef.current?.()}
                className="absolute right-3 bottom-3 rounded-lg bg-black/60 px-2.5 py-1 text-[10px] font-semibold text-rose-200"
              >
                Admin: tua nhanh
              </button>
            )}
          </div>
        );
      })()}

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
              ? `${result.vienMan ? `Đột phá từ Viên Mãn — chỉ số vĩnh viễn +${Math.round(balance.breakthrough.vienMan.statBonus * 100)}%. ` : ''}${
                  result.medalName ? `Nhận huân chương ${result.medalName} — tốc độ tu luyện tăng.` : 'Tâm cảnh viên mãn.'
                }`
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
