import type {CSSProperties} from 'react';
import {STAT_KEYS} from '../config/chiSo';
import {nguyenThanImage, skillLines, tierIndex, tierInfo, type NguyenThanDef} from '../config/nguyenThan';
import {BacSau, BacTruoc, toRung} from './BacFx';
import type {NguyenThanOwned} from '../data/nguyenThan';

/**
 * D-40 — thẻ Nguyên Thần. Mỗi bậc một kiểu dễ phân biệt (CSS `.nt-<bậc>`): Thường viền bạc; Hiếm lam phát sáng;
 * Sử Thi tím nhịp sáng; Thần Thoại vàng kim có tia sáng; Độc Nhất viền cầu vồng xoay + lấp lánh.
 */
export function NguyenThanCard({
  def,
  owned,
  size = 'lg',
  locked = false,
  onClick,
  footer,
}: {
  def: NguyenThanDef;
  owned?: NguyenThanOwned;
  size?: 'lg' | 'sm';
  locked?: boolean;
  onClick?: () => void;
  footer?: React.ReactNode;
}) {
  const tier = tierInfo(def.tier);
  const big = size === 'lg';
  const rung = toRung(tierIndex(def.tier));
  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      className={`nt-card nt-${def.tier} ${locked ? 'nt-locked' : ''} ${owned?.equipped ? 'nt-equipped' : ''} relative overflow-hidden rounded-2xl ${big ? 'p-3' : 'p-2'}`}
      style={{'--nt': tier.color, '--bac': tier.color} as CSSProperties}
    >
      <div className={`relative mx-auto overflow-hidden rounded-xl bg-black ${big ? 'h-64' : 'h-32'}`}>
        <span className="nt-hao-quang" aria-hidden="true" />
        {rung >= 4 && !locked && <BacSau rung={rung} />}
        <img src={nguyenThanImage(def.id)} alt={def.name} className="nt-anh relative z-[1] h-full w-full object-contain" loading="lazy" />
        {!locked && <BacTruoc rung={rung} hat={big} />}
        <span className="nt-bac absolute left-1.5 top-1.5 z-[4] rounded-md px-1.5 py-0.5 text-[11px] font-bold">{tier.name}</span>
        {owned?.equipped && <span className="absolute right-1.5 top-1.5 z-[4] rounded-md bg-emerald-500/90 px-1.5 py-0.5 text-[11px] font-bold text-white">Đang dùng</span>}
      </div>
      <div className={`mt-2 ${big ? '' : 'text-center'}`}>
        <p className={`nt-ten font-display font-bold leading-tight ${big ? 'text-base' : 'text-[12px]'}`}>{def.name}</p>
        {big && <p className="text-[11px] text-[#F3EEE3]/60">{def.chinese} · {def.lore}</p>}
      </div>
      {big && (
        <div className="mt-2 space-y-1.5 text-[11px]">
          {owned && Object.keys(owned.rolls).length > 0 && (
            <div className="flex flex-wrap gap-1">
              {STAT_KEYS.filter((k) => owned.rolls[k.key]).map((k) => (
                <span key={k.key} className={`rounded bg-white/5 px-1.5 py-0.5 font-mono ${k.color}`}>
                  {k.label} +{((owned.rolls[k.key] ?? 0) * 100).toFixed(1).replace('.', ',')}%
                </span>
              ))}
            </div>
          )}
          <div className="rounded-lg bg-white/5 p-2">
            <p className="font-semibold text-amber-200">✦ {def.skillName}</p>
            <ul className="mt-0.5 list-disc pl-4 text-[#F3EEE3]/80">
              {skillLines(def.skill).map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
            <p className="mt-1 text-[11px] text-[#F3EEE3]/60">Chiến đấu (sắp mở): {def.combat}</p>
          </div>
        </div>
      )}
      {footer}
    </div>
  );
}
