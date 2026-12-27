import {balance} from './balance';

/**
 * D-45 — Pháp bảo. Số liệu (bậc, tỉ lệ hộp mù, chỉ số, giá) ở `balance.phapBao`; ở đây chỉ chữ và ảnh.
 * Ảnh vẽ bằng Gemini 27/12/2026, nền trong suốt (`public/assets/ngoai-hinh/phap-bao/`).
 */
export type PhapBaoTierKey = (typeof balance.phapBao.tiers)[number]['key'];

export interface PhapBaoDef {
  id: string;
  tier: PhapBaoTierKey;
  source: 'box' | 'achievement';
  achievement?: string;
  name: string;
  chinese: string;
  lore: string;
}

const TEXT: Record<string, {name: string; chinese: string; lore: string}> = {
  'pb-thanh-dong-kiem': {name: 'Thanh Đồng Kiếm', chinese: '青铜剑', lore: 'Kiếm đồng xanh của người mới nhập đạo, tua ngọc phất phơ.'},
  'pb-moc-linh-chau': {name: 'Mộc Linh Châu', chinese: '木灵珠', lore: 'Chuỗi hạt gỗ trầm, mỗi hạt giữ một tia mộc khí.'},
  'pb-tu-kim-ho-lo': {name: 'Tử Kim Hồ Lô', chinese: '紫金葫芦', lore: 'Hồ lô tím vàng, thu được linh khí trôi nổi.'},
  'pb-bang-tam-ngoc-boi': {name: 'Băng Tâm Ngọc Bội', chinese: '冰心玉佩', lore: 'Ngọc bội băng tâm, đeo vào lòng tĩnh như mặt hồ.'},
  'pb-loi-van-phu-an': {name: 'Lôi Văn Phù Ấn', chinese: '雷纹符印', lore: 'Ấn phù khắc lôi văn, chạm nhẹ là sét tím tóe ra.'},
  'pb-huyet-ngoc-linh-dang': {name: 'Huyết Ngọc Linh Đăng', chinese: '血玉灵灯', lore: 'Đèn ngọc đỏ, ngọn lửa trong đèn không bao giờ tắt.'},
  'pb-that-tinh-bao-kiem': {name: 'Thất Tinh Bảo Kiếm', chinese: '七星宝剑', lore: 'Bảy sao trên thân kiếm ứng với Bắc Đẩu.'},
  'pb-am-duong-bat-quai-kinh': {name: 'Âm Dương Bát Quái Kính', chinese: '阴阳八卦镜', lore: 'Gương bát quái soi thấu hư thực âm dương.'},
  'pb-phien-thien-an': {name: 'Phiên Thiên Ấn', chinese: '翻天印', lore: 'Ấn lật trời, một ấn hạ xuống núi sông chấn động.'},
  'pb-dong-hoang-chung': {name: 'Đông Hoàng Chung', chinese: '东皇钟', lore: 'Chuông cổ chứa cả tinh không, một tiếng ngân trấn vạn tà.'},
  'pb-can-khon-dai': {name: 'Càn Khôn Đại', chinese: '乾坤袋', lore: 'Túi càn khôn của người kiên trì tích tiểu, chứa được cả núi.'},
  'pb-tu-bao-bon': {name: 'Tụ Bảo Bồn', chinese: '聚宝盆', lore: 'Chậu tụ bảo — tích tiểu một năm, của cải tự tìm về.'},
};

export const PHAP_BAO: readonly PhapBaoDef[] = (balance.phapBao.roster as unknown as Omit<PhapBaoDef, 'name' | 'chinese' | 'lore'>[]).map(
  (r) => ({...r, ...TEXT[r.id]}),
);

export const PB_TIERS = balance.phapBao.tiers;

export function phapBaoDef(id: string | null | undefined): PhapBaoDef | undefined {
  return id ? PHAP_BAO.find((p) => p.id === id) : undefined;
}

export function pbTierInfo(key: PhapBaoTierKey) {
  return PB_TIERS.find((t) => t.key === key)!;
}

export function phapBaoImage(id: string): string {
  return `/assets/ngoai-hinh/phap-bao/${id}.webp`;
}

export const PHAP_BAO_BOX_IMAGE = '/assets/ngoai-hinh/phap-bao/hop-mu.webp';
