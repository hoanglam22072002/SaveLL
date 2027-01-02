import {phapTuongDef, phapTuongImage} from './phapTuong';
import {balance} from './balance';
import {classInfo, gradeInfo, type QiClass, type QiGrade} from './linhCan';
import {SPIRIT_BEAST_IDS, spiritBeast, type SpiritBeastId, type OutfitId} from './ngoaiHinh';
import {gearStats, rollRatio} from './chiSo';
import type {GearSlot, InventoryItem, RealmKey, ShopItemType, WeaponType} from '../types';

/**
 * D-23 — Tàng Bảo Các dựng theo Trân Bảo Các của SIU Chinese: danh mục, ảnh, tên Hán, mô tả.
 * Giá và tỷ lệ hộp mù chỉ nằm trong balance (shop.catalog, blindBox).
 */
const BASE = '/assets/ngoai-hinh';

export const SHOP_HEADER_IMAGE = `${BASE}/bao-cac/tang-bao-cac.webp`;

export const SHOP_CATEGORIES: {id: ShopItemType; label: string}[] = [
  {id: 'cong-phap', label: 'Công Pháp'},
  {id: 'pill', label: 'Đan Dược'},
  {id: 'gear-box', label: 'Trang Bị'},
  {id: 'egg', label: 'Trứng Linh Thú'},
  {id: 'frame', label: 'Khung Ảnh Đại Diện'},
  {id: 'background', label: 'Nền Động Phủ'},
  {id: 'outfit', label: 'Ngoại Trang'},
  {id: 'phap-bao', label: 'Pháp Bảo'},
];

export const GEAR_SLOTS: {key: GearSlot; name: string; chinese: string}[] = [
  {key: 'vu_khi', name: 'Vũ Khí', chinese: '武器'},
  {key: 'giap', name: 'Giáp', chinese: '甲'},
  {key: 'mu', name: 'Mũ', chinese: '帽'},
  {key: 'bao_tay', name: 'Bao Tay', chinese: '手套'},
  {key: 'giay', name: 'Giày', chinese: '鞋'},
  {key: 'ho_uyen', name: 'Hộ Uyển', chinese: '护腕'},
  {key: 'day_chuyen', name: 'Dây Chuyền', chinese: '项链'},
  {key: 'ngoc_boi', name: 'Ngọc Bội', chinese: '玉佩'},
  {key: 'that_lung', name: 'Thắt Lưng', chinese: '腰带'},
  {key: 'nhan', name: 'Nhẫn', chinese: '戒指'},
];

/** D-76: 5 loại vũ khí — chỉ đổi tên + ảnh của ô Vũ Khí, không đổi chỉ số. */
export const WEAPON_TYPES: {key: WeaponType; name: string; chinese: string}[] = [
  {key: 'kiem', name: 'Kiếm', chinese: '剑'},
  {key: 'dao', name: 'Đao', chinese: '刀'},
  {key: 'thuong', name: 'Thương', chinese: '枪'},
  {key: 'cung', name: 'Cung', chinese: '弓'},
  {key: 'truong', name: 'Trượng', chinese: '杖'},
];

/** D-76: bộ đã có ảnh Đao/Thương/Cung/Trượng (thêm dần khi vẽ xong). Bộ chưa có thì ô Vũ Khí chỉ ra Kiếm. */
export const WEAPON_ART_READY: Partial<Record<QiClass, QiGrade[]>> = {
  hoang: ['ha', 'trung', 'thuong', 'cuc'],
  // D-77: Huyền/Địa vẽ lại kiểu mới (ngọc chạm / cổ vật thạch anh) → vũ khí phụ kiểu cũ tạm tắt, chờ vẽ lại.
};
export function weaponArtReady(qiClass: QiClass, qiGrade: QiGrade): boolean {
  return WEAPON_ART_READY[qiClass]?.includes(qiGrade) ?? false;
}

export function gearImage(slot: GearSlot, qiClass: QiClass, qiGrade: QiGrade, weaponType?: WeaponType): string {
  const w = slot === 'vu_khi' && weaponType && weaponType !== 'kiem' && weaponArtReady(qiClass, qiGrade) ? `-${weaponType}` : '';
  return `${BASE}/trang-bi/${qiClass}/${qiGrade}/${slot.replace('_', '-')}${w}.webp`;
}

/**
 * D-75 — Mỗi Phẩm Cấp × Phẩm Chất là một BỘ trang bị có tên riêng (20 bộ), ảnh 10 món trong bộ vẽ chung một kiểu,
 * màu theo màu Phẩm Cấp (Hoàng lam · Huyền lục · Địa tím · Thiên cam · Thần đỏ). Tên món = danh hiệu cấp + danh từ của ô, chép nguyên SIU Chinese (vd "Vĩnh Hằng Kiếm").
 */
export const GEAR_SETS: Record<QiClass, Record<QiGrade, {name: string; chinese: string}>> = {
  // Danh hiệu 20 cấp trang bị chép nguyên SIU Chinese (GEAR_TIER_TITLE, cấp 0..19).
  hoang: {ha: {name: 'Tàn Đồng', chinese: '残铜'}, trung: {name: 'Xích Thiết', chinese: '赤铁'}, thuong: {name: 'Kim Diễm', chinese: '金焰'}, cuc: {name: 'Hoàng Tuyệt', chinese: '煌绝'}},
  huyen: {ha: {name: 'Huyền Thiết', chinese: '玄铁'}, trung: {name: 'Nguyệt Băng', chinese: '月冰'}, thuong: {name: 'U Minh', chinese: '幽冥'}, cuc: {name: 'Huyền Sát', chinese: '玄煞'}},
  dia: {ha: {name: 'Địa Mạch', chinese: '地脉'}, trung: {name: 'Liệt Hỏa', chinese: '烈火'}, thuong: {name: 'Cổ Sát', chinese: '古煞'}, cuc: {name: 'Long Uyên', chinese: '龙渊'}},
  thien: {ha: {name: 'Thiên Cang', chinese: '天罡'}, trung: {name: 'Lôi Khuyết', chinese: '雷阙'}, thuong: {name: 'Tinh Vẫn', chinese: '星陨'}, cuc: {name: 'Đạo Cực', chinese: '道极'}},
  than: {ha: {name: 'Thần Văn', chinese: '神纹'}, trung: {name: 'Thái Sơ', chinese: '太初'}, thuong: {name: 'Hỗn Nguyên', chinese: '混元'}, cuc: {name: 'Vĩnh Hằng', chinese: '永恒'}},
};

