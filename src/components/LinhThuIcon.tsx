import {PawPrint} from 'lucide-react';
import {useId} from 'react';
import type {SpiritBeastId} from '../config/ngoaiHinh';

/**
 * D-27 — Ô Linh Thú ở Hồ sơ y như LinhThuIcon của SIU: ảnh GỐC có nền (không tách nền như ở Động phủ),
 * khung + hiệu ứng theo bậc: Phàm viền xám; Linh viền lục phát sáng nhẹ; Huyền viền lam sáng hơn + vòng xoay;
 * Thần khung dày nhấp nháy vàng kim + ánh sáng chữ X xoay (như Thần Thú SIU).
 */
const TIER = {
  pham: {border: 'border-2 border-slate-300/40', glow: '', ring: null as null | [string, string], name: 'Phàm Thú'},
  linh: {border: 'border-2 border-emerald-400/50', glow: '0 0 8px rgba(52,211,153,0.45)', ring: null, name: 'Linh Thú'},
  huyen: {border: 'border-2 border-blue-400/50', glow: '0 0 14px rgba(96,165,250,0.6)', ring: ['#93C5FD', '#1E3A8A'] as [string, string], name: 'Huyền Thú'},
  than: {border: 'border-4 border-yellow-300/60 lt-divine-frame', glow: '', ring: null, name: 'Thần Thú'},
} as const;

export function linhThuImageWithBg(petId: string): string {
  return `/assets/ngoai-hinh/linh-thu-nen/${petId}.webp`;
}

export function LinhThuIcon({petId, size = 96, className = ''}: {petId: string | null; size?: number; className?: string}) {
  const gid = useId();
  const tier = (petId?.split('-')[0] ?? 'pham') as keyof typeof TIER;
  const t = TIER[tier] ?? TIER.pham;
  return (
    <div className={`relative shrink-0 ${className}`} style={{width: size, height: size}}>
      <div
        className={`relative flex h-full w-full items-center justify-center overflow-hidden rounded-2xl bg-[#14161F] ${t.border}`}
        style={t.glow ? {boxShadow: t.glow} : undefined}
      >
        {t.ring && (
          <svg className="lt-spin-slow pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible" viewBox="0 0 100 100">
            <defs>
              <linearGradient id={gid} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={t.ring[0]} />
                <stop offset="100%" stopColor={t.ring[1]} />
              </linearGradient>
            </defs>
            <circle cx="50" cy="50" r="45" fill="none" stroke={`url(#${gid})`} strokeWidth="2.5" strokeDasharray="10 6" opacity="0.85" />
          </svg>
        )}
        {petId ? (
          <img src={linhThuImageWithBg(petId as SpiritBeastId)} alt="" className="relative z-10 h-full w-full object-cover" />
        ) : (
          <PawPrint className="relative z-10 h-1/3 w-1/3 text-emerald-300/70" />
        )}
        {tier === 'huyen' && <div className="lt-shine pointer-events-none absolute inset-0 z-20" />}
        {tier === 'than' && <div className="lt-x-spin pointer-events-none absolute top-1/2 left-1/2 z-20 h-[150%] w-[150%]" />}
      </div>
    </div>
  );
}

export const LINH_THU_TIER_NAME = Object.fromEntries(Object.entries(TIER).map(([k, v]) => [k, v.name])) as Record<string, string>;
