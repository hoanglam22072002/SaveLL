import {balance} from './balance';
import {classInfo, gradeInfo, type QiClass, type QiGrade} from './linhCan';
import type {ElementName} from '../types';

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

/** D-48: mỗi cuốn mang một nguyên tố (8 nguyên tố như linh căn); màu chủ đạo của ảnh theo nguyên tố, kiểu ảnh theo cấp. */
export const CP_ELEMENTS = balance.elements as readonly ElementName[];
export const HE_SLUG: Record<ElementName, string> = {Kim: 'kim', Mộc: 'moc', Thủy: 'thuy', Hỏa: 'hoa', Thổ: 'tho', Lôi: 'loi', Băng: 'bang', Phong: 'phong'};
export const HE_COLOR: Record<ElementName, string> = {
  Kim: '#e5e7eb',
  Mộc: '#4ade80',
  Thủy: '#38bdf8',
  Hỏa: '#f87171',
  Thổ: '#d6a35c',
  Lôi: '#a78bfa',
  Băng: '#a5f3fc',
  Phong: '#5eead4',
};
export function cpImage(cap: CpCap, he: ElementName, tanThu = false): string {
  return tanThu ? '/assets/ngoai-hinh/cong-phap/tan-thu.webp' : `/assets/ngoai-hinh/cong-phap/${cap}-${HE_SLUG[he]}.webp`;
}
/** Nguyên tố dự phòng cho cuốn tạo trước D-48 (chưa lưu nguyên tố): suy ra cố định từ mã cuốn. */
export function heFromId(id: string): ElementName {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return CP_ELEMENTS[h % CP_ELEMENTS.length];
}

const ELEM_WORDS: Record<ElementName, string[]> = {
  Kim: ['Kim Cương', 'Huyền Thiết', 'Bạch Kim', 'Thiết Cốt', 'Canh Kim'],
  Mộc: ['Bích Mộc', 'Thanh Tùng', 'Trường Xuân', 'Thanh Đằng', 'Ất Mộc'],
  Thủy: ['Lưu Thủy', 'Thương Lan', 'Huyền Thủy', 'Bích Ba', 'Nhâm Thủy'],
  Hỏa: ['Liệt Hỏa', 'Xích Dương', 'Viêm Dương', 'Chu Hỏa', 'Bính Hỏa'],
  Thổ: ['Hậu Thổ', 'Huyền Hoàng', 'Trấn Sơn', 'Đại Địa', 'Mậu Thổ'],
  Lôi: ['Tử Điện', 'Kinh Lôi', 'Thiên Lôi', 'Lôi Đình', 'Cửu Tiêu Lôi'],
  Băng: ['Hàn Băng', 'Huyền Băng', 'Tuyết Liên', 'Băng Phách', 'Sương Nguyệt'],
  Phong: ['Truy Phong', 'Thanh Phong', 'Liệt Phong', 'Toàn Phong', 'Vô Ảnh Phong'],
};
/** Kho từ theo cấp: [tiền tố cấp] + [nguyên tố] + [lõi, có hoặc không] + [loại sách]. Tránh tên công pháp nổi tiếng trong tiểu thuyết. */
const TIER_WORDS: Record<CpCap, {pre: string[]; core: string[]; kind: string[]}> = {
  hoang: {pre: [], core: ['Luyện Thể', 'Dưỡng Khí', 'Tụ Linh', 'Hộ Thân', 'Quy Nguyên', 'Tĩnh Tâm'], kind: ['Quyết', 'Công', 'Chưởng Pháp', 'Bộ Pháp', 'Tâm Pháp']},
  huyen: {pre: ['Cửu Chuyển', 'Thất Tinh', 'Huyền Minh', 'Lục Hợp', 'Tử Phủ'], core: ['Luyện Hình', 'Hóa Linh', 'Ngưng Thần'], kind: ['Chân Kinh', 'Bí Lục', 'Chân Quyết']},
  dia: {pre: ['Hỗn Nguyên', 'Thiên Cương', 'Càn Khôn', 'Vạn Tượng', 'Thái Hư'], core: ['Bất Diệt', 'Luân Hồi'], kind: ['Thần Công', 'Đại Pháp', 'Bảo Điển']},
  thien: {pre: ['Thái Thượng', 'Hồng Mông', 'Cửu Thiên', 'Vô Lượng', 'Tạo Hóa'], core: ['Trường Sinh', 'Đại Diễn'], kind: ['Thiên Kinh', 'Đạo Điển', 'Chí Tôn Quyết']},
  than: {pre: ['Hỗn Độn', 'Thái Sơ', 'Vạn Cổ', 'Chư Thiên'], core: ['Khai Thiên', 'Bất Hủ'], kind: ['Thần Điển', 'Đế Kinh', 'Thánh Pháp']},
};

function pick<T>(list: T[], rand: () => number): T {
  return list[Math.min(list.length - 1, Math.floor(rand() * list.length))];
}

