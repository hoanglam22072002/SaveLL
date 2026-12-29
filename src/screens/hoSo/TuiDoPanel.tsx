import {ArrowDown, ArrowUp, Check, X} from 'lucide-react';
import {useRef, useState, type CSSProperties} from 'react';
import {balance} from '../../config/balance';
import {GEAR_SET_NAMES_ON, GEAR_SLOTS, ITEM_META, gearChinese, gearFrameClass, gearSetName, inventoryImage, inventoryName} from '../../config/baoCac';
import {STAT_KEYS, statsOfGear} from '../../config/chiSo';
import {classInfo, gradeInfo, QI_CLASSES, QI_GRADES, rootNameStyle, type QiClass} from '../../config/linhCan';
import type {GearSlot, InventoryItem, InventoryType} from '../../types';
import {useAppStore} from '../../store/useAppStore';
import {PhapBaoTile, statLine} from '../../components/PhapBao';
import {VeIcon} from '../../components/VeIcon';
import {PB_TIERS, pbTierInfo, phapBaoDef} from '../../config/phapBao';
import {ownedPhapBao} from '../../data/phapBao';

/**
 * D-27 — Túi Đồ theo CharacterView của SIU: chia loại, lưới ô ảnh có số lượng, bấm 1 lần xem chi tiết,
 * bấm đúp dùng ngay (đan → dùng, trang bị → mặc, nền/ngoại trang/khung/vật phẩm → dùng/gỡ).
 * Trang bị chưa mặc: lọc theo ô và Phẩm Cấp, so với món đang mặc (mũi tên mạnh/yếu), khóa, phân rã (hàng loạt) ra CH.
 * Linh Thú không nằm ở đây — xem tab Linh Thú.
 */
type Section = 'all' | 'pill' | 'gear' | 'phap-bao' | 'ngoai-hinh' | 'phap-tuong' | 'background' | 'outfit' | 'frame';
const SECTIONS: {id: Section; label: string}[] = [
  // D-74: bỏ mục "Tất Cả" (dồn mọi loại vào một trang rất loạn) — mở Túi đồ vào mục Trang Bị
  {id: 'gear', label: 'Trang Bị'},
  {id: 'phap-bao', label: 'Pháp Bảo'},
  {id: 'pill', label: 'Đan Dược'},
  {id: 'ngoai-hinh', label: 'Ngoại Hình'},
];
/** D-53: Ngoại Hình gồm các mục con Ngoại Trang, Khung Ảnh, Nền Động Phủ. */
const NGOAI_HINH_SUB: {id: 'all' | 'outfit' | 'frame' | 'background'; label: string}[] = [
  {id: 'outfit', label: 'Ngoại Trang'},
  {id: 'frame', label: 'Khung Ảnh'},
  {id: 'background', label: 'Nền'},
];
const TITLE: Record<Exclude<Section, 'all'>, string> = {
  pill: 'Đan Dược',
  gear: 'Trang Bị Chưa Mặc',
  'phap-bao': 'Pháp Bảo',
  'ngoai-hinh': 'Ngoại Hình',
  'phap-tuong': 'Pháp Tướng',
  background: 'Nền Động Phủ',
  outfit: 'Ngoại Trang',
  frame: 'Khung Ảnh Đại Diện',
};
const ROOT_PILLS = ['tien-pham-dan', 'tay-tuy-dan'];
const chip = (on: boolean) =>
  `min-h-[36px] shrink-0 rounded-lg border px-3 text-xs font-semibold transition ${
    on ? 'border-[#F3EEE3] bg-[#F3EEE3] text-[#14161F]' : 'border-[#F3EEE3]/10 bg-[#14161F] text-[#F3EEE3]/65'
  }`;

const gearRank = (i?: InventoryItem) =>
  i?.meta?.qiClass && i.meta.qiGrade ? QI_CLASSES.indexOf(i.meta.qiClass) * 4 + QI_GRADES.indexOf(i.meta.qiGrade) : -1;

/** D-70: xếp đồ phẩm cao lên trên. Đan dược, ngoại trang, khung, nền theo giá ở Tàng Bảo Các (món không bán, vd thưởng thành tựu, lên đầu). */
const GIA = new Map<string, number>(balance.shop.catalog.map((c) => [c.id, c.price]));
const giaOf = (id: string) => GIA.get(id) ?? Number.MAX_SAFE_INTEGER;
const pbRank = (p: {id: string; rolls: Record<string, number | undefined>}) =>
  PB_TIERS.findIndex((t) => t.key === phapBaoDef(p.id)?.tier) * 1000 + Object.values(p.rolls).reduce<number>((a, v) => a + (v ?? 0), 0);

