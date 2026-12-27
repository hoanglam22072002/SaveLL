import {
  CalendarDays,
  CircleDot,
  Coins,
  Crown,
  Flame,
  FlameKindling,
  Footprints,
  Gem,
  Hourglass,
  ListChecks,
  Medal,
  Moon,
  Mountain,
  PawPrint,
  ScrollText,
  Shield,
  Sparkles,
  Store,
  Sun,
  SunMedium,
  Target,
  Wallet,
  Baby,
  type LucideIcon,
} from 'lucide-react';

/** D-25: chữ và biểu tượng của từng thành tựu (số liệu nằm ở balance.achievements). */
export type AchievementCategory = 'tu-hanh' | 'tich-luy' | 'canh-gioi' | 'bao-cac' | 'dao-tam';

export const ACHIEVEMENT_CATEGORIES: {id: AchievementCategory; label: string; classes: string}[] = [
  {id: 'tu-hanh', label: 'Tu Hành', classes: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300'},
  {id: 'tich-luy', label: 'Tích Lũy', classes: 'border-amber-400/40 bg-amber-400/10 text-amber-300'},
  {id: 'canh-gioi', label: 'Cảnh Giới', classes: 'border-cyan-400/40 bg-cyan-400/10 text-cyan-300'},
  {id: 'bao-cac', label: 'Bảo Các', classes: 'border-purple-400/40 bg-purple-400/10 text-purple-300'},
  {id: 'dao-tam', label: 'Đạo Tâm', classes: 'border-rose-400/40 bg-rose-400/10 text-rose-300'},
];

export interface AchievementText {
  title: string;
  chinese: string;
  description: string;
  icon: LucideIcon;
}

export const ACHIEVEMENT_TEXT: Record<string, AchievementText> = {
  'so-nhap-dao-mon': {title: 'Sơ Nhập Đạo Môn', chinese: '初入道门', description: 'Hoàn thành nhiệm vụ ngày đầu tiên.', icon: Footprints},
  'can-mien-bat-dai': {title: 'Cần Miễn Bất Đãi', chinese: '勤勉不怠', description: 'Hoàn thành tổng cộng 30 nhiệm vụ ngày.', icon: ListChecks},
  'bach-nhiem-vien-thanh': {title: 'Bách Nhiệm Viên Thành', chinese: '百任圆成', description: 'Hoàn thành tổng cộng 100 nhiệm vụ ngày.', icon: ScrollText},
  'nhat-nhat-vien-man': {title: 'Nhất Nhật Viên Mãn', chinese: '一日圆满', description: 'Làm đủ nhiệm vụ ngày trong một ngày.', icon: Sun},
  'thap-nhat-vien-man': {title: 'Thập Nhật Viên Mãn', chinese: '十日圆满', description: 'Có 10 ngày làm đủ nhiệm vụ ngày.', icon: SunMedium},
  'that-nhat-dao-tam': {title: 'Thất Nhật Đạo Tâm', chinese: '七日道心', description: 'Điểm danh liên tục đủ 7 ngày.', icon: Flame},
  'tam-thap-kien-tri': {title: 'Tam Thập Nhật Kiên Trì', chinese: '三十日坚持', description: 'Giữ chuỗi điểm danh 30 ngày liên tục.', icon: FlameKindling},
  'khai-kho-tich-thach': {title: 'Khai Khố Tích Thạch', chinese: '开库积石', description: 'Lần đầu ghi số dư tăng lên (cất linh thạch).', icon: Gem},
  'thap-do-tu-linh': {title: 'Thập Độ Tụ Linh', chinese: '十度聚灵', description: 'Có 10 lần ghi số dư tăng lên.', icon: Coins},
  'bong-loc-quy-vi': {title: 'Bổng Lộc Quy Vị', chinese: '俸禄归位', description: 'Báo nhận lương lần đầu.', icon: Wallet},
  'dat-thanh-tam-nguyen': {title: 'Đạt Thành Tâm Nguyện', chinese: '达成心愿', description: 'Hoàn thành một mục tiêu tiết kiệm.', icon: Target},
  'truc-co-ky-thanh': {title: 'Trúc Cơ Kỳ Thành', chinese: '筑基期成', description: 'Đột phá lên cảnh giới Trúc Cơ.', icon: Mountain},
  'kim-dan-so-hien': {title: 'Kim Đan Sơ Hiện', chinese: '金丹初现', description: 'Đột phá lên cảnh giới Kết Đan.', icon: CircleDot},
  'nguyen-anh-xuat-khieu': {title: 'Nguyên Anh Xuất Khiếu', chinese: '元婴出窍', description: 'Đột phá lên cảnh giới Nguyên Anh.', icon: Baby},
  'hoa-than-van-dao': {title: 'Hóa Thần Vấn Đạo', chinese: '化神问道', description: 'Đột phá lên cảnh giới Hóa Thần.', icon: Sparkles},
  'so-nhap-bao-cac': {title: 'Sơ Nhập Bảo Các', chinese: '初入宝阁', description: 'Mua món đầu tiên ở Tàng Bảo Các.', icon: Store},
  'ngu-thu-chi-su': {title: 'Ngự Thú Chi Sư', chinese: '御兽之师', description: 'Sở hữu 5 Linh Thú.', icon: PawPrint},
  'than-thu-nhan-chu': {title: 'Thần Thú Nhận Chủ', chinese: '神兽认主', description: 'Thu phục một Linh Thú bậc Thần.', icon: Crown},
  'toan-than-giap-tru': {title: 'Toàn Thân Giáp Trụ', chinese: '全身甲胄', description: 'Mặc đủ trang bị ở cả 10 ô.', icon: Shield},
  'huan-cong-hien-hach': {title: 'Huân Công Hiển Hách', chinese: '勋功显赫', description: 'Sở hữu 5 huân chương.', icon: Medal},
  'nhat-nguyet-dao-linh': {title: 'Nhất Nguyệt Đạo Linh', chinese: '一月道龄', description: 'Tuổi đạo đủ 30 ngày.', icon: Moon},
  'bach-nhat-tu-hanh': {title: 'Bách Nhật Tu Hành', chinese: '百日修行', description: 'Tuổi đạo đủ 100 ngày.', icon: CalendarDays},
  'nhat-nien-tu-hanh': {title: 'Nhất Niên Tu Hành', chinese: '一年修行', description: 'Tuổi đạo đủ 365 ngày.', icon: Hourglass},
  'tich-tieu-that-nhat': {title: 'Thất Nhật Tích Tiểu', chinese: '七日积小', description: 'Tích Tiểu mỗi ngày giữ chuỗi 7 ngày.', icon: Coins},
  'tich-tieu-tam-thap': {title: 'Tam Thập Tích Tiểu', chinese: '三十积小', description: 'Tích Tiểu mỗi ngày giữ chuỗi 30 ngày.', icon: Coins},
  'tich-tieu-bach-nhat': {title: 'Bách Nhật Tích Tiểu', chinese: '百日积小', description: 'Tích Tiểu mỗi ngày giữ chuỗi 100 ngày.', icon: Gem},
  'tich-tieu-nhat-nien': {title: 'Tích Tiểu Thành Tiên', chinese: '积小成仙', description: 'Tích Tiểu mỗi ngày giữ chuỗi 365 ngày.', icon: Sparkles},
  'vien-man-dao-qua': {title: 'Viên Mãn Đạo Quả', chinese: '圆满道果', description: 'Thành tựu đặc biệt: nhận thưởng 23 thành tựu khác.', icon: Crown},
};