/** Danh từ theo ô — chép nguyên SIU Chinese (GEAR_SLOT_NOUN; vũ khí dùng "Kiếm"). */
export const GEAR_SLOT_NOUN: Record<GearSlot, {name: string; chinese: string}> = {
  vu_khi: {name: 'Kiếm', chinese: '剑'},
  giap: {name: 'Tiên Bào', chinese: '仙袍'},
  mu: {name: 'Diệp Khôi', chinese: '叶盔'},
  bao_tay: {name: 'Chiến Thủ', chinese: '战手'},
  giay: {name: 'Khinh Hài', chinese: '轻鞋'},
  ho_uyen: {name: 'Hộ Uyển', chinese: '护腕'},
  day_chuyen: {name: 'Trụy Liên', chinese: '坠链'},
  ngoc_boi: {name: 'Linh Bội', chinese: '灵佩'},
  that_lung: {name: 'Yêu Đái', chinese: '腰带'},
  nhan: {name: 'Nhẫn', chinese: '戒'},
};

/** D-75: ảnh 20 bộ mới đã vẽ xong (29/12/2026) → bật tên theo SIU. */
export const GEAR_SET_NAMES_ON = true;

export function gearSetName(qiClass: QiClass, qiGrade: QiGrade): string {
  return GEAR_SETS[qiClass]?.[qiGrade]?.name ?? `${classInfo(qiClass).name} ${gradeInfo(qiGrade).name}`;
}

function slotNoun(slot: GearSlot, weaponType?: WeaponType): {name: string; chinese: string} | undefined {
  if (slot === 'vu_khi' && weaponType) return WEAPON_TYPES.find((w) => w.key === weaponType) ?? GEAR_SLOT_NOUN[slot];
  return GEAR_SLOT_NOUN[slot];
}

export function gearName(slot: GearSlot, qiClass: QiClass, qiGrade: QiGrade, weaponType?: WeaponType): string {
  const set = GEAR_SETS[qiClass]?.[qiGrade];
  const noun = slotNoun(slot, weaponType);
  if (GEAR_SET_NAMES_ON && set && noun) return `${set.name} ${noun.name}`;
  const s = GEAR_SLOTS.find((g) => g.key === slot)?.name ?? slot;
  return `${s} ${classInfo(qiClass).name} ${gradeInfo(qiGrade).name}`;
}

export function gearChinese(slot: GearSlot, qiClass: QiClass, qiGrade: QiGrade, weaponType?: WeaponType): string {
  return `${GEAR_SETS[qiClass]?.[qiGrade]?.chinese ?? ''}${slotNoun(slot, weaponType)?.chinese ?? ''}`;
}

/** D-76 — mô tả trang bị: khí chất theo Phẩm Cấp (chép SIU GEAR_TIER_FLAVOR) + nét riêng của từng bộ. */
const GEAR_CLASS_FLAVOR: Record<QiClass, string> = {
  hoang: 'Chất liệu mộc mạc, ít hoa văn — khí chất của kẻ sơ nhập tiên lộ.',
  huyen: 'Linh văn ẩn hiện, linh khí bắt đầu thức tỉnh.',
  dia: 'Mang hơi thở địa mạch cổ xưa, trầm mặc nặng uy áp.',
  thien: 'Chan chứa lôi đình tinh không, tiên ý hiện rõ trong từng đường nét.',
  than: 'Khắc thần văn hỗn độn thái sơ, vượt khỏi thiên đạo — tự thân đã là chí bảo.',
};
const GEAR_SET_FLAVOR: Record<QiClass, Record<QiGrade, string>> = {
  hoang: {
    ha: 'Vải lam nhạt điểm khóa đồng cũ, giản dị mà bền.',
    trung: 'Lụa lam viền sắt đỏ, chắc chắn và gọn gàng.',
    thuong: 'Thêu ngọn lửa vàng nhỏ, hơi ấm ẩn trong lớp lụa xanh.',
    cuc: 'Lụa lam thẫm viền vàng, khảm lam ngọc — tinh phẩm bậc nhất Hoàng Cấp.',
  },
  huyen: {
    ha: 'Lụa ngọc bích sẫm, khóa huyền thiết khắc linh văn mờ.',
    trung: 'Lụa xanh bạc hà thêu trăng khuyết, lạnh như ánh nguyệt.',
    thuong: 'Sa xanh thẫm, u khí lượn lờ như sương đêm.',
    cuc: 'Lụa lục bảo hoa văn vàng sắc, linh văn xanh phát sáng.',
  },
  dia: {
    ha: 'Lụa oải hương vân địa mạch, khảm thạch anh tím.',
    trung: 'Thêu lửa tím, tàn hỏa lập lòe quanh vạt áo.',
    thuong: 'Phù văn cổ khắc trên bạc cũ, sát khí trầm lắng.',
    cuc: 'Rồng tím từ vực sâu cuộn quanh, bạc long văn, tử quang bao phủ.',
  },
  thien: {
    ha: 'Thêu chòm Bắc Đẩu, sao vàng điểm trên lụa cam.',
    trung: 'Lôi văn vàng kim, dấu ấn thiên cung sấm sét.',
    thuong: 'Vệt sao băng rơi trên lụa hổ phách.',
    cuc: 'Thái cực bát quái, hào quang đạo vận vàng kim.',
  },
  than: {
    ha: 'Thần văn vàng phát sáng phủ kín lụa đỏ thẫm.',
    trung: 'Sắc đỏ và vàng bình minh — ánh sáng đầu tiên của trời đất.',
    thuong: 'Tinh vân hỗn độn xoay trong lụa đỏ, phù văn vàng.',
    cuc: 'Vòng lửa vĩnh cửu, tinh tú và thần quang — chí bảo vượt thời gian.',
  },
};

