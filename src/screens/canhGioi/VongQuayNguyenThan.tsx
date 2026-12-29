import {X} from 'lucide-react';
import {VeIcon} from '../../components/VeIcon';
import {useState} from 'react';
import {NguyenThanCard} from '../../components/NguyenThanCard';
import {NGUYEN_THAN, nguyenThanDef, nguyenThanImage, NT_TIERS, tierInfo} from '../../config/nguyenThan';
import {useAppStore} from '../../store/useAppStore';
import {ThanKhaiMo, useKhaiMo} from '../../components/ThanKhaiMo';

/** D-40 — các ô trên vòng quay: Nguyên Thần có thể quay ra (xếp xen kẽ bậc cho đẹp). */
const SLOTS = NGUYEN_THAN.filter((n) => n.source === 'wheel');
const SPIN_MS = 6000;

/** Vòng quay Nguyên Thần — kết quả random crypto đã LƯU trước khi vòng quay chạy (INV-04). */
export function VongQuayNguyenThan({onClose}: {onClose: () => void}) {
  const spin = useAppStore((s) => s.spinNguyenThan);
  const snapshot = useAppStore((s) => s.snapshot);
  const [angle, setAngle] = useState(0);
  const [phase, setPhase] = useState<'ready' | 'spinning' | 'done'>('ready');
  const [resultId, setResultId] = useState<string | null>(null);
  const seg = 360 / SLOTS.length;

  const go = async () => {
    setPhase('spinning');
    const id = await spin();
    if (!id) {
      setPhase('ready');
      return;
    }
    const idx = Math.max(0, SLOTS.findIndex((n) => n.id === id));
    // Kim chỉ ở đỉnh: quay sao cho tâm ô idx dừng ở 0°.
    setAngle(360 * 7 + (360 - (idx * seg + seg / 2)) + (Math.random() - 0.5) * seg * 0.5);
    setResultId(id);
    window.setTimeout(() => setPhase('done'), SPIN_MS + 200);
  };

  const def = nguyenThanDef(resultId);
  const owned = snapshot?.nguyenThan?.find((n) => n.id === resultId);
  // D-62: quay ra Nguyên Thần Thần Thoại / Độc Nhất → màn khai mở Thần phẩm.
  const ntThan = phase === 'done' && def && (def.tier === 'than-thoai' || def.tier === 'doc-nhat');
  const khaiMo = useKhaiMo(ntThan ? resultId : null);

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/85 p-4">
      <div className="relative w-full max-w-[400px] rounded-3xl border border-amber-300/30 bg-[#11121a] p-4">
        {phase !== 'spinning' && (
          <button onClick={onClose} className="absolute right-3 top-3 text-[#F3EEE3]/60" aria-label="Đóng">
            <X className="h-5 w-5" />
          </button>
        )}
        <p className="text-center text-[11px] tracking-[0.3em] text-amber-300/80">NGUYÊN ANH XUẤT KHIẾU</p>
        <h2 className="mt-1 text-center font-display text-lg font-bold text-[#F3EEE3]">Vòng Quay Nguyên Thần</h2>

        {phase !== 'done' && (
          <>
            <div className="relative mx-auto mt-4 h-[280px] w-[280px]">
              <div className="nt-kim" aria-hidden="true" />
              <div
                className="nt-vong h-full w-full rounded-full"
                style={{
                  transform: `rotate(${angle}deg)`,
                  transition: phase === 'spinning' ? `transform ${SPIN_MS}ms cubic-bezier(0.12, 0.7, 0.08, 1)` : undefined,
                  background: `conic-gradient(${SLOTS.map((n, i) => `${tierInfo(n.tier).color}33 ${i * seg}deg ${(i + 1) * seg}deg`).join(', ')})`,
                }}
              >
                {SLOTS.map((n, i) => (
                  <div
                    key={n.id}
                    className="absolute left-1/2 top-0 h-1/2 origin-bottom"
                    style={{transform: `translateX(-50%) rotate(${i * seg + seg / 2}deg)`, width: 64}}
                  >
                    <img
                      src={nguyenThanImage(n.id)}
                      alt=""
                      className={`nt-o nt-${n.tier} mx-auto mt-2 h-16 w-12 rounded-lg object-cover`}
                      style={{borderColor: tierInfo(n.tier).color}}
                    />
                  </div>
                ))}
                {SLOTS.map((_, i) => (
                  <div key={i} className="absolute left-1/2 top-0 h-1/2 w-px origin-bottom bg-amber-200/25" style={{transform: `rotate(${i * seg}deg)`}} />
                ))}
              </div>
              <div className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-amber-300/60 bg-[#11121a]">
                <VeIcon name="nguyen-than" className="h-8 w-8" />
              </div>
            </div>
            <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
              {NT_TIERS.map((t) => (
                <li key={t.key} className="flex justify-between">
                  <span style={{color: t.color}} className="font-semibold">{t.name}</span>
                  <span className="font-mono text-[#F3EEE3]/70">{t.wheelRate > 0 ? `${Number((t.wheelRate * 100).toFixed(2)).toString().replace('.', ',')}%` : 'Không quay ra'}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-center text-[11px] text-[#F3EEE3]/60">
              Mỗi đạo hữu chỉ được quay MIỄN PHÍ 1 lần. Nguyên Thần không quay ra được thì mua hoặc nhận từ thành tựu.
            </p>
            <button
              disabled={phase === 'spinning'}
              onClick={() => void go()}
              className="mt-3 min-h-[48px] w-full rounded-xl bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 text-sm font-bold text-white disabled:opacity-60"
            >
              {phase === 'spinning' ? 'Nguyên thần đang ngưng tụ...' : 'Quay Nguyên Thần'}
            </button>
          </>
        )}

        {khaiMo.show && def && (
          <ThanKhaiMo
            bac="than"
            visual={<img src={nguyenThanImage(def.id)} alt="" className="h-40 w-40 object-contain" />}
            name={def.name}
            label={`Nguyên Thần · ${tierInfo(def.tier).name}`}
            onDone={khaiMo.dismiss}
          />
        )}
        {phase === 'done' && def && (
          <div className={`nt-ra nt-ra-${def.tier} mt-3`}>
            <p className="mb-2 text-center text-sm font-bold" style={{color: tierInfo(def.tier).color}}>
              Ngưng tụ Nguyên Thần {tierInfo(def.tier).name}!
            </p>
            <NguyenThanCard def={def} owned={owned} />
            <button onClick={onClose} className="mt-3 min-h-[44px] w-full rounded-xl bg-[#F3EEE3] text-sm font-semibold text-[#1B1E2A]">
              Nhận Nguyên Thần
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
