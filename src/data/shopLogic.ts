/**
 * D-23 — Luật mua/trang bị dùng chung cho kho demo và kho Supabase (hàm thuần, có test).
 * INV-10: Điểm cống hiến chỉ mua đồ trang trí. INV-03/04: hộp mù random bằng crypto, kết quả lưu trước khi hiện.
 */
import {balance} from '../config/balance';
import {isEgg, isGearBox, realmIndex, rollGear, rollPet} from '../config/baoCac';
import {cryptoRandom} from '../config/linhCan';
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
const EXCLUSIVE: InventoryType[] = ['frame', 'background', 'outfit', 'pet'];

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
): Pick<Character, 'equippedFrameId' | 'equippedSouvenirIds' | 'equippedBackgroundId' | 'equippedOutfitId' | 'equippedPetId'> {
  const first = (t: InventoryType) => inventory.find((i) => i.itemType === t && i.equipped)?.itemId ?? null;
  return {
    equippedFrameId: first('frame'),
    equippedSouvenirIds: inventory.filter((i) => i.itemType === 'souvenir' && i.equipped).map((i) => i.itemId),
    equippedBackgroundId: first('background'),
    equippedOutfitId: first('outfit'),
    equippedPetId: first('pet'),
  };
}

export function toOwned(inventory: readonly InventoryItem[]): OwnedItem[] {
  return inventory.map((i) => ({item_id: i.itemId, item_type: i.itemType, equipped: i.equipped, meta: i.meta ?? null}));
}
