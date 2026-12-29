import {isStackable} from '../data/shopLogic';
import {Check, Lock, Search, X} from 'lucide-react';
import {VeIcon, type VeIconName} from '../components/VeIcon';
import {useState, type CSSProperties} from 'react';
import {balance} from '../config/balance';
import {
  gearFrameClass,
  BACKGROUND_IMAGE,
  dropRateLines,
  inventoryImage,
  inventoryName,
  isEgg,
  isGearBox,
  ITEM_META,
  OUTFIT_OF_ITEM,
  SHOP_CATEGORIES,
  SHOP_HEADER_IMAGE,
} from '../config/baoCac';
import {GearDetail} from '../components/GearDetail';
import {rootNameStyle} from '../config/linhCan';
import {PhapBaoShop} from '../components/PhapBao';
import {CongPhapShop} from '../components/CongPhap';
import {DEFAULT_GENDER, ITEM_ICONS, outfitAvailable, outfitImage} from '../config/ngoaiHinh';
import {KhiBayLuon} from '../components/KhiBayLuon';
import {achievementOfOutfit, isTienY, khongBan, nguonTienY, tienYPham} from '../data/tienY';
import {ACHIEVEMENT_TEXT} from '../config/thanhTuu';

const PHAM_TEN = {linh: 'Linh', huyen: 'Huyền', dia: 'Địa', thien: 'Thiên'} as const;
import {AvatarFrame} from '../components/AvatarFrame';
import {formatNumber} from '../lib/format';
import {useAppStore} from '../store/useAppStore';
import {useNgoaiHinhDemo} from '../store/useNgoaiHinhDemo';
import {ThanKhaiMo, useKhaiMo} from '../components/ThanKhaiMo';
import {classInfo, gradeInfo, QI_CLASSES} from '../config/linhCan';
import type {ShopItem, ShopItemType} from '../types';

/**
 * D-23 — Tàng Bảo Các dựng theo Trân Bảo Các của SIU Chinese: ảnh đầu trang + lời dẫn, tài sản hiện có,
 * thẻ danh mục, lưới vật phẩm có ảnh, tên Hán, mô tả, khóa mở bán, giá và nút "Đổi Bảo Vật".
 * Khác SIU: trả bằng Điểm cống hiến (CH) và không bán đan dược hay thứ gì tăng tu vi (INV-10).
 */
const surface = 'bg-[#14161F]';
const surfaceAlt = 'bg-[#1B1E2A]';
const line = 'border-[#F3EEE3]/10';
const primary = 'text-[#F3EEE3]';
const secondary = 'text-[#F3EEE3]/70';
const muted = 'text-[#F3EEE3]/60';

/** D-46 → D-71: biểu tượng thẻ danh mục — ảnh vẽ (VeIcon) thay icon nét. */
const CATEGORY_ICON: Partial<Record<ShopItemType, VeIconName>> = {
  pill: 'dan-duoc',
  'gear-box': 'trang-bi',
  egg: 'trung',
  frame: 'khung',
  background: 'nen',
  outfit: 'ngoai-trang',
  souvenir: 'tui-do',
  'phap-bao': 'phap-bao',
  'cong-phap': 'cong-phap',
};
/** D-53: Ngoại trang, Khung ảnh, Nền Động phủ gộp chung một mục "Ngoại Hình", bên trong có mục con. */
const NGOAI_HINH: ShopItemType[] = ['outfit', 'frame', 'background'];
const CH = <img src={ITEM_ICONS.diemCongHien} alt="" className="inline-block h-[1.1em] w-[1.1em] object-contain align-[-0.18em]" />;

const CATEGORY_BADGE: Record<ShopItemType, string> = {
  pill: 'ĐAN DƯỢC',
  'gear-box': 'TRANG BỊ',
  egg: 'LINH THÚ',
  frame: 'KHUNG',
  background: 'NỀN',
  outfit: 'NGOẠI TRANG',
  souvenir: 'LƯU NIỆM',
  'phap-tuong': 'PHÁP TƯỚNG',
  'phap-bao': 'PHÁP BẢO',
  'cong-phap': 'CÔNG PHÁP',
};