export function gearDescription(qiClass: QiClass, qiGrade: QiGrade): string {
  return `${GEAR_SET_FLAVOR[qiClass]?.[qiGrade] ?? ''} ${GEAR_CLASS_FLAVOR[qiClass] ?? ''}`.trim();
}

/** D-75 — lớp viền + hiệu ứng theo bậc (index.css .gf-*): màu theo Phẩm Cấp, Phẩm Chất tăng độ rực. */
export function gearFrameClass(qiClass?: QiClass, qiGrade?: QiGrade): string {
  const c = qiClass ?? 'hoang';
  const g = Math.max(0, ['ha', 'trung', 'thuong', 'cuc'].indexOf(qiGrade ?? 'ha'));
  return `gf gf-${c} gf-g${g}`;
}

/** Ảnh nền Động phủ của từng món nền (dùng lại 4 tranh nền đã vẽ). */
export const BACKGROUND_IMAGE: Record<string, string> = {
  'nen-truc-lam-dinh': `${BASE}/nen/truc-co.webp`,
  'nen-van-hai-phong': `${BASE}/nen/ket-dan.webp`,
  'nen-thien-cung': `${BASE}/nen/nguyen-anh.webp`,
  // D-55 — 4 nền Động phủ mới (Gemini 27/12/2026)
  'nen-dao-hoa-coc': `${BASE}/nen/dao-hoa-coc.webp`,
  'nen-bang-tuyet-cung': `${BASE}/nen/bang-tuyet-cung.webp`,
  'nen-liet-hoa-son': `${BASE}/nen/liet-hoa-son.webp`,
  'nen-tinh-ha-dai': `${BASE}/nen/tinh-ha-dai.webp`,
};

/** Ngoại trang mua được → mã bộ đồ trong ngoaiHinh.OUTFITS. */
export const OUTFIT_OF_ITEM: Record<string, OutfitId> = {
  'ngoai-trang-kim-lan': 'kim-lan',
  'ngoai-trang-tu-van': 'tu-van',
  'ngoai-trang-bach-hac': 'bach-hac',
  'ngoai-trang-long-hoang': 'long-hoang',
  'ngoai-trang-kiem-tien': 'kiem-tien',
  'ngoai-trang-phat-tu': 'phat-tu',
  'ngoai-trang-bang-ngoc': 'bang-ngoc',
  'ngoai-trang-xich-diem': 'xich-diem',
  'ngoai-trang-thanh-long': 'thanh-long',
  'ngoai-trang-loi-dinh': 'loi-dinh',
  'ngoai-trang-huyet-sat': 'huyet-sat',
};

interface ItemMeta {
  chinese: string;
  description: string;
  image?: string;
}

