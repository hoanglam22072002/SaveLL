import {ArrowDown, ArrowUp, Check, Lock, Unlock, X} from 'lucide-react';
import {useRef, useState, type CSSProperties} from 'react';
import {balance} from '../../config/balance';
import {GEAR_SLOTS, ITEM_META, inventoryImage, inventoryName} from '../../config/baoCac';
import {STAT_KEYS, statsOfGear} from '../../config/chiSo';
import {classInfo, gradeInfo, QI_CLASSES, QI_GRADES, rootNameStyle, type QiClass} from '../../config/linhCan';
import type {GearSlot, InventoryItem, InventoryType} from '../../types';
import {useAppStore} from '../../store/useAppStore';
import {PhapBaoList} from '../../components/PhapBao';
import {ownedPhapBao} from '../../data/phapBao';

/**
 * D-27 — Túi Đồ theo CharacterView của SIU: chia loại, lưới ô ảnh có số lượng, bấm 1 lần xem chi tiết,
 * bấm đúp dùng ngay (đan → dùng, trang bị → mặc, nền/ngoại trang/khung/vật phẩm → dùng/gỡ).
 * Trang bị chưa mặc: lọc theo ô và Phẩm Cấp, so với món đang mặc (mũi tên mạnh/yếu), khóa, phân rã (hàng loạt) ra CH.
 * Linh Thú không nằm ở đây — xem tab Linh Thú.
 */
type Section = 'all' | 'pill' | 'gear' | 'phap-bao' | 'phap-tuong' | 'background' | 'outfit' | 'frame' | 'souvenir';
const SECTIONS: {id: Section; label: string}[] = [
  {id: 'all', label: 'Tất Cả'},
  {id: 'pill', label: 'Đan Dược'},
  {id: 'gear', label: 'Trang Bị'},
  {id: 'phap-bao', label: 'Pháp Bảo'},
  {id: 'background', label: 'Nền Động Phủ'},
  {id: 'outfit', label: 'Ngoại Trang'},
  {id: 'frame', label: 'Khung'},
  {id: 'souvenir', label: 'Vật Phẩm'},
];
const TITLE: Record<Exclude<Section, 'all'>, string> = {
  pill: 'Đan Dược',
  gear: 'Trang Bị Chưa Mặc',
  'phap-bao': 'Pháp Bảo',
  'phap-tuong': 'Pháp Tướng',
  background: 'Nền Động Phủ',
  outfit: 'Ngoại Trang',
  frame: 'Khung Ảnh Đại Diện',
  souvenir: 'Vật Phẩm Lưu Niệm',
};
const TIER_RING: Record<string, string> = {
  hoang: 'border-[#4a7ac8]',
  huyen: 'border-[#3ac878]',
  dia: 'border-[#a878e8]',
  thien: 'border-[#ff9040] shadow-[0_0_10px_rgba(255,160,80,0.55)]',
  than: 'border-[#e04040] shadow-[0_0_12px_rgba(255,90,80,0.75)]',
};
const ROOT_PILLS = ['tien-pham-dan', 'tay-tuy-dan'];
const chip = (on: boolean) =>
  `min-h-[36px] shrink-0 rounded-lg border px-3 text-xs font-semibold transition ${
    on ? 'border-[#F3EEE3] bg-[#F3EEE3] text-[#14161F]' : 'border-[#F3EEE3]/10 bg-[#14161F] text-[#F3EEE3]/65'
  }`;

const gearRank = (i?: InventoryItem) =>
  i?.meta?.qiClass && i.meta.qiGrade ? QI_CLASSES.indexOf(i.meta.qiClass) * 4 + QI_GRADES.indexOf(i.meta.qiGrade) : -1;

type Selected = {kind: 'pill'; pillId: string} | {kind: 'item'; itemId: string} | null;

