import {balance} from '../config/balance';
import {
  backgroundFor,
  DEFAULT_GENDER,
  DEFAULT_OUTFIT_ID,
  meditateImage,
  spiritBeast,
  type SpiritBeastId,
} from '../config/ngoaiHinh';
import {BACKGROUND_IMAGE, OUTFIT_OF_ITEM} from '../config/baoCac';
import {useAppStore} from '../store/useAppStore';
import {useNgoaiHinhDemo} from '../store/useNgoaiHinhDemo';
import type {Character} from '../types';

interface DongPhuHeroProps {
  character: Character;
}

/** Khung cảnh Động phủ (US-37, docs/UI_DONG_PHU.md mục 3.1): nền theo cảnh giới, nhân vật chibi, Linh Thú, cảnh giới và tư chất. */
export function DongPhuHero({character}: DongPhuHeroProps) {
  // Xem thử ngoại hình chỉ có ở chế độ demo; đã đăng nhập thì mọi thứ lấy từ dữ liệu thật.
  const isDemo = useAppStore((s) => s.repoKind) === 'mock';
  const demoGender = useNgoaiHinhDemo((s) => s.gender);
  const demoRealm = useNgoaiHinhDemo((s) => s.realmKey);
  const demoOutfit = useNgoaiHinhDemo((s) => s.outfitId);
  const previewGender = isDemo ? demoGender : null;
  const previewRealm = isDemo ? demoRealm : null;
  const previewOutfit = isDemo ? demoOutfit : null;

  const gender = previewGender ?? character.gender ?? DEFAULT_GENDER;
  const realmKey = previewRealm ?? character.realmKey;
  const realm = balance.realms.find((r) => r.key === realmKey) ?? balance.realms[0];
  const subRealmName = previewRealm ? balance.subRealms[0].name : character.subRealmName;
  // D-23: nhân vật ngồi thiền; ngoại trang, nền và Linh Thú lấy theo đồ đang dùng (đổi ở Hồ sơ).
  const outfitId =
    previewOutfit ?? (character.equippedOutfitId ? OUTFIT_OF_ITEM[character.equippedOutfitId] : undefined) ?? DEFAULT_OUTFIT_ID;
  const outfit = meditateImage(outfitId, gender);
  const background =
    !previewRealm && character.equippedBackgroundId && BACKGROUND_IMAGE[character.equippedBackgroundId]
      ? BACKGROUND_IMAGE[character.equippedBackgroundId]
      : backgroundFor(realmKey);
  const beast = character.equippedPetId
    ? spiritBeast(character.equippedPetId.replace(/^pet-/, '') as SpiritBeastId)
    : null;

  return (
    <section
      aria-label="Động phủ"
      className="relative h-[320px] overflow-hidden rounded-3xl border border-[#F3EEE3]/10 bg-[#14161F]"
    >
      <img
        src={background}
        alt=""
        width={1344}
        height={756}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, rgba(20,22,31,0.7) 0%, rgba(20,22,31,0) 38%, rgba(20,22,31,0) 62%, rgba(20,22,31,0.85) 100%)',
        }}
      />

      <div className="absolute top-3 right-4 left-4">
        <h2 className="font-display text-2xl leading-tight font-bold text-[#F3EEE3] drop-shadow">
          {realm.name}
          <span className="ml-2 align-middle text-sm font-medium text-[#D9A441]">{subRealmName}</span>
        </h2>
        <p className="mt-1.5 inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#3FA38A]/50 bg-[#14161F]/70 px-2.5 py-1 text-xs text-[#F3EEE3]">
          <span className="text-[#3FA38A]">Tư chất</span>
          <span className="truncate">
            {character.spiritRootName} · Hệ {character.primaryElement}
          </span>
        </p>
      </div>

      <div className="absolute inset-x-0 bottom-1 flex justify-center">
        <img
          src={outfit}
          alt={`${character.daoName} đang ngồi thiền`}
          width={330}
          height={450}
          className="animate-dong-phu-tho h-[200px] w-auto drop-shadow-[0_8px_12px_rgba(0,0,0,0.45)]"
        />
      </div>

      {beast && (beast.transparent ? (
        <img
          src={beast.image}
          alt="Linh Thú đang mang"
          width={96}
          height={96}
          className="absolute right-3 bottom-3 h-[88px] w-auto drop-shadow-[0_6px_8px_rgba(0,0,0,0.4)]"
        />
      ) : (
        <div className="absolute right-3 bottom-3 h-[76px] w-[76px] overflow-hidden rounded-2xl border border-[#F3EEE3]/20">
          <img src={beast.image} alt="Linh Thú đang mang" width={76} height={76} className="h-full w-full object-cover" />
        </div>
      ))}
    </section>
  );
}