export const ITEM_META: Record<string, ItemMeta> = {
  // D-27: Pháp tướng
  'pt-thanh-lien-kiem-tien': {
    chinese: '青莲剑仙',
    description: 'Kiếm tiên tọa trên đài sen xanh, vạn thanh phi kiếm xếp thành vầng hào quang sau lưng. Chỉ để chiêm ngưỡng, không tăng tu vi.',
    image: '/assets/ngoai-hinh/phap-tuong/pt-thanh-lien-kiem-tien.webp',
  },
  'pt-kim-o-liet-nhat': {
    chinese: '金乌烈日',
    description: 'Kim Ô thần điểu lửa vàng dang rộng đôi cánh giữa vòng thái dương phù văn, chiếu sáng cả động phủ. Chỉ để chiêm ngưỡng, không tăng tu vi.',
    image: '/assets/ngoai-hinh/phap-tuong/pt-kim-o-liet-nhat.webp',
  },
  'pt-bang-phuong-han-nguyet': {
    chinese: '冰凤寒月',
    description: 'Băng phượng kết từ pha lê hàn khí, đuôi dài như dải ngân hà dưới vầng trăng khuyết. Chỉ để chiêm ngưỡng, không tăng tu vi.',
    image: '/assets/ngoai-hinh/phap-tuong/pt-bang-phuong-han-nguyet.webp',
  },
  'pt-thanh-long-ngu-thien': {
    chinese: '青龙御天',
    description: 'Thanh Long cuộn mình giữa mây lành, ngậm minh châu. Phần thưởng thành tựu "Hóa Thần Vấn Đạo", không bán.',
    image: '/assets/ngoai-hinh/phap-tuong/pt-thanh-long-ngu-thien.webp',
  },
  'pt-cuu-vi-huyen-ho': {
    chinese: '九尾幻狐',
    description: 'Cửu vĩ hồ xòe chín đuôi như quạt lông, hồ hỏa lơ lửng. Phần thưởng thành tựu "Nhất Niên Tu Hành", không bán.',
    image: '/assets/ngoai-hinh/phap-tuong/pt-cuu-vi-huyen-ho.webp',
  },
  'pt-hon-don-thien-de': {
    chinese: '混沌天帝',
    description: 'Thiên Đế khoác đế bào, đội miện, tay nâng minh châu giữa dải tinh hà, phù văn vàng xoay quanh. Phần thưởng thành tựu "Viên Mãn Đạo Quả", không bán.',
    image: '/assets/ngoai-hinh/phap-tuong/pt-hon-don-thien-de.webp',
  },
  'pt-bach-ho-khieu-nguyet': {
    chinese: '白虎啸月',
    description: 'Bạch Hổ Tây phương ngửa mặt gầm dưới trăng tròn, phi đao khí kiếm bạc xoay quanh thân. Chỉ để chiêm ngưỡng, không tăng tu vi.',
    image: '/assets/ngoai-hinh/phap-tuong/pt-bach-ho-khieu-nguyet.webp',
  },
  'pt-ky-lan-tuong-thuy': {
    chinese: '麒麟祥瑞',
    description: 'Kỳ Lân vảy ngọc bờm lửa vàng đạp mây lành, điềm lành giáng xuống động phủ. Chỉ để chiêm ngưỡng, không tăng tu vi.',
    image: '/assets/ngoai-hinh/phap-tuong/pt-ky-lan-tuong-thuy.webp',
  },
  'pt-huyen-vu-tran-hai': {
    chinese: '玄武镇海',
    description: 'Huyền Vũ Bắc phương, rùa thần mai lục giác có linh xà quấn thân, sóng biển cuộn quanh. Chỉ để chiêm ngưỡng, không tăng tu vi.',
    image: '/assets/ngoai-hinh/phap-tuong/pt-huyen-vu-tran-hai.webp',
  },
  'pt-than-thu-kien-moc': {
    chinese: '神树建木',
    description: 'Kiến Mộc thông thiên, thân cây cổ thụ hiện mặt hiền, tán lá ngọc treo đèn linh quang. Chỉ để chiêm ngưỡng, không tăng tu vi.',
    image: '/assets/ngoai-hinh/phap-tuong/pt-than-thu-kien-moc.webp',
  },
  'pt-con-bang-cuu-thien': {
    chinese: '鲲鹏九天',
    description: 'Côn hóa Bằng giữa biển mây, cánh lớn vút lên chín tầng trời, đuôi cá còn vẫy sóng. Chỉ để chiêm ngưỡng, không tăng tu vi.',
    image: '/assets/ngoai-hinh/phap-tuong/pt-con-bang-cuu-thien.webp',
  },
  'pt-loi-de-chan-thien': {
    chinese: '雷帝震天',
    description: 'Lôi Đế đội miện, tay cầm lôi chùy, vòng lôi cổ sau lưng, sét tím vàng rền khắp thân. Chỉ để chiêm ngưỡng, không tăng tu vi.',
    image: '/assets/ngoai-hinh/phap-tuong/pt-loi-de-chan-thien.webp',
  },
  'pt-tu-la-huyet-ma': {
    chinese: '修罗血魔',
    description: 'Tu La ba mặt sáu tay, mỗi tay một binh khí, toàn thân hồng diễm như dung nham. Chỉ để chiêm ngưỡng, không tăng tu vi.',
    image: '/assets/ngoai-hinh/phap-tuong/pt-tu-la-huyet-ma.webp',
  },
  'pt-thai-cuc-dao-to': {
    chinese: '太极道祖',
    description: 'Đạo Tổ tóc bạc ngồi thiền trên mây, Thái Cực đồ và bát quái xoay sau lưng. Chỉ để chiêm ngưỡng, không tăng tu vi.',
    image: '/assets/ngoai-hinh/phap-tuong/pt-thai-cuc-dao-to.webp',
  },
  'bao-hop-so-cap': {
    chinese: '初级装备宝盒',
    description:
      'Chiếc hộp gỗ đàn hương phong kín bởi trận pháp sơ cấp, phảng phất linh khí sơ khai còn vương lại từ vạn cổ binh khí, chờ kẻ hữu duyên khai mở. Mở ra ngẫu nhiên nhận một trang bị.',
    image: `${BASE}/bao-cac/bao-hop-so-cap.webp`,
  },
  'bao-hop-trung-cap': {
    chinese: '中级装备宝盒',
    description:
      'Bảo hộp bạch ngọc khắc đầy linh văn cổ xưa, bên trong phong ấn dư uy của những pháp khí từng theo chân các bậc kỳ tài Kết Đan chinh chiến. Mở ra ngẫu nhiên nhận một trang bị.',
    image: `${BASE}/bao-cac/bao-hop-trung-cap.webp`,
  },
  'bao-hop-cao-cap': {
    chinese: '高级装备宝盒',
    description:
      'Hộp báu hoàng kim chạm khắc long văn uốn lượn, tương truyền được luyện chế từ tinh hoa thiên địa thuở hồng hoang, ẩn chứa cơ duyên chạm tới cả thần binh tuyệt thế. Mở ra ngẫu nhiên nhận một trang bị.',
    image: `${BASE}/bao-cac/bao-hop-cao-cap.webp`,
  },
  'trung-so-cap': {
    chinese: '初级灵兽蛋',
    description: 'Quả trứng còn ấm hơi linh khí, ấp nở ra một Linh Thú bậc Phàm hoặc Linh đồng hành cùng đạo hữu.',
    image: `${BASE}/linh-thu/trung/trung-so-cap.webp`,
  },
  'trung-trung-cap': {
    chinese: '中级灵兽蛋',
    description: 'Vỏ trứng vân ngọc lấp lánh, phần lớn nở ra Linh Thú bậc Huyền, đôi khi là bậc Linh.',
    image: `${BASE}/linh-thu/trung/trung-trung-cap.webp`,
  },
  'trung-cao-cap': {
    chinese: '高级灵兽蛋',
    description: 'Trứng tỏa kim quang, nở ra Linh Thú bậc Huyền, có cơ duyên gặp cả Thần Thú.',
    image: `${BASE}/linh-thu/trung/trung-cao-cap.webp`,
  },
  'trung-than-thoai': {
    chinese: '神话灵兽蛋',
    description: 'Trứng của thượng cổ thần thú, chắc chắn nở ra một Thần Thú.',
    image: `${BASE}/linh-thu/trung/trung-than-thoai.webp`,
  },
  'truc-co-dan': {chinese: '筑基丹', description: 'Đan dược trợ lực phá cảnh Luyện Khí lên Trúc Cơ. Bắt buộc khi đột phá, tỉ lệ thành công 80%.', image: `${BASE}/dan-duoc/truc-co-dan.webp`},
  'ket-kim-dan': {chinese: '结金丹', description: 'Ngưng tụ kim đan, cần để đột phá Kết Đan. Tỉ lệ thành công 70%.', image: `${BASE}/dan-duoc/ket-kim-dan.webp`},
  'nguyen-anh-dan': {chinese: '元婴丹', description: 'Phá đan xuất anh, cần để đột phá Nguyên Anh. Tỉ lệ thành công 60%.', image: `${BASE}/dan-duoc/nguyen-anh-dan.webp`},
  'hoa-than-dan': {chinese: '化神丹', description: 'Lĩnh hội quy tắc thiên địa, cần để đột phá Hóa Thần. Tỉ lệ thành công 50%.', image: `${BASE}/dan-duoc/hoa-than-dan.webp`},
  'luyen-hu-dan': {chinese: '炼虚丹', description: 'Chân thân hóa hư, cần để đột phá Luyện Hư. Tỉ lệ thành công 45%.', image: `${BASE}/dan-duoc/luyen-hu-dan.webp`},
  'hop-the-dan': {chinese: '合体丹', description: 'Pháp thân hợp nhất, cần để đột phá Hợp Thể. Tỉ lệ thành công 40%.', image: `${BASE}/dan-duoc/hop-the-dan.webp`},
  'dai-thua-dan': {chinese: '大乘丹', description: 'Tu vi đại thành, cần để đột phá Đại Thừa. Tỉ lệ thành công 35%.', image: `${BASE}/dan-duoc/dai-thua-dan.webp`},
  'do-kiep-dan': {chinese: '渡劫丹', description: 'Đối mặt Thiên Đạo, cần để đột phá Độ Kiếp. Tỉ lệ thành công 30%.', image: `${BASE}/dan-duoc/do-kiep-dan.webp`},
  'ho-mach-dan': {chinese: '护脉丹', description: 'Hộ trì kinh mạch khi phá cảnh: dùng kèm đan đột phá, +15% tỉ lệ thành công (tối đa 95%). Mất cùng lúc với đan đột phá.', image: `${BASE}/dan-duoc/ho-mach-dan.webp`},
  'tien-pham-dan': {chinese: '进品丹', description: 'Rèn luyện linh căn lên 1 bậc Phẩm Chất (Cực Phẩm thì lên Phẩm Cấp kế). Tỉ lệ thành công chỉ 15%, thất bại vẫn mất đan. Từ Nguyên Anh không dùng được.', image: `${BASE}/dan-duoc/tien-pham-dan.webp`},
  'tay-tuy-dan': {chinese: '洗髓丹', description: 'Tẩy kinh phạt tủy, thành công thì random lại cả Phẩm Cấp lẫn Phẩm Chất (có thể tốt hơn hoặc tệ hơn). Tỉ lệ 20%, rất đắt. Từ Nguyên Anh không dùng được.', image: `${BASE}/dan-duoc/tay-tuy-dan.webp`},
  'nen-truc-lam-dinh': {chinese: '竹林亭', description: 'Đình trúc bên vách núi lúc hoàng hôn, đèn ngọc và trận tụ linh khắc trên nền đá.'},
  'nen-van-hai-phong': {chinese: '云海峰', description: 'Đỉnh núi lơ lửng trên biển mây dưới trăng tròn, trận pháp kim ngọc tỏa sáng.'},
  'nen-thien-cung': {chinese: '天宫云殿', description: 'Thiên cung mái ngọc viền vàng, thác nước đổ vào mây, mạch linh thạch khổng lồ trong vách đá.'},
  'nen-dao-hoa-coc': {chinese: '桃花谷', description: 'Thung lũng đào hồng nở rộ lúc hoàng hôn, suối nhỏ, cầu gỗ, đèn lồng và cánh hoa bay quanh đài tu luyện.'},
  'nen-bang-tuyet-cung': {chinese: '冰雪宫', description: 'Cung điện băng pha lê trên núi tuyết, cực quang xanh tím phủ trời đêm, đài đá băng khắc phù văn lạnh.'},
  'nen-liet-hoa-son': {chinese: '烈火凤山', description: 'Núi lửa phun trào, dòng dung nham đỏ rực, bóng phượng hoàng lửa bay trên trời hoàng hôn.'},
  'nen-tinh-ha-dai': {chinese: '星河台', description: 'Đài ngọc lơ lửng giữa ngân hà, sao băng và đảo nổi xa xa, phù văn tinh tú tỏa sáng bạc tím.'},
  'ngoai-trang-bang-ngoc': {chinese: '冰玉寒衣', description: 'Hàn y lam băng thêu tinh thể sương giá, cổ áo lông trắng, trâm bạc đính băng tinh — tuyết rơi nhẹ quanh thân.'},
  'ngoai-trang-xich-diem': {chinese: '赤焰凤衣', description: 'Phượng y đỏ thắm thêu lông phượng vàng chảy dọc tay áo, đai vàng ngọc đỏ, trâm phượng hoàng kim — lửa nhỏ bay quanh người.'},
  'ngoai-trang-thanh-long': {chinese: '青龙剑帝', description: 'Bạch bào thêu Thanh Long chỉ bạc, áo khoác ngọc bích, dải lụa xanh bay quanh người, kiếm ngọc sau lưng — khí xanh ngọc cuộn quanh thân.'},
  'ngoai-trang-loi-dinh': {chinese: '雷霆战神', description: 'Chiến giáp tím thêu tia sét vàng, giáp vai hình mây sấm, mão cánh vàng, tay cầm kích sấm vàng — thương ý tím bùng tỏa sau lưng.'},
  'ngoai-trang-huyet-sat': {chinese: '血煞魔尊', description: 'Hắc bào lót đỏ thêu mây huyết, giáp vai sơn mài có sừng, áo choàng đỏ tơi tả, mão hắc huyết — sát khí đỏ thẫm cuồn cuộn quanh thân.'},
  'ngoai-trang-kim-lan': {chinese: '金鳞仙袍', description: 'Tiên bào lam mực thêu vảy vàng, lớp trong màu ngọc bích, mão kim ngọc — lễ phục của bậc tu sĩ có danh phận.'},
  'ngoai-trang-tu-van': {chinese: '紫云仙衣', description: 'Tiên y tím oải hương thêu mây bạc, áo sa mỏng tay rộng, trâm ngọc tím — nhẹ như mây tía buổi sớm.'},
  'ngoai-trang-bach-hac': {chinese: '白鹤银霜', description: 'Bạch y thêu hạc bay chỉ bạc, áo choàng sa băng lam, mão cánh hạc đính lam ngọc — sương giá lấp lánh quanh thân.'},
  'ngoai-trang-kiem-tien': {chinese: '青冥剑仙', description: 'Kiếm bào trắng lam thêu mây kiếm chỉ bạc, áo choàng ngắn tung bay, kiếm ngọc lam bên mình — kiếm ý ngút trời. Chỉ dành cho nam tu.'},
  'ngoai-trang-phat-tu': {chinese: '菩提佛子', description: 'Cà sa vàng đỏ viền kim tuyến, chuỗi bồ đề ngọc, vầng Phật quang sau đầu, hoa sen nở dưới chân — tâm tịnh như nước. Chỉ dành cho nam tu.'},
  'ngoai-trang-long-hoang': {chinese: '九天龙皇', description: 'Hoàng bào đỏ thắm thêu kim long, giáp vai đầu rồng, vương miện hồng ngọc, áo choàng lửa vàng — khí thế đế vương cửu thiên.'},
  // D-32: mọi khung có ảnh riêng ở /khung/<id>.webp
  'khung-truc-lam': {chinese: '竹林框', description: 'Khung trúc xanh mộc mạc, lá trúc ôm quanh.', image: `${BASE}/khung/khung-truc-lam.webp`},
  'khung-may-chieu': {chinese: '晚霞框', description: 'Khung mây chiều ánh vàng, mặt trời lặn trên đỉnh.', image: `${BASE}/khung/khung-may-chieu.webp`},
  'khung-truc-co': {chinese: '筑基框', description: 'Khung ngọc bích khắc văn, mầm linh thảo nảy trên đỉnh — kỷ niệm đột phá Trúc Cơ.', image: `${BASE}/khung/khung-truc-co.webp`},
  'khung-ket-dan': {chinese: '结丹框', description: 'Khung vàng ròng ôm viên kim đan rực sáng — kỷ niệm đột phá Kết Đan.', image: `${BASE}/khung/khung-ket-dan.webp`},
  'khung-loi-van': {chinese: '雷云框', description: 'Khung huyền kim giữa mây sấm, lôi điện tím chạy quanh vành — dành cho tu sĩ viên mãn chuỗi 7 ngày.', image: `${BASE}/khung/khung-loi-van.webp`},
  'khung-thanh-lien': {chinese: '青莲框', description: 'Khung sen xanh ngọc nở quanh vành — dành cho tu sĩ viên mãn chuỗi 7 ngày.', image: `${BASE}/khung/khung-thanh-lien.webp`},
  'khung-nguyen-anh': {chinese: '元婴框', description: 'Khung sen tím viền vàng, nguyên anh tọa đài sen — kỷ niệm đột phá Nguyên Anh.', image: `${BASE}/khung/khung-nguyen-anh.webp`},
  'khung-hoa-than': {chinese: '化神框', description: 'Khung bạc quấn mây trắng, lông hạc bay — kỷ niệm đột phá Hóa Thần.', image: `${BASE}/khung/khung-hoa-than.webp`},
  'khung-luyen-hu': {chinese: '炼虚框', description: 'Khung tinh không chàm, chòm sao lấp lánh — kỷ niệm đột phá Luyện Hư.', image: `${BASE}/khung/khung-luyen-hu.webp`},
  'khung-hoa-dao': {chinese: '桃花框', description: 'Khung vàng hồng phủ hoa đào, tua ngọc đung đưa.', image: `${BASE}/khung/khung-hoa-dao.webp`},
  'khung-bang-tuyet': {chinese: '冰雪框', description: 'Khung băng tinh kết gai sương, bông tuyết lấp lánh.', image: `${BASE}/khung/khung-bang-tuyet.webp`},
  'khung-long-phuong': {chinese: '龙凤框', description: 'Kim long và hỏa phượng chầu viên ngọc lửa — khung cao quý bậc nhất Tàng Bảo Các.', image: `${BASE}/khung/khung-long-phuong.webp`},
  'khung-hon-don-tinh-khong': {chinese: '混沌星空框', description: 'Khung huyền kim ôm tinh vân hỗn độn bảy sắc, hành tinh nhỏ xoay quanh.', image: `${BASE}/khung/khung-hon-don-tinh-khong.webp`},
  'khung-kim-lien': {chinese: '金莲框', description: 'Khung kim liên nở rộ, thánh quang và trân châu.', image: `${BASE}/khung/khung-kim-lien.webp`},
  'khung-huyet-nguyet': {chinese: '血月框', description: 'Khung huyết sắc, trăng máu và hoa bỉ ngạn.', image: `${BASE}/khung/khung-huyet-nguyet.webp`},
  'khung-van-kiem': {chinese: '万剑框', description: 'Chín thanh phi kiếm xếp vòng, kiếm khí lam ngân.', image: `${BASE}/khung/khung-van-kiem.webp`},
  'khung-am-duong': {chinese: '阴阳框', description: 'Khung ngọc nửa đen nửa trắng, thái cực và bát quái.', image: `${BASE}/khung/khung-am-duong.webp`},
};