function lockReason(item: ShopItem, realmKey: string, fullDay7: number): string | null {
  if (khongBan(item.id)) return 'Không bán';
  if (!item.unlock) return null;
  if ('realm' in item.unlock) {
    const req = balance.realms.findIndex((r) => r.key === (item.unlock as {realm: string}).realm);
    const cur = balance.realms.findIndex((r) => r.key === realmKey);
    return cur >= req ? null : `Mở bán từ ${balance.realms[req]?.name ?? ''}`;
  }
  if ('fullDayStreak7' in item.unlock) {
    return fullDay7 >= item.unlock.fullDayStreak7 ? null : 'Mở bán khi viên mãn chuỗi 7 ngày';
  }
  return null;
}

export function TangBaoCacScreen() {
  const adminFree = useAppStore((s) => s.isAdmin && s.adminCfg.freeShop);
  const snapshot = useAppStore((s) => s.snapshot);
  const buyItem = useAppStore((s) => s.buyItemMock);
  const lastOpened = useAppStore((s) => s.lastOpened);
  const clearLastOpened = useAppStore((s) => s.clearLastOpened);
  const isDemo = useAppStore((s) => s.repoKind) === 'mock';
  const demoGender = useNgoaiHinhDemo((s) => s.gender);
  const gender = (isDemo ? demoGender : null) ?? snapshot?.character.gender ?? DEFAULT_GENDER;
  const [category, setCategory] = useState<ShopItemType>('pill');
  const [rateItem, setRateItem] = useState<ShopItem | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [buying, setBuying] = useState<string | null>(null);
  // D-27: số lượng muốn mua của từng món (đan, hộp mù, trứng).
  const [qtyOf, setQtyOf] = useState<Record<string, number>>({});
  /** D-61: hộp mù / trứng vừa mở để "Mở tiếp" cùng số lượng. */
  const [lastBuy, setLastBuy] = useState<{id: string; qty: number} | null>(null);
  const lastOpenedList = useAppStore((s) => s.lastOpenedList);
  const lastAutoSold = useAppStore((s) => s.lastAutoSold);
  const autoSellTiers = useAppStore((s) => s.autoSellTiers);
  const setAutoSellTiers = useAppStore((s) => s.setAutoSellTiers);
  // D-62: đồ Thiên/Thần vừa khai mở (trang bị Thiên/Thần Cấp, Linh Thú Thần) → màn khai mở riêng.
  const moList = lastOpenedList.length ? lastOpenedList : lastOpened ? [lastOpened] : [];
  const bacMo = (it: (typeof moList)[number]): 0 | 1 | 2 =>
    it.itemType === 'gear' ? (it.meta?.qiClass === 'than' ? 2 : it.meta?.qiClass === 'thien' ? 1 : 0) : it.itemType === 'pet' && it.meta?.petId?.startsWith('than-') ? 2 : 0;
  const moBest = moList.reduce((m, it) => Math.max(m, bacMo(it)), 0);
  const moTop = moBest ? moList.find((it) => bacMo(it) === moBest) : undefined;
  const khaiMo = useKhaiMo(moTop ? moList : null);

  if (!snapshot) return null;
  const {character, shopItems, inventory} = snapshot;
  const items = shopItems.filter(
    (i) => i.type === category && !(i.type === 'outfit' && OUTFIT_OF_ITEM[i.id] && !outfitAvailable(OUTFIT_OF_ITEM[i.id], gender)),
  );

  const renderImage = (item: ShopItem) => {
    if (item.type === 'frame') {
      return (
        <div className={`relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border ${line} ${surfaceAlt} p-3`}>
          <div className={`mb-1 text-xs font-semibold ${muted}`}>Xem trước khung</div>
          <AvatarFrame frameId={item.id} element={character.primaryElement} size={112} outfitItemId={character.equippedOutfitId} />
        </div>
      );
    }
    let src: string | undefined = ITEM_META[item.id]?.image;
    if (item.type === 'background') src = BACKGROUND_IMAGE[item.id];
    if (item.type === 'phap-tuong') {
      return (
        <div className="relative mx-auto aspect-[3/4] w-full max-w-[240px] overflow-hidden rounded-2xl border border-[#F3EEE3]/10 bg-black">
          <img src={ITEM_META[item.id]?.image} alt="" className="phap-tuong-xem h-full w-full object-contain" />
        </div>
      );
    }
    if (item.type === 'outfit' && OUTFIT_OF_ITEM[item.id]) src = outfitImage(OUTFIT_OF_ITEM[item.id], gender);
    const blind = isGearBox(item.id) || isEgg(item.id);
    return (
      <button
        type="button"
        onClick={blind ? () => setRateItem(item) : undefined}
        className={`group relative mx-auto w-full overflow-hidden rounded-2xl border ${line} ${
          item.type === 'background' ? 'aspect-video' : 'aspect-square max-w-[220px]'
        } ${item.type === 'outfit' ? 'bg-gradient-to-b from-[#1B1E2A] to-[#14161F]' : item.type === 'pill' ? 'dan-nen' : surfaceAlt}`}
      >
        {item.type === 'outfit' && OUTFIT_OF_ITEM[item.id] && <KhiBayLuon outfit={OUTFIT_OF_ITEM[item.id]} gender={gender} lop="sau" className="khi-xem" />}
        {src && (
          <img
            src={src}
            alt=""
            className={`relative z-[2] h-full w-full ${item.type === 'outfit' || item.type === 'souvenir' || item.type === 'pill' ? 'object-contain p-3' : 'object-cover'}`}
          />
        )}
        {item.type === 'outfit' && OUTFIT_OF_ITEM[item.id] && <KhiBayLuon outfit={OUTFIT_OF_ITEM[item.id]} gender={gender} lop="truoc" className="khi-xem" />}
        {blind && (
          <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-black/60 py-1.5 text-[11px] font-bold text-white">
            <Search className="h-3.5 w-3.5" /> Xem tỉ lệ nhận được
          </span>
        )}
      </button>
    );
  };

  // D-76: bấm 1 món trong danh sách vừa mở → xem chi tiết
  const [openedInfo, setOpenedInfo] = useState<string | null>(null);
  const opened = lastOpened ? {name: inventoryName(lastOpened), image: inventoryImage(lastOpened)} : null;
  const openedStyle =
    lastOpened?.itemType === 'gear' && lastOpened.meta?.qiClass && lastOpened.meta.qiGrade
      ? rootNameStyle(lastOpened.meta.qiClass, lastOpened.meta.qiGrade)
      : null;

  const detailBody = (item: ShopItem) => {
    const meta = ITEM_META[item.id];
    const locked = khongBan(item.id) ? 'Không bán' : adminFree ? null : lockReason(item, character.realmKey, character.fullDayStreak7Count);
    const blind = isGearBox(item.id) || isEgg(item.id);
    const isPill = item.type === 'pill';
    const pillCount = isPill ? inventory.filter((i) => i.itemType === 'pill' && i.meta?.pillId === item.id).length : 0;
    const owned = !blind && !isPill && inventory.some((i) => i.itemId === item.id);
    const stack = isStackable(item.id);
    const qty = stack ? qtyOf[item.id] ?? 1 : 1;
    const setQty = (n: number) => setQtyOf((m) => ({...m, [item.id]: Math.max(1, Math.min(balance.shopMaxQty, Math.floor(n) || 1))}));
    const canAfford = adminFree || character.meritPoints >= item.price * qty;
    return (
      <div className="space-y-4">
          <div className="space-y-3">
            {renderImage(item)}
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className={`text-base font-bold ${primary}`}>{item.name}</h3>
                {meta && <div className="text-xs font-bold text-cyan-400">{meta.chinese}</div>}
              </div>
              <span className={`rounded-full border ${line} ${surfaceAlt} px-2 py-0.5 font-mono text-[11px] ${secondary}`}>
                {CATEGORY_BADGE[item.type]}
              </span>
            </div>
            {meta && <p className={`min-h-[40px] text-xs leading-relaxed ${secondary}`}>{meta.description}</p>}
            {/* D-57/57b: tiên y — mỗi bộ một nguồn: bán (giá ×100), chỉ quay ra từ Bảo Hạp, hoặc chỉ thưởng thành tựu khó */}
            {item.type === 'outfit' && isTienY(item.id) && (
              <p className="text-[11px] leading-relaxed font-semibold text-amber-200/90">
                ✦ Tiên y phẩm {PHAM_TEN[tienYPham(item.id, gender) ?? 'linh']}: có hiệu ứng riêng.
                {nguonTienY(item.id) === 'quay' &&
                  ` Không bán — chỉ có cơ duyên nhận từ Bảo Hạp Pháp Bảo (${String(balance.phapBao.tienYRate * 100).replace('.', ',')}% mỗi hộp).`}
                {nguonTienY(item.id) === 'thanh-tuu' &&
                  ` Không bán — chỉ nhận khi đạt thành tựu “${ACHIEVEMENT_TEXT[achievementOfOutfit(item.id)!]?.title ?? ''}”.`}
              </p>
            )}
            {isPill && <p className="text-[11px] font-semibold text-cyan-300">Đang có: {pillCount} viên</p>}
            {locked && locked !== 'Không bán' && (
              <p className="flex items-center gap-1 text-[11px] font-semibold text-rose-300/90">
                <Lock className="h-3 w-3" /> {locked}
              </p>
            )}
          </div>
          {stack && !locked && (
            <div className={`flex items-center justify-between gap-2 border-t ${line} pt-3`}>
              <span className={`text-xs ${secondary}`}>Số lượng</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setQty(qty - 1)}
                  className={`h-8 w-8 rounded-lg border ${line} ${surfaceAlt} text-sm font-bold ${primary}`}
                  aria-label="Giảm số lượng"
                >
                  −
                </button>
                <input
                  inputMode="numeric"
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value.replace(/\D/g, '')))}
                  className={`h-8 w-12 rounded-lg border ${line} bg-[#14161F] text-center font-mono text-sm font-bold ${primary}`}
                  aria-label="Số lượng muốn mua"
                />
                <button
                  type="button"
                  onClick={() => setQty(qty + 1)}
                  className={`h-8 w-8 rounded-lg border ${line} ${surfaceAlt} text-sm font-bold ${primary}`}
                  aria-label="Tăng số lượng"
                >
                  +
                </button>
                {/* D-70b: +5 / +10 cộng dồn mỗi lần bấm (đang 1 thì thành 5 / 10), tối đa shopMaxQty */}
                {[5, 10].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setQty(qty === 1 ? n : qty + n)}
                    disabled={qty >= balance.shopMaxQty}
                    className={`h-8 rounded-lg border ${line} ${surfaceAlt} px-2 font-mono text-[11px] ${secondary} disabled:opacity-40`}
                  >
                    +{n}
                  </button>
                ))}
              </div>
            </div>
          )}
          {/* D-71: bán nhanh — chọn phẩm cấp, mở ra trang bị phẩm đó thì tự phân rã ra CH luôn */}
          {isGearBox(item.id) && (
            <div className={`rounded-xl border ${line} ${surfaceAlt} p-2.5 text-left`}>
              <p className={`flex items-center gap-1.5 text-[12px] font-semibold ${primary}`}>
                <VeIcon name="ban-nhanh" className="h-5 w-5" />
                Bán nhanh khi mở
                <span className={`font-normal ${muted}`}> · trang bị phẩm đã chọn tự phân rã ra CH</span>
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {QI_CLASSES.map((q) => {
                  const on = autoSellTiers.includes(q);
                  return (
                    <button
                      key={q}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setAutoSellTiers(on ? autoSellTiers.filter((x) => x !== q) : [...autoSellTiers, q])}
                      className={`flex min-h-[32px] items-center gap-1 rounded-full border px-2.5 text-[11.5px] font-bold transition ${on ? 'border-rose-400/70 bg-rose-500/20 text-rose-100' : `${line} ${secondary}`}`}
                    >
                      <span aria-hidden="true" className={`flex h-3.5 w-3.5 items-center justify-center rounded border ${on ? 'border-rose-300 bg-rose-400 text-[#14161F]' : 'border-[#F3EEE3]/30'}`}>
                        {on && <Check className="h-3 w-3" strokeWidth={3} />}
                      </span>
                      {classInfo(q).name.replace(/ Cấp$/i, '')}
                    </button>
                  );
                })}
              </div>
              {autoSellTiers.some((q) => q === 'thien' || q === 'than') && <p className="mt-1.5 text-[11px] text-amber-300">Đang chọn bán cả đồ Thiên / Thần — đồ hiếm sẽ bị phân rã luôn.</p>}
            </div>
          )}
          <div className={`flex items-center justify-between border-t ${line} pt-3`}>
            <div className="flex flex-col font-mono text-sm font-bold text-amber-300">
              {khongBan(item.id) ? <span className="font-sans text-xs text-fuchsia-300">Không bán</span> : <span>{CH} {formatNumber(item.price * qty)} CH</span>}
              {qty > 1 && <span className={`text-[11px] font-normal ${muted}`}>{formatNumber(item.price)} CH × {qty}</span>}
            </div>
            <button
              onClick={async () => {
                setBuying(item.id);
                await buyItem(item.id, qty);
                setBuying(null);
                if (blind) setLastBuy({id: item.id, qty});
              }}
              disabled={owned || !!locked || !canAfford || buying !== null}
              className={`rounded-xl px-4 py-2 text-xs font-semibold shadow-md transition ${
                owned || locked || !canAfford
                  ? `cursor-not-allowed border ${line} ${surfaceAlt} ${muted}`
                  : 'bg-[#F3EEE3] text-[#14161F] hover:opacity-90'
              }`}
            >
              {buying === item.id
                ? 'Đang khai mở...'
                : owned
                  ? 'Đã Sở Hữu'
                  : locked
                    ? locked === 'Không bán'
                      ? 'Không Bán'
                      : 'Chưa Mở Bán'
                    : !canAfford
                      ? 'Thiếu CH'
                      : blind
                        ? 'Khai Mở Bảo Vật'
                        : isPill
                          ? 'Mua Đan'
                          : 'Đổi Bảo Vật'}
            </button>
          </div>
        </div>
    );
  };

  const shortLock = (s: string) => s.replace('Mở bán từ ', 'Từ ').replace('Mở bán khi viên mãn chuỗi 7 ngày', 'Chuỗi 7 ngày');
  const renderThumb = (item: ShopItem) => {
    if (item.type === 'frame') {
      return (
        <div className={`flex aspect-square w-full items-center justify-center ${surfaceAlt}`}>
          <AvatarFrame frameId={item.id} element={character.primaryElement} size={72} outfitItemId={character.equippedOutfitId} />
        </div>
      );
    }
    if (item.type === 'phap-tuong') {
      return (
        <div className="aspect-[3/4] w-full overflow-hidden bg-black">
          <img src={ITEM_META[item.id]?.image} alt="" className="phap-tuong-xem h-full w-full object-contain" />
        </div>
      );
    }
    let src: string | undefined = ITEM_META[item.id]?.image;
    if (item.type === 'background') src = BACKGROUND_IMAGE[item.id];
    if (item.type === 'outfit' && OUTFIT_OF_ITEM[item.id]) src = outfitImage(OUTFIT_OF_ITEM[item.id], gender);
    const contain = item.type === 'outfit' || item.type === 'souvenir' || item.type === 'pill';
    return (
      <div className={`relative aspect-square w-full overflow-hidden ${item.type === 'outfit' ? 'bg-gradient-to-b from-[#1B1E2A] to-[#14161F]' : item.type === 'pill' ? 'dan-nen' : surfaceAlt}`}>
        {item.type === 'outfit' && OUTFIT_OF_ITEM[item.id] && <KhiBayLuon outfit={OUTFIT_OF_ITEM[item.id]} gender={gender} lop="sau" className="khi-the" />}
        {src && <img src={src} alt="" loading="lazy" className={`relative z-[2] h-full w-full ${contain ? 'object-contain p-1.5' : 'object-cover'}`} />}
        {item.type === 'outfit' && OUTFIT_OF_ITEM[item.id] && <KhiBayLuon outfit={OUTFIT_OF_ITEM[item.id]} gender={gender} lop="truoc" className="khi-the" />}
      </div>
    );
  };
  const detailItem = detailId ? shopItems.find((i) => i.id === detailId) ?? null : null;

  return (
    <div className="space-y-4 px-4 pt-4 pb-8">
      {/* D-34: đầu trang gọn — tên + số CH đang có */}
      <div className={`flex items-center gap-3 rounded-2xl border ${line} ${surfaceAlt} p-3`}>
        <img src={SHOP_HEADER_IMAGE} alt="" className={`h-12 w-12 shrink-0 rounded-xl border ${line} object-cover`} />
        <div className="min-w-0 flex-1">
          <h2 className={`text-lg leading-tight font-bold ${primary}`}>Tàng Bảo Các</h2>
          <p className={`truncate text-[11.5px] ${muted}`}>Đổi bằng Điểm cống hiến</p>
        </div>
        <div className="shrink-0 text-right">
          <div className={`text-[11px] font-semibold ${muted}`}>Đang có</div>
          <div className="font-mono text-base font-bold text-amber-300">{CH} {formatNumber(character.meritPoints)}</div>
        </div>
      </div>
      {adminFree && <div className="-mt-2 text-center text-[11px] font-bold text-rose-300">Admin: mua miễn phí, bỏ khóa mở bán</div>}

      {/* Danh mục */}
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        {SHOP_CATEGORIES.filter((c) => !NGOAI_HINH.includes(c.id) || c.id === NGOAI_HINH.find((k) => SHOP_CATEGORIES.some((x) => x.id === k))).map((cat) => {
          const nhom = NGOAI_HINH.includes(cat.id);
          const on = nhom ? NGOAI_HINH.includes(category) : category === cat.id;
          const Icon = nhom ? 'ngoai-trang' : CATEGORY_ICON[cat.id];
          return (
            <button
              key={nhom ? 'ngoai-hinh' : cat.id}
              onClick={() => setCategory(nhom ? 'outfit' : cat.id)}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-xs font-bold transition ${
                on ? 'bg-[#F3EEE3] text-[#14161F] shadow-md' : `border ${line} ${surfaceAlt} ${secondary}`
              }`}
            >
              {Icon ? <VeIcon name={Icon} className="h-5 w-5" /> : null}
              {nhom ? 'Ngoại Hình' : cat.label}
            </button>
          );
        })}
      </div>
      {NGOAI_HINH.includes(category) && (
        <div className="-mt-1 flex gap-1.5">
          {SHOP_CATEGORIES.filter((c) => NGOAI_HINH.includes(c.id))
            .sort((a, b) => NGOAI_HINH.indexOf(a.id) - NGOAI_HINH.indexOf(b.id))
            .map((c) => {
              const Icon = CATEGORY_ICON[c.id];
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  aria-pressed={category === c.id}
                  className={`inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-lg border px-1.5 text-[11px] font-semibold transition ${
                    category === c.id ? 'border-amber-300/60 bg-amber-300/15 text-amber-100' : `${line} ${secondary}`
                  }`}
                >
                  {Icon ? <VeIcon name={Icon} className="h-5 w-5" /> : null}
                  {c.id === 'frame' ? 'Khung Ảnh' : c.id === 'background' ? 'Nền Động Phủ' : c.label}
                </button>
              );
            })}
        </div>
      )}

      {/* D-45: Pháp bảo — Bảo Hạp (hộp mù) + danh sách trong hộp */}
      {category === 'phap-bao' && <PhapBaoShop />}
      {category === 'cong-phap' && <CongPhapShop />}

      {/* D-54: lưới 3 cột (trước 2 cột, ô quá to) — bấm một món để xem chi tiết và đổi */}
      <div className={`grid grid-cols-3 gap-2 ${category === 'phap-bao' || category === 'cong-phap' ? 'hidden' : ''}`}>
        {items.map((item) => {
          const locked = adminFree ? null : lockReason(item, character.realmKey, character.fullDayStreak7Count);
          const blind = isGearBox(item.id) || isEgg(item.id);
          const isPill = item.type === 'pill';
          const pillCount = isPill ? inventory.filter((i) => i.itemType === 'pill' && i.meta?.pillId === item.id).length : 0;
          const owned = !blind && !isPill && inventory.some((i) => i.itemId === item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setDetailId(item.id)}
              className={`flex flex-col overflow-hidden rounded-xl border ${line} ${surface} text-left transition hover:border-[#3FA38A]/50 active:scale-[0.98]`}
            >
              <div className="relative">
                {renderThumb(item)}
                {owned && (
                  <span className="absolute top-1 right-1 rounded-full bg-emerald-400 px-1.5 py-px text-[11px] font-bold text-[#14161F]">Đã có</span>
                )}
                {pillCount > 0 && (
                  <span className="absolute top-1 right-1 rounded-full bg-cyan-400 px-1.5 py-px text-[10px] font-bold text-[#14161F]">×{pillCount}</span>
                )}
                {locked && (
                  <span className="absolute bottom-1 left-1 flex max-w-[calc(100%-8px)] items-center gap-0.5 truncate rounded-full bg-black/75 px-1.5 py-px text-[11px] font-semibold text-rose-200">
                    <Lock className="h-2.5 w-2.5" /> {shortLock(locked)}
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col justify-between gap-1 p-2">
                <div className={`line-clamp-2 text-[11.5px] leading-tight font-semibold ${primary}`}>{item.name}</div>
                {khongBan(item.id) ? (
                  <div className="text-[11px] font-bold text-fuchsia-300">{nguonTienY(item.id) === 'quay' ? 'Cơ duyên Bảo Hạp' : 'Thưởng thành tựu'}</div>
                ) : (
                  <div className="tabular-nums text-[11.5px] font-bold text-amber-300">{CH} {formatNumber(item.price)}</div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* D-34: bảng chi tiết một món (trượt lên từ đáy) */}
      {detailItem && (
        <div className="fixed inset-0 z-[85] flex items-end justify-center bg-black/70 backdrop-blur-sm" onClick={() => setDetailId(null)}>
          <div
            className={`relative max-h-[88vh] w-full max-w-[480px] overflow-y-auto rounded-t-3xl border ${line} ${surface} p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl`}
            onClick={(e) => e.stopPropagation()}
          >
            <button onClick={() => setDetailId(null)} aria-label="Đóng" className={`absolute top-3 right-3 z-10 rounded-full bg-black/40 p-1.5 ${secondary}`}>
              <X className="h-4 w-4" />
            </button>
            {detailBody(detailItem)}
          </div>
        </div>
      )}

      {category === 'pill' && (
      <p className={`text-center text-[11px] ${muted}`}>
        Đan dược chỉ để phá cảnh và rèn tư chất, không tự sinh tu vi — tu vi vẫn chỉ đến từ linh thạch đạo hữu giữ được.
      </p>
      )}

      {/* Cửa sổ mô tả + tỉ lệ hộp mù (như SIU) */}
      {rateItem && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4 backdrop-blur-md" onClick={() => setRateItem(null)}>
          <div
            className={`relative w-full max-w-sm space-y-4 rounded-3xl border ${line} ${surface} p-5 shadow-2xl`}
            onClick={(e) => e.stopPropagation()}
          >
            <button onClick={() => setRateItem(null)} className={`absolute top-3 right-3 ${secondary}`}>
              <X className="h-4 w-4" />
            </button>
            <div className={`mx-auto aspect-square w-full max-w-[160px] overflow-hidden rounded-2xl border ${line}`}>
              <img src={ITEM_META[rateItem.id]?.image} alt="" className="h-full w-full object-cover" />
            </div>
            <div className="text-center">
              <h3 className={`text-base font-bold ${primary}`}>{rateItem.name}</h3>
              <div className="text-xs font-bold text-cyan-400">{ITEM_META[rateItem.id]?.chinese}</div>
            </div>
            <p className={`text-xs leading-relaxed ${secondary}`}>{ITEM_META[rateItem.id]?.description}</p>
            <div className={`space-y-1 rounded-xl border ${line} ${surfaceAlt} p-3 text-xs ${secondary}`}>
              <div className="text-xs font-semibold text-amber-300">Tỉ lệ nhận được</div>
              {dropRateLines(rateItem.id).map((l) => (
                <div key={l}>• {l}</div>
              ))}
              <div className={`pt-1 text-[11px] ${muted}`}>Đồ nhận được chỉ để trang trí, không tăng tu vi (INV-10).</div>
            </div>
          </div>
        </div>
      )}

      {khaiMo.show && moTop && (
        <ThanKhaiMo
          bac={moBest === 2 ? 'than' : 'thien'}
          visual={<img src={inventoryImage(moTop)} alt="" className="h-36 w-36 object-contain" />}
          name={inventoryName(moTop)}
          label={
            moTop.itemType === 'pet'
              ? 'Thần Thú phá xác'
              : `Trang bị · ${moTop.meta?.qiClass ? classInfo(moTop.meta.qiClass).name : ''}${moTop.meta?.qiGrade ? ' ' + gradeInfo(moTop.meta.qiGrade).name : ''}`
          }
          more={moList.filter((it) => bacMo(it) === moBest).length - 1}
          onDone={khaiMo.dismiss}
        />
      )}
      {/* Kết quả khai mở hộp mù / nở trứng */}
      {(opened || lastAutoSold) && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md" onClick={clearLastOpened}>
          <div
            className={`w-full max-w-xs space-y-4 rounded-3xl border border-amber-500/40 ${surface} p-6 text-center shadow-2xl`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="font-mono text-[11px] tracking-widest text-amber-300 uppercase">
              {lastOpened?.itemType === 'pet' ? 'Linh Thú Phá Xác' : 'Khai Mở Thành Công'}
            </div>
            {lastAutoSold && (
              <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-3 py-2 text-[12px] font-semibold text-emerald-200">
                Bán nhanh {lastAutoSold.count} trang bị · +{formatNumber(lastAutoSold.merit)} CH
              </div>
            )}
            {lastOpenedList.length === 1 && lastOpened?.itemType === 'gear' && <GearDetail item={lastOpened} />}
            {lastOpenedList.length === 1 && lastOpened?.itemType !== 'gear' && opened?.image && (
              <div
                className={`relative mx-auto h-32 w-32 overflow-hidden rounded-2xl border ${line} ${surfaceAlt}`}
              >
                <img src={opened.image} alt="" className="h-full w-full object-contain" />
              </div>
            )}
            {lastOpenedList.length === 1 && lastOpened?.itemType !== 'gear' && opened && (
            <div
              className={`text-lg font-bold ${openedStyle ? openedStyle.className : primary}`}
              style={openedStyle?.style as CSSProperties | undefined}
            >
              {opened.name}
            </div>
            )}
            {lastOpenedList.length > 1 && (
              <div className="grid max-h-56 grid-cols-4 gap-2 overflow-y-auto">
                {lastOpenedList.map((it) => (
                  <div
                    key={it.itemId}
                    title={inventoryName(it)}
                    role={it.itemType === 'gear' ? 'button' : undefined}
                    onClick={it.itemType === 'gear' ? () => setOpenedInfo(it.itemId) : undefined}
                    className={`relative aspect-square overflow-hidden rounded-xl p-1 ${
                      it.itemType === 'gear' ? `border-2 ${gearFrameClass(it.meta?.qiClass, it.meta?.qiGrade)}` : `border ${line} ${surfaceAlt}`
                    }`}
                  >
                    <img src={inventoryImage(it)} alt={inventoryName(it)} className="h-full w-full object-contain" />
                  </div>
                ))}
              </div>
            )}
            {openedInfo &&
              (() => {
                const g = lastOpenedList.find((x) => x.itemId === openedInfo);
                return g ? (
                  <div className="rounded-2xl border border-[#F3EEE3]/10 bg-[#14161F]/60 p-3">
                    <GearDetail item={g} compact />
                    <button onClick={() => setOpenedInfo(null)} className={`mt-2 min-h-[36px] w-full rounded-full border ${line} text-xs font-semibold ${secondary}`}>
                      Thu gọn
                    </button>
                  </div>
                ) : null;
              })()}
            <p className={`text-xs ${muted}`}>
              {lastOpenedList.length === 0
                ? 'Mọi món mở ra đều đã bán nhanh.'
                : lastOpenedList.length > 1
                  ? `${lastAutoSold ? 'Giữ lại' : 'Khai mở'} ${lastOpenedList.length} món, đã cất vào Túi Đồ.`
                  : 'Đã cất vào Túi Đồ — vào Hồ sơ để trang bị.'}
            </p>
            {/* D-61: mở xong thì Mở tiếp (cùng món, cùng số lượng) hoặc Đóng */}
            {(() => {
              const it = lastBuy ? shopItems.find((s) => s.id === lastBuy.id) : undefined;
              const gia = it && lastBuy ? it.price * lastBuy.qty : 0;
              return (
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={clearLastOpened} className={`min-h-[44px] rounded-full border ${line} text-xs font-semibold ${secondary}`}>
                    Đóng
                  </button>
                  {it && lastBuy && (
                    <button
                      disabled={buying !== null || (!adminFree && character.meritPoints < gia)}
                      onClick={async () => {
                        setBuying(it.id);
                        await buyItem(it.id, lastBuy.qty);
                        setBuying(null);
                      }}
                      className="min-h-[44px] rounded-full bg-[#F3EEE3] px-2 text-xs font-bold text-[#14161F] hover:opacity-90 disabled:opacity-50"
                    >
                      {buying ? 'Đang mở…' : (<>{isEgg(it.id) ? 'Ấp tiếp' : 'Mở tiếp'} {lastBuy.qty}<span className="block text-[10.5px] font-semibold opacity-80">{formatNumber(adminFree ? 0 : gia)} CH</span></>)}
                    </button>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
