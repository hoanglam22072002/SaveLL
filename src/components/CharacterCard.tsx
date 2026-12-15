import {AvatarFrame} from './AvatarFrame';
import {balance} from '../config/balance';
import {formatNumber} from '../lib/format';
import type {Character, ShopItem} from '../types';

interface CharacterCardProps {
  character: Character;
  shopItems: ShopItem[];
}

export function CharacterCard({character, shopItems}: CharacterCardProps) {
  const currentRealmIdx = balance.realms.findIndex((r) => r.key === character.realmKey);
  const nextRealm = balance.realms[currentRealmIdx + 1] ?? balance.realms[currentRealmIdx];
  const nextThreshold = nextRealm.threshold > 0 ? nextRealm.threshold : 1;
  const progressRatio = Math.min(1, Math.max(0, character.cultivationXp / nextThreshold));

  const equippedFrame = shopItems.find((i) => i.id === character.equippedFrameId);
  const equippedSouvenirs = shopItems.filter((i) =>
    character.equippedSouvenirIds.includes(i.id),
  );

  const frameBorderClass =
    character.equippedFrameId === 'khung-may-chieu'
      ? 'border-[#D9A441]/50'
      : 'border-[#3FA38A]/45';

  return (
    <section
      aria-label="Thông tin tu sĩ"
      className={`relative rounded-2xl border ${frameBorderClass} bg-[#1B1E2A] p-4`}
    >
      {/* Khung trang trí bốn góc thanh nhã */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2 left-2 h-3 w-3 border-t-2 border-l-2 border-[#D9A441]/60"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2 right-2 h-3 w-3 border-t-2 border-r-2 border-[#D9A441]/60"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 left-2 h-3 w-3 border-b-2 border-l-2 border-[#D9A441]/60"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 right-2 h-3 w-3 border-b-2 border-r-2 border-[#D9A441]/60"
      />

      <div className="flex items-start justify-between gap-3">
        {/* Avatar: phần đầu ảnh ngoại trang, lồng trong khung Ngũ hành theo hệ chính (US-37) */}
        {/* D-27: dùng chung ảnh đại diện + khung (phát sáng) với góc trên phải — đổi ảnh đại diện là đồng bộ ở đây */}
        <AvatarFrame frameId={character.equippedFrameId} element={character.primaryElement} size={64} outfitItemId={character.equippedOutfitId} />
        <div className="min-w-0 flex-1">
          <p className="text-xs text-[#F3EEE3]/65">
            {character.spiritRootName} · {character.primaryElement} chủ đạo
          </p>
          <h1 className="font-display mt-1 truncate text-xl font-bold text-[#F3EEE3]">
            {character.daoName}
          </h1>
          <p className="mt-1 text-sm font-medium text-[#3FA38A]">
            {character.realmName} · {character.subRealmName}
          </p>
        </div>

        <div className="shrink-0 text-right">
          <span className="block text-xs text-[#F3EEE3]/60">Tuổi đạo</span>
          <span className="tabular-nums text-base font-semibold text-[#F3EEE3]">
            {formatNumber(character.daoAgeDays)} ngày
          </span>
        </div>
      </div>

      {/* Thanh tu vi */}
      <div className="mt-4">
        <div className="flex items-baseline justify-between text-xs">
          <span className="text-[#F3EEE3]/70">Tu vi hiện tại</span>
          <span className="tabular-nums font-medium text-[#F3EEE3]">
            {formatNumber(character.cultivationXp)} / {formatNumber(nextThreshold)}
          </span>
        </div>
        <div
          className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#14161F]"
          role="progressbar"
          aria-valuenow={character.cultivationXp}
          aria-valuemin={0}
          aria-valuemax={nextThreshold}
          aria-label="Tiến độ tu vi"
        >
          <div
            className="h-full rounded-full bg-[#3FA38A] transition-[width] duration-300"
            style={{width: `${Math.round(progressRatio * 100)}%`}}
          />
        </div>
      </div>

      {/* Khung & vật lưu niệm đang trang bị (dạng chữ tĩnh sạch, không pill) */}
      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-[#F3EEE3]/8 pt-2.5 text-xs text-[#F3EEE3]/65">
        <span>Khung: {equippedFrame ? equippedFrame.name : 'Mặc định'}</span>
        {equippedSouvenirs.length > 0 && (
          <>
            <span aria-hidden="true">·</span>
            <span>Lưu niệm: {equippedSouvenirs.map((s) => s.name).join(', ')}</span>
          </>
        )}
      </div>
    </section>
  );
}
