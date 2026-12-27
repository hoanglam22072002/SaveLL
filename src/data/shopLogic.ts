/**
 * D-23 — Luật mua/trang bị dùng chung cho kho demo và kho Supabase (hàm thuần, có test).
 * INV-10: Điểm cống hiến chỉ mua đồ trang trí. INV-03/04: hộp mù random bằng crypto, kết quả lưu trước khi hiện.
 */
import {balance} from '../config/balance';
import {isEgg, isGearBox, realmIndex, rollGear, rollPet} from '../config/baoCac';
import {cryptoRandom} from '../config/linhCan';
import {khongBan} from './tienY';
import type {Character, InventoryItem, InventoryMeta, InventoryType} from '../types';

export interface OwnedItem {
  item_id: string;
  item_type: InventoryType;
  equipped: boolean;
  meta?: InventoryMeta | null;
}

export type PurchasePlan =
  | {
      ok: true;
      cost: number;
      catalogId: string;
      newItem: {item_id: string; item_type: InventoryType; meta: InventoryMeta | null};
      /** true khi là hộp mù: giao diện hiện cửa sổ "Khai mở thành công". */
      blindBox: boolean;
    }
  | {ok: false; error: string};

export function planPurchase(
  catalogId: string,
  owned: readonly OwnedItem[],
  merit: number,
  realmKey: string,
  fullDayStreak7Count: number,
  rand: () => number = cryptoRandom,
): PurchasePlan {
  const item = balance.shop.catalog.find((c) => c.id === catalogId);
  if (!item) return {ok: false, error: 'Món đồ không tồn tại.'};
  // D-57b: tiên y chỉ nhận bằng quay Bảo Hạp hoặc thành tựu thì không bán.
  if (khongBan(catalogId)) return {ok: false, error: 'Món này không bán, chỉ nhận được bằng cơ duyên hoặc thành tựu.'};
  const unlock = item.unlock as null | {realm?: string; fullDayStreak7?: number};
  if (unlock?.realm && realmIndex(realmKey) < realmIndex(unlock.realm)) {
    const name = balance.realms.find((r) => r.key === unlock.realm)?.name ?? '';
    return {ok: false, error: `Mở bán khi đạt cảnh giới ${name}.`};
  }
  if (unlock?.fullDayStreak7 && fullDayStreak7Count < unlock.fullDayStreak7) {
    return {ok: false, error: 'Cần viên mãn chuỗi 7 ngày để mở bán.'};
  }
  if (merit < item.price) return {ok: false, error: `Chưa đủ Điểm cống hiến (còn ${merit}, cần ${item.price}).`};

  if (isGearBox(catalogId)) {
    return {ok: true, cost: item.price, catalogId, newItem: rollGear(catalogId, rand), blindBox: true};
  }
  if (isEgg(catalogId)) {
    const ownedPets = owned.filter((o) => o.item_type === 'pet').map((o) => o.meta?.petId ?? o.item_id.replace(/^pet-/, ''));
    const pet = rollPet(catalogId, ownedPets, rand);
    if (!pet) return {ok: false, error: 'Đạo hữu đã thu phục đủ mọi Linh Thú.'};
    return {ok: true, cost: item.price, catalogId, newItem: pet, blindBox: true};
  }
  if (item.type === 'pill') {
    // Đan dược cộng dồn: mỗi viên một dòng riêng trong túi đồ.
    const id = `pill-${item.id}-${Math.floor(rand() * 0xffffffff).toString(16).padStart(8, '0')}`;
    return {ok: true, cost: item.price, catalogId, newItem: {item_id: id, item_type: 'pill', meta: {pillId: item.id}}, blindBox: false};
  }
  if (owned.some((o) => o.item_id === catalogId)) return {ok: false, error: 'Đạo hữu đã có món này.'};
  return {
    ok: true,
    cost: item.price,
    catalogId,
    newItem: {item_id: item.id, item_type: item.type as InventoryType, meta: null},
    blindBox: false,
  };
}

/** Loại chỉ mang 1 món cùng lúc. Trang bị: 1 món mỗi ô. Vật lưu niệm: bày nhiều món. */
const EXCLUSIVE: InventoryType[] = ['frame', 'background', 'outfit', 'pet', 'phap-tuong'];

/** Bấm Trang Bị/Gỡ Ra: trả danh sách món phải gỡ và trạng thái mới của món được bấm. */
export function planEquipToggle(owned: readonly OwnedItem[], itemId: string) {
  const target = owned.find((o) => o.item_id === itemId);
  if (!target) return null;
  const equipped = !target.equipped;
  let unequip: string[] = [];
  if (equipped && EXCLUSIVE.includes(target.item_type)) {
    unequip = owned.filter((o) => o.item_type === target.item_type && o.equipped && o.item_id !== itemId).map((o) => o.item_id);
  }
  if (equipped && target.item_type === 'gear') {
    unequip = owned
      .filter((o) => o.item_type === 'gear' && o.equipped && o.item_id !== itemId && o.meta?.slot === target.meta?.slot)
      .map((o) => o.item_id);
  }
  return {itemId, equipped, unequip};
}