// ---------- Hộp mù (INV-03/04: random bằng crypto, kết quả lưu trước khi hiện) ----------
export type GearBoxId = keyof typeof balance.blindBox.gear;
export type EggId = keyof typeof balance.blindBox.egg;
type PetTier = 'pham' | 'linh' | 'huyen' | 'than';
const CLASS_ORDER: QiClass[] = ['hoang', 'huyen', 'dia', 'thien', 'than'];
const GRADE_ORDER: QiGrade[] = ['ha', 'trung', 'thuong', 'cuc'];
const PET_TIERS: PetTier[] = ['pham', 'linh', 'huyen', 'than'];

function pick<T>(items: readonly T[], rates: readonly number[], r: number): T {
  let acc = 0;
  for (let i = 0; i < items.length; i += 1) {
    acc += rates[i];
    if (r < acc) return items[i];
  }
  // Sai số làm tròn: lấy phần tử cuối có tỷ lệ > 0.
  for (let i = items.length - 1; i >= 0; i -= 1) if (rates[i] > 0) return items[i];
  return items[items.length - 1];
}

export function isGearBox(id: string): id is GearBoxId {
  return id in balance.blindBox.gear;
}
export function isEgg(id: string): id is EggId {
  return id in balance.blindBox.egg;
}

function shortId(rand: () => number): string {
  return Math.floor(rand() * 0xffffffff).toString(16).padStart(8, '0');
}