type Selected = {kind: 'pill'; pillId: string} | {kind: 'item'; itemId: string} | {kind: 'pb'; itemId: string} | null;

export function TuiDoPanel({onUseRootPill}: {onUseRootPill: (kind: 'tien-pham-dan' | 'tay-tuy-dan') => void}) {
  const snapshot = useAppStore((s) => s.snapshot);
  const toggleEquip = useAppStore((s) => s.toggleEquipItemMock);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const showToast = useAppStore((s) => s.showToast);
  const decompose = useAppStore((s) => s.decomposeGear);
  const toggleLock = useAppStore((s) => s.toggleGearLock);
  const equipPhapBao = useAppStore((s) => s.equipPhapBao);
  const discardItems = useAppStore((s) => s.discardItems);
  // D-50: bỏ đi món nào cũng qua một bước xác nhận
  const [bo, setBo] = useState<{ids: string[]; label: string; gearIds?: string[]} | null>(null);
  // D-50: nhấn giữ 450ms để vào chế độ chọn nhiều
  const lp = useRef<{t: ReturnType<typeof setTimeout> | null; fired: boolean}>({t: null, fired: false});
  const [boBusy, setBoBusy] = useState(false);
  const [section, setSection] = useState<Section>('gear');
  const [nhSub, setNhSub] = useState<(typeof NGOAI_HINH_SUB)[number]['id']>('outfit');
  const [selected, setSelected] = useState<Selected>(null);
  const [slotFilter, setSlotFilter] = useState<GearSlot | 'all'>('all');
  const [tierFilter, setTierFilter] = useState<QiClass | 'all'>('all');
  const [batch, setBatch] = useState(false);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  // Bấm đúp tự đếm như SIU: click đầu chờ 220ms mới mở chi tiết; click thứ 2 cùng món trong lúc chờ = dùng ngay.
  const tapRef = useRef<{id: string; timer: ReturnType<typeof setTimeout>} | null>(null);

  if (!snapshot) return null;
  // D-52: vật phẩm lưu niệm đã bỏ — món cũ còn trong kho cũng không hiện
  const inventory = snapshot.inventory.filter((i) => i.itemType !== 'pet' && i.itemType !== 'souvenir');
  const ofType = (t: InventoryType) => inventory.filter((i) => i.itemType === t);
  const equippedInSlot = (slot?: GearSlot) => inventory.find((g) => g.itemType === 'gear' && g.equipped && g.meta?.slot === slot);

  const pillGroups0 = Object.values(
    ofType('pill').reduce<Record<string, {pillId: string; inv: InventoryItem; count: number}>>((acc, inv) => {
      const id = inv.meta?.pillId ?? inv.itemId;
      acc[id] = acc[id] ? {...acc[id], count: acc[id].count + 1} : {pillId: id, inv, count: 1};
      return acc;
    }, {}),
  );
  const pillGroups = [...pillGroups0].sort((a, b) => giaOf(b.pillId) - giaOf(a.pillId));
  const pillRows = (pillId: string) => ofType('pill').filter((i) => (i.meta?.pillId ?? i.itemId) === pillId).map((i) => i.itemId);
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

  /** D-50: chọn nhiều — nhấn giữ 1 món để vào chế độ tích, chạm để thêm / bớt. `block` = lý do không chọn được. */
  const togglePick = (ids: string[], block?: string) => {
    if (block) return showToast(block);
    setPicked((prev) => {
      const n = new Set(prev);
      const on = ids.every((id) => n.has(id));
      for (const id of ids) {
        if (on) n.delete(id);
        else n.add(id);
      }
      return n;
    });
  };
  const press = (ids: string[], block?: string) => ({
    onPointerDown: () => {
      lp.current.fired = false;
      if (lp.current.t) clearTimeout(lp.current.t);
      lp.current.t = setTimeout(() => {
        lp.current.fired = true;
        if (block) return showToast(block);
        setBatch(true);
        setSelected(null);
        setPicked((prev) => new Set([...prev, ...ids]));
        navigator.vibrate?.(15);
      }, 450);
    },
    onPointerUp: () => lp.current.t && clearTimeout(lp.current.t),
    onPointerLeave: () => lp.current.t && clearTimeout(lp.current.t),
    onPointerCancel: () => lp.current.t && clearTimeout(lp.current.t),
    onContextMenu: (e: {preventDefault: () => void}) => e.preventDefault(),
  });
  /** Trả true nếu cú chạm đã được xử lý (vừa nhấn giữ, hoặc đang chế độ chọn). */
  const pickClick = (ids: string[], block?: string) => {
    if (lp.current.fired) {
      lp.current.fired = false;
      return true;
    }
    if (batch) {
      togglePick(ids, block);
      return true;
    }
    return false;
  };
  const pickMark = (on: boolean) =>
    on ? (
      <span className="absolute inset-0 flex items-center justify-center rounded-2xl bg-rose-500/30 ring-2 ring-rose-400">
        <Check className="h-6 w-6 text-white" />
      </span>
    ) : null;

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
  const show = (s: Exclude<Section, 'all'>) =>
    section === 'all' || section === s || (section === 'ngoai-hinh' && (s === 'outfit' || s === 'frame' || s === 'background') && (nhSub === 'all' || nhSub === s));

  const simpleSection = (t: 'phap-tuong' | 'background' | 'outfit' | 'frame') => {
    // D-70: món đang dùng trước, rồi phẩm cao (giá cao) trước
    const list = ofType(t).sort((a, b) => Number(b.equipped) - Number(a.equipped) || giaOf(b.itemId) - giaOf(a.itemId));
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
                title="Bấm để xem chi tiết — bấm đúp để dùng / gỡ — nhấn giữ để chọn nhiều"
                {...press([inv.itemId], inv.equipped ? 'Món đang dùng — gỡ ra trước khi bỏ' : undefined)}
                onClick={() =>
                  pickClick([inv.itemId], inv.equipped ? 'Món đang dùng — gỡ ra trước khi bỏ' : undefined) ||
                  tap(inv.itemId, () => setSelected({kind: 'item', itemId: inv.itemId}), () => void useItem(inv))
                }
                className={`relative aspect-square select-none overflow-hidden rounded-2xl border bg-[#14161F] transition active:scale-[0.97] ${
                  inv.equipped ? 'border-[#3FA38A]' : 'border-[#F3EEE3]/10'
                }`}
              >
                {img ? (
                  <img src={img} alt="" className={`h-full w-full ${t === 'background' ? 'object-cover' : t === 'phap-tuong' ? 'bg-black object-cover' : 'object-contain p-1.5'}`} />
                ) : (
                  <span className="p-1 text-[11px] text-[#F3EEE3]/70">{inventoryName(inv)}</span>
                )}
                {inv.equipped && usingBadge}
                {pickMark(picked.has(inv.itemId))}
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
  const pbList = ownedPhapBao(snapshot);
  const selPb = selected?.kind === 'pb' ? pbList.find((p) => p.itemId === selected.itemId) : undefined;
  const selPbDef = selPb ? phapBaoDef(selPb.id) : undefined;
  const pbBlock = (p: (typeof pbList)[number]) => (p.equipped ? 'Pháp bảo đang đeo — gỡ ra trước khi bỏ' : p.source === 'achievement' ? 'Pháp bảo thành tựu không bỏ được' : undefined);
  // Thanh chọn nhiều: trang bị chọn thì phân rã (nhận CH), món khác thì bỏ (không hoàn CH).
  const gearSet = new Set(ofType('gear').map((g) => g.itemId));
  const pickedIds = [...picked];
  const pickedGear = pickedIds.filter((id) => gearSet.has(id));
  const pickedOther = pickedIds.filter((id) => !gearSet.has(id));
  const visibleSelectable = [
    ...(show('pill') ? ofType('pill').map((i) => i.itemId) : []),
    ...(show('gear') ? looseGear.filter((g) => !g.meta?.locked).map((g) => g.itemId) : []),
    ...(show('phap-bao') ? pbList.filter((p) => !pbBlock(p)).map((p) => p.itemId) : []),
    ...(['background', 'outfit', 'frame'] as const).flatMap((t) => (show(t) ? ofType(t).filter((i) => !i.equipped).map((i) => i.itemId) : [])),
  ];
  // D-50: bỏ nhanh theo bậc — mỗi bậc một nút, chạm là chọn / bỏ chọn hết món bậc đó (trong mục đang xem).
  const GEAR_TIER_COLOR: Record<string, string> = {hoang: '#4a7ac8', huyen: '#3ac878', dia: '#a878e8', thien: '#ff9040', than: '#e04040'};
  const tierGroups = [
    ...(show('gear')
      ? [{
          nhom: 'Trang bị',
          chips: QI_CLASSES.map((q) => ({key: `g-${q}`, label: classInfo(q).name.replace(/ Cấp$/i, ''), color: GEAR_TIER_COLOR[q], ids: looseGear.filter((g) => !g.meta?.locked && g.meta?.qiClass === q).map((g) => g.itemId)})).filter((c) => c.ids.length),
        }]
      : []),
    ...(show('phap-bao')
      ? [{
          nhom: 'Pháp bảo',
          chips: PB_TIERS.map((t) => ({key: `p-${t.key}`, label: t.name, color: t.color, ids: pbList.filter((p2) => !pbBlock(p2) && phapBaoDef(p2.id)?.tier === t.key).map((p2) => p2.itemId)})).filter((c) => c.ids.length),
        }]
      : []),
  ].filter((g) => g.chips.length);
  const decompRange = () => {
    const r = balance.gearDecompose;
    const cls = (id: string) => (inventory.find((i) => i.itemId === id)?.meta?.qiClass ?? 'hoang') as QiClass;
    return [pickedGear.reduce((s2, id) => s2 + r[cls(id)].min, 0), pickedGear.reduce((s2, id) => s2 + r[cls(id)].max, 0)];
  };
  const boButton = (ids: string[], label: string, disabled = false, text = 'Bỏ đi') => (
    <button
      type="button"
      disabled={disabled}
      onClick={() => setBo({ids, label})}
      className="flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 text-xs font-bold text-rose-300 disabled:opacity-40"
    >
      <VeIcon name="bo-do" className="h-[18px] w-[18px]" /> {text}
    </button>
  );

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
        <div className={`relative mx-auto h-24 w-24 overflow-hidden rounded-2xl border-2 bg-[#14161F] p-1.5 ${gearFrameClass(m.qiClass, m.qiGrade)}`}>
          <img src={inventoryImage(g)} alt="" className="h-full w-full object-contain" />
        </div>
        <div className={`text-sm font-bold ${st?.className ?? ''}`} style={st?.style as CSSProperties | undefined}>
          {inventoryName(g)}
        </div>
        {GEAR_SET_NAMES_ON && m.slot && m.qiClass && m.qiGrade && (
          <div className="text-[11px] text-[#F3EEE3]/70">
            Bộ {gearSetName(m.qiClass, m.qiGrade)} <span className="text-[#F3EEE3]/45">{gearChinese(m.slot, m.qiClass, m.qiGrade)}</span>
          </div>
        )}
        <div className="text-[11px] text-[#F3EEE3]/55">
          {GEAR_SLOTS.find((s) => s.key === m.slot)?.name} · {m.qiClass && classInfo(m.qiClass).name} {m.qiGrade && gradeInfo(m.qiGrade).name}
        </div>
        {statLines(g, other)}
      </div>
    );
  };

  return (
    <div className={`tui-nhan space-y-5 ${batch ? 'pb-32' : ''}`}>
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
        {SECTIONS.map((s) => (
          <button key={s.id} onClick={() => (setSection(s.id), setNhSub('outfit'))} className={chip(section === s.id)}>
            {s.label}
          </button>
        ))}
      </div>
      {section === 'ngoai-hinh' && (
        <div className="-mt-2 flex gap-1.5">
          {NGOAI_HINH_SUB.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={nhSub === t.id}
              onClick={() => setNhSub(t.id)}
              className={`min-h-[34px] flex-1 rounded-lg border px-1 text-[11px] font-semibold ${nhSub === t.id ? 'border-amber-300/60 bg-amber-300/15 text-amber-100' : 'border-[#F3EEE3]/10 text-[#F3EEE3]/65'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11.5px] text-[#F3EEE3]/60">Chạm: xem · chạm đúp: dùng · giữ: chọn nhiều</p>
        {!batch && !empty && (
          <button type="button" onClick={() => (setBatch(true), setSelected(null))} className="flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 text-[11px] font-bold text-rose-300">
            <VeIcon name="bo-do" className="h-[18px] w-[18px]" /> Bỏ nhanh
          </button>
        )}
      </div>

      {empty && <p className="text-xs text-[#F3EEE3]/60">Túi đồ trống — đổi bảo vật ở Tàng Bảo Các bằng Điểm cống hiến.</p>}
      {/* D-74: mục đang xem chưa có món nào thì báo rõ (đã bỏ mục "Tất Cả") */}
      {!empty &&
        ((section === 'gear' && allLoose.length === 0) ||
          (section === 'phap-bao' && pbList.length === 0) ||
          (section === 'pill' && pillGroups.length === 0) ||
          (section === 'ngoai-hinh' && ofType(nhSub === 'all' ? 'outfit' : nhSub).length === 0)) && (
          <p className="rounded-xl border border-dashed border-[#F3EEE3]/15 px-3 py-6 text-center text-xs text-[#F3EEE3]/60">
            {section === 'gear' ? 'Chưa có trang bị nào chưa mặc — mở bảo hộp ở Tàng Bảo Các.' : 'Mục này chưa có món nào — đổi ở Tàng Bảo Các bằng Điểm cống hiến.'}
          </p>
        )}

      {show('pill') && pillGroups.length > 0 && (
        <div>
          <h4 className="mb-3 text-sm font-bold text-[#F3EEE3]">Đan Dược</h4>
          <div className={grid}>
            {pillGroups.map((g) => (
              <button
                key={g.pillId}
                title="Bấm để xem chi tiết — bấm đúp để dùng ngay — nhấn giữ để chọn nhiều"
                {...press(pillRows(g.pillId))}
                onClick={() => pickClick(pillRows(g.pillId)) || tap(g.pillId, () => setSelected({kind: 'pill', pillId: g.pillId}), () => usePill(g.pillId))}
                className="relative aspect-square select-none rounded-2xl border border-[#F3EEE3]/10 bg-gradient-to-b from-[#1B1E2A] to-[#14161F] p-1.5 transition active:scale-[0.97] hover:border-amber-400/50"
              >
                <img src={ITEM_META[g.pillId]?.image ?? inventoryImage(g.inv)} alt="" draggable={false} className="h-full w-full object-contain" />
                {countBadge(g.count)}
                {pickMark(pillRows(g.pillId).every((id) => picked.has(id)))}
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
                Chọn nhiều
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
                      title="Bấm để xem chi tiết — bấm đúp để mặc ngay — nhấn giữ để chọn nhiều"
                      {...press([g.itemId], g.meta?.locked ? 'Trang bị đã khóa — mở khóa trước' : undefined)}
                      onClick={() =>
                        pickClick([g.itemId], g.meta?.locked ? 'Trang bị đã khóa — mở khóa trước' : undefined) ||
                        tap(g.itemId, () => setSelected({kind: 'item', itemId: g.itemId}), () => void useItem(g))
                      }
                      className={`absolute inset-0 select-none overflow-hidden rounded-2xl border-2 bg-[#14161F] p-1 transition active:scale-[0.97] ${gearFrameClass(
                        g.meta?.qiClass,
                        g.meta?.qiGrade,
                      )} ${on ? 'scale-95 ring-2 ring-rose-400 ring-offset-2 ring-offset-[#1B1E2A]' : ''}`}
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
                      {g.meta?.locked ? <VeIcon name="khoa" className="h-4 w-4" /> : <VeIcon name="mo-khoa" className="h-4 w-4" />}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* D-45: Pháp bảo (pháp tướng cũ đã thành Nguyên Thần — xem Hồ sơ → ô Nguyên Thần) */}
      {show('phap-bao') && pbList.length > 0 && (
        <div className={section === 'all' ? 'border-t border-[#F3EEE3]/10 pt-4' : ''}>
          <h4 className="mb-3 text-sm font-bold text-[#F3EEE3]">Pháp Bảo</h4>
          {/* D-50: ô icon như các món khác — bấm xem chi tiết, bấm đúp đeo / gỡ */}
          <div className={grid}>
            {[...pbList]
              .sort((a, b) => pbRank(b) - pbRank(a) || Number(b.equipped) - Number(a.equipped))
              .map((p) => (
                <button
                  key={p.itemId}
                  type="button"
                  title="Bấm để xem chi tiết — bấm đúp để đeo / gỡ — nhấn giữ để chọn nhiều"
                  {...press([p.itemId], pbBlock(p))}
                  onClick={() => pickClick([p.itemId], pbBlock(p)) || tap(p.itemId, () => setSelected({kind: 'pb', itemId: p.itemId}), () => void equipPhapBao(p.equipped ? null : p.itemId))}
                  className="relative flex aspect-square select-none items-center justify-center transition active:scale-[0.97]"
                >
                  <PhapBaoTile id={p.id} size={68} />
                  {p.equipped && usingBadge}
                  {pickMark(picked.has(p.itemId))}
                </button>
              ))}
          </div>
        </div>
      )}

      {(['background', 'outfit', 'frame'] as const).map(simpleSection)}

      {/* Chi tiết món đang chọn */}
      {(selPill || sel || selPb) && (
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
                <div className="flex gap-2">
                  {boButton([selPill.inv.itemId], `1 ${inventoryName(selPill.inv)}`, false, 'Bỏ 1')}
                  {selPill.count > 1 &&
                    boButton(
                      ofType('pill').filter((i) => (i.meta?.pillId ?? i.itemId) === selPill.pillId).map((i) => i.itemId),
                      `${selPill.count} ${inventoryName(selPill.inv)}`,
                      false,
                      `Bỏ hết (x${selPill.count})`,
                    )}
                </div>
              </div>
            )}

            {selPb && selPbDef && (
              <div className="space-y-3 text-center">
                <div className="flex justify-center">
                  <PhapBaoTile id={selPb.id} size={112} />
                </div>
                <div>
                  <div className="text-sm font-bold" style={{color: pbTierInfo(selPbDef.tier).color}}>
                    {selPbDef.name}
                  </div>
                  <div className="text-xs font-bold text-amber-300/80">{selPbDef.chinese}</div>
                  <div className="mt-0.5 text-[11px] text-[#F3EEE3]/60">
                    Bậc {pbTierInfo(selPbDef.tier).name}
                    {selPb.source === 'achievement' ? ' · từ thành tựu' : ''}
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-[#F3EEE3]/70">{selPbDef.lore}</p>
                <p className="rounded-xl border border-[#F3EEE3]/10 bg-[#14161F] p-2.5 text-[11.5px] font-semibold text-[#bff0e2]">{statLine(selPb.rolls) || 'Chưa có chỉ số'}</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      void equipPhapBao(selPb.equipped ? null : selPb.itemId);
                      setSelected(null);
                    }}
                    className="min-h-[40px] flex-1 rounded-xl bg-[#F3EEE3] text-xs font-bold text-[#14161F]"
                  >
                    {selPb.equipped ? 'Gỡ ra' : 'Đeo'}
                  </button>
                  {boButton([selPb.itemId], selPbDef.name, selPb.equipped || selPb.source === 'achievement')}
                </div>
                {selPb.source === 'achievement' ? (
                  <p className="text-[11px] text-[#F3EEE3]/55">Pháp bảo thành tựu không bỏ được.</p>
                ) : (
                  selPb.equipped && <p className="text-[11px] text-[#F3EEE3]/55">Đang đeo — gỡ ra trước nếu muốn bỏ.</p>
                )}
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
                    {sel.meta?.locked ? <VeIcon name="khoa" className="h-5 w-5" /> : <VeIcon name="mo-khoa" className="h-5 w-5" />}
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
                <div className="flex gap-2">
                  <button onClick={() => void useItem(sel)} className="min-h-[40px] flex-1 rounded-xl bg-[#F3EEE3] text-xs font-bold text-[#14161F]">
                    {sel.equipped ? 'Gỡ Ra' : 'Sử Dụng'}
                  </button>
                  {boButton([sel.itemId], inventoryName(sel), sel.equipped)}
                </div>
                {sel.equipped && <p className="text-[11px] text-[#F3EEE3]/55">Đang dùng — gỡ ra trước nếu muốn bỏ.</p>}
              </div>
            )}
          </div>
        </div>
      )}

      {batch && (
        <div className="fixed inset-x-0 bottom-[76px] z-[45] mx-auto w-full max-w-[480px] px-3">
          <div className="space-y-2 rounded-2xl border border-rose-500/30 bg-[#1B1E2A]/95 p-3 shadow-2xl backdrop-blur-md">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#F3EEE3]/75">
                Đã chọn <b className="text-[#F3EEE3]">{picked.size}</b>
                {pickedGear.length > 0 && ` · ${pickedGear.length} trang bị phân rã`}
              </span>
              <span className="flex gap-3">
                <button type="button" onClick={() => setPicked(new Set(visibleSelectable))} className="min-h-[32px] font-semibold text-cyan-300">
                  Chọn hết
                </button>
                <button type="button" onClick={() => (setBatch(false), setPicked(new Set()))} className="min-h-[32px] font-semibold text-[#F3EEE3]/70">
                  Hủy
                </button>
              </span>
            </div>
            {tierGroups.map((g) => (
              <div key={g.nhom} className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
                <span className="shrink-0 text-[11px] font-semibold text-[#F3EEE3]/55">{g.nhom}:</span>
                {g.chips.map((c) => {
                  const on = c.ids.every((id) => picked.has(id));
                  return (
                    <button
                      key={c.key}
                      type="button"
                      aria-pressed={on}
                      onClick={() => togglePick(c.ids)}
                      className={`flex min-h-[32px] shrink-0 items-center gap-1 rounded-full border px-2.5 text-[11px] font-semibold ${on ? 'border-transparent bg-[#F3EEE3] text-[#14161F]' : 'border-[#F3EEE3]/15 text-[#F3EEE3]/80'}`}
                    >
                      <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{background: c.color}} />
                      {c.label}
                      <span className="tabular-nums opacity-60">{c.ids.length}</span>
                    </button>
                  );
                })}
              </div>
            ))}
            <button
              type="button"
              disabled={!picked.size}
              onClick={() =>
                setBo({ids: pickedOther, gearIds: pickedGear, label: `${picked.size} món đã chọn`})
              }
              className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-rose-500 text-sm font-bold text-white disabled:opacity-40"
            >
              <VeIcon name={pickedGear.length && !pickedOther.length ? 'phan-ra' : 'bo-do'} className="h-5 w-5" />
              {pickedGear.length && pickedOther.length ? `Bỏ / phân rã (${picked.size})` : pickedGear.length ? `Phân rã (${picked.size})` : `Bỏ đi (${picked.size})`}
            </button>
          </div>
        </div>
      )}

      {bo && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-6" onClick={() => !boBusy && setBo(null)}>
          <div role="alertdialog" aria-modal="true" aria-label="Xác nhận bỏ đồ" className="w-full max-w-xs space-y-3 rounded-2xl border border-rose-500/30 bg-[#1B1E2A] p-4 text-center" onClick={(e) => e.stopPropagation()}>
            <VeIcon name={bo.gearIds?.length && !bo.ids.length ? 'phan-ra' : 'bo-do'} className="mx-auto block h-12 w-12" />
            <p className="text-sm font-bold text-[#F3EEE3]">{bo.gearIds?.length ? (bo.ids.length ? 'Bỏ / phân rã' : 'Phân rã') : 'Bỏ đi'} {bo.label}?</p>
            {bo.gearIds?.length ? (
              <p className="text-xs leading-relaxed text-[#F3EEE3]/70">
                {bo.gearIds.length} trang bị sẽ phân rã, nhận {decompRange()[0]}–{decompRange()[1]} CH.
                {bo.ids.length ? ` ${bo.ids.length} món khác bỏ đi, không hoàn Điểm cống hiến.` : ''} Tất cả mất vĩnh viễn.
              </p>
            ) : (
              <p className="text-xs leading-relaxed text-[#F3EEE3]/70">{bo.ids.length > 1 ? 'Các món này' : 'Món này'} sẽ mất vĩnh viễn và không hoàn lại Điểm cống hiến.</p>
            )}
            <div className="grid grid-cols-2 gap-2">
              <button type="button" disabled={boBusy} onClick={() => setBo(null)} className="min-h-[44px] rounded-xl border border-[#F3EEE3]/20 text-sm font-semibold text-[#F3EEE3]/85">
                Giữ lại
              </button>
              <button
                type="button"
                disabled={boBusy}
                onClick={async () => {
                  setBoBusy(true);
                  let ok = true;
                  if (bo.gearIds?.length) ok = await decompose(bo.gearIds);
                  if (ok && bo.ids.length) ok = await discardItems(bo.ids, bo.gearIds?.length ? `${bo.ids.length} món` : bo.label);
                  setBoBusy(false);
                  if (ok) {
                    setBo(null);
                    setSelected(null);
                    setBatch(false);
                    setPicked(new Set());
                  }
                }}
                className="min-h-[44px] rounded-xl bg-rose-500 text-sm font-bold text-white disabled:opacity-60"
              >
                Bỏ đi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