/** Các trường "đang dùng" của nhân vật suy từ túi đồ. */
export function equippedFields(
  inventory: readonly InventoryItem[],
): Pick<Character, 'equippedFrameId' | 'equippedSouvenirIds' | 'equippedBackgroundId' | 'equippedOutfitId' | 'equippedPetId' | 'equippedPhapTuongId'> {
  const first = (t: InventoryType) => inventory.find((i) => i.itemType === t && i.equipped)?.itemId ?? null;
  return {
    equippedFrameId: first('frame'),
    equippedSouvenirIds: inventory.filter((i) => i.itemType === 'souvenir' && i.equipped).map((i) => i.itemId),
    equippedBackgroundId: first('background'),
    equippedOutfitId: first('outfit'),
    equippedPetId: first('pet'),
    equippedPhapTuongId: first('phap-tuong'),
  };
}

export function toOwned(inventory: readonly InventoryItem[]): OwnedItem[] {
  return inventory.map((i) => ({item_id: i.itemId, item_type: i.itemType, equipped: i.equipped, meta: i.meta ?? null}));
}

/** Đồ mua được nhiều cái một lần (D-27): đan dược, bảo hộp trang bị, trứng Linh Thú. Đồ khác chỉ 1. */
export function isStackable(catalogId: string): boolean {
  const item = balance.shop.catalog.find((c) => c.id === catalogId);
  return Boolean(item && (item.type === 'pill' || isGearBox(catalogId) || isEgg(catalogId)));
}

/** D-27: mua `qty` món một lần — tổng giá, mỗi hộp mù random riêng (trứng không nở trùng con đã có). */
export function planPurchaseMany(
  catalogId: string,
  owned: readonly OwnedItem[],
  merit: number,
  realmKey: string,
  fullDayStreak7Count: number,
  qty: number,
  rand: () => number = cryptoRandom,
): {ok: true; cost: number; catalogId: string; items: {item_id: string; item_type: InventoryType; meta: InventoryMeta | null}[]} | {ok: false; error: string} {
  const n = Math.max(1, Math.min(balance.shopMaxQty, Math.floor(qty) || 1));
  if (n > 1 && !isStackable(catalogId)) return {ok: false, error: 'Món này chỉ mua được 1 cái.'};
  const items: {item_id: string; item_type: InventoryType; meta: InventoryMeta | null}[] = [];
  const cur: OwnedItem[] = [...owned];
  let cost = 0;
  for (let i = 0; i < n; i++) {
    const p = planPurchase(catalogId, cur, merit - cost, realmKey, fullDayStreak7Count, rand);
    if (!p.ok) return {ok: false, error: i === 0 ? p.error : `Chỉ mua được ${i}/${n} món: ${p.error}`};
    cost += p.cost;
    items.push(p.newItem);
    cur.push({...p.newItem, equipped: false});
  }
  return {ok: true, cost, catalogId, items};
}

/**
 * D-50: bỏ đi món trong túi (mất vĩnh viễn, không hoàn CH). Món đang dùng / đang đeo phải gỡ trước,
 * trang bị đã khóa phải mở khóa trước. Công pháp và dòng tự soi không bỏ qua đây.
 */
export function planDiscard(items: readonly {id: string; equipped: boolean; locked?: boolean; fixed?: boolean}[], ids: readonly string[]): {ok: true; ids: string[]} | {ok: false; error: string} {
  const uniq = [...new Set(ids)];
  if (!uniq.length) return {ok: false, error: 'Chưa chọn món nào.'};
  for (const id of uniq) {
    if (id.startsWith('cong-phap-') || id === 'cp-tu-soi') return {ok: false, error: 'Công pháp không bỏ ở Túi đồ.'};
    const it = items.find((x) => x.id === id);
    if (!it) return {ok: false, error: 'Không tìm thấy món này trong túi.'};
    if (it.equipped) return {ok: false, error: 'Món đang dùng — gỡ ra trước khi bỏ.'};
    if (it.locked) return {ok: false, error: 'Món đã khóa — mở khóa trước khi bỏ.'};
    // Pháp bảo thành tựu được cấp bù tự động nên không cho bỏ.
    if (it.fixed) return {ok: false, error: 'Pháp bảo thành tựu không bỏ được.'};
  }
  return {ok: true, ids: uniq};
}

/** D-27 (theo SIU): phân rã trang bị chưa mặc, chưa khóa → CH random theo Phẩm Cấp. */
export function planDecompose(owned: readonly OwnedItem[], ids: readonly string[], rand: () => number = cryptoRandom) {
  const pick = owned.filter((o) => ids.includes(o.item_id) && o.item_type === 'gear' && !o.equipped && !o.meta?.locked);
  if (!pick.length) return {ok: false as const, error: 'Không có trang bị nào phân rã được (đang mặc hoặc đã khóa).'};
  const merit = pick.reduce((sum, o) => {
    const r = balance.gearDecompose[(o.meta?.qiClass ?? 'hoang') as keyof typeof balance.gearDecompose];
    return sum + r.min + Math.floor(rand() * (r.max - r.min + 1));
  }, 0);
  return {ok: true as const, ids: pick.map((o) => o.item_id), merit};
}