export function rollGear(boxId: GearBoxId, rand: () => number) {
  const cfg = balance.blindBox.gear[boxId];
  const slot = GEAR_SLOTS[Math.min(GEAR_SLOTS.length - 1, Math.floor(rand() * GEAR_SLOTS.length))].key;
  const qiClass = pick(CLASS_ORDER, cfg.classRates, rand());
  const qiGrade = pick(GRADE_ORDER, cfg.gradeRates, rand());
  // D-24: chỉ số SIU tính một lần lúc mở hộp và lưu vào meta.
  const roll = rollRatio(qiGrade, rand());
  const pickIndex = Math.floor(rand() * 6);
  const stats = gearStats(slot, qiClass, qiGrade, roll, pickIndex);
  const itemId = `gear-${slot}-${qiClass}-${qiGrade}-${shortId(rand)}`;
  // D-76: ô Vũ Khí random 1 trong 5 loại (lấy số ngẫu nhiên SAU các bước cũ để không đổi kết quả cũ).
  const wr = slot === 'vu_khi' ? rand() : 0;
  const weaponType =
    slot === 'vu_khi' ? (weaponArtReady(qiClass, qiGrade) ? WEAPON_TYPES[Math.min(WEAPON_TYPES.length - 1, Math.floor(wr * WEAPON_TYPES.length))].key : 'kiem') : undefined;
  return {
    item_id: itemId,
    item_type: 'gear' as const,
    meta: weaponType ? {slot, qiClass, qiGrade, roll, stats, weaponType} : {slot, qiClass, qiGrade, roll, stats},
  };
}

