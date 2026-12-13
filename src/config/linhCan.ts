import {balance} from './balance';

/**
 * D-22 — Hệ tư chất (linh căn) lấy từ SIU Chinese:
 * Phẩm Cấp (Hoàng/Huyền/Địa/Thiên/Thần) × Phẩm Chất (Hạ/Trung/Thượng/Cực) = 20 tổ hợp.
 * Số liệu (xác suất, hệ số) chỉ nằm trong balance.spiritRoot; file này giữ tên, câu đánh giá, màu.
 */
export type QiClass = (typeof balance.spiritRoot.classes)[number]['key'];
export type QiGrade = (typeof balance.spiritRoot.grades)[number]['key'];
/** Khóa lưu trong characters.root_tier, dạng `hoang_trung`. */
export type SpiritRootKey = `${QiClass}_${QiGrade}`;

export const QI_CLASSES = balance.spiritRoot.classes.map((c) => c.key) as QiClass[];
export const QI_GRADES = balance.spiritRoot.grades.map((g) => g.key) as QiGrade[];

export function makeRootKey(qiClass: QiClass, qiGrade: QiGrade): SpiritRootKey {
  return `${qiClass}_${qiGrade}`;
}

/** Tách khóa linh căn; khóa không hợp lệ (vd dữ liệu cũ) trả null. */
export function parseRootKey(key: string): {qiClass: QiClass; qiGrade: QiGrade} | null {
  const [c, g] = key.split('_');
  if (!QI_CLASSES.includes(c as QiClass) || !QI_GRADES.includes(g as QiGrade)) return null;
  return {qiClass: c as QiClass, qiGrade: g as QiGrade};
}

export function classInfo(qiClass: QiClass) {
  return balance.spiritRoot.classes.find((c) => c.key === qiClass)!;
}

export function gradeInfo(qiGrade: QiGrade) {
  return balance.spiritRoot.grades.find((g) => g.key === qiGrade)!;
}

/** H_lc = hệ số Phẩm Cấp × hệ số Phẩm Chất. */
export function rootKeyMultiplier(key: string): number {
  const parsed = parseRootKey(key);
  if (!parsed) throw new Error(`Linh căn không hợp lệ: ${key}`);
  return classInfo(parsed.qiClass).multiplier * gradeInfo(parsed.qiGrade).multiplier;
}

/** Tên hiển thị kiểu SIU: "Hoàng Cấp Trung Phẩm". */
export function rootKeyName(key: string): string {
  const parsed = parseRootKey(key);
  if (!parsed) return 'Chưa Khai Linh';
  return `${classInfo(parsed.qiClass).name} ${gradeInfo(parsed.qiGrade).name}`;
}

/** Xác suất của một tổ hợp (Phẩm Cấp × Phẩm Chất theo Phẩm Cấp). */
export function comboProbability(qiClass: QiClass, qiGrade: QiGrade): number {
  const gradeIdx = QI_GRADES.indexOf(qiGrade);
  return classInfo(qiClass).rate * balance.spiritRoot.gradeRates[qiClass][gradeIdx];
}

/** Số ngẫu nhiên [0, 1) bằng crypto (INV-03: random chỉ ở linh căn, huân chương, hộp mù ngoại hình). */
export function cryptoRandom(): number {
  const buf = new Uint32Array(1);
  globalThis.crypto.getRandomValues(buf);
  return buf[0] / 2 ** 32;
}

/**
 * Khai Linh: 2 lần random độc lập như SIU rollRandomTalent() — Phẩm Cấp trước,
 * rồi Phẩm Chất theo phân bố của Phẩm Cấp vừa ra. `rand` cho phép test truyền số cố định.
 */
export function rollSpiritRoot(rand: () => number = cryptoRandom): {qiClass: QiClass; qiGrade: QiGrade} {
  // Duyệt từ hiếm nhất (Thần) xuống Hoàng, giống SIU.
  const classesRareFirst = [...balance.spiritRoot.classes].reverse();
  const r1 = rand();
  let acc = 0;
  let qiClass: QiClass = 'hoang';
  for (const c of classesRareFirst) {
    acc += c.rate;
    if (r1 < acc) {
      qiClass = c.key;
      break;
    }
  }
  const dist = balance.spiritRoot.gradeRates[qiClass];
  const r2 = rand();
  let acc2 = 0;
  let qiGrade: QiGrade = 'cuc';
  for (let i = 0; i < QI_GRADES.length; i += 1) {
    acc2 += dist[i];
    if (r2 < acc2) {
      qiGrade = QI_GRADES[i];
      break;
    }
  }
  return {qiClass, qiGrade};
}

