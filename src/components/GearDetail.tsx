import type {CSSProperties, ReactNode} from 'react';
import type {InventoryItem} from '../types';
import {GEAR_SLOTS, WEAPON_TYPES, gearChinese, gearDescription, gearFrameClass, gearSetName, inventoryImage, inventoryName} from '../config/baoCac';
import {classInfo, gradeInfo, rootNameStyle, tierColor} from '../config/linhCan';
import {STAT_KEYS, statsOfGear} from '../config/chiSo';

/**
 * D-76 — Thẻ chi tiết trang bị dùng chung (Túi đồ, ô trang bị Hồ sơ, kết quả mở hộp):
 * ảnh có viền theo bậc, tên, bộ, Phẩm Chất, chỉ số (so với món đang mặc nếu có), mô tả.
 */
export function GearDetail({item, compare, actions, compact}: {item: InventoryItem; compare?: InventoryItem; actions?: ReactNode; compact?: boolean}) {
  const m = item.meta ?? {};
  const st = m.qiClass && m.qiGrade ? rootNameStyle(m.qiClass, m.qiGrade) : null;
  const s = statsOfGear(item);
  const o = compare ? statsOfGear(compare) : null;
  const slotName = m.slot === 'vu_khi' && m.weaponType ? `Vũ Khí (${WEAPON_TYPES.find((w) => w.key === m.weaponType)?.name})` : GEAR_SLOTS.find((x) => x.key === m.slot)?.name;
  const color = m.qiClass ? tierColor(m.qiClass) : '#F3EEE3';
  return (
    <div className="space-y-2 text-center">
      <div className={`relative mx-auto overflow-hidden rounded-2xl border-2 bg-[#14161F] p-1.5 ${compact ? 'h-20 w-20' : 'h-24 w-24'} ${gearFrameClass(m.qiClass, m.qiGrade)}`}>
        <img src={inventoryImage(item)} alt="" className="h-full w-full object-contain" />
      </div>
      <div className={`text-sm font-bold ${st?.className ?? ''}`} style={st?.style as CSSProperties | undefined}>
        {inventoryName(item)}
      </div>
      {m.slot && m.qiClass && m.qiGrade && (
        <div className="text-[11px] text-[#F3EEE3]/70">
          Bộ {gearSetName(m.qiClass, m.qiGrade)} <span className="text-[#F3EEE3]/45">{gearChinese(m.slot, m.qiClass, m.qiGrade, m.weaponType)}</span>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px]">
        <span className="rounded-full border border-[#F3EEE3]/15 px-2 py-0.5 text-[#F3EEE3]/70">{slotName}</span>
        {m.qiClass && m.qiGrade && (
          <span className="rounded-full border px-2 py-0.5 font-semibold" style={{borderColor: `${color}88`, color}}>
            Phẩm chất: {classInfo(m.qiClass).name} · {gradeInfo(m.qiGrade).name}
          </span>
        )}
      </div>
      <div className="space-y-1 rounded-xl border border-[#F3EEE3]/10 bg-[#14161F] p-2.5 text-left text-[11px]">
        <div className="mb-0.5 text-[10.5px] font-semibold text-[#F3EEE3]/50">Thông số</div>
        {STAT_KEYS.filter((k) => s[k.key] > 0 || (o && o[k.key] > 0)).map((k) => {
          const d = o ? s[k.key] - o[k.key] : 0;
          return (
            <div key={k.key} className="flex justify-between gap-2">
              <span className="text-[#F3EEE3]/60">{k.label}</span>
              <span className={`font-mono font-bold ${k.color}`}>
                +{s[k.key]}
                {o && d !== 0 && <span className={d > 0 ? 'ml-1 text-emerald-400' : 'ml-1 text-rose-400'}>({d > 0 ? `+${d}` : d})</span>}
              </span>
            </div>
          );
        })}
      </div>
      {m.qiClass && m.qiGrade && <p className="px-1 text-left text-[11.5px] leading-relaxed text-[#F3EEE3]/65 italic">{gearDescription(m.qiClass, m.qiGrade)}</p>}
      {actions}
    </div>
  );
}