export function TuiDoPanel({onUseRootPill}: {onUseRootPill: (kind: 'tien-pham-dan' | 'tay-tuy-dan') => void}) {
  const snapshot = useAppStore((s) => s.snapshot);
  const toggleEquip = useAppStore((s) => s.toggleEquipItemMock);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const showToast = useAppStore((s) => s.showToast);
  const decompose = useAppStore((s) => s.decomposeGear);
  const toggleLock = useAppStore((s) => s.toggleGearLock);
  const [section, setSection] = useState<Section>('all');
  const [selected, setSelected] = useState<Selected>(null);
  const [slotFilter, setSlotFilter] = useState<GearSlot | 'all'>('all');
  const [tierFilter, setTierFilter] = useState<QiClass | 'all'>('all');
  const [batch, setBatch] = useState(false);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  // Bấm đúp tự đếm như SIU: click đầu chờ 220ms mới mở chi tiết; click thứ 2 cùng món trong lúc chờ = dùng ngay.
  const tapRef = useRef<{id: string; timer: ReturnType<typeof setTimeout>} | null>(null);

  if (!snapshot) return null;
  const inventory = snapshot.inventory.filter((i) => i.itemType !== 'pet');
  const ofType = (t: InventoryType) => inventory.filter((i) => i.itemType === t);
  const equippedInSlot = (slot?: GearSlot) => inventory.find((g) => g.itemType === 'gear' && g.equipped && g.meta?.slot === slot);

  const pillGroups = Object.values(
    ofType('pill').reduce<Record<string, {pillId: string; inv: InventoryItem; count: number}>>((acc, inv) => {
      const id = inv.meta?.pillId ?? inv.itemId;
      acc[id] = acc[id] ? {...acc[id], count: acc[id].count + 1} : {pillId: id, inv, count: 1};
      return acc;
    }, {}),
  );
  const allLoose = ofType('gear').filter((g) => !g.equipped);
  const looseGear = allLoose
    .filter((g) => (slotFilter === 'all' || g.meta?.slot === slotFilter) && (tierFilter === 'all' || g.meta?.qiClass === tierFilter))
    .sort((a, b) => gearRank(b) - gearRank(a));

  const tap = (id: string, single: () => void, double: () => void) => {
    if (tapRef.current?.id === id) {
      clearTimeout(tapRef.current.timer);
      tapRef.current = null;
      double();
      return;
    }
    if (tapRef.current) clearTimeout(tapRef.current.timer);
    tapRef.current = {id, timer: setTimeout(() => ((tapRef.current = null), single()), 220)};
  };

  const usePill = (pillId: string) => {
    setSelected(null);
    if (ROOT_PILLS.includes(pillId)) return onUseRootPill(pillId as 'tien-pham-dan' | 'tay-tuy-dan');
    showToast('Đan đột phá và Hộ Mạch Đan được uống khi Độ Kiếp ở tab Cảnh giới');
    setActiveTab('canh-gioi');
  };
  const useItem = async (inv: InventoryItem) => {
    setSelected(null);
    await toggleEquip(inv.itemId);
  };

  const countBadge = (n: number) => (
    <span className="absolute -right-1.5 -bottom-1.5 rounded-lg border border-[#F3EEE3]/25 bg-[#14161F] px-1.5 py-0.5 font-mono text-[11px] font-bold text-cyan-300">
      x{n}
    </span>
  );
  const usingBadge = (
    <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#3FA38A] text-[#14161F]">
      <Check className="h-3 w-3" />
    </span>
  );
  const grid = 'grid grid-cols-4 gap-3';
  const show = (s: Exclude<Section, 'all'>) => section === 'all' || section === s;

  const simpleSection = (t: 'phap-tuong' | 'background' | 'outfit' | 'frame' | 'souvenir') => {
    const list = ofType(t);
    if (!list.length || !show(t)) return null;
    return (
      <div key={t}>
        <h4 className="mb-3 text-sm font-bold text-[#F3EEE3]">{TITLE[t]}</h4>
        <div className={grid}>
          {list.map((inv) => {
            const img = inventoryImage(inv);
            return (
              <button
                key={inv.itemId}
                title="Bấm để xem chi tiết — bấm đúp để dùng / gỡ"
                onClick={() => tap(inv.itemId, () => setSelected({kind: 'item', itemId: inv.itemId}), () => void useItem(inv))}
                className={`relative aspect-square overflow-hidden rounded-2xl border bg-[#14161F] transition active:scale-[0.97] ${
                  inv.equipped ? 'border-[#3FA38A]' : 'border-[#F3EEE3]/10'
                }`}
              >
                {img ? (
                  <img src={img} alt="" className={`h-full w-full ${t === 'background' ? 'object-cover' : t === 'phap-tuong' ? 'bg-black object-cover' : 'object-contain p-1.5'}`} />
                ) : (
                  <span className="p-1 text-[11px] text-[#F3EEE3]/70">{inventoryName(inv)}</span>
                )}
                {inv.equipped && usingBadge}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const empty = inventory.length === 0;
  const sel = selected?.kind === 'item' ? inventory.find((i) => i.itemId === selected.itemId) : undefined;
  const selPill = selected?.kind === 'pill' ? pillGroups.find((g) => g.pillId === selected.pillId) : undefined;

  const statLines = (g: InventoryItem, other?: InventoryItem) => {
    const s = statsOfGear(g);
    const o = other ? statsOfGear(other) : null;
    return (
      <div className="space-y-1 rounded-xl border border-[#F3EEE3]/10 bg-[#14161F] p-2.5 text-[11px]">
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
    );
  };

  const gearCard = (g: InventoryItem, other?: InventoryItem) => {
    const m = g.meta!;
    const st = m.qiClass && m.qiGrade ? rootNameStyle(m.qiClass, m.qiGrade) : null;
    return (
      <div className="space-y-2 text-center">
        <div className={`mx-auto h-24 w-24 overflow-hidden rounded-2xl border-2 bg-[#14161F] p-1.5 ${TIER_RING[m.qiClass ?? 'hoang']}`}>
          <img src={inventoryImage(g)} alt="" className="h-full w-full object-contain" />
        </div>
        <div className={`text-sm font-bold ${st?.className ?? ''}`} style={st?.style as CSSProperties | undefined}>
          {inventoryName(g)}
        </div>
        <div className="text-[11px] text-[#F3EEE3]/55">
          {GEAR_SLOTS.find((s) => s.key === m.slot)?.name} · {m.qiClass && classInfo(m.qiClass).name} {m.qiGrade && gradeInfo(m.qiGrade).name}
        </div>
        {statLines(g, other)}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
        {SECTIONS.map((s) => (
          <button key={s.id} onClick={() => setSection(s.id)} className={chip(section === s.id)}>
            {s.label}
          </button>
        ))}
      </div>
      <p className="text-[11.5px] text-[#F3EEE3]/60">Bấm 1 lần để xem chi tiết · bấm đúp để dùng ngay.</p>

      {empty && <p className="text-xs text-[#F3EEE3]/60">Túi đồ trống — đổi bảo vật ở Tàng Bảo Các bằng Điểm cống hiến.</p>}

      {show('pill') && pillGroups.length > 0 && (
        <div>
          <h4 className="mb-3 text-sm font-bold text-[#F3EEE3]">Đan Dược</h4>
          <div className={grid}>
            {pillGroups.map((g) => (
              <button
                key={g.pillId}
                title="Bấm để xem chi tiết — bấm đúp để dùng ngay"
                onClick={() => tap(g.pillId, () => setSelected({kind: 'pill', pillId: g.pillId}), () => usePill(g.pillId))}
                className="relative aspect-square rounded-2xl border border-[#F3EEE3]/10 bg-gradient-to-b from-[#1B1E2A] to-[#14161F] p-1.5 transition active:scale-[0.97] hover:border-amber-400/50"
              >
                <img src={ITEM_META[g.pillId]?.image ?? inventoryImage(g.inv)} alt="" className="h-full w-full object-contain" />
                {countBadge(g.count)}
              </button>
            ))}
          </div>
        </div>
      )}

      {show('gear') && allLoose.length > 0 && (
        <div className={section === 'all' ? 'border-t border-[#F3EEE3]/10 pt-4' : ''}>
          <div className="mb-3 flex items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-[#F3EEE3]">Trang Bị Chưa Mặc</h4>
            {!batch ? (
              <button
                onClick={() => setBatch(true)}
                className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[11px] font-bold text-rose-300"
              >
                Phân Rã Hàng Loạt
              </button>
            ) : (
              <button
                onClick={() => (setBatch(false), setPicked(new Set()))}
                className="rounded-lg border border-[#F3EEE3]/10 bg-[#14161F] px-2.5 py-1 text-[11px] font-bold text-[#F3EEE3]/70"
              >
                Huỷ
              </button>
            )}
          </div>
          <div className="no-scrollbar mb-2 flex items-center gap-1.5 overflow-x-auto">
            <span className="shrink-0 text-[11px] font-semibold text-[#F3EEE3]/60">Loại:</span>
            <button className={chip(slotFilter === 'all')} onClick={() => setSlotFilter('all')}>
              Tất Cả
            </button>
            {GEAR_SLOTS.map((s) => (
              <button key={s.key} className={chip(slotFilter === s.key)} onClick={() => setSlotFilter(s.key)}>
                {s.name}
              </button>
            ))}
          </div>
          <div className="no-scrollbar mb-3 flex items-center gap-1.5 overflow-x-auto">
            <span className="shrink-0 text-[11px] font-semibold text-[#F3EEE3]/60">Bậc:</span>
            <button className={chip(tierFilter === 'all')} onClick={() => setTierFilter('all')}>
              Tất Cả
            </button>
            {QI_CLASSES.map((q) => (
              <button key={q} className={chip(tierFilter === q)} onClick={() => setTierFilter(q)}>
                {classInfo(q).name}
              </button>
            ))}
          </div>

          {batch && (
            <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-[#F3EEE3]/10 bg-[#14161F] p-2.5 text-xs">
              <span className="text-[#F3EEE3]/70">
                Đã chọn <b className="text-[#F3EEE3]">{picked.size}</b> ·{' '}
                <button
                  className="font-semibold text-cyan-300 underline underline-offset-2"
                  onClick={() => setPicked(new Set(looseGear.filter((g) => !g.meta?.locked).map((g) => g.itemId)))}
                >
                  Chọn tất cả
                </button>
              </span>
              <button
                disabled={!picked.size}
                onClick={async () => {
                  const r = balance.gearDecompose;
                  const lo = [...picked].reduce((s, id) => s + r[(inventory.find((i) => i.itemId === id)?.meta?.qiClass ?? 'hoang') as QiClass].min, 0);
                  const hi = [...picked].reduce((s, id) => s + r[(inventory.find((i) => i.itemId === id)?.meta?.qiClass ?? 'hoang') as QiClass].max, 0);
                  if (!window.confirm(`Phân rã ${picked.size} trang bị sẽ mất vĩnh viễn, đổi lại ${lo}–${hi} CH. Tiếp tục?`)) return;
                  if (await decompose([...picked])) {
                    setPicked(new Set());
                    setBatch(false);
                  }
                }}
                className="shrink-0 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-[11px] font-bold text-rose-300 disabled:opacity-40"
              >
                Phân Rã ({picked.size})
              </button>
            </div>
          )}

          {looseGear.length === 0 ? (
            <p className="py-4 text-center text-xs text-[#F3EEE3]/60 italic">Không có trang bị nào khớp bộ lọc.</p>
          ) : (
            <div className={grid}>
              {looseGear.map((g) => {
                const worn = equippedInSlot(g.meta?.slot);
                const cmp = !worn ? 'up' : gearRank(g) > gearRank(worn) ? 'up' : gearRank(g) < gearRank(worn) ? 'down' : null;
                const on = picked.has(g.itemId);
                return (
                  <div key={g.itemId} className="relative aspect-square">
                    <button
                      title="Bấm để xem chi tiết — bấm đúp để mặc ngay"
                      onClick={() => {
                        if (batch) {
                          if (g.meta?.locked) return showToast('Trang bị đã khóa — không chọn để phân rã được');
                          const n = new Set(picked);
                          if (n.has(g.itemId)) n.delete(g.itemId);
                          else n.add(g.itemId);
                          return setPicked(n);
                        }
                        tap(g.itemId, () => setSelected({kind: 'item', itemId: g.itemId}), () => void useItem(g));
                      }}
                      className={`absolute inset-0 overflow-hidden rounded-2xl border-2 bg-[#14161F] p-1 transition active:scale-[0.97] ${
                        TIER_RING[g.meta?.qiClass ?? 'hoang']
                      } ${on ? 'scale-95 ring-2 ring-rose-400 ring-offset-2 ring-offset-[#1B1E2A]' : ''}`}
                    >
                      <img src={inventoryImage(g)} alt={inventoryName(g)} className="h-full w-full object-contain" />
                      {cmp && (
                        <span
                          className={`absolute right-0.5 bottom-0.5 flex h-4 w-4 items-center justify-center rounded-full ${
                            cmp === 'up' ? 'bg-emerald-500' : 'bg-rose-500'
                          } text-white`}
                        >
                          {cmp === 'up' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
                        </span>
                      )}
                      {on && (
                        <span className="absolute inset-0 flex items-center justify-center bg-rose-500/25">
                          <Check className="h-6 w-6 text-white" />
                        </span>
                      )}
                    </button>
                    <button
                      onClick={() => void toggleLock(g.itemId)}
                      title={g.meta?.locked ? 'Mở khóa' : 'Khóa (chống phân rã nhầm)'}
                      className={`absolute top-1 left-1 z-10 rounded-full border p-0.5 ${
                        g.meta?.locked ? 'border-amber-300 bg-amber-500/90 text-black' : 'border-white/10 bg-black/50 text-white/45'
                      }`}
                    >
                      {g.meta?.locked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* D-45: Pháp bảo (pháp tướng cũ đã thành Nguyên Thần — xem Hồ sơ → ô Nguyên Thần) */}
      {show('phap-bao') && snapshot && ownedPhapBao(snapshot).length > 0 && (
        <div className={section === 'all' ? 'border-t border-[#F3EEE3]/10 pt-4' : ''}>
          <h4 className="mb-2 text-sm font-semibold text-[#F3EEE3]">Pháp Bảo</h4>
          <PhapBaoList compact />
        </div>
      )}

      {(['background', 'outfit', 'frame', 'souvenir'] as const).map(simpleSection)}

      {/* Chi tiết món đang chọn */}
      {(selPill || sel) && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md" onClick={() => setSelected(null)}>
          <div
            className="relative max-h-[85dvh] w-full max-w-sm overflow-y-auto rounded-3xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button onClick={() => setSelected(null)} className="absolute top-3 right-3 text-[#F3EEE3]/60">
              <X className="h-4 w-4" />
            </button>

            {selPill && (
              <div className="space-y-3 text-center">
                <div className="mx-auto h-28 w-28 overflow-hidden rounded-2xl border border-[#F3EEE3]/10 bg-[#14161F] p-2">
                  <img src={ITEM_META[selPill.pillId]?.image} alt="" className="h-full w-full object-contain" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#F3EEE3]">{inventoryName(selPill.inv)}</div>
                  <div className="text-xs font-bold text-cyan-400">{ITEM_META[selPill.pillId]?.chinese}</div>
                  <div className="mt-0.5 font-mono text-xs text-cyan-300">Số lượng: x{selPill.count}</div>
                </div>
                <p className="text-xs leading-relaxed text-[#F3EEE3]/70">{ITEM_META[selPill.pillId]?.description}</p>
                <button
                  onClick={() => usePill(selPill.pillId)}
                  className="w-full rounded-xl bg-[#F3EEE3] py-2 text-xs font-bold text-[#14161F]"
                >
                  {ROOT_PILLS.includes(selPill.pillId) ? 'Sử Dụng' : 'Tới Độ Kiếp (tab Cảnh giới)'}
                </button>
              </div>
            )}

            {sel && sel.itemType === 'gear' && (
              <div className="space-y-4">
                <div>
                  <div className="mb-2 text-center text-[11px] font-bold tracking-wide text-cyan-300/80 uppercase">Trong Túi Đồ</div>
                  {gearCard(sel, equippedInSlot(sel.meta?.slot))}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => void useItem(sel)} className="flex-1 rounded-xl bg-[#F3EEE3] py-2 text-xs font-bold text-[#14161F]">
                    Trang Bị
                  </button>
                  <button
                    onClick={() => void toggleLock(sel.itemId)}
                    className={`rounded-xl border p-2 ${sel.meta?.locked ? 'border-amber-500/40 bg-amber-500/15 text-amber-300' : 'border-[#F3EEE3]/10 text-[#F3EEE3]/70'}`}
                    title={sel.meta?.locked ? 'Mở khóa' : 'Khóa'}
                  >
                    {sel.meta?.locked ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
                  </button>
                  <button
                    disabled={Boolean(sel.meta?.locked)}
                    onClick={async () => {
                      const r = balance.gearDecompose[(sel.meta?.qiClass ?? 'hoang') as QiClass];
                      if (!window.confirm(`Phân rã "${inventoryName(sel)}" sẽ mất vĩnh viễn, đổi lại ${r.min}–${r.max} CH. Tiếp tục?`)) return;
                      if (await decompose([sel.itemId])) setSelected(null);
                    }}
                    className="flex-1 rounded-xl border border-rose-500/30 bg-rose-500/10 py-2 text-xs font-bold text-rose-300 disabled:opacity-40"
                  >
                    Phân Rã
                  </button>
                </div>
                <div className="border-t border-[#F3EEE3]/10 pt-3">
                  <div className="mb-2 text-center text-[11px] font-bold tracking-wide text-emerald-300/80 uppercase">
                    Đang Mặc ({GEAR_SLOTS.find((s) => s.key === sel.meta?.slot)?.name})
                  </div>
                  {equippedInSlot(sel.meta?.slot) ? (
                    gearCard(equippedInSlot(sel.meta?.slot)!, sel)
                  ) : (
                    <p className="py-4 text-center text-xs text-[#F3EEE3]/60 italic">Trống — vị trí này chưa mặc món nào.</p>
                  )}
                </div>
              </div>
            )}

            {sel && sel.itemType !== 'gear' && (
              <div className="space-y-3 text-center">
                <div
                  className={`mx-auto overflow-hidden rounded-2xl border border-[#F3EEE3]/10 bg-[#14161F] ${sel.itemType === 'background' ? 'aspect-video w-full' : 'h-32 w-32 p-2'}`}
                >
                  {inventoryImage(sel) && (
                    <img src={inventoryImage(sel)} alt="" className={`h-full w-full ${sel.itemType === 'background' ? 'object-cover' : 'object-contain'}`} />
                  )}
                </div>
                <div className="text-sm font-bold text-[#F3EEE3]">{inventoryName(sel)}</div>
                {ITEM_META[sel.itemId] && <p className="text-xs leading-relaxed text-[#F3EEE3]/70">{ITEM_META[sel.itemId].description}</p>}
                <button onClick={() => void useItem(sel)} className="w-full rounded-xl bg-[#F3EEE3] py-2 text-xs font-bold text-[#14161F]">
                  {sel.equipped ? 'Gỡ Ra' : sel.itemType === 'souvenir' ? 'Bày Ra' : 'Sử Dụng'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
