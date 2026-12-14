import {OUTFIT_OF_ITEM} from '../config/baoCac';
import {DEFAULT_GENDER, DEFAULT_OUTFIT_ID, frameFor} from '../config/ngoaiHinh';
import {outfitImage} from '../config/ngoaiHinh';
import {useAppStore} from '../store/useAppStore';
import {useNgoaiHinhDemo} from '../store/useNgoaiHinhDemo';

/** Khung vàng/ngọc cho các khung mua ở Tàng Bảo Các (chưa có ảnh riêng). */
const SHOP_FRAME_RING: Record<string, string> = {
  'khung-truc-lam': 'ring-[#3FA38A]',
  'khung-may-chieu': 'ring-[#D9A441]',
  'khung-truc-co': 'ring-sky-400',
  'khung-ket-dan': 'ring-amber-400',
  'khung-loi-van': 'ring-violet-400',
  'khung-thanh-lien': 'ring-emerald-300',
};

/**
 * Ảnh đại diện = phần đầu nhân vật trong khung (khung bản mệnh Ngũ hành hoặc khung mua).
 * Dùng ở góc trên phải (như Navbar SIU), menu tài khoản và tab Khung Avatar.
 */
export function AvatarFrame({
  frameId,
  element,
  size,
  outfitItemId,
  avatarUrl,
  genderOverride,
}: {
  frameId: string | null;
  element: string;
  size: number;
  outfitItemId?: string | null;
  /** Ảnh đại diện riêng; bỏ trống thì lấy ảnh đại diện đã lưu của nhân vật, null = mặt nhân vật. */
  avatarUrl?: string | null;
  genderOverride?: 'nam' | 'nu';
}) {
  const savedAvatar = useAppStore((s) => s.snapshot?.character.avatarUrl ?? null);
  const custom = avatarUrl === undefined ? savedAvatar : avatarUrl;
  const isDemo = useAppStore((s) => s.repoKind) === 'mock';
  const realGender = useAppStore((s) => s.snapshot?.character.gender);
  const demoGender = useNgoaiHinhDemo((s) => s.gender);
  const demoOutfit = useNgoaiHinhDemo((s) => s.outfitId);
  const gender = genderOverride ?? (isDemo ? demoGender : null) ?? realGender ?? DEFAULT_GENDER;
  const outfit =
    (isDemo ? demoOutfit : null) ?? (outfitItemId ? OUTFIT_OF_ITEM[outfitItemId] : undefined) ?? DEFAULT_OUTFIT_ID;
  const ring = frameId ? SHOP_FRAME_RING[frameId] : null;
  return (
    <div className="relative shrink-0" style={{width: size, height: size}}>
      <div
        className={`absolute overflow-hidden rounded-full bg-[#14161F] ${
          ring ? `inset-[6%] ${size < 48 ? 'ring-2' : 'ring-4'} ${ring}` : 'inset-[15%]'
        }`}
      >
        {custom ? (
          <img src={custom} alt="" className="h-full w-full object-cover" />
        ) : (
          <img
            src={outfitImage(outfit, gender)}
            alt=""
            className="absolute left-1/2 max-w-none -translate-x-1/2"
            style={{width: '120%', top: '2%'}}
          />
        )}
      </div>
      {!ring && (
        <img
          src={frameFor(element as Parameters<typeof frameFor>[0])}
          alt={`Khung bản mệnh ${element}`}
          className="absolute inset-0 h-full w-full"
        />
      )}
    </div>
  );
}
