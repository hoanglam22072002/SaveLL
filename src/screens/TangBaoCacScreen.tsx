import {Coins, Lock} from 'lucide-react';
import {useState} from 'react';
import {balance} from '../config/balance';
import {formatNumber} from '../lib/format';
import {useAppStore} from '../store/useAppStore';
import type {ShopItem, ShopItemType} from '../types';

function getUnlockStatus(
  item: ShopItem,
  realmKey: string,
  fullDayStreak7Count: number,
): {unlocked: boolean; reason: string | null} {
  if (!item.unlock) return {unlocked: true, reason: null};

  if ('realm' in item.unlock) {
    const targetRealmKey = item.unlock.realm;
    const reqIdx = balance.realms.findIndex((r) => r.key === targetRealmKey);
    const curIdx = balance.realms.findIndex((r) => r.key === realmKey);
    const reqRealm = balance.realms[reqIdx];
    if (curIdx >= reqIdx) return {unlocked: true, reason: null};
    return {
      unlocked: false,
      reason: `Mở bán khi đạt cảnh giới ${reqRealm?.name ?? ''}`,
    };
  }

  if ('fullDayStreak7' in item.unlock) {
    if (fullDayStreak7Count >= item.unlock.fullDayStreak7) {
      return {unlocked: true, reason: null};
    }
    return {
      unlocked: false,
      reason: `Cần đạt chuỗi Viên mãn ngày 7 ngày (${item.unlock.fullDayStreak7} lần)`,
    };
  }

  return {unlocked: true, reason: null};
}

export function TangBaoCacScreen() {
  const snapshot = useAppStore((s) => s.snapshot);
  const buyItemMock = useAppStore((s) => s.buyItemMock);
  const toggleEquipItemMock = useAppStore((s) => s.toggleEquipItemMock);
  const showToast = useAppStore((s) => s.showToast);

  const [group, setGroup] = useState<ShopItemType>('frame');

  if (!snapshot) return null;

  const {character, shopItems, inventory} = snapshot;
  const visibleItems = shopItems.filter((item) => item.type === group);

  return (
    <div className="space-y-4 px-4 pt-4 pb-6">
      {/* Số dư Điểm cống hiến (INV-10: CH tách biệt linh thạch) */}
      <div className="flex items-center justify-between rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] px-4 py-3">
        <div>
          <p className="text-xs text-[#F3EEE3]/65">Điểm cống hiến (CH)</p>
          <p className="mt-0.5 text-[11px] text-[#F3EEE3]/55">
            Chỉ dùng đổi vật phẩm trang trí, tách biệt với Linh thạch
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <Coins className="h-4 w-4 text-[#D9A441]" aria-hidden="true" />
          <span className="tabular-nums text-base font-bold text-[#D9A441]">
            {formatNumber(character.meritPoints)} CH
          </span>
        </div>
      </div>

      {/* Bộ chọn 2 nhóm: Khung / Vật lưu niệm */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#1B1E2A] p-1">
        <button
          type="button"
          onClick={() => setGroup('frame')}
          className={`min-h-[44px] rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
            group === 'frame'
              ? 'bg-[#3FA38A] text-[#14161F]'
              : 'text-[#F3EEE3]/70 hover:text-[#F3EEE3]'
          }`}
        >
          Khung nhân vật
        </button>
        <button
          type="button"
          onClick={() => setGroup('souvenir')}
          className={`min-h-[44px] rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
            group === 'souvenir'
              ? 'bg-[#3FA38A] text-[#14161F]'
              : 'text-[#F3EEE3]/70 hover:text-[#F3EEE3]'
          }`}
        >
          Vật lưu niệm
        </button>
      </div>

      {/* Danh sách món đồ */}
      <div className="space-y-3">
        {visibleItems.map((item) => {
          const ownedEntry = inventory.find((inv) => inv.itemId === item.id);
          const {unlocked, reason} = getUnlockStatus(
            item,
            character.realmKey,
            character.fullDayStreak7Count,
          );

          return (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-4"
            >
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-sm font-semibold text-[#F3EEE3]">
                  {item.name}
                </h3>
                <p className="tabular-nums mt-1 text-xs font-semibold text-[#D9A441]">
                  {formatNumber(item.price)} CH
                </p>
                {!unlocked && reason && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-[#F3EEE3]/55">
                    <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{reason}</span>
                  </p>
                )}
              </div>

              {ownedEntry ? (
                <button
                  type="button"
                  onClick={() => toggleEquipItemMock(item.id)}
                  className={`min-h-[44px] shrink-0 rounded-xl px-4 py-2 text-xs font-semibold ${
                    ownedEntry.equipped
                      ? 'border border-[#3FA38A]/60 bg-[#14161F] text-[#3FA38A]'
                      : 'bg-[#3FA38A] text-[#14161F]'
                  }`}
                >
                  {ownedEntry.equipped ? 'Đang trang bị' : 'Trang bị'}
                </button>
              ) : unlocked ? (
                <button
                  type="button"
                  onClick={() => buyItemMock(item.id)}
                  className="min-h-[44px] shrink-0 rounded-xl bg-[#D9A441] px-4 py-2 text-xs font-semibold text-[#14161F] hover:opacity-95"
                >
                  Mua ({formatNumber(item.price)} CH)
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    showToast(`${reason ?? 'Chưa mở bán'} — mua đồ thật sẽ làm ở US-33`)
                  }
                  className="min-h-[44px] shrink-0 rounded-xl border border-[#F3EEE3]/10 bg-[#14161F] px-3.5 py-2 text-xs font-medium text-[#F3EEE3]/45"
                >
                  Đang khóa
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
