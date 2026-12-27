// Danh mục ảnh ngoại hình (D-21, US-37). Ảnh nằm trong public/assets/ngoai-hinh (xem manifest.json, docs/art/ASSETS.md).
// Đồ ngoại hình chỉ để ngắm: không đổi tu vi hay tốc độ tu luyện (INV-02, INV-10). US-38 sẽ mở rộng file này (giá, điều kiện mở khóa).
import type {ElementName, RealmKey} from '../types';

export type Gender = 'nam' | 'nu';
/** Chưa có cột giới tính (US-38 thêm characters.gender) nên mặc định Nam. */
export const DEFAULT_GENDER: Gender = 'nam';

const BASE = '/assets/ngoai-hinh';

/** Nền Động phủ theo đại cảnh giới; từ Nguyên Anh trở lên dùng chung nền Nguyên Anh. */
export function backgroundFor(realm: RealmKey): string {
  const key = realm === 'luyen-khi' || realm === 'truc-co' || realm === 'ket-dan' ? realm : 'nguyen-anh';
  return `${BASE}/nen/${key}.webp`;
}

export const OUTFITS = [
  {id: 'thanh-sam', name: 'Thanh Sam Nhập Môn'},
  {id: 'kim-lan', name: 'Kim Lân Tiên Bào'},
  // D-28 — 3 bộ ngoại trang mới (vẽ bằng Gemini 15/12/2026), đẹp dần theo giá
  {id: 'tu-van', name: 'Tử Vân Tiên Y'},
  {id: 'bach-hac', name: 'Bạch Hạc Ngân Sương', fx: {pham: 'huyen', mau: 'bang', lop: ['quang', 'long']}},
  {id: 'long-hoang', name: 'Cửu Thiên Long Hoàng', fx: {pham: 'thien', mau: 'kim', lop: ['xoay', 'vong', 'hat']}},
  // D-29 — 2 bộ chỉ dành cho nam, mỗi bộ có dáng đứng riêng
  {id: 'kiem-tien', name: 'Thanh Minh Kiếm Tiên', onlyGender: 'nam', fx: {pham: 'linh', mau: 'bang', lop: ['kiem'], so: 3}},
  {id: 'phat-tu', name: 'Bồ Đề Phật Tử', onlyGender: 'nam', fx: {pham: 'huyen', mau: 'kim', lop: ['phat']}},
  // D-55 — 2 bộ mới (vẽ bằng Gemini 27/12/2026), có cả nam và nữ
  {id: 'bang-ngoc', name: 'Băng Ngọc Hàn Y', fx: {pham: 'linh', mau: 'bang', lop: ['bang', 'hat'], so: 2}},
  {id: 'xich-diem', name: 'Xích Diễm Phượng Y', fx: {pham: 'huyen', mau: 'hoa', lop: ['quang', 'lua', 'hat']}},
  // D-56 — 3 bộ ngầu (Gemini 27/12/2026), nam và nữ mỗi bộ một dáng đứng riêng; fx = hiệu ứng theo phẩm cấp (D-56b)
  {id: 'thanh-long', name: 'Thanh Long Kiếm Đế', fx: {pham: 'dia', mau: 'ngoc', lop: ['kiem', 'hat']}},
  {id: 'loi-dinh', name: 'Lôi Đình Chiến Thần', fx: {pham: 'dia', mau: 'tim', lop: ['thuong', 'hat'], nu: {pham: 'dia', mau: 'tim', lop: ['kiem', 'hat']}}},
  {id: 'huyet-sat', name: 'Huyết Sát Ma Tôn', fx: {pham: 'thien', mau: 'do', lop: ['xoay', 'vong', 'hat']}},
] as const;
export type OutfitId = (typeof OUTFITS)[number]['id'];
export const DEFAULT_OUTFIT_ID: OutfitId = 'thanh-sam';

/** D-56b: hiệu ứng ngoại trang theo phẩm cấp bộ đồ (Phàm không có; Linh 1 lớp nhẹ; Huyền 2 lớp hoặc Phật quang;
 * Địa dải khí + hạt; Thiên thêm cột khí xoắn). Màu: ảnh `khi/<màu>-xoay|vong.webp` và màu hạt / quầng sáng. */
export type KhiMau = 'do' | 'tim' | 'ngoc' | 'kim' | 'bang' | 'hoa';
/** D-56c/d: kiem = kiếm ý (kiếm khí lơ lửng bay loạn nhẹ), thuong = thương ý (hiện to nhỏ rồi tan), lua = hỏa diễm,
 * bang = băng tinh lơ lửng, long = lông hạc bay. */
