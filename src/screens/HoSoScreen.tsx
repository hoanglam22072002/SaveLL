import {AdminPanel} from './hoSo/AdminPanel';
import {ACHIEVEMENT_TEXT} from '../config/thanhTuu';
import {
  Award,
  Circle,
  Crown,
  Droplet,
  Footprints,
  Gem,
  Hand,
  Link,
  PawPrint,
  Pencil,
  Save,
  Shield,
  ShieldPlus,
  Shirt,
  Sparkles,
  Sword,
  Swords,
  UserCog,
  Watch,
  X,
  type LucideIcon,
} from 'lucide-react';
import {useEffect, useState, type CSSProperties, type FormEvent, type ReactNode} from 'react';
import {DEFAULT_GENDER, DEFAULT_OUTFIT_ID, backgroundFor, frameFor, outfitImage, spiritBeast, type SpiritBeastId} from '../config/ngoaiHinh';
import {gearImage, inventoryImage, inventoryName, OUTFIT_OF_ITEM} from '../config/baoCac';
import type {GearSlot, InventoryItem} from '../types';
import {classInfo, flavorText, gradeInfo, parseRootKey, rootKeyName, rootNameStyle, tierColor} from '../config/linhCan';
import {AvatarFrame} from '../components/AvatarFrame';
import {DoiHoSoPanel} from './hoSo/DoiHoSoPanel';
import {characterStats, STAT_KEYS, statsOfGear} from '../config/chiSo';
import {balance} from '../config/balance';
import type {RootPillResult} from '../data/repository';
import {rateFromSnapshot} from '../data/supabaseLogic';
import {formatNumber, formatVnd} from '../lib/format';
import {useAppStore} from '../store/useAppStore';
import {useNgoaiHinhDemo} from '../store/useNgoaiHinhDemo';
import {TaiKhoanPanel} from './hoSo/TaiKhoanPanel';

/**
 * D-22 — Màn Hồ sơ dựng theo màn "Nhân Vật" (CharacterView) của SIU Chinese:
 * tab Thông Tin Nhân Vật / Túi Đồ / Danh Hiệu / Khung Avatar (+ tab Tài khoản giữ chức năng cũ).
 */
type HoSoTab = 'info' | 'inventory' | 'pets' | 'backgrounds' | 'outfits' | 'titles' | 'frames' | 'account' | 'admin';

type Slot = {key: GearSlot; name: string; icon: LucideIcon};
// Xếp theo vị trí trên thân (đầu → chân): trái Mũ/Giáp/Thắt Lưng/Bao Tay/Giày; phải Dây Chuyền/Vũ Khí/Ngọc Bội/Hộ Uyển/Nhẫn.
const LEFT_COLUMN: Slot[] = [
  {key: 'mu', name: 'Mũ', icon: Crown},
  {key: 'giap', name: 'Giáp', icon: Shirt},
  {key: 'that_lung', name: 'Thắt Lưng', icon: Award},
  {key: 'bao_tay', name: 'Bao Tay', icon: Hand},
  {key: 'giay', name: 'Giày', icon: Footprints},
];
const RIGHT_COLUMN: Slot[] = [
  {key: 'day_chuyen', name: 'Dây Chuyền', icon: Link},
  {key: 'vu_khi', name: 'Vũ Khí', icon: Sword},
  {key: 'ngoc_boi', name: 'Ngọc Bội', icon: Gem},
  {key: 'ho_uyen', name: 'Hộ Uyển', icon: Watch},
  {key: 'nhan', name: 'Nhẫn', icon: Circle},
];

const card = 'rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-4';
const primaryText = 'text-[#F3EEE3]';
const secondary = 'text-[#F3EEE3]/70';
const muted = 'text-[#F3EEE3]/50';

