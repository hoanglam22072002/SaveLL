import {ITEM_META, OUTFIT_OF_ITEM} from '../config/baoCac';
import {DEFAULT_GENDER, DEFAULT_OUTFIT_ID, frameFor} from '../config/ngoaiHinh';
import {outfitImage} from '../config/ngoaiHinh';
import {useAppStore} from '../store/useAppStore';
import {useNgoaiHinhDemo} from '../store/useNgoaiHinhDemo';

/** Khung vàng/ngọc cho các khung mua ở Tàng Bảo Các (chưa có ảnh riêng). */
/** D-27: màu vầng sáng quanh khung (như khung Ngũ hành SIU phát sáng). */
const ELEMENT_GLOW: Record<string, string> = {
  Kim: 'rgba(232,210,138,0.75)',
  Mộc: 'rgba(111,191,115,0.75)',
  Thủy: 'rgba(79,179,217,0.75)',
  Hỏa: 'rgba(232,93,42,0.75)',
  Thổ: 'rgba(201,154,75,0.75)',
  Lôi: 'rgba(150,120,255,0.8)',
  Băng: 'rgba(170,225,255,0.8)',
  Phong: 'rgba(120,230,200,0.75)',
};
const SHOP_FRAME_GLOW: Record<string, string> = {
  'khung-truc-lam': 'rgba(63,163,138,0.8)',
  'khung-may-chieu': 'rgba(217,164,65,0.8)',
  'khung-truc-co': 'rgba(56,189,248,0.8)',
  'khung-ket-dan': 'rgba(251,191,36,0.85)',
  'khung-loi-van': 'rgba(167,139,250,0.85)',
  'khung-thanh-lien': 'rgba(110,231,183,0.8)',
  'khung-nguyen-anh': 'rgba(192,132,252,0.85)',
  'khung-hoa-than': 'rgba(226,232,240,0.8)',
  'khung-luyen-hu': 'rgba(129,140,248,0.85)',
  'khung-hoa-dao': 'rgba(249,168,212,0.85)',
  'khung-bang-tuyet': 'rgba(125,211,252,0.85)',
  'khung-long-phuong': 'rgba(251,146,60,0.9)',
  'khung-hon-don-tinh-khong': 'rgba(216,180,254,0.9)',
  'khung-kim-lien': 'rgba(253,224,71,0.9)',
  'khung-huyet-nguyet': 'rgba(239,68,68,0.85)',
  'khung-van-kiem': 'rgba(103,232,249,0.85)',
  'khung-am-duong': 'rgba(229,231,235,0.8)',
};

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
  // D-32: khung mua có ảnh riêng thì vẽ ảnh khung đè lên ảnh đại diện; chưa có ảnh thì dùng viền màu như cũ.
  const frameImg = frameId ? ITEM_META[frameId]?.image : undefined;
  const ring = frameId && !frameImg ? SHOP_FRAME_RING[frameId] : null;
  const glow = (frameId && SHOP_FRAME_GLOW[frameId]) || ELEMENT_GLOW[element] || 'rgba(63,163,138,0.7)';
  return (
    <div className="relative shrink-0" style={{width: size, height: size, ['--avt-glow' as string]: glow}}>
      <span aria-hidden="true" className="avt-aura" />
      <div
        className={`absolute overflow-hidden rounded-full bg-[#14161F] ${
          ring ? `inset-[6%] ${size < 48 ? 'ring-2' : 'ring-4'} ${ring}` : frameImg ? 'inset-[19%]' : 'inset-[15%]'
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
          src={frameImg ?? frameFor(element as Parameters<typeof frameFor>[0])}
          alt={`Khung bản mệnh ${element}`}
          className="absolute inset-0 h-full w-full"
        />
      )}
    </div>
  );
}
