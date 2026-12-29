/**
 * D-71 — Biểu tượng vẽ bằng Gemini (thay icon nét lucide ở các chỗ trang trí: menu ảnh đại diện, danh mục Tàng Bảo Các,
 * tiêu đề Thành tựu, Nguyên Thần, Công pháp, Tích Tiểu). Ảnh ở `public/assets/ngoai-hinh/icon/<tên>.webp` (128px).
 */
export type VeIconName =
  | 'cup'
  | 'nhan-vat'
  | 'tui-do'
  | 'xep-hang'
  | 'linh-thu'
  | 'thien-dao-lenh'
  | 'tai-khoan'
  | 'dang-xuat'
  | 'tich-tieu'
  | 'cong-phap'
  | 'dan-duoc'
  | 'trang-bi'
  | 'trung'
  | 'ngoai-trang'
  | 'phap-bao'
  | 'khung'
  | 'nen'
  | 'nguyen-than'
  // D-72: thao tác với đồ
  | 'bo-do'
  | 'phan-ra'
  | 'khoa'
  | 'mo-khoa'
  | 'lang-quen'
  | 'canh-bao'
  | 'chon-nhieu'
  | 'sap-xep'
  | 'ban-nhanh';

export function VeIcon({name, className = 'h-5 w-5'}: {name: VeIconName; className?: string}) {
  return <img src={`/assets/ngoai-hinh/icon/${name}.webp`} alt="" aria-hidden="true" draggable={false} className={`inline-block shrink-0 object-contain ${className}`} />;
}
