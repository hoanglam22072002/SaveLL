import {balance} from './balance';
import {classInfo, gradeInfo, type QiClass, type QiGrade} from './linhCan';

/**
 * D-47 — Công pháp: tên, màu và thư viện thói quen mẫu. Số liệu (tỉ lệ, giá, thưởng) chỉ nằm ở balance.congPhap.
 * Cấp (Hoàng → Thần) và phẩm (Hạ → Cực) dùng chung bảng với tư chất.
 */
export type CpCap = QiClass;
export type CpPham = QiGrade;
export const CP_CAPS = balance.spiritRoot.classes.map((c) => c.key) as CpCap[];
export const CP_PHAMS = balance.spiritRoot.grades.map((g) => g.key) as CpPham[];

/** Màu theo cấp (dùng cho viền, chữ, hiệu ứng 5 tầng D-46). */
export const CP_COLOR: Record<CpCap, string> = {
  hoang: '#e2c275',
  huyen: '#38bdf8',
  dia: '#a855f7',
  thien: '#f59e0b',
  than: '#f472b6',
};

export function capIndex(cap: CpCap): number {
  return Math.max(0, CP_CAPS.indexOf(cap));
}
export function capName(cap: CpCap): string {
  return classInfo(cap).name;
}
export function phamName(pham: CpPham): string {
  return gradeInfo(pham).name;
}
export function cpLabel(cap: CpCap, pham: CpPham): string {
  return `${capName(cap)} ${phamName(pham)}`;
}
/** Hệ số thưởng của cuốn = hệ số cấp × hệ số phẩm (giống tư chất). */
export function cpMultiplier(cap: CpCap, pham: CpPham): number {
  return classInfo(cap).multiplier * gradeInfo(pham).multiplier;
}
export function nextCap(cap: CpCap): CpCap {
  return CP_CAPS[Math.min(CP_CAPS.length - 1, capIndex(cap) + 1)];
}

/** Kho từ ghép tên theo cấp: [tiền tố] + [lõi, có hoặc không] + [loại sách]. Tránh tên công pháp nổi tiếng trong tiểu thuyết. */
const WORDS: Record<CpCap, {pre: string[]; core: string[]; kind: string[]}> = {
  hoang: {
    pre: ['Thanh Phong', 'Hậu Thổ', 'Liệt Hỏa', 'Hàn Băng', 'Lưu Thủy', 'Kim Cương', 'Bích Mộc', 'Tử Điện', 'Bạch Vân', 'Huyền Thiết', 'Trường Xuân', 'Lạc Diệp', 'Truy Phong', 'Thanh Tùng', 'Xích Dương'],
    core: ['Luyện Thể', 'Dưỡng Khí', 'Tụ Linh', 'Hộ Thân', 'Quy Nguyên', 'Tĩnh Tâm', 'Ngưng Khí'],
    kind: ['Quyết', 'Công', 'Chưởng Pháp', 'Bộ Pháp', 'Tâm Pháp', 'Kiếm Quyết'],
  },
  huyen: {
    pre: ['Huyền Minh', 'Thái Âm', 'Thái Dương', 'Cửu Chuyển', 'Thất Tinh', 'Bát Hoang', 'Vô Ảnh', 'Lục Hợp', 'Ngũ Hành', 'Tử Phủ'],
    core: ['Luyện Hình', 'Hóa Linh', 'Ngưng Thần', 'Phá Không', 'Tụ Nguyên'],
    kind: ['Chân Kinh', 'Bí Lục', 'Chân Quyết', 'Bảo Điển'],
  },
  dia: {
    pre: ['Hỗn Nguyên', 'Thiên Cương', 'Địa Sát', 'Càn Khôn', 'Vạn Tượng', 'Tinh Thần', 'Thái Hư'],
    core: ['Bất Diệt', 'Thôn Hải', 'Luân Hồi', 'Trấn Ngục'],
    kind: ['Thần Công', 'Đại Pháp', 'Thánh Điển'],
  },
  thien: {
    pre: ['Thái Thượng', 'Hồng Mông', 'Chu Thiên', 'Cửu Thiên', 'Vô Lượng', 'Tạo Hóa'],
    core: ['Trường Sinh', 'Đại Diễn', 'Nghịch Mệnh'],
    kind: ['Thiên Kinh', 'Đạo Điển', 'Chí Tôn Quyết'],
  },
  than: {
    pre: ['Hỗn Độn', 'Thái Sơ', 'Vạn Cổ', 'Chư Thiên'],
    core: ['Khai Thiên', 'Bất Hủ', 'Diệt Thế'],
    kind: ['Thần Điển', 'Đế Kinh', 'Thánh Pháp'],
  },
};

