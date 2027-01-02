import {phapBaoDef} from '../config/phapBao';
import {equippedPhapBao} from '../data/phapBao';
import {PhapBaoList, PhapBaoTile} from '../components/PhapBao';
import {BacSau, BacTruoc, bacFrame, toRung} from '../components/BacFx';
import {LinhThuIcon, LINH_THU_TIER_NAME} from '../components/LinhThuIcon';
import {TuiDoPanel} from './hoSo/TuiDoPanel';
import {LinhThuPanel} from './hoSo/LinhThuPanel';
import {AdminPanel} from './hoSo/AdminPanel';
import {ThanhTuuScreen} from './ThanhTuuScreen';
import {DanhHieuBadge} from '../components/DanhHieuBadge';
import {ThaiCuc} from '../components/ThaiCuc';
import {BangXepHang} from './thanhTuu/BangXepHang';
import {claimableCount} from '../data/thanhTuu';
import {
  Award,
  ChevronLeft,
  Circle,
  Crown,
  Footprints,
  Gem,
  Hand,
  Link,
  Pencil,
  Save,
  Shirt,
  Sparkles,
  Sword,
  Watch,
  X,
  type LucideIcon,
} from 'lucide-react';
import {useEffect, useState, type CSSProperties, type FormEvent} from 'react';
import {DEFAULT_GENDER, DEFAULT_OUTFIT_ID, frameFor, outfitImage, spiritBeast, type SpiritBeastId} from '../config/ngoaiHinh';
import {KhiBayLuon} from '../components/KhiBayLuon';
import {gearFrameClass, gearImage, inventoryImage, inventoryName, OUTFIT_OF_ITEM} from '../config/baoCac';
import type {GearSlot, InventoryItem} from '../types';
import {classInfo, flavorText, gradeInfo, parseRootKey, rootKeyName, rootNameStyle, tierColor} from '../config/linhCan';
import {DoiHoSoPanel} from './hoSo/DoiHoSoPanel';
import {STAT_KEYS, statsOfGear} from '../config/chiSo';
import {GearDetail} from '../components/GearDetail';
import {ChiSoPanel} from './hoSo/ChiSoPanel';
import {NguyenThanPanel} from './hoSo/NguyenThanPanel';
import {nguyenThanDef, nguyenThanImage, tierIndex, tierInfo} from '../config/nguyenThan';
import {canSpin, equippedNguyenThan} from '../data/nguyenThan';
import {subRealmLabel} from '../data/tuLuyen';
import type {RootPillResult} from '../data/repository';
import {rateFromSnapshot} from '../data/supabaseLogic';
import {formatNumber} from '../lib/format';
import {useAppStore} from '../store/useAppStore';
import {useNgoaiHinhDemo} from '../store/useNgoaiHinhDemo';
import {TaiKhoanPanel} from './hoSo/TaiKhoanPanel';

/**
 * D-22 — Màn Hồ sơ dựng theo màn "Nhân Vật" (CharacterView) của SIU Chinese:
 * tab Thông Tin Nhân Vật / Túi Đồ / Danh Hiệu / Khung Avatar (+ tab Tài khoản giữ chức năng cũ).
 */
type HoSoTab = 'info' | 'inventory' | 'thanh-tuu' | 'xep-hang' | 'pets' | 'nguyen-than' | 'phap-bao' | 'account' | 'admin';
/** D-35: Hồ sơ còn 4 tab con, khớp 4 mục trong menu ảnh đại diện. Ngoại trang, khung, nền, pháp tướng đổi ở Túi Đồ
 *  (trước bị lặp ở tab Ngoại hình); danh hiệu ở Thành tựu; Linh Thú đổi từ ô Linh Thú; Tài khoản mở từ menu. */
const LEGACY: Record<string, HoSoTab> = {outfits: 'inventory', frames: 'inventory', backgrounds: 'inventory', titles: 'thanh-tuu'};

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
const muted = 'text-[#F3EEE3]/60';

