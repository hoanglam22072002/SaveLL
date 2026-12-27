import {useState, type ReactNode} from 'react';
import {ChevronDown, ChevronUp} from 'lucide-react';
import {balance} from '../../config/balance';
import {characterStats, powerMult, tuChatStatMult} from '../../config/chiSo';
import {classInfo, gradeInfo} from '../../config/linhCan';
import {realmIdxOf, vienManDoneCount} from '../../data/tuLuyen';
import {equippedNguyenThan, nguyenThanStatBonus} from '../../data/nguyenThan';
import {nguyenThanDef, type StatKey} from '../../config/nguyenThan';
import {equippedPhapBao, phapBaoStatBonus} from '../../data/phapBao';
import {phapBaoDef} from '../../config/phapBao';
import {formatNumber} from '../../lib/format';
import {useAppStore} from '../../store/useAppStore';

/** D-39: bảng Chỉ Số đầy đủ như SIU (Khí Huyết, Lực Lượng, Phòng Thủ, Tốc Độ, Chí Mạng, Hấp Thu) + hệ số tiến cấp. */
export function ChiSoPanel() {
  const snapshot = useAppStore((s) => s.snapshot);
  const [nguon, setNguon] = useState(false);
  if (!snapshot) return null;
  const c = snapshot.character;
  const realmIdx = realmIdxOf(snapshot);
  const subIdx = Math.max(0, balance.subRealms.findIndex((r) => r.name === c.subRealmName));
  const vmDone = vienManDoneCount(snapshot);
  const ntb = nguyenThanStatBonus(snapshot);
  const ntName = nguyenThanDef(equippedNguyenThan(snapshot)?.id)?.name;
  // D-45: % của Pháp bảo đang đeo cộng chung với Nguyên Thần.
  const pbb = phapBaoStatBonus(snapshot);
  const pbName = phapBaoDef(equippedPhapBao(snapshot)?.id)?.name;
  const bonus: Partial<Record<StatKey, number>> = {...ntb};
  for (const [k, v] of Object.entries(pbb) as [StatKey, number][]) bonus[k] = (bonus[k] ?? 0) + v;
  const short = (b: Partial<Record<StatKey, number>>) =>
    Object.entries(b)
      .map(([k, v]) => `${k === 'khiHuyet' ? 'Khí Huyết' : k === 'lucLuong' ? 'Lực Lượng' : k === 'phongThu' ? 'Phòng Thủ' : k === 'tocDo' ? 'Tốc Độ' : 'Chí Mạng'} +${((v ?? 0) * 100).toFixed(1).replace('.', ',')}%`)
      .join(' · ');
  const st = characterStats(realmIdx, subIdx, c.qiClass, c.qiGrade, snapshot.inventory, vmDone, bonus);
  const hasNext = realmIdx + 1 < balance.realms.length;
  const nextSt = hasNext ? characterStats(realmIdx + 1, 0, c.qiClass, c.qiGrade, [], vmDone) : null;
  const curBase = characterStats(realmIdx, subIdx, c.qiClass, c.qiGrade, [], vmDone).total.khiHuyet;
  const gain = nextSt ? Math.round((nextSt.total.khiHuyet / curBase - 1) * 100) : 0;
  const hapThu = classInfo(c.qiClass).multiplier * gradeInfo(c.qiGrade).multiplier;
  const pct = (x: number) => `${(x * 100).toFixed(1).replace('.', ',')}%`;
  const gear = (n: number) => (n > 0 ? <span className="text-[11px] text-emerald-300/80"> (+{formatNumber(n)} đồ)</span> : null);

  const rows: {label: string; color: string; value: ReactNode; note?: ReactNode}[] = [
    {label: 'Khí Huyết', color: 'text-red-300', value: formatNumber(st.total.khiHuyet), note: gear(st.gear.khiHuyet)},
    {label: 'Lực Lượng', color: 'text-amber-300', value: `${formatNumber(st.total.lucLuong)} cân`, note: gear(st.gear.lucLuong)},
    {label: 'Phòng Thủ', color: 'text-blue-300', value: formatNumber(st.total.phongThu), note: <span className="text-[11px] text-blue-200/70"> (−{pct(st.phongThuReduction)} sát thương)</span>},
    {label: 'Tốc Độ', color: 'text-emerald-300', value: formatNumber(st.total.tocDo), note: <span className="text-[11px] text-emerald-200/70"> (×{st.speedMult.toFixed(2).replace('.', ',')} hành động)</span>},
    {label: 'Chí Mạng', color: 'text-rose-300', value: formatNumber(st.total.chiMang), note: <span className="text-[11px] text-rose-200/70"> ({pct(st.critRate)} bạo kích)</span>},
    {label: 'Hấp Thu', color: 'text-cyan-300', value: `×${hapThu.toFixed(2).replace('.', ',')}`, note: <span className="text-[11px] text-cyan-200/70"> tốc độ tu luyện</span>},
  ];

  return (
    <section aria-label="Chỉ số" className="rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-4">
      <h3 className="font-display text-sm font-semibold text-[#F3EEE3]">Chỉ Số</h3>
      <ul className="mt-2 divide-y divide-[#F3EEE3]/8">
        {rows.map((r) => (
          <li key={r.label} className="flex items-center justify-between gap-2 py-1.5">
            <span className={`text-xs font-semibold ${r.color}`}>{r.label}</span>
            <span className="tabular-nums text-right text-sm font-bold text-[#F3EEE3]">
              {r.value}
              {r.note}
            </span>
          </li>
        ))}
      </ul>
      {/* D-54: phần giải thích nguồn chỉ số thu gọn, chạm mới mở */}
      <button type="button" onClick={() => setNguon((x) => !x)} aria-expanded={nguon} className="mt-1 flex min-h-[40px] w-full items-center justify-center gap-1 border-t border-[#F3EEE3]/10 text-xs font-semibold text-[#F3EEE3]/70">
        {nguon ? <ChevronUp className="h-4 w-4" aria-hidden="true" /> : <ChevronDown className="h-4 w-4" aria-hidden="true" />} Chỉ số đến từ đâu
      </button>
      {nguon && (
      <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
        <div>
          <div className="text-[11px] text-[#F3EEE3]/60">Hệ số tư chất</div>
          <div className="tabular-nums font-bold text-[#F3EEE3]">×{tuChatStatMult(c.qiClass, c.qiGrade).toFixed(2).replace('.', ',')}</div>
        </div>
        <div>
          <div className="text-[11px] text-[#F3EEE3]/60">Hệ số tiến cấp</div>
          <div className="tabular-nums font-bold text-[#F3EEE3]">×{powerMult(c.qiClass, realmIdx, vmDone).toFixed(2).replace('.', ',')}</div>
        </div>
        <div>
          <div className="text-[11px] text-[#F3EEE3]/60">Viên Mãn đã đạt</div>
          <div className="text-[12.5px] leading-snug font-semibold tabular-nums text-amber-200">
            {vmDone} lần{vmDone > 0 ? ` (+${Math.round(balance.breakthrough.vienMan.statBonus * 100 * vmDone)}%)` : ''}
          </div>
        </div>
        <div className="col-span-2">
          <div className="text-[11px] text-[#F3EEE3]/60">Nguyên Thần</div>
          <div className="text-[12.5px] leading-snug font-semibold tabular-nums text-amber-200">
            {ntName ? `${ntName}: ${short(ntb)}` : 'Chưa có (mở từ Nguyên Anh)'}
          </div>
        </div>
        <div className="col-span-2">
          <div className="text-[11px] text-[#F3EEE3]/60">Pháp bảo</div>
          <div className="text-[12.5px] leading-snug font-semibold tabular-nums text-sky-200">{pbName ? `${pbName}: ${short(pbb)}` : 'Chưa đeo (mở Bảo Hạp ở Tàng Bảo Các)'}</div>
        </div>
        {nextSt && (
          <div>
            <div className="text-[11px] text-[#F3EEE3]/60">Đột phá {balance.realms[realmIdx + 1].name}</div>
            <div className="text-[12.5px] leading-snug font-semibold tabular-nums text-emerald-300">+{gain}% chỉ số gốc</div>
          </div>
        )}
      </div>
      )}
    </section>
  );
}