export function HoSoScreen() {
  const snapshot = useAppStore((s) => s.snapshot);
  const updateGoalSettings = useAppStore((s) => s.updateGoalSettingsMock);
  const toggleEquip = useAppStore((s) => s.toggleEquipItemMock);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const useRootPill = useAppStore((s) => s.useRootPill);
  const repoKind = useAppStore((s) => s.repoKind);
  const isAdmin = useAppStore((s) => s.isAdmin);
  const demoGender = useNgoaiHinhDemo((s) => s.gender);
  const demoOutfit = useNgoaiHinhDemo((s) => s.outfitId);
  const [pillPhase, setPillPhase] = useState<'idle' | 'running' | 'done'>('idle');
  const [pillResult, setPillResult] = useState<RootPillResult | null>(null);
  const tab = useAppStore((s) => s.hoSoTab) as HoSoTab;
  const setTab = useAppStore((s) => s.setHoSoTab) as (t: HoSoTab) => void;
  const [editing, setEditing] = useState(false);
  const rawTab = useAppStore((s) => s.hoSoTab);
  const setRawTab = useAppStore((s) => s.setHoSoTab);
  // Menu ảnh đại diện mở thẳng khung "Đổi tên & ảnh đại diện".
  useEffect(() => {
    if (rawTab === 'edit') {
      setRawTab('info');
      setEditing(true);
    }
  }, [rawTab, setRawTab]);
  const [newName, setNewName] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);

  if (!snapshot) return null;
  const {character, shopItems, inventory, medals, goal, incomeSources, currentBalance} = snapshot;
  const tcStyle = rootNameStyle(character.qiClass, character.qiGrade);
  const multiplier = classInfo(character.qiClass).multiplier * gradeInfo(character.qiGrade).multiplier;
  const rate = rateFromSnapshot(snapshot);
  const ownedMedals = medals.filter((m) => m.owned);
  const claimedTitles = (snapshot.claimedAchievements ?? [])
    .map((c) => ({id: c.id, ...ACHIEVEMENT_TEXT[c.id]}))
    .filter((t) => t.title);
  const topMedal = [...ownedMedals].sort((a, b) => b.buffPercent - a.buffPercent)[0];
  const beast = character.equippedPetId
    ? spiritBeast(character.equippedPetId.replace(/^pet-/, '') as SpiritBeastId)
    : null;
  const standingGender = (repoKind === 'mock' ? demoGender : null) ?? character.gender ?? DEFAULT_GENDER;
  const standingOutfit =
    (repoKind === 'mock' ? demoOutfit : null) ??
    (character.equippedOutfitId ? OUTFIT_OF_ITEM[character.equippedOutfitId] : undefined) ??
    DEFAULT_OUTFIT_ID;
  const ofType = (t: InventoryItem['itemType']) => inventory.filter((i) => i.itemType === t);
  const realmIdx = Math.max(0, balance.realms.findIndex((r) => r.key === character.realmKey));
  const subIdx = Math.max(0, balance.subRealms.findIndex((r) => r.name === character.subRealmName));
  const combat = characterStats(realmIdx, subIdx, character.qiClass, character.qiGrade, inventory);
  const pillGroups = Object.values(
    ofType('pill').reduce<Record<string, {inv: InventoryItem; count: number}>>((acc, inv) => {
      const id = inv.meta?.pillId ?? inv.itemId;
      acc[id] = acc[id] ? {...acc[id], count: acc[id].count + 1} : {inv, count: 1};
      return acc;
    }, {}),
  );
  const onUseRootPill = async (kind: 'tien-pham-dan' | 'tay-tuy-dan') => {
    setPillPhase('running');
    const [r] = await Promise.all([useRootPill(kind), new Promise((ok) => setTimeout(ok, 1500))]);
    if (!r) return setPillPhase('idle');
    setPillResult(r);
    setPillPhase('done');
  };
  const gearOf = (slot: GearSlot) => inventory.filter((i) => i.itemType === 'gear' && i.meta?.slot === slot);
  const equippedGear = (slot: GearSlot) => gearOf(slot).find((g) => g.equipped);
  const itemName = (id: string) => shopItems.find((s) => s.id === id)?.name ?? id;
  const ownedFrames = inventory.filter((i) => i.itemType === 'frame');

  const TABS: {id: HoSoTab; label: string; icon?: ReactNode}[] = [
    {id: 'info', label: 'Thông Tin Nhân Vật', icon: <ShieldPlus className="h-3.5 w-3.5" />},
    {id: 'inventory', label: 'Túi Đồ'},
    {id: 'pets', label: 'Linh Thú'},
    {id: 'backgrounds', label: 'Nền Động Phủ'},
    {id: 'outfits', label: 'Ngoại Trang'},
    {id: 'titles', label: 'Danh Hiệu', icon: <Award className="h-3.5 w-3.5" />},
    {id: 'frames', label: 'Khung Avatar', icon: <Sparkles className="h-3.5 w-3.5" />},
    {id: 'account', label: 'Tài khoản', icon: <UserCog className="h-3.5 w-3.5" />},
    ...(isAdmin ? [{id: 'admin' as HoSoTab, label: 'Admin', icon: <Crown className="h-3.5 w-3.5 text-rose-400" />}] : []),
  ];

  const saveName = async (e: FormEvent) => {
    e.preventDefault();
    const ok = await updateGoalSettings({
      daoName: newName,
      payDay: incomeSources[0]?.payDay ?? 10,
      savePercent: goal.savePercent,
      goalName: goal.name,
      goalTarget: goal.targetAmount,
      initialBalance: currentBalance,
    });
    if (ok) setEditing(false);
  };

  const TIER_BORDER: Record<string, string> = {
    hoang: 'border-[#4a7ac8]',
    huyen: 'border-[#3ac878]',
    dia: 'border-[#a878e8]',
    thien: 'border-[#ff9040] shadow-[0_0_10px_rgba(255,160,80,0.6)]',
    than: 'border-[#e04040] shadow-[0_0_12px_rgba(255,90,80,0.8)]',
  };

  const renderRingSlot = (slot: Slot) => {
    const Icon = slot.icon;
    const isSelected = selectedSlot?.key === slot.key;
    const g = equippedGear(slot.key);
    return (
      <button
        key={slot.key}
        onClick={() => setSelectedSlot(isSelected ? null : slot)}
        title={slot.name}
        className="flex w-[64px] shrink-0 flex-col items-center gap-1 transition active:scale-95"
      >
        {g && g.meta?.qiClass && g.meta.qiGrade ? (
          <div
            className={`h-[60px] w-[60px] overflow-hidden rounded-2xl border-2 bg-[#14161F] p-1 shadow-md ${TIER_BORDER[g.meta.qiClass]} ${
              isSelected ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-[#1B1E2A]' : ''
            }`}
          >
            <img src={gearImage(slot.key, g.meta.qiClass, g.meta.qiGrade)} alt={inventoryName(g)} className="h-full w-full object-contain" />
          </div>
        ) : (
          <div
            className={`flex h-[60px] w-[60px] items-center justify-center rounded-2xl border-2 border-dashed border-[#4a7ac8]/40 bg-[#14161F]/80 ${
              isSelected ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-[#1B1E2A]' : ''
            }`}
          >
            <Icon className="h-6 w-6 text-[#F3EEE3]/30" />
          </div>
        )}
        <span className={`max-w-full truncate text-[10px] leading-none ${g ? 'font-semibold text-[#F3EEE3]/85' : muted}`}>{slot.name}</span>
      </button>
    );
  };

  const equipButton = (inv: InventoryItem, onLabel = 'Đang Dùng ✓', offLabel = 'Trang Bị') => (
    <button
      onClick={() => void toggleEquip(inv.itemId)}
      className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
        inv.equipped ? 'border border-amber-500/30 bg-amber-500/20 text-amber-300' : 'bg-[#F3EEE3] text-[#14161F] hover:opacity-90'
      }`}
    >
      {inv.equipped ? onLabel : offLabel}
    </button>
  );

  const itemRow = (inv: InventoryItem, sub: string, wide = false) => {
    const img = inventoryImage(inv);
    return (
      <div key={inv.itemId} className={`${card} flex items-center justify-between gap-3 p-3`}>
        <div className="flex min-w-0 items-center gap-3">
          <div className={`${wide ? 'h-12 w-20' : 'h-12 w-12'} shrink-0 overflow-hidden rounded-xl border border-[#F3EEE3]/10 bg-[#14161F]`}>
            {img && <img src={img} alt="" className={`h-full w-full ${wide ? 'object-cover' : 'object-contain'}`} />}
          </div>
          <div className="min-w-0">
            <div className={`truncate text-sm font-semibold ${primaryText}`}>{inventoryName(inv)}</div>
            <div className={`text-[10px] ${muted}`}>{sub}</div>
          </div>
        </div>
        {inv.itemType === 'souvenir' ? equipButton(inv, 'Đang Bày ✓', 'Bày Ra') : equipButton(inv)}
      </div>
    );
  };

  const TYPE_LABEL: Record<InventoryItem['itemType'], string> = {
    gear: 'Trang bị',
    pet: 'Linh Thú',
    frame: 'Khung avatar',
    background: 'Nền Động phủ',
    outfit: 'Ngoại trang',
    souvenir: 'Vật lưu niệm',
    pill: 'Đan dược',
  };

  return (
    <div className="space-y-6 p-4 pb-12">
      {editing && tab === 'info' && <DoiHoSoPanel onClose={() => setEditing(false)} />}

      <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-[#F3EEE3]/10 pb-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-2xl px-4 py-2 text-xs font-bold transition ${
              tab === t.id
                ? 'bg-[#F3EEE3] text-[#14161F] shadow-md'
                : `border border-[#F3EEE3]/10 bg-[#1B1E2A] ${secondary} hover:text-[#F3EEE3]`
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'info' && (
        <div className="grid gap-4">
          {/* Danh tính */}
          <div className={card}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 space-y-1.5">
                <h2 className={`flex flex-wrap items-center gap-1.5 text-base font-bold ${primaryText}`}>
                  <span className="truncate">{character.daoName}</span>
                  <span className={`shrink-0 rounded-full border border-[#F3EEE3]/10 bg-[#14161F] px-1.5 py-0.5 text-[10px] font-normal ${secondary}`}>
                    Tuổi đạo {formatNumber(character.daoAgeDays)} ngày
                  </span>
                </h2>
                <p className="text-xs font-medium text-cyan-400">
                  Cảnh giới: {character.realmName} ({character.subRealmName})
                </p>
                <p className="font-mono text-[11px] text-amber-300/80">
                  Danh hiệu: {topMedal ? topMedal.name : 'Tân Nhập Môn'}
                </p>
                <p className={`mt-1.5 border-t border-[#F3EEE3]/10 pt-1.5 text-[11px] italic ${muted}`}>
                  "Không có tiền tu cái gì tiên."
                </p>
              </div>
              <button
                onClick={() => {
                  setNewName(character.daoName);
                  setEditing((v) => !v);
                }}
                title="Đổi tên & ảnh đại diện"
                className={`shrink-0 rounded-full border border-[#F3EEE3]/10 bg-[#14161F] p-1.5 ${secondary} transition hover:text-[#F3EEE3]`}
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Thiên Phú */}
          <div className={`${card} space-y-3`}>
            <h4 className={`flex items-center gap-2 text-sm font-bold ${primaryText}`}>
              <Sparkles className="h-4 w-4 text-purple-400" /> Thiên Phú
            </h4>
            <div className="rounded-xl border border-[#F3EEE3]/10 bg-[#14161F] p-3">
              {snapshot.needsSetup ? (
                <>
                  <div className={`inline-block rounded border border-[#F3EEE3]/10 px-2 py-1 text-base font-bold ${muted}`}>
                    Phàm Nhân — Chưa Khai Linh
                  </div>
                  <p className={`mt-2 text-[11px] leading-relaxed ${muted}`}>
                    Tư chất còn ẩn giấu, chỉ hiển thị sau khi đốt hương làm nghi thức Khai Linh.
                  </p>
                </>
              ) : (
                <>
                  <div
                    className={`inline-block rounded border border-[#F3EEE3]/10 px-2 py-1 text-base font-bold ${tcStyle.className}`}
                    style={tcStyle.style as CSSProperties}
                  >
                    {character.spiritRootName}
                  </div>
                  <p className={`mt-1.5 text-[11px] italic ${muted}`}>{flavorText(character.qiClass, character.qiGrade)}</p>
                  <p className={`mt-2 text-[11px] leading-relaxed ${muted}`}>
                    Tư chất càng cao, linh thạch trong túi tụ tu vi càng nhanh (×{multiplier.toFixed(2)}). Bản mệnh hệ{' '}
                    {character.primaryElement}.
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Nhân vật + trang bị quanh người */}
          <div className="relative flex flex-col items-center justify-center gap-6 overflow-hidden rounded-3xl border border-[#F3EEE3]/10 bg-gradient-to-b from-[#1B1E2A] to-[#14161F] px-3 py-4">
            <div className="pointer-events-none absolute h-64 w-64 rounded-full bg-amber-500/10 blur-[80px]" />
            <div className="relative flex w-full max-w-[400px] items-stretch justify-between gap-1">
              <div className="flex flex-col justify-between gap-2">{LEFT_COLUMN.map(renderRingSlot)}</div>
              {/* D-24: nhân vật đứng toàn thân ở giữa (như SIU), ảnh đại diện dời lên góc trên phải */}
              <div className="relative flex min-w-0 flex-1 items-end justify-center">
                <span aria-hidden="true" className="ho-so-hao-quang" style={{'--aura': tierColor(character.qiClass)} as CSSProperties} />
                <img
                  src={outfitImage(standingOutfit, standingGender)}
                  alt={`${character.daoName} toàn thân`}
                  className="animate-dong-phu-tho relative h-[360px] w-auto max-w-full object-contain object-bottom drop-shadow-[0_10px_14px_rgba(0,0,0,0.5)]"
                />
              </div>
              <div className="flex flex-col justify-between gap-2">{RIGHT_COLUMN.map(renderRingSlot)}</div>
            </div>
            <div className="relative flex items-center gap-8">
              <div className="flex flex-col items-center gap-1.5">
                <div
                  title="Sắp ra mắt"
                  className="flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-dashed border-purple-400/25 bg-purple-950/20"
                >
                  <Gem className="h-7 w-7 text-purple-300/40" />
                </div>
                <span className={`text-[10px] ${muted}`}>Pháp Bảo</span>
              </div>
              <button
                type="button"
                onClick={() => (ofType('pet').length ? setTab('pets') : setActiveTab('tang-bao-cac'))}
                className="flex flex-col items-center gap-1.5"
                title={beast ? 'Đổi Linh Thú đồng hành' : 'Tới Tàng Bảo Các mua trứng Linh Thú'}
              >
                <div
                  className={`flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-2 border-emerald-400/40 ${
                    beast?.transparent ? 'bg-emerald-950/20' : 'bg-[#14161F]'
                  }`}
                >
                  {beast ? (
                    <img src={beast.image} alt="" className="h-full w-full object-contain" />
                  ) : (
                    <PawPrint className="h-7 w-7 text-emerald-300/70" />
                  )}
                </div>
                <span className="max-w-[7rem] truncate text-[10px] text-emerald-300">
                  {character.equippedPetId ? inventoryName(inventory.find((i) => i.itemId === character.equippedPetId)!) : 'Linh Thú'}
                </span>
              </button>
            </div>

            {selectedSlot && (
              <div className="absolute top-4 left-1/2 z-20 w-64 -translate-x-1/2 rounded-2xl border border-amber-500/40 bg-[#14161F] p-4 shadow-2xl">
                <div className="mb-2 flex items-center justify-between">
                  <h5 className={`text-sm font-bold ${primaryText}`}>{selectedSlot.name}</h5>
                  <button onClick={() => setSelectedSlot(null)} className={muted}>
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {gearOf(selectedSlot.key).length === 0 ? (
                  <p className={`text-xs italic ${muted}`}>
                    Trống — mở Trang Bị Bảo Hộp ở Tàng Bảo Các rồi trang bị ở đây. Chỉ số và chiến đấu làm sau.
                  </p>
                ) : (
                  <div className="max-h-56 space-y-2 overflow-y-auto">
                    {gearOf(selectedSlot.key).map((g) => (
                      <div key={g.itemId} className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <img src={inventoryImage(g)} alt="" className="h-9 w-9 shrink-0 rounded-lg bg-[#1B1E2A] object-contain" />
                          <span className="min-w-0">
                            <span className={`block truncate text-[11px] ${primaryText}`}>{inventoryName(g)}</span>
                            <span className="block font-mono text-[9px] text-[#F3EEE3]/60">
                              {STAT_KEYS.filter((k) => statsOfGear(g)[k.key] > 0)
                                .map((k) => `+${statsOfGear(g)[k.key]} ${k.label}`)
                                .join(' · ')}
                            </span>
                          </span>
                        </div>
                        {equipButton(g, 'Gỡ Ra', 'Mặc')}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Chỉ Số */}
          <div className={card}>
            <h4 className={`mb-1 flex items-center gap-2 text-sm font-bold ${primaryText}`}>
              <Shield className="h-4 w-4 text-cyan-400" /> Chỉ Số
            </h4>
            <div className="divide-y divide-[#F3EEE3]/10">
              {[
                {icon: <Sparkles className="h-4 w-4 text-cyan-400" />, label: 'Tu Vi', value: formatNumber(character.cultivationXp)},
                {icon: <Droplet className="h-4 w-4 fill-red-500 text-red-500" />, label: 'Tốc Độ Tu Luyện', value: `${formatNumber(Math.round(rate * 10) / 10)} / giờ`},
                {icon: <Gem className="h-4 w-4 text-amber-400" />, label: 'Linh Thạch', value: formatVnd(currentBalance)},
                {icon: <Swords className="h-4 w-4 text-amber-400" />, label: 'Điểm Cống Hiến', value: `${formatNumber(character.meritPoints)} CH`},
                {icon: <Footprints className="h-4 w-4 text-emerald-400" />, label: 'Chuỗi Ngày', value: `${formatNumber(character.streakDays)} ngày`},
                {icon: <Sparkles className="h-4 w-4 text-rose-400" />, label: 'Hấp Thu', value: snapshot.needsSetup ? 'Chưa Khai Linh' : `×${multiplier.toFixed(2)}`},
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between py-2">
                  <span className={`flex items-center gap-2 text-xs ${secondary}`}>
                    {row.icon} {row.label}
                  </span>
                  <span className={`font-mono text-sm font-bold ${primaryText}`}>{row.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Chỉ số chiến đấu (SIU) */}
          <div className={card}>
            <h4 className={`mb-1 flex items-center gap-2 text-sm font-bold ${primaryText}`}>
              <Swords className="h-4 w-4 text-amber-400" /> Chỉ Số Chiến Đấu
            </h4>
            <div className="divide-y divide-[#F3EEE3]/10">
              {[
                {label: 'Khí Huyết', value: formatNumber(combat.total.khiHuyet), cls: 'text-red-300'},
                {label: 'Lực Lượng', value: `${formatNumber(combat.total.lucLuong)} cân`, cls: 'text-amber-300'},
                {label: 'Phòng Thủ', value: `${formatNumber(combat.total.phongThu)} (-${Math.round(combat.phongThuReduction * 100)}%)`, cls: 'text-blue-300'},
                {label: 'Tốc Độ', value: `×${combat.speedMult.toFixed(2)}`, cls: 'text-emerald-300'},
                {label: 'Chí Mạng', value: `${Math.round(combat.critRate * 100)}%`, cls: 'text-rose-300'},
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between py-2">
                  <span className={`text-xs ${secondary}`}>{row.label}</span>
                  <span className={`font-mono text-sm font-bold ${row.cls}`}>{row.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Tổng Chỉ Số Trang Bị */}
          <div className="rounded-2xl border border-emerald-500/20 bg-gradient-to-r from-emerald-950/40 to-cyan-950/40 p-4">
            <h4 className="flex items-center gap-1.5 text-xs font-bold text-white">
              <ShieldPlus className="h-3.5 w-3.5 text-emerald-400" /> Tổng Chỉ Số Trang Bị
            </h4>
            <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs">
              {STAT_KEYS.map((k) => (
                <span key={k.key} className={`font-bold ${k.color}`}>
                  +{formatNumber(combat.gear[k.key])} {k.label}
                </span>
              ))}
            </div>
            <p className={`mt-1.5 text-[10px] ${muted}`}>Chỉ số theo công thức SIU, chiến đấu sẽ dùng sau — không ảnh hưởng tu vi.</p>
          </div>
        </div>
      )}

      {tab === 'inventory' && (
        <div className="space-y-3">
          {inventory.every((i) => i.itemType === 'pet') ? (
            <p className={`text-xs ${muted}`}>Túi đồ trống — đổi bảo vật ở Tàng Bảo Các bằng Điểm cống hiến.</p>
          ) : (
            <>
              {pillGroups.map(({inv, count}) => {
                const pid = inv.meta?.pillId ?? '';
                const rootPill = pid === 'tien-pham-dan' || pid === 'tay-tuy-dan';
                return (
                  <div key={pid} className={`${card} flex items-center justify-between gap-3 p-3`}>
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#F3EEE3]/10 bg-[#14161F]">
                        <img src={inventoryImage(inv)} alt="" className="h-full w-full object-contain" />
                      </div>
                      <div className="min-w-0">
                        <div className={`truncate text-sm font-semibold ${primaryText}`}>
                          {inventoryName(inv)} <span className="text-cyan-300">×{count}</span>
                        </div>
                        <div className={`text-[10px] ${muted}`}>{rootPill ? 'Đan tư chất — tỉ lệ thấp' : 'Dùng khi đột phá ở tab Cảnh giới'}</div>
                      </div>
                    </div>
                    {rootPill ? (
                      <button
                        onClick={() => void onUseRootPill(pid as 'tien-pham-dan' | 'tay-tuy-dan')}
                        disabled={pillPhase !== 'idle'}
                        className="shrink-0 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Dùng
                      </button>
                    ) : (
                      <button
                        onClick={() => setActiveTab('canh-gioi')}
                        className="shrink-0 rounded-xl border border-[#F3EEE3]/15 px-3 py-1.5 text-xs font-semibold text-[#F3EEE3]/80"
                      >
                        Đột phá
                      </button>
                    )}
                  </div>
                );
              })}
              {/* Linh Thú chỉ nằm ở tab Linh Thú, không hiện trong Túi Đồ. */}
              {inventory.filter((i) => i.itemType !== 'pill' && i.itemType !== 'pet').map((inv) => itemRow(inv, TYPE_LABEL[inv.itemType], inv.itemType === 'background'))}
            </>
          )}
        </div>
      )}

      {pillPhase !== 'idle' && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="w-full max-w-xs space-y-4 rounded-3xl border border-purple-500/40 bg-[#14161F] p-6 text-center shadow-2xl">
            {pillPhase === 'running' ? (
              <div className="space-y-3 py-6">
                <div className="mx-auto flex h-20 w-20 animate-spin items-center justify-center rounded-full border-4 border-purple-500 border-t-transparent text-2xl">☯️</div>
                <p className="animate-pulse text-xs font-semibold text-purple-300">Dược lực thẩm thấu kinh mạch...</p>
              </div>
            ) : (
              pillResult && (
                <>
                  <div className={`font-mono text-[10px] tracking-widest uppercase ${pillResult.success ? 'text-amber-300' : 'text-rose-300'}`}>
                    {pillResult.success ? 'Linh Căn Biến Đổi' : 'Dược Lực Tiêu Tán'}
                  </div>
                  <p className="text-sm text-[#F3EEE3]/70">{rootKeyName(pillResult.oldKey)}</p>
                  <p className="text-2xl">{pillResult.success ? '⬇️' : '…'}</p>
                  {(() => {
                    const p = parseRootKey(pillResult.newKey);
                    const st = p ? rootNameStyle(p.qiClass, p.qiGrade) : null;
                    return (
                      <p className={`text-lg font-bold ${st?.className ?? ''}`} style={st?.style as CSSProperties | undefined}>
                        {rootKeyName(pillResult.newKey)}
                      </p>
                    );
                  })()}
                  <p className="text-xs text-[#F3EEE3]/60">
                    {pillResult.success
                      ? 'Tư chất đã thay đổi, tốc độ tu luyện tính theo tư chất mới.'
                      : `Thất bại (tỉ lệ ${Math.round(pillResult.rate * 100)}%), viên đan đã tiêu hao.`}
                  </p>
                  <button
                    onClick={() => setPillPhase('idle')}
                    className="w-full rounded-full bg-[#F3EEE3] py-2.5 text-xs font-semibold text-[#14161F]"
                  >
                    Đóng
                  </button>
                </>
              )
            )}
          </div>
        </div>
      )}

      {tab === 'pets' && (
        <div className="space-y-3">
          <h4 className={`flex items-center gap-2 text-sm font-bold ${primaryText}`}>
            <PawPrint className="h-4 w-4 text-emerald-400" /> Linh Thú Đồng Hành
          </h4>
          {ofType('pet').length === 0 ? (
            <p className={`text-xs ${muted}`}>Chưa có Linh Thú — mua Trứng Linh Thú ở Tàng Bảo Các.</p>
          ) : (
            ofType('pet').map((inv) => itemRow(inv, 'Hiện ở Động phủ khi đồng hành'))
          )}
        </div>
      )}

      {tab === 'backgrounds' && (
        <div className="space-y-3">
          <h4 className={`flex items-center gap-2 text-sm font-bold ${primaryText}`}>
            <Sparkles className="h-4 w-4 text-amber-400" /> Nền Động Phủ
          </h4>
          <div className={`${card} flex items-center justify-between gap-3 p-3`}>
            <div className="flex items-center gap-3">
              <div className="h-12 w-20 shrink-0 overflow-hidden rounded-xl border border-[#F3EEE3]/10">
                <img src={backgroundFor(character.realmKey)} alt="" className="h-full w-full object-cover" />
              </div>
              <div>
                <div className={`text-sm font-semibold ${primaryText}`}>Theo cảnh giới (mặc định)</div>
                <div className={`text-[10px] ${muted}`}>Tự đổi khi đột phá</div>
              </div>
            </div>
            {character.equippedBackgroundId ? (
              <button
                onClick={() => void toggleEquip(character.equippedBackgroundId as string)}
                className="shrink-0 rounded-xl bg-[#F3EEE3] px-3 py-1.5 text-xs font-semibold text-[#14161F] hover:opacity-90"
              >
                Dùng
              </button>
            ) : (
              <span className="shrink-0 rounded-xl border border-amber-500/30 bg-amber-500/20 px-3 py-1.5 text-xs font-semibold text-amber-300">
                Đang Dùng ✓
              </span>
            )}
          </div>
          {ofType('background').map((inv) => itemRow(inv, 'Nền mua ở Tàng Bảo Các', true))}
          {ofType('background').length === 0 && (
            <p className={`text-xs ${muted}`}>Mua thêm nền ở Tàng Bảo Các → danh mục Nền Động Phủ.</p>
          )}
        </div>
      )}

      {tab === 'outfits' && (
        <div className="space-y-3">
          <h4 className={`flex items-center gap-2 text-sm font-bold ${primaryText}`}>
            <Shirt className="h-4 w-4 text-cyan-400" /> Ngoại Trang
          </h4>
          <div className={`${card} flex items-center justify-between gap-3 p-3`}>
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#F3EEE3]/10 bg-[#14161F]">
                <img src={outfitImage(DEFAULT_OUTFIT_ID, character.gender)} alt="" className="h-full w-full object-contain" />
              </div>
              <div>
                <div className={`text-sm font-semibold ${primaryText}`}>Thanh Sam Nhập Môn</div>
                <div className={`text-[10px] ${muted}`}>Có sẵn khi nhập môn</div>
              </div>
            </div>
            {character.equippedOutfitId ? (
              <button
                onClick={() => void toggleEquip(character.equippedOutfitId as string)}
                className="shrink-0 rounded-xl bg-[#F3EEE3] px-3 py-1.5 text-xs font-semibold text-[#14161F] hover:opacity-90"
              >
                Mặc
              </button>
            ) : (
              <span className="shrink-0 rounded-xl border border-amber-500/30 bg-amber-500/20 px-3 py-1.5 text-xs font-semibold text-amber-300">
                Đang Mặc ✓
              </span>
            )}
          </div>
          {ofType('outfit').map((inv) => itemRow(inv, 'Ngoại trang toàn thân'))}
        </div>
      )}

      {tab === 'titles' && (
        <div className="space-y-3">
          <h4 className={`flex items-center gap-2 text-sm font-bold ${primaryText}`}>
            <Award className="h-4 w-4 text-cyan-400" /> Danh Hiệu Đã Khai Phá
          </h4>
          {claimedTitles.length === 0 ? (
            <p className={`text-xs ${muted}`}>Chưa có danh hiệu — đạt thành tựu và nhận thưởng để khai phá danh hiệu.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {claimedTitles.map((t) => (
                <span key={t.id} className="rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-3 py-1.5 text-xs font-semibold text-cyan-200">
                  {t.title} <span className="text-[10px] text-cyan-400/80">{t.chinese}</span>
                </span>
              ))}
            </div>
          )}
          <button
            onClick={() => setActiveTab('thanh-tuu')}
            className="w-full rounded-xl border border-[#D9A441]/40 bg-[#D9A441]/10 py-2 text-xs font-semibold text-[#E8C46A]"
          >
            Mở Bảng Thành Tựu →
          </button>
          <h4 className={`flex items-center gap-2 pt-1 text-sm font-bold ${primaryText}`}>
            <Award className="h-4 w-4 text-amber-400" /> Huân Chương
          </h4>
          {ownedMedals.length === 0 ? (
            <p className={`text-xs ${muted}`}>Chưa có huân chương — đột phá cảnh giới hoặc đạt thành tựu để nhận.</p>
          ) : (
            <div className="grid gap-3">
              {ownedMedals.map((m) => (
                <div key={m.id} className={`${card} flex items-center justify-between p-3.5`}>
                  <span className={`text-sm font-semibold ${primaryText}`}>{m.name}</span>
                  <span className="rounded-xl border border-[#F3EEE3]/10 px-3 py-1 text-xs text-amber-300">
                    {m.rarityName} · +{m.buffPercent}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'frames' && (
        <div className="space-y-3">
          <h4 className={`flex items-center gap-2 text-sm font-bold ${primaryText}`}>
            <Sparkles className="h-4 w-4 text-amber-400" /> Khung Ảnh Đại Diện Tu Tiên Động
          </h4>
          <p className={`text-xs ${muted}`}>
            Đang trang bị:{' '}
            <span className="font-bold text-amber-300">
              {character.equippedFrameId ? itemName(character.equippedFrameId) : `Khung bản mệnh ${character.primaryElement}`}
            </span>
          </p>
          <div className="grid gap-3">
            {[null, ...ownedFrames.map((f) => f.itemId)].map((frameId) => {
              const isEquipped = character.equippedFrameId === frameId;
              return (
                <div
                  key={frameId ?? 'ban-menh'}
                  className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition ${
                    isEquipped ? 'border-amber-500/50 bg-amber-500/10 shadow-lg shadow-amber-500/10' : 'border-[#F3EEE3]/10 bg-[#1B1E2A]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <AvatarFrame frameId={frameId} element={character.primaryElement} size={56} outfitItemId={character.equippedOutfitId} />
                    <div>
                      <div className={`text-xs font-semibold ${primaryText}`}>
                        {frameId ? itemName(frameId) : `Khung bản mệnh ${character.primaryElement}`}
                      </div>
                      <div className={`mt-0.5 text-[10px] ${muted}`}>
                        {frameId ? 'Đổi ở Tàng Bảo Các bằng Điểm cống hiến.' : 'Khung Ngũ hành theo hệ bản mệnh, luôn có sẵn.'}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (isEquipped) return;
                      void toggleEquip(frameId ?? (character.equippedFrameId as string));
                    }}
                    disabled={isEquipped}
                    className={`shrink-0 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                      isEquipped
                        ? 'border border-amber-500/30 bg-amber-500/20 text-amber-300'
                        : 'bg-[#F3EEE3] text-[#14161F] hover:opacity-90'
                    }`}
                  >
                    {isEquipped ? 'Đang Đeo ✓' : 'Trang Bị'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'account' && <TaiKhoanPanel />}
      {tab === 'admin' && isAdmin && <AdminPanel />}
    </div>
  );
}