function pick<T>(list: T[], rand: () => number): T {
  return list[Math.min(list.length - 1, Math.floor(rand() * list.length))];
}

export function randomCpName(cap: CpCap, rand: () => number): string {
  const w = WORDS[cap];
  const pre = pick(w.pre, rand);
  const core = rand() < 0.5 ? ` ${pick(w.core, rand)}` : '';
  return `${pre}${core} ${pick(w.kind, rand)}`;
}

/** Tên tự đặt: bỏ khoảng trắng thừa, 2–40 ký tự. */
export function cleanCpName(raw: string): string | null {
  const s = raw.replace(/\s+/g, ' ').trim();
  if (s.length < 2 || s.length > balance.congPhap.nameMax) return null;
  return s;
}

/** Thư viện thói quen mẫu: 5 nhiệm vụ cố định cũ (D-47, Sponsor chốt) + vài mẫu phổ biến. */
export interface CpTemplate {
  id: string;
  ten: string;
  danhTinh: string;
  moc: string;
  ban2p: string;
  banDu: string;
}
export const CP_TEMPLATES: CpTemplate[] = [
  {id: 'diem-danh', ten: 'Điểm danh đạo tâm', danhTinh: 'Ta là người nắm rõ tài chính của mình', moc: 'Sau khi thức dậy', ban2p: 'Mở app xem số dư', banDu: 'Xem số dư và ghi 1 khoản cần chi hôm nay'},
  {id: 'kieng', ten: 'Kiêng tiêu bốc đồng', danhTinh: 'Ta là người làm chủ ví tiền', moc: 'Trước khi bấm mua bất cứ thứ gì', ban2p: 'Đợi 2 phút rồi mới quyết', banDu: 'Cả ngày không mua món ngoài kế hoạch'},
  {id: 'muc-tieu-nho', ten: 'Để dành mục tiêu nhỏ', danhTinh: 'Ta là người để dành mỗi ngày', moc: 'Sau bữa trưa', ban2p: 'Chuyển 5.000đ sang tài khoản tiết kiệm', banDu: 'Chuyển đủ số mục tiêu nhỏ trong ngày'},
  {id: 'hit-dat', ten: 'Hít đất', danhTinh: 'Ta là người khỏe mạnh', moc: 'Sau khi đánh răng buổi sáng', ban2p: 'Hít đất 2 cái', banDu: 'Hít đất 10 cái'},
  {id: 'tu-soi', ten: 'Tự soi cuối ngày', danhTinh: 'Ta là người hiểu mình', moc: 'Trước khi ngủ', ban2p: 'Viết 1 câu về hôm nay', banDu: 'Viết 3 câu: làm được gì, lỡ gì, mai đổi gì'},
  {id: 'doc-sach', ten: 'Đọc sách', danhTinh: 'Ta là người đọc sách', moc: 'Sau khi lên giường', ban2p: 'Đọc 1 trang', banDu: 'Đọc 10 trang'},
  {id: 'hoc-tu-vung', ten: 'Học từ vựng', danhTinh: 'Ta là người học mỗi ngày', moc: 'Sau khi uống cà phê sáng', ban2p: 'Ôn 3 từ', banDu: 'Học 10 từ mới'},
  {id: 'van-dong', ten: 'Vận động', danhTinh: 'Ta là người năng động', moc: 'Sau giờ làm', ban2p: 'Giãn cơ 2 phút', banDu: 'Vận động 20 phút'},
];

export const WEEKDAY_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