export function HoSoScreen() {
  const snapshot = useAppStore((s) => s.snapshot);
  const updateGoalSettings = useAppStore((s) => s.updateGoalSettingsMock);
  const toggleEquip = useAppStore((s) => s.toggleEquipItemMock);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const useRootPill = useAppStore((s) => s.useRootPill);
  const repoKind = useAppStore((s) => s.repoKind);
  const isAdmin = useAppStore((s) => s.isAdmin);
  const claimable = useAppStore((s) => claimableCount(s.snapshot));
  const demoGender = useNgoaiHinhDemo((s) => s.gender);
  const demoOutfit = useNgoaiHinhDemo((s) => s.outfitId);
  const [pillPhase, setPillPhase] = useState<'idle' | 'running' | 'done'>('idle');
  const [pillResult, setPillResult] = useState<RootPillResult | null>(null);
  const storedTab = useAppStore((s) => s.hoSoTab);
  const tab = (LEGACY[storedTab] ?? storedTab) as HoSoTab;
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
  // D-76: bấm vào một món trong ô trang bị → xem chi tiết (thông số, mô tả, phẩm chất)
  const [gearInfoId, setGearInfoId] = useState<string | null>(null);

  if (!snapshot) return null;
  const {character, inventory, goal, incomeSources, currentBalance} = snapshot;
  const tcStyle = rootNameStyle(character.qiClass, character.qiGrade);
  const multiplier = classInfo(character.qiClass).multiplier * gradeInfo(character.qiGrade).multiplier;
  const rate = rateFromSnapshot(snapshot);
  // D-45: pháp tướng = Nguyên Thần (đứng sau lưng nhân vật); ô giữa là Pháp bảo.
  const ntDung = nguyenThanDef(equippedNguyenThan(snapshot)?.id);
  const pbDung = equippedPhapBao(snapshot);
  const pbDef = phapBaoDef(pbDung?.id);
  const beast = character.equippedPetId
    ? spiritBeast(character.equippedPetId.replace(/^pet-/, '') as SpiritBeastId)
    : null;
  const standingGender = (repoKind === 'mock' ? demoGender : null) ?? character.gender ?? DEFAULT_GENDER;
  const standingOutfit =
    (repoKind === 'mock' ? demoOutfit : null) ??
    (character.equippedOutfitId ? OUTFIT_OF_ITEM[character.equippedOutfitId] : undefined) ??
    DEFAULT_OUTFIT_ID;
  const ofType = (t: InventoryItem['itemType']) => inventory.filter((i) => i.itemType === t);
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

  const TABS: {id: HoSoTab; label: string}[] = [
    {id: 'info', label: 'Nhân vật'},
    {id: 'inventory', label: 'Túi đồ'},
    {id: 'thanh-tuu', label: 'Thành tựu'},
    {id: 'xep-hang', label: 'Xếp hạng'},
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

  const renderRingSlot = (slot: Slot) => {
    const Icon = slot.icon;
    const isSelected = selectedSlot?.key === slot.key;
    const g = equippedGear(slot.key);
    return (
      <button
        key={slot.key}
        // D-77b: ô đang mặc đồ → bấm là xem thẻ thông tin (thông số, mô tả, phẩm chất); ô trống → danh sách đồ để mặc
        onClick={() => (g ? (setSelectedSlot(null), setGearInfoId(g.itemId)) : setSelectedSlot(isSelected ? null : slot))}
        title={slot.name}
        className="flex w-[64px] shrink-0 flex-col items-center gap-1 transition active:scale-95"
      >
        {g && g.meta?.qiClass && g.meta.qiGrade ? (
          <div
            className={`relative h-[60px] w-[60px] overflow-hidden rounded-2xl border-2 bg-[#14161F] p-1 shadow-md ${gearFrameClass(g.meta.qiClass, g.meta.qiGrade)} ${
              isSelected ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-[#1B1E2A]' : ''
            }`}
          >
            <img src={gearImage(slot.key, g.meta.qiClass, g.meta.qiGrade, g.meta.weaponType)} alt={inventoryName(g)} className="h-full w-full object-contain" />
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
        <span className={`max-w-full truncate text-[11px] leading-none ${g ? 'font-semibold text-[#F3EEE3]/85' : muted}`}>{slot.name}</span>
      </button>
    );
  };

  const equipButton = (inv: InventoryItem, onLabel = 'Đang Dùng', offLabel = 'Trang Bị') => (
    <button
      onClick={() => void toggleEquip(inv.itemId)}
      className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
        inv.equipped ? 'border border-amber-500/30 bg-amber-500/20 text-amber-300' : 'bg-[#F3EEE3] text-[#14161F] hover:opacity-90'
      }`}
    >
      {inv.equipped ? onLabel : offLabel}
    </button>
  );


  const TYPE_LABEL: Record<InventoryItem['itemType'], string> = {
    'phap-tuong': 'Pháp tướng',
    gear: 'Trang bị',
    pet: 'Linh Thú',
    frame: 'Khung avatar',
    background: 'Nền Động phủ',
    outfit: 'Ngoại trang',
    souvenir: 'Vật lưu niệm',
    pill: 'Đan dược',
  };

  return (
    <div className="space-y-4 p-4 pb-12">
      {editing && tab === 'info' && <DoiHoSoPanel onClose={() => setEditing(false)} />}

      {/* D-35: 4 tab con, khớp menu ảnh đại diện */}
      <div className="grid grid-cols-4 gap-1 rounded-2xl border border-[#F3EEE3]/10 bg-[#14161F] p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`relative min-h-[40px] rounded-xl text-xs font-bold whitespace-nowrap transition ${
              tab === t.id ? 'bg-[#F3EEE3] text-[#14161F] shadow' : 'text-[#F3EEE3]/60'
            }`}
          >
            {t.label}
            {t.id === 'thanh-tuu' && claimable > 0 && (
              <span className="absolute -top-1 right-1 min-w-[15px] rounded-full bg-rose-500 px-1 text-[10px] leading-[15px] font-bold text-white">{claimable}</span>
            )}
          </button>
        ))}
      </div>
      {(tab === 'pets' || tab === 'nguyen-than' || tab === 'phap-bao' || tab === 'account' || tab === 'admin') && (
        <div className="-mt-1 flex items-center justify-between">
          <button onClick={() => setTab('info')} className="flex items-center gap-1 text-xs font-semibold text-[#3FA38A]">
            <ChevronLeft className="h-4 w-4" /> Về Nhân vật
          </button>
          {(tab === 'account' || tab === 'admin') && isAdmin && (
            <button onClick={() => setTab(tab === 'admin' ? 'account' : 'admin')} className="flex items-center gap-1 text-[11px] font-semibold text-rose-300">
              <Crown className="h-3 w-3" /> {tab === 'admin' ? 'Tài khoản' : 'Thiên Đạo Lệnh'}
            </button>
          )}
        </div>
      )}

      {tab === 'info' && (
        <div className="grid gap-4">
          {/* D-35: một thẻ danh tính gộp tên, cảnh giới, tư chất, danh hiệu và 2 chỉ số chỉ có ở đây */}
          <div className={`${card} space-y-2.5`}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className={`truncate text-base font-bold ${primaryText}`}>{character.daoName}</h2>
                <p className="text-xs font-medium text-cyan-400">
                  {character.realmName} ({subRealmLabel(snapshot)}) · <span className={secondary}>Tuổi đạo {formatNumber(character.daoAgeDays)} ngày</span>
                </p>
                <div className="mt-1.5">
                  {snapshot.equippedTitleId ? (
                    <button onClick={() => setTab('thanh-tuu')} title="Đổi danh hiệu">
                      <DanhHieuBadge id={snapshot.equippedTitleId} />
                    </button>
                  ) : (
                    <button onClick={() => setTab('thanh-tuu')} className="inline-flex min-h-[36px] items-center text-xs font-semibold text-amber-300/90 underline-offset-2 hover:underline">
                      + Chọn danh hiệu
                    </button>
                  )}
                </div>
              </div>
              <button
                onClick={() => {
                  setNewName(character.daoName);
                  setEditing((v) => !v);
                }}
                title="Đổi tên & ảnh đại diện"
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#F3EEE3]/10 bg-[#14161F] ${secondary} transition hover:text-[#F3EEE3]`}
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="rounded-xl border border-[#F3EEE3]/10 bg-[#14161F] p-3">
              {snapshot.needsSetup ? (
                <div className={`text-sm font-bold ${muted}`}>Phàm Nhân — Chưa Khai Linh</div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-block rounded border border-[#F3EEE3]/10 px-2 py-0.5 text-sm font-bold ${tcStyle.className}`}
                      style={tcStyle.style as CSSProperties}
                    >
                      {character.spiritRootName}
                    </span>
                    <span className={`text-[11px] ${muted}`}>Bản mệnh hệ {character.primaryElement}</span>
                  </div>
                  <p className={`mt-1.5 text-[11px] italic ${muted}`}>{flavorText(character.qiClass, character.qiGrade)}</p>
                </>
              )}
              {/* D-54: gộp "Hấp thu" vào dòng tốc độ (bảng Chỉ Số bên dưới đã có Hấp Thu) */}
              {/* D-58: tốc độ 0 không có nghĩa gì — thay bằng lý do và lối đi tiếp */}
              {!snapshot.needsSetup && rate < 0.05 ? (
                <button
                  type="button"
                  onClick={() => setActiveTab('dong-phu')}
                  className="mt-2.5 flex min-h-[40px] w-full items-center justify-between gap-2 border-t border-[#F3EEE3]/10 pt-2.5 text-left"
                >
                  <span className={`text-[11px] ${muted}`}>
                    {snapshot.currentBalance > 0
                      ? 'Chưa sinh tu vi: số dư tính tu luyện bị chặn theo thu nhập đã ghi (đang quá thấp). Ghi lại khoản lương gần nhất ở Động phủ.'
                      : 'Túi Càn Khôn đang trống nên chưa sinh tu vi. Cập nhật số dư ở Động phủ để bắt đầu tu luyện.'}
                  </span>
                  <span className="shrink-0 text-xs font-bold text-amber-300">Động phủ ›</span>
                </button>
              ) : (
                <div className="mt-2.5 flex items-baseline justify-between gap-2 border-t border-[#F3EEE3]/10 pt-2.5">
                  <span className={`shrink-0 whitespace-nowrap text-[11px] ${muted}`}>Tốc độ tu luyện</span>
                  <span className={`tabular-nums text-sm font-bold ${primaryText}`}>
                    {formatNumber(Math.round(rate * 10) / 10)} / giờ
                    {!snapshot.needsSetup && <span className={`ml-1.5 text-[11px] font-medium ${muted}`}>×{multiplier.toFixed(2).replace('.', ',')} nhờ tư chất</span>}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Nhân vật + trang bị quanh người */}
          <div className="relative flex flex-col items-center justify-center gap-6 overflow-hidden rounded-3xl border border-[#F3EEE3]/10 bg-gradient-to-b from-[#1B1E2A] to-[#14161F] px-3 py-4">
            <div className="pointer-events-none absolute h-64 w-64 rounded-full bg-amber-500/10 blur-[80px]" />
            <div className="relative flex w-full max-w-[400px] items-stretch justify-between gap-1">
              <div className="relative z-[4] flex flex-col justify-between gap-2">{LEFT_COLUMN.map(renderRingSlot)}</div>
              {/* D-24: nhân vật đứng toàn thân ở giữa (như SIU), ảnh đại diện dời lên góc trên phải */}
              <div className="relative flex min-w-0 flex-1 items-end justify-center">
                <span aria-hidden="true" className="ho-so-hao-quang" style={{'--aura': tierColor(character.qiClass)} as CSSProperties} />
                <KhiBayLuon outfit={standingOutfit} gender={standingGender} lop="sau" className="khi-hs" />
                {ntDung && (
                  <img
                    src={nguyenThanImage(ntDung.id)}
                    alt=""
                    aria-hidden="true"
                    className="phap-tuong-xem ho-so-nt pointer-events-none absolute bottom-10 left-1/2 h-[380px] w-auto max-w-none -translate-x-1/2"
                  />
                )}
                <img
                  src={outfitImage(standingOutfit, standingGender)}
                  alt={`${character.daoName} toàn thân`}
                  className="animate-dong-phu-tho relative z-[2] h-[360px] w-auto max-w-full object-contain object-bottom drop-shadow-[0_10px_14px_rgba(0,0,0,0.5)]"
                />
                <KhiBayLuon outfit={standingOutfit} gender={standingGender} lop="truoc" className="khi-hs" />
              </div>
              <div className="relative z-[4] flex flex-col justify-between gap-2">{RIGHT_COLUMN.map(renderRingSlot)}</div>
            </div>
            <div className="relative grid w-full max-w-[320px] grid-cols-3 justify-items-center gap-2">
              {/* D-40: ô Nguyên Thần (mở từ Nguyên Anh) */}
              {(() => {
                const nt = nguyenThanDef(equippedNguyenThan(snapshot)?.id);
                const ntRung = nt ? toRung(tierIndex(nt.tier)) : 1;
                const ntF = bacFrame(ntRung, nt ? tierInfo(nt.tier).color : 'rgba(251,191,36,0.35)', '#000');
                return (
                  <button type="button" onClick={() => setTab('nguyen-than')} className="flex flex-col items-center gap-1.5" title="Nguyên Thần">
                    <div className={`${ntF.className} flex h-20 w-20 items-center justify-center rounded-2xl ${canSpin(snapshot) && !nt ? 'nt-moi' : ''}`} style={ntF.style}>
                      {nt ? (
                        <>
                          <BacSau rung={ntRung} />
                          <img src={nguyenThanImage(nt.id)} alt="" className="relative z-[1] h-full w-full object-cover" style={{mixBlendMode: 'screen'}} />
                          <BacTruoc rung={ntRung} />
                        </>
                      ) : (
                        <Sparkles className="h-7 w-7 text-amber-300/50" />
                      )}
                    </div>
                    <span className="max-w-[6rem] truncate text-[11px] text-amber-200">{nt ? nt.name : canSpin(snapshot) ? 'Quay Nguyên Thần' : 'Nguyên Thần'}</span>
                  </button>
                );
              })()}
              {/* D-45: ô Pháp bảo (giữa Nguyên Thần và Linh Thú), bấm để đổi */}
              <button type="button" onClick={() => setTab('phap-bao')} className="flex flex-col items-center gap-1.5" title="Pháp bảo">
                {pbDung ? (
                  <PhapBaoTile id={pbDung.id} size={80} glow />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-sky-400/35 bg-black">
                    <Gem className="h-7 w-7 text-sky-300/50" />
                  </div>
                )}
                <span className="max-w-[6rem] truncate text-[11px] text-sky-300">{pbDef ? pbDef.name : 'Pháp bảo'}</span>
              </button>
              <button
                type="button"
                onClick={() => (ofType('pet').length ? setTab('pets') : setActiveTab('tang-bao-cac'))}
                className="flex flex-col items-center gap-1.5"
                title={beast ? 'Đổi Linh Thú đồng hành' : 'Tới Tàng Bảo Các mua trứng Linh Thú'}
              >
                <LinhThuIcon petId={beast ? beast.id : null} size={80} />
                <span className="max-w-[6rem] truncate text-[11px] text-emerald-300">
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
                        <button type="button" onClick={() => setGearInfoId(g.itemId)} title="Xem chi tiết" className="flex min-w-0 items-center gap-2 text-left">
                          <span className={`relative block h-10 w-10 shrink-0 overflow-hidden rounded-lg border-2 p-0.5 ${gearFrameClass(g.meta?.qiClass, g.meta?.qiGrade)}`}>
                            <img src={inventoryImage(g)} alt="" className="h-full w-full object-contain" />
                          </span>
                          <span className="min-w-0">
                            <span className={`block truncate text-[11px] ${primaryText}`}>{inventoryName(g)}</span>
                            <span className="block font-mono text-[10px] text-[#F3EEE3]/60">
                              {STAT_KEYS.filter((k) => statsOfGear(g)[k.key] > 0)
                                .map((k) => `+${statsOfGear(g)[k.key]} ${k.label}`)
                                .join(' · ')}
                            </span>
                          </span>
                        </button>
                        {equipButton(g, 'Gỡ Ra', 'Mặc')}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {!snapshot.needsSetup && <ChiSoPanel />}
        </div>
      )}

      {gearInfoId &&
        (() => {
          const g = inventory.find((i) => i.itemId === gearInfoId);
          if (!g) return null;
          const worn = !g.equipped ? inventory.find((i) => i.itemType === 'gear' && i.equipped && i.meta?.slot === g.meta?.slot) : undefined;
          return (
            <div className="fixed inset-0 z-[96] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md" onClick={() => setGearInfoId(null)}>
              <div className="relative w-full max-w-xs rounded-3xl border border-[#F3EEE3]/15 bg-[#1B1E2A] p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => setGearInfoId(null)} aria-label="Đóng" className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full text-[#F3EEE3]/60">
                  <X className="h-4 w-4" />
                </button>
                <GearDetail
                  item={g}
                  compare={worn}
                  actions={
                    <div className="flex justify-center gap-2 pt-1">
                      {equipButton(g, 'Gỡ Ra', 'Mặc')}
                      {g.equipped && (
                        <button
                          onClick={() => {
                            const sl = [...LEFT_COLUMN, ...RIGHT_COLUMN].find((x) => x.key === g.meta?.slot);
                            setGearInfoId(null);
                            if (sl) setSelectedSlot(sl);
                          }}
                          className="shrink-0 rounded-xl border border-[#F3EEE3]/20 px-3 py-1.5 text-xs font-semibold text-[#F3EEE3]/85"
                        >
                          Đổi Đồ
                        </button>
                      )}
                    </div>
                  }
                />
              </div>
            </div>
          );
        })()}

      {tab === 'inventory' && <TuiDoPanel onUseRootPill={(k) => void onUseRootPill(k)} />}

      {pillPhase !== 'idle' && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="w-full max-w-xs space-y-4 rounded-3xl border border-purple-500/40 bg-[#14161F] p-6 text-center shadow-2xl">
            {pillPhase === 'running' ? (
              <div className="space-y-3 py-6">
                <div className="mx-auto flex h-20 w-20 animate-spin items-center justify-center rounded-full border-4 border-purple-500 border-t-transparent"><ThaiCuc className="h-9 w-9 text-purple-200" /></div>
                <p className="animate-pulse text-xs font-semibold text-purple-300">Dược lực thẩm thấu kinh mạch...</p>
              </div>
            ) : (
              pillResult && (
                <>
                  <div className={`font-mono text-[11px] tracking-widest uppercase ${pillResult.success ? 'text-amber-300' : 'text-rose-300'}`}>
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

      {tab === 'nguyen-than' && <NguyenThanPanel />}
      {tab === 'phap-bao' && (
        <section aria-label="Pháp bảo" className="space-y-2">
          <h3 className="font-display text-base font-semibold text-[#F3EEE3]">Pháp Bảo</h3>
          <p className="text-xs text-[#F3EEE3]/70">Đeo 1 món; chỉ số cộng vào Chỉ Số (chiến đấu làm sau). Món đang đeo lơ lửng bên trái nhân vật ở Động phủ.</p>
          <PhapBaoList />
        </section>
      )}

      {/* D-59: màn Linh Thú riêng (đồng hành, nuôi dưỡng sắp mở, bộ sưu tập) */}
      {tab === 'pets' && <LinhThuPanel />}

      {tab === 'thanh-tuu' && <ThanhTuuScreen embedded />}
      {tab === 'xep-hang' && <BangXepHang />}
      {tab === 'account' && <TaiKhoanPanel />}
      {tab === 'admin' && isAdmin && <AdminPanel />}
    </div>
  );
}