/** Nở trứng: bậc theo tỷ lệ, rồi một Linh Thú CHƯA có của bậc đó (hết thì lấy bậc khác); có đủ cả 39 → null. */
export function rollPet(eggId: EggId, ownedPetIds: readonly string[], rand: () => number) {
  const dist = balance.blindBox.egg[eggId];
  const tier = pick(PET_TIERS, PET_TIERS.map((t) => dist[t]), rand());
  const notOwned = SPIRIT_BEAST_IDS.filter((id) => !ownedPetIds.includes(id));
  if (notOwned.length === 0) return null;
  const sameTier = notOwned.filter((id) => spiritBeast(id).tier === tier);
  const pool = sameTier.length ? sameTier : notOwned;
  const petId = pool[Math.min(pool.length - 1, Math.floor(rand() * pool.length))] as SpiritBeastId;
  return {item_id: `pet-${petId}`, item_type: 'pet' as const, meta: {petId}};
}

/** Linh Thú khởi đầu (D-24): 1 con ngẫu nhiên bậc balance.starterPetTier. */
export function starterPet(rand: () => number) {
  const pool = SPIRIT_BEAST_IDS.filter((id) => spiritBeast(id).tier === balance.starterPetTier && !id.includes('-sub'));
  const petId = pool[Math.min(pool.length - 1, Math.floor(rand() * pool.length))];
  return {item_id: `pet-${petId}`, item_type: 'pet' as const, meta: {petId}, equipped: true};
}

/** Tỷ lệ hiển thị trong cửa sổ "Xem tỉ lệ" (giống SIU EquipmentBoxDropRateList). */
export function dropRateLines(id: string): string[] {
  if (isGearBox(id)) {
    const cfg = balance.blindBox.gear[id];
    return [
      ...CLASS_ORDER.map((c, i) => `${classInfo(c).name}: ${(cfg.classRates[i] * 100).toLocaleString('vi-VN', {maximumFractionDigits: 1})}%`),
      `Phẩm chất — ${GRADE_ORDER.map((g, i) => `${gradeInfo(g).name} ${Math.round(cfg.gradeRates[i] * 100)}%`).join(' · ')}`,
    ];
  }
  if (isEgg(id)) {
    const d = balance.blindBox.egg[id];
    const names: Record<PetTier, string> = {pham: 'Phàm Thú', linh: 'Linh Thú', huyen: 'Huyền Thú', than: 'Thần Thú'};
    return PET_TIERS.filter((t) => d[t] > 0).map((t) => `${names[t]}: ${Math.round(d[t] * 100)}%`);
  }
  return [];
}