export function randomCpName(cap: CpCap, rand: () => number, he: ElementName = 'Kim'): string {
  const w = TIER_WORDS[cap];
  const parts = [w.pre.length ? pick(w.pre, rand) : '', pick(ELEM_WORDS[he], rand), rand() < 0.4 ? pick(w.core, rand) : '', pick(w.kind, rand)];
  return parts.filter(Boolean).join(' ');
}

const MO_TA_HE: Record<ElementName, string[]> = {
  Kim: ['Lấy kim khí làm gốc, rèn ý chí cứng như thép.', 'Mỗi lần vận công là một lần mài sắc đạo tâm.'],
  Mộc: ['Theo đạo sinh trưởng của cây cỏ, chậm mà bền, không ngừng vươn lên.', 'Như hạt mầm dưới đất, ngày ngày nhích một chút.'],
  Thủy: ['Lấy nhu thắng cương, nước chảy mãi đá cũng mòn.', 'Tâm như mặt hồ, càng tĩnh càng sâu.'],
  Hỏa: ['Đốt cháy lười biếng, lấy nhiệt huyết làm lửa luyện đan.', 'Lửa nhỏ giữ đều còn hơn lửa lớn chóng tàn.'],
  Thổ: ['Vững như núi, dày như đất, nền móng đặt từng tầng.', 'Đất dày mới chở được vạn vật, công phu cũng vậy.'],
  Lôi: ['Ra tay như sấm, quyết đoán không chần chừ.', 'Lôi kiếp rèn người, vượt qua là thoát xác.'],
  Băng: ['Giữ tâm lạnh như băng, không để cảm xúc nhất thời dẫn dắt.', 'Băng kết từng lớp mỏng, lâu ngày thành núi.'],
  Phong: ['Nhẹ như gió, lướt qua vướng bận, đến đúng lúc.', 'Gió không ngừng thổi, đạo cũng không ngừng đi.'],
};
const MO_TA_CAP: Record<CpCap, string> = {
  hoang: 'Công pháp nhập môn, dễ luyện, hợp người mới bước vào đạo.',
  huyen: 'Huyền diệu khó lường, luyện lâu ngày thân tâm đổi khác.',
  dia: 'Pháp môn của bậc tông sư, mỗi lần vận công trời đất đáp lại.',
  thien: 'Truyền thừa từ thượng giới, phàm nhân hiếm khi được thấy.',
  than: 'Thần điển khai thiên, người luyện thành có thể nghịch chuyển số mệnh.',
};
/** Vài dòng mô tả: một câu theo nguyên tố (chọn cố định theo mã cuốn) + một câu theo cấp. */
export function cpMoTa(itemId: string, cap: CpCap, he: ElementName, tanThu = false): string {
  if (tanThu) return 'Trang sách rách nát, chữ mờ gần hết. Ngộ ra được gì là do đạo hữu tự ghi và tự đặt tên.';
  let h = 7;
  for (const ch of itemId) h = (h * 33 + ch.charCodeAt(0)) >>> 0;
  const list = MO_TA_HE[he];
  return `${list[h % list.length]} ${MO_TA_CAP[cap]}`;
}

/** Tên tự đặt: bỏ khoảng trắng thừa, 2–40 ký tự. */
export function cleanCpName(raw: string): string | null {
  const s = raw.replace(/\s+/g, ' ').trim();
  if (s.length < 2 || s.length > balance.congPhap.nameMax) return null;
  return s;
}

/**
 * Thư viện thói quen mẫu theo độ khó (D-48, Sponsor chốt): cuốn càng cao càng mở nhiều thói quen khó.
 * Cuốn cấp X thấy mọi mẫu có độ khó từ Hoàng tới X. Tự viết thói quen thì cấp nào cũng được.
 * Không trùng 3 nhiệm vụ ngày (Điểm danh, Nhịn Tâm ma, Tự vấn dòng tiền) và không trùng Tích Tiểu.
 */