export type FxLop = 'quang' | 'phat' | 'hat' | 'vong' | 'xoay' | 'kiem' | 'thuong' | 'long' | 'lua' | 'bang';
export interface OutfitFx {
  pham: 'linh' | 'huyen' | 'dia' | 'thien';
  mau: KhiMau;
  lop: readonly FxLop[];
  /** Số kiếm / băng tinh bay quanh (mặc định hết các vị trí). */
  so?: number;
  /** Bản nữ khác bản nam (vd Lôi Đình: nam cầm thương, nữ cầm kiếm). */
  nu?: Omit<OutfitFx, 'nu'>;
}
export const KHI_MAU: Record<KhiMau, string> = {
  do: '#ff2a3a',
  tim: '#a866ff',
  ngoc: '#46e6b4',
  kim: '#ffbe3c',
  bang: '#78cdff',
  hoa: '#ff7a28',
};
/** Hiệu ứng của bộ đồ; bộ Phàm (Thanh Sam, Kim Lân, Tử Vân) không có. */
export function fxOf(id: OutfitId, gender: Gender = DEFAULT_GENDER): Omit<OutfitFx, 'nu'> | undefined {
  const o = OUTFITS.find((x) => x.id === id);
  if (!o || !('fx' in o)) return undefined;
  const fx = o.fx as OutfitFx;
  return gender === 'nu' && fx.nu ? fx.nu : fx;
}

/** Bộ đồ chỉ có ảnh cho một giới (D-29) thì giới kia không mua/không mặc được. */
export function outfitAvailable(id: OutfitId, gender: Gender): boolean {
  const o = OUTFITS.find((x) => x.id === id);
  return !o || !('onlyGender' in o) || o.onlyGender === gender;
}
function outfitFor(id: OutfitId, gender: Gender): OutfitId {
  return outfitAvailable(id, gender) ? id : DEFAULT_OUTFIT_ID;
}

export function outfitImage(id: OutfitId, gender: Gender): string {
  return `${BASE}/ngoai-trang/${outfitFor(id, gender)}-${gender}.webp`;
}

/** Khung avatar Ngũ hành (ảnh SIU) theo hệ chính; Băng dùng khung Thủy, Phong dùng khung Mộc. */
const FRAME_BY_ELEMENT: Record<ElementName, string> = {
  Kim: 'kim',
  Mộc: 'moc',
  Thủy: 'thuy',
  Hỏa: 'hoa',
  Thổ: 'tho',
  Lôi: 'loi',
  Băng: 'thuy',
  Phong: 'moc',
};
/** Nhân vật ngồi thiền ở Động phủ (D-23). */
export function meditateImage(id: OutfitId, gender: Gender): string {
  return `${BASE}/ngoai-trang/thien-${outfitFor(id, gender)}-${gender}.webp`;
}

export function frameFor(element: ElementName): string {
  return `${BASE}/khung/ngu-hanh-${FRAME_BY_ELEMENT[element] ?? 'moc'}.webp`;
}

/** 39 Linh Thú lấy từ SIU Chinese. Bậc Phàm/Thần là tranh có nền (hiển thị trong ô), bậc Linh/Huyền nền trong suốt. */
export const SPIRIT_BEAST_IDS = [
  'huyen-bich-doc-thiem',
  'huyen-huyen-giap-quy',
  'huyen-kim-duc-buc',
  'huyen-loi-van-bao',
  'huyen-thanh-van-hac',
  'huyen-thuong-hai-giao',
  'huyen-tinh-hon-diep',
  'huyen-xich-diem-su',
  'linh-bang-tinh-ho',
  'linh-huyen-thiet-hung',
  'linh-liet-diem-ung',
  'linh-nguyet-anh-loc',
  'linh-phong-linh-mieu',
  'linh-thanh-lan-xa',
  'linh-tu-dien-dieu',
  'linh-u-hoa-nha',
  'pham-hac-thuy-mieu',
  'pham-hoang-sa-dieu',
  'pham-luu-quang-diep',
  'pham-thanh-giac-loc',
  'pham-thiet-vi-lang',
  'pham-u-minh-chuot',
  'pham-van-mao-tho',
  'pham-xich-nha-ho',
  'than-bach-kiep-than-ho',
  'than-bach-kiep-than-ho-sub1',
  'than-chu-tuoc-niet-ban',
  'than-chu-tuoc-niet-ban-sub1',
  'than-hon-don-ky-lan',
  'than-huyen-vu-tran-gioi',
  'than-huyen-vu-tran-gioi-sub1',
  'than-huyen-vu-tran-gioi-sub2',
  'than-huyen-vu-tran-gioi-sub3',
  'than-huyen-vu-tran-gioi-sub4',
  'than-huyen-vu-tran-gioi-sub5',
  'than-thai-hu-con-bang',
  'than-thanh-thien-tu-long',
  'than-thanh-thien-tu-long-sub1',
  'than-thien-menh-nguyen-thu',
] as const;
export type SpiritBeastId = (typeof SPIRIT_BEAST_IDS)[number];
export type SpiritBeastTier = 'pham' | 'linh' | 'huyen' | 'than';
export const DEFAULT_SPIRIT_BEAST_ID: SpiritBeastId = 'huyen-bich-doc-thiem';

export function spiritBeast(id: SpiritBeastId) {
  const tier = id.split('-')[0] as SpiritBeastTier;
  return {id, tier, image: `${BASE}/linh-thu/${id}.webp`, transparent: true};
}

export const ITEM_ICONS = {
  linhThach: `${BASE}/vat-pham/linh-thach.webp`,
  diemCongHien: `${BASE}/vat-pham/diem-cong-hien.webp`,
  hopMuDong: `${BASE}/vat-pham/hop-mu-dong.webp`,
  hopMuMo: `${BASE}/vat-pham/hop-mu-mo.webp`,
} as const;