/** Câu đánh giá riêng cho từng tổ hợp — chép nguyên SIU (TALENT_FLAVOR_TEXT). */
const FLAVOR: Record<QiClass, Record<QiGrade, string>> = {
  hoang: {
    ha: 'Tư chất rác rưởi, trăm vạn người như một, tu luyện cả đời cũng khó vượt Trúc Cơ.',
    trung: 'Tư chất tầm thường, hoà lẫn giữa đám đông tu sĩ, chẳng có gì nổi bật.',
    thuong: 'Tư chất bình thường, muốn tiến xa phải cần cù bù thông minh.',
    cuc: 'Tư chất khá hiếm trong hàng phàm tục, le lói chút hy vọng vượt cấp.',
  },
  huyen: {
    ha: 'Tư chất có chút thiên phú, đủ để không bị đào thải sớm giữa quần hùng.',
    trung: 'Tư chất khá tốt, nổi bật hơn hẳn đám đông tu sĩ bình thường.',
    thuong: 'Tư chất ưu tú, được nhiều môn phái nhỏ để mắt chiêu mộ.',
    cuc: 'Tư chất xuất chúng, trăm người khó tìm một, đáng để bồi dưỡng.',
  },
  dia: {
    ha: 'Thiên tư dị bẩm, vượt trội hẳn tu sĩ bình thường, được xem là kỳ tài.',
    trung: 'Kỳ tài hiếm thấy, danh tiếng vang xa cả một vùng.',
    thuong: 'Thiên tài khuynh đảo một phương, được vô số môn phái tranh giành.',
    cuc: 'Kỳ tài trăm năm khó gặp, số mệnh chú định không tầm thường.',
  },
  thien: {
    ha: 'Thiên tài tuyệt thế, vạn người khó địch nổi, danh chấn cả đại lục.',
    trung: 'Long tương phượng sồ, tương lai không thể lường trước.',
    thuong: 'Thiên chi kiêu tử, sinh ra đã đứng trên vạn người.',
    cuc: 'Cửu Thiên chi tử, một bước xuất thế đã kinh động cả tam giới.',
  },
  than: {
    ha: 'Thần thoại tái sinh, nghìn năm khó gặp một lần trong sử sách.',
    trung: 'Thiên đạo sủng nhi, số mệnh phi phàm, sinh ra để viết lại lịch sử.',
    thuong: 'Á thánh chi tư, chỉ còn một bước nữa là chạm ngưỡng thánh nhân.',
    cuc: 'Vô song tuyệt thế, thiên cổ nhất đế, sinh ra đã đứng trên vạn cổ.',
  },
};

export function flavorText(qiClass: QiClass, qiGrade: QiGrade): string {
  return FLAVOR[qiClass][qiGrade];
}

/** Màu theo Phẩm Cấp (SIU GEAR_TIER_STYLES: Hoàng lam, Huyền lục, Địa tím, Thiên cam, Thần đỏ). */
const TIER_COLORS: Record<QiClass, {light: string; base: string; dark: string; glowRgb: string}> = {
  hoang: {light: '#7ab0e8', base: '#4a7ac8', dark: '#1e3a7a', glowRgb: '90,160,240'},
  huyen: {light: '#7ae0a8', base: '#3ac878', dark: '#1e5a3a', glowRgb: '90,220,150'},
  dia: {light: '#d0a0ff', base: '#a878e8', dark: '#5a2ea0', glowRgb: '180,130,240'},
  thien: {light: '#ffc080', base: '#ff9040', dark: '#a04010', glowRgb: '255,160,80'},
  than: {light: '#ff8080', base: '#e04040', dark: '#801010', glowRgb: '255,90,80'},
};

/**
 * Hiệu ứng chữ tên tư chất — tổ hợp càng hiếm càng cầu kỳ (SIU getTalentNameStyleProps):
 * mốc 0–19 = Phẩm Cấp × 4 + Phẩm Chất → lớp .tc-tier-t0..t4 trong index.css.
 */
export function rootNameStyle(qiClass: QiClass, qiGrade: QiGrade): {className: string; style: Record<string, string>} {
  const level = QI_CLASSES.indexOf(qiClass) * 4 + QI_GRADES.indexOf(qiGrade);
  const tier = level <= 2 ? 0 : level <= 6 ? 1 : level <= 10 ? 2 : level <= 14 ? 3 : 4;
  const c = TIER_COLORS[qiClass];
  return {
    className: `tc-tier-t${tier}`,
    style: {'--fc-light': c.light, '--fc-base': c.base, '--fc-dark': c.dark, '--fc-glow-rgb': c.glowRgb},
  };
}

export function tierColor(qiClass: QiClass): string {
  return TIER_COLORS[qiClass].base;
}