export interface CpTemplate {
  id: string;
  cap: CpCap;
  ten: string;
  danhTinh: string;
  moc: string;
  ban2p: string;
  banDu: string;
}
export const CP_TEMPLATES: CpTemplate[] = [
  {id: 'doc-sach', cap: 'hoang', ten: 'Đọc sách', danhTinh: 'Ta là người đọc sách', moc: 'Sau khi lên giường', ban2p: 'Đọc 1 trang', banDu: 'Đọc 10 trang'},
  {id: 'hit-dat', cap: 'hoang', ten: 'Hít đất', danhTinh: 'Ta là người khỏe mạnh', moc: 'Sau khi đánh răng buổi sáng', ban2p: 'Hít đất 2 cái', banDu: 'Hít đất 10 cái'},
  {id: 'uong-nuoc', cap: 'hoang', ten: 'Uống đủ nước', danhTinh: 'Ta là người chăm sóc cơ thể', moc: 'Sau khi ngồi vào bàn làm việc', ban2p: 'Uống 1 cốc nước', banDu: 'Uống đủ 8 cốc trong ngày'},
  {id: 'di-bo', cap: 'hoang', ten: 'Đi bộ', danhTinh: 'Ta là người năng động', moc: 'Sau bữa tối', ban2p: 'Đi bộ 2 phút', banDu: 'Đi bộ 15 phút'},
  {id: 'don-dep', cap: 'hoang', ten: 'Dọn góc làm việc', danhTinh: 'Ta là người gọn gàng', moc: 'Trước khi rời bàn làm việc', ban2p: 'Cất 1 món về chỗ', banDu: 'Dọn sạch bàn 10 phút'},
  {id: 'hoc-tu-vung', cap: 'huyen', ten: 'Học từ vựng', danhTinh: 'Ta là người học mỗi ngày', moc: 'Sau khi uống cà phê sáng', ban2p: 'Ôn 3 từ', banDu: 'Học 10 từ mới'},
  {id: 'van-dong', cap: 'huyen', ten: 'Vận động 20 phút', danhTinh: 'Ta là người năng động', moc: 'Sau giờ làm', ban2p: 'Giãn cơ 2 phút', banDu: 'Vận động 20 phút'},
  {id: 'nhay-day', cap: 'huyen', ten: 'Nhảy dây', danhTinh: 'Ta là người bền bỉ', moc: 'Sau khi thay đồ tập', ban2p: 'Nhảy 50 cái', banDu: 'Nhảy 500 cái'},
  {id: 'ngu-som', cap: 'huyen', ten: 'Ngủ trước 23 giờ', danhTinh: 'Ta là người ngủ đủ giấc', moc: 'Sau khi đánh răng buổi tối', ban2p: 'Tắt màn hình lúc 22 giờ 45', banDu: 'Lên giường trước 23 giờ'},
  {id: 'day-som', cap: 'dia', ten: 'Dậy lúc 6 giờ', danhTinh: 'Ta là người làm chủ buổi sáng', moc: 'Khi chuông báo thức reo', ban2p: 'Đặt chân xuống giường ngay', banDu: 'Dậy lúc 6 giờ, không bấm báo lại'},
  {id: 'chay-3km', cap: 'dia', ten: 'Chạy bộ 3 km', danhTinh: 'Ta là người chạy bộ', moc: 'Sau khi thức dậy', ban2p: 'Mặc đồ chạy và ra cửa', banDu: 'Chạy 3 km'},
  {id: 'thien-dinh', cap: 'dia', ten: 'Thiền định', danhTinh: 'Ta là người tâm tĩnh', moc: 'Sau khi rửa mặt buổi sáng', ban2p: 'Ngồi thở 1 phút', banDu: 'Thiền 10 phút'},
  {id: 'hoc-ky-nang', cap: 'dia', ten: 'Học kỹ năng nghề', danhTinh: 'Ta là người giỏi nghề', moc: 'Sau bữa tối', ban2p: 'Mở tài liệu đọc 1 mục', banDu: 'Học tập trung 30 phút'},
  {id: 'day-5h', cap: 'thien', ten: 'Dậy lúc 5 giờ', danhTinh: 'Ta là người dậy trước bình minh', moc: 'Khi chuông báo thức reo', ban2p: 'Đặt chân xuống giường ngay', banDu: 'Dậy lúc 5 giờ và làm việc quan trọng nhất'},
  {id: 'chay-5km', cap: 'thien', ten: 'Chạy bộ 5 km', danhTinh: 'Ta là vận động viên', moc: 'Sau khi thức dậy', ban2p: 'Chạy 1 km', banDu: 'Chạy 5 km'},
  {id: 'doc-30-trang', cap: 'thien', ten: 'Đọc 30 trang', danhTinh: 'Ta là người đọc sâu', moc: 'Sau bữa tối', ban2p: 'Đọc 3 trang', banDu: 'Đọc 30 trang'},
  {id: 'tap-45', cap: 'thien', ten: 'Tập luyện 45 phút', danhTinh: 'Ta là người kỷ luật thể chất', moc: 'Sau giờ làm', ban2p: 'Khởi động 5 phút', banDu: 'Tập đủ 45 phút'},
  {id: 'viet-1000', cap: 'than', ten: 'Viết 1.000 chữ', danhTinh: 'Ta là người viết', moc: 'Sau khi pha trà sáng', ban2p: 'Viết 1 câu', banDu: 'Viết 1.000 chữ'},
  {id: 'hoc-sau-2h', cap: 'than', ten: 'Học sâu 2 giờ', danhTinh: 'Ta là bậc thầy trong nghề', moc: 'Sau khi tắt điện thoại', ban2p: 'Học 15 phút không điện thoại', banDu: '2 giờ học sâu không điện thoại'},
  {id: 'chay-10km', cap: 'than', ten: 'Chạy bộ 10 km', danhTinh: 'Ta là người chinh phục cự ly dài', moc: 'Sáng cuối tuần sau khi thức dậy', ban2p: 'Chạy 2 km', banDu: 'Chạy 10 km'},
];

/** Mẫu cuốn này mở được: độ khó từ Hoàng tới cấp của cuốn, khó nhất lên trước. */
export function templatesFor(cap: CpCap): CpTemplate[] {
  return CP_TEMPLATES.filter((t) => capIndex(t.cap) <= capIndex(cap)).sort((a, b) => capIndex(b.cap) - capIndex(a.cap));
}

export const WEEKDAY_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