export const PET_TIER_NAME: Record<PetTier, string> = {pham: 'Phàm Thú', linh: 'Linh Thú', huyen: 'Huyền Thú', than: 'Thần Thú'};

/** Tên Linh Thú chép từ SIU (bản _subN là hình thái khác của cùng con). */
const PET_NAMES: Record<string, string> = {
  'pham-van-mao-tho': 'Vân Mao Thỏ',
  'pham-xich-nha-ho': 'Xích Nha Hồ',
  'pham-thanh-giac-loc': 'Thanh Giác Lộc',
  'pham-hac-thuy-mieu': 'Hắc Thủy Miêu',
  'pham-thiet-vi-lang': 'Thiết Vĩ Lang',
  'pham-hoang-sa-dieu': 'Hoàng Sa Điêu',
  'pham-luu-quang-diep': 'Lưu Quang Điệp',
  'pham-u-minh-chuot': 'U Minh Chuột',
  'linh-thanh-lan-xa': 'Thanh Lân Xà',
  'linh-bang-tinh-ho': 'Băng Tinh Hồ',
  'linh-liet-diem-ung': 'Liệt Diễm Ưng',
  'linh-huyen-thiet-hung': 'Huyền Thiết Hùng',
  'linh-phong-linh-mieu': 'Phong Linh Miêu',
  'linh-tu-dien-dieu': 'Tử Điện Điêu',
  'linh-nguyet-anh-loc': 'Nguyệt Ảnh Lộc',
  'linh-u-hoa-nha': 'U Hỏa Nha',
  'huyen-thuong-hai-giao': 'Thương Hải Giao',
  'huyen-xich-diem-su': 'Xích Diễm Sư',
  'huyen-thanh-van-hac': 'Thanh Vân Hạc',
  'huyen-huyen-giap-quy': 'Huyền Giáp Quy',
  'huyen-loi-van-bao': 'Lôi Vân Báo',
  'huyen-kim-duc-buc': 'Kim Dực Bức',
  'huyen-bich-doc-thiem': 'Bích Độc Thiềm',
  'huyen-tinh-hon-diep': 'Tinh Hồn Điệp',
  'than-thanh-thien-tu-long': 'Thanh Thiên Tổ Long',
  'than-bach-kiep-than-ho': 'Bạch Kiếp Thần Hổ',
  'than-chu-tuoc-niet-ban': 'Chu Tước Niết Bàn',
  'than-huyen-vu-tran-gioi': 'Huyền Vũ Trấn Giới',
  'than-hon-don-ky-lan': 'Hỗn Độn Kỳ Lân',
  'than-thai-hu-con-bang': 'Thái Hư Côn Bằng',
  'than-thien-menh-nguyen-thu': 'Thiên Mệnh Nguyên Thú',
};

export function petDisplayName(petId: string): string {
  const base = petId.replace(/-sub\d+$/, '');
  const sub = petId.match(/-sub(\d+)$/);
  const name = PET_NAMES[base] ?? base;
  return sub ? `${name} · hình thái ${Number(sub[1]) + 1}` : name;
}

/** Tên hiển thị của một món trong túi đồ. */
export function inventoryName(inv: InventoryItem): string {
  if (inv.itemType === 'gear' && inv.meta?.slot && inv.meta.qiClass && inv.meta.qiGrade) {
    return gearName(inv.meta.slot, inv.meta.qiClass, inv.meta.qiGrade, inv.meta.weaponType);
  }
  if (inv.itemType === 'pet' && inv.meta?.petId) return petDisplayName(inv.meta.petId);
  if (inv.itemType === 'pill' && inv.meta?.pillId) return balance.shop.catalog.find((c) => c.id === inv.meta?.pillId)?.name ?? inv.meta.pillId;
  if (inv.itemType === 'phap-tuong') return phapTuongDef(inv.meta?.phapTuongId ?? inv.itemId)?.name ?? inv.itemId;
  return balance.shop.catalog.find((c) => c.id === inv.itemId)?.name ?? inv.itemId;
}

/** Ảnh của một món trong túi đồ (nếu có). */
export function inventoryImage(inv: InventoryItem): string | undefined {
  if (inv.itemType === 'gear' && inv.meta?.slot && inv.meta.qiClass && inv.meta.qiGrade) {
    return gearImage(inv.meta.slot, inv.meta.qiClass, inv.meta.qiGrade, inv.meta.weaponType);
  }
  if (inv.itemType === 'pet' && inv.meta?.petId) return spiritBeast(inv.meta.petId as SpiritBeastId).image;
  if (inv.itemType === 'pill' && inv.meta?.pillId) return ITEM_META[inv.meta.pillId]?.image;
  if (inv.itemType === 'background') return BACKGROUND_IMAGE[inv.itemId];
  if (inv.itemType === 'phap-tuong') return phapTuongImage(inv.meta?.phapTuongId ?? inv.itemId);
  if (inv.itemType === 'outfit' && OUTFIT_OF_ITEM[inv.itemId]) return `${BASE}/ngoai-trang/${OUTFIT_OF_ITEM[inv.itemId]}-nam.webp`;
  return ITEM_META[inv.itemId]?.image;
}

export function realmIndex(key: RealmKey | string): number {
  return balance.realms.findIndex((r) => r.key === key);
}
