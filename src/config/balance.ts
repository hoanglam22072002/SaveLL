export const balance = {
  rate: { base: 10, unit: 100_000, balanceCapIncomes: 24 },
  idle: { maxHours: 72 },
  // D-40: ngưỡng nâng để cày lâu hơn (mốc tham chiếu: số dư ~50 triệu, tư chất Hoàng ≈ 5.400 tu vi/ngày):
  // Trúc Cơ ~5 ngày, Kết Đan ~25 ngày, Nguyên Anh ~3 tháng, Hóa Thần ~1 năm, Luyện Hư ~2,3 năm, Hợp Thể ~4 năm.
  realms: [
    { key: 'luyen-khi',  name: 'Luyện Khí',  threshold: 0,          minDaysAge: 0,    medalFloor: null,    tribulation: null },
    { key: 'truc-co',    name: 'Trúc Cơ',    threshold: 25_000,     minDaysAge: 14,   medalFloor: 'pham',  tribulation: { minDeposits: 1 } },
    { key: 'ket-dan',    name: 'Kết Đan',    threshold: 135_000,    minDaysAge: 60,   medalFloor: 'linh',  tribulation: { streakDays: 30, goalPeriods: 1 } },
    { key: 'nguyen-anh', name: 'Nguyên Anh', threshold: 480_000,    minDaysAge: 150,  medalFloor: 'linh',  tribulation: { streakDays: 60, reconciles: 2 } },
    { key: 'hoa-than',   name: 'Hóa Thần',   threshold: 2_000_000,  minDaysAge: 330,  medalFloor: 'huyen', tribulation: { streakDays: 90, reconciles: 4 } },
    { key: 'luyen-hu',   name: 'Luyện Hư',   threshold: 4_500_000,  minDaysAge: 540,  medalFloor: 'huyen', tribulation: { streakDays: 120, reconciles: 6 } },
    { key: 'hop-the',    name: 'Hợp Thể',    threshold: 8_000_000,  minDaysAge: 720,  medalFloor: 'dia',   tribulation: { streakDays: 150, reconciles: 9 } },
    { key: 'dai-thua',   name: 'Đại Thừa',   threshold: 15_000_000, minDaysAge: 1000, medalFloor: 'dia',   tribulation: { streakDays: 180, reconciles: 12 } },
    { key: 'do-kiep',    name: 'Độ Kiếp',    threshold: 30_000_000, minDaysAge: 1460, medalFloor: 'thien', tribulation: { goalsCompleted: 3 } },
  ],
  // D-39: thêm Đỉnh Phong = đủ 100% tu vi tới ngưỡng kế (mới được đột phá). Viên Mãn (tùy duyên, theo tư chất) nằm ở breakthrough.vienMan.
  subRealms: [ { name: 'Sơ kỳ', at: 0 }, { name: 'Trung kỳ', at: 0.33 }, { name: 'Hậu kỳ', at: 0.66 }, { name: 'Đỉnh Phong', at: 1 } ],
  // D-22: hệ tư chất (linh căn) lấy nguyên từ SIU Chinese — 5 Phẩm Cấp × 4 Phẩm Chất = 20 tổ hợp.
  // rate: xác suất Phẩm Cấp; gradeRates: xác suất Phẩm Chất theo từng Phẩm Cấp (thứ tự ha, trung, thuong, cuc).
  // multiplier: H_lc = classes.multiplier × grades.multiplier (khác hệ số Linh Khí của SIU).
  // D-41: giãn mạnh theo tư chất — Hoàng giữ ×1 (mốc lộ trình D-40), Thần Cực ×4,32.
  spiritRoot: {
    classes: [
      { key: 'hoang', name: 'Hoàng Cấp', chinese: '黄级', rate: 0.679, multiplier: 1.0 },
      { key: 'huyen', name: 'Huyền Cấp', chinese: '玄级', rate: 0.22,  multiplier: 1.4 },
      { key: 'dia',   name: 'Địa Cấp',   chinese: '地级', rate: 0.09,  multiplier: 2.0 },
      { key: 'thien', name: 'Thiên Cấp', chinese: '天级', rate: 0.01,  multiplier: 2.8 },
      { key: 'than',  name: 'Thần Cấp',  chinese: '神级', rate: 0.001, multiplier: 3.6 },
    ],
    grades: [
      { key: 'ha',     name: 'Hạ Phẩm',     chinese: '下品', multiplier: 0.95 },
      { key: 'trung',  name: 'Trung Phẩm',  chinese: '中品', multiplier: 1.0 },
      { key: 'thuong', name: 'Thượng Phẩm', chinese: '上品', multiplier: 1.1 },
      { key: 'cuc',    name: 'Cực Phẩm',    chinese: '极品', multiplier: 1.2 },
    ],
    gradeRates: {
      hoang: [0.30, 0.35, 0.30, 0.05],
      huyen: [0.38, 0.32, 0.26, 0.04],
      dia:   [0.45, 0.28, 0.24, 0.03],
      thien: [0.52, 0.24, 0.22, 0.02],
      than:  [0.60, 0.20, 0.19, 0.01],
    },
  },
  elements: ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ', 'Lôi', 'Băng', 'Phong'],
  elementPerks: {
    Kim:   { reconcileBonusAdd: 0.05 },
    Moc:   { checkInBonus: 0.05 },
    Thuy:  { rateBonus: 0.05, whenStreakDaysAtLeast: 30 },
    Hoa:   { abstainBonus: 0.05 },
    Tho:   { penaltyReduction: 0.10 },
    Loi:   { rateBonusDuringSurge: 0.05 },
    Bang:  { rateBonus: 0.05, whenNoWithdrawLastMonth: true },
    Phong: { expenseBonus: 0.05 },
  },
  medal: {
    buffCap: 0.30, pity: 4,
    rarities: [
      { key: 'pham',  name: 'Phàm phẩm',  rate: 0.50, buff: 0.01 },
      { key: 'linh',  name: 'Linh phẩm',  rate: 0.30, buff: 0.02 },
      { key: 'huyen', name: 'Huyền phẩm', rate: 0.14, buff: 0.04 },
      { key: 'dia',   name: 'Địa phẩm',   rate: 0.05, buff: 0.06 },
      { key: 'thien', name: 'Thiên phẩm', rate: 0.01, buff: 0.10 },
    ],
    list: {
      pham:  ['Đồng Tiền Lẻ', 'Ống Heo Đất', 'Bát Cơm Nhà', 'Áo Cũ Vẫn Ấm'],
      linh:  ['Tâm Không Trà Sữa', 'Ví Khóa Chặt', 'Lương Về Không Loạn'],
      huyen: ['Thủ Tài Như Thủ Đạo', 'Bất Động Như Sơn', 'Kim Cang Ví'],
      dia:   ['Tụ Bảo Bồn', 'Vạn Lý Tích Thạch'],
      thien: ['Thiên Đạo Thù Cần', 'Phú Quý Bất Năng Dâm'],
    },
  },
  dailyCultivation: { checkInBase: 10, checkInPerStreakDay: 2, checkInMax: 20, abstain: 20, expense: 5, expenseMaxPerDay: 3, viewProgress: 5 },
  withdraw: { freeWaiversPerQuarter: 2, penaltyRate: 0.30, minorAdjust: 50_000, undoMinutes: 10, meditationSeconds: 30 },
  reconcile: { bonus: 0.15, windowDays: 7, imageRetentionDays: 90 },
  heartDemon: { incomeMultiple: 3 },
  payday: { surgeMultiplier: 2, surgeDays: 7, windowHours: 48 },
  goal: { defaultPercent: 0.20, minPercent: 0.05, maxPercent: 0.80 },
  marrow: { monthsRequired: 3 },
  income: { maxSources: 5, promptDays: 3, averagePeriods: 3 },
  mission: {
    rewards: { checkIn: 5, abstain: 10, miniGoal: 20, pushUps: 5, reflection: 5, fullDay: 15, streak7: 100 },
    miniGoal: { default: 20_000, min: 10_000, max: 500_000 },
    pushUps: { default: 10, min: 5, max: 100 },
  },
  shop: {
    catalog: [
      { id: 'khung-truc-lam',   type: 'frame',    name: 'Khung Trúc Lâm',     price: 300, unlock: null },
      { id: 'khung-may-chieu',  type: 'frame',    name: 'Khung Mây Chiều',    price: 300, unlock: null },
      { id: 'khung-truc-co',    type: 'frame',    name: 'Khung Trúc Cơ',      price: 600, unlock: { realm: 'truc-co' } },
      { id: 'khung-ket-dan',    type: 'frame',    name: 'Khung Kết Đan',      price: 600, unlock: { realm: 'ket-dan' } },
      { id: 'khung-loi-van',    type: 'frame',    name: 'Khung Lôi Vân',      price: 900, unlock: { fullDayStreak7: 1 } },
      { id: 'khung-thanh-lien', type: 'frame',    name: 'Khung Thanh Liên',   price: 900, unlock: { fullDayStreak7: 1 } },
      // D-32 — khung vẽ bằng Gemini (22/12/2026): 3 khung cảnh giới, 4 khung cao cấp, 4 khung hiếm (chỉ để ngắm, INV-10)
      { id: 'khung-nguyen-anh',         type: 'frame', name: 'Khung Nguyên Anh',         price: 1200, unlock: { realm: 'nguyen-anh' } },
      { id: 'khung-hoa-than',           type: 'frame', name: 'Khung Hóa Thần',           price: 1800, unlock: { realm: 'hoa-than' } },
      { id: 'khung-luyen-hu',           type: 'frame', name: 'Khung Luyện Hư',           price: 2500, unlock: { realm: 'luyen-hu' } },
      { id: 'khung-hoa-dao',            type: 'frame', name: 'Khung Hoa Đào',            price: 1500, unlock: null },
      { id: 'khung-bang-tuyet',         type: 'frame', name: 'Khung Băng Tuyết',         price: 1500, unlock: null },
      { id: 'khung-long-phuong',        type: 'frame', name: 'Khung Long Phượng',        price: 4000, unlock: null },
      { id: 'khung-hon-don-tinh-khong', type: 'frame', name: 'Khung Hỗn Độn Tinh Không', price: 6000, unlock: null },
      { id: 'khung-kim-lien',           type: 'frame', name: 'Khung Kim Liên',           price: 2500, unlock: null },
      { id: 'khung-huyet-nguyet',       type: 'frame', name: 'Khung Huyết Nguyệt',       price: 2500, unlock: null },
      { id: 'khung-van-kiem',           type: 'frame', name: 'Khung Vạn Kiếm',           price: 3000, unlock: { realm: 'ket-dan' } },
      { id: 'khung-am-duong',           type: 'frame', name: 'Khung Âm Dương',           price: 3500, unlock: { realm: 'nguyen-anh' } },
      // D-52: bỏ hẳn vật phẩm lưu niệm (Bình linh trà, Lư hương, Tranh sơn thủy) khỏi Tàng Bảo Các và Túi đồ.
      // D-23 — Tàng Bảo Các kiểu Trân Bảo Các của SIU (chỉ đồ trang trí, INV-10)
      { id: 'bao-hop-so-cap',    type: 'gear-box',   name: 'Trang Bị Bảo Hộp Sơ Cấp',   price: 100,  unlock: null },
      { id: 'bao-hop-trung-cap', type: 'gear-box',   name: 'Trang Bị Bảo Hộp Trung Cấp', price: 350,  unlock: { realm: 'truc-co' } },
      { id: 'bao-hop-cao-cap',   type: 'gear-box',   name: 'Trang Bị Bảo Hộp Cao Cấp',  price: 900,  unlock: { realm: 'ket-dan' } },
      { id: 'trung-so-cap',      type: 'egg',        name: 'Trứng Linh Thú Sơ Cấp',     price: 300,  unlock: null },
      { id: 'trung-trung-cap',   type: 'egg',        name: 'Trứng Linh Thú Trung Cấp',  price: 900,  unlock: { realm: 'truc-co' } },
      { id: 'trung-cao-cap',     type: 'egg',        name: 'Trứng Linh Thú Cao Cấp',    price: 2000, unlock: { realm: 'ket-dan' } },
      { id: 'trung-than-thoai',  type: 'egg',        name: 'Trứng Linh Thú Thần Thoại', price: 5000, unlock: { realm: 'nguyen-anh' } },
      { id: 'nen-truc-lam-dinh', type: 'background', name: 'Trúc Lâm Đình',             price: 300,  unlock: null },
      { id: 'nen-van-hai-phong', type: 'background', name: 'Vân Hải Phong',             price: 600,  unlock: null },
      { id: 'nen-thien-cung',    type: 'background', name: 'Thiên Cung Vân Điện',       price: 900,  unlock: null },
      // D-55 — 4 nền Động phủ mới
      { id: 'nen-dao-hoa-coc',     type: 'background', name: 'Đào Hoa Cốc',          price: 1200, unlock: null },
      { id: 'nen-bang-tuyet-cung', type: 'background', name: 'Băng Tuyết Cung',      price: 1800, unlock: null },
      { id: 'nen-liet-hoa-son',    type: 'background', name: 'Liệt Hỏa Phượng Sơn',  price: 2500, unlock: null },
      { id: 'nen-tinh-ha-dai',     type: 'background', name: 'Tinh Hà Đài',          price: 4000, unlock: null },
      { id: 'ngoai-trang-kim-lan', type: 'outfit',   name: 'Kim Lân Tiên Bào',          price: 800,  unlock: null },
      // D-28 — ngoại trang mới: đẹp → rất đẹp → cực đẹp. D-57: bộ có hiệu ứng (tiên y) giá ×100.
      { id: 'ngoai-trang-tu-van',     type: 'outfit', name: 'Tử Vân Tiên Y',        price: 2000,  unlock: null },
      { id: 'ngoai-trang-bach-hac',   type: 'outfit', name: 'Bạch Hạc Ngân Sương',  price: 500000,  unlock: null },
      { id: 'ngoai-trang-long-hoang', type: 'outfit', name: 'Cửu Thiên Long Hoàng', price: 1200000, unlock: null },
      // D-29 — chỉ dành cho nam
      { id: 'ngoai-trang-kiem-tien',  type: 'outfit', name: 'Thanh Minh Kiếm Tiên', price: 350000,  unlock: null },
      { id: 'ngoai-trang-phat-tu',    type: 'outfit', name: 'Bồ Đề Phật Tử',        price: 800000,  unlock: null },
      // D-55 — 2 bộ mới, cả nam và nữ
      { id: 'ngoai-trang-bang-ngoc',  type: 'outfit', name: 'Băng Ngọc Hàn Y',      price: 400000,  unlock: null },
      { id: 'ngoai-trang-xich-diem',  type: 'outfit', name: 'Xích Diễm Phượng Y',   price: 650000,  unlock: null },
      // D-56 — 3 bộ ngầu có khí bay lượn, cả nam và nữ
      { id: 'ngoai-trang-thanh-long', type: 'outfit', name: 'Thanh Long Kiếm Đế',   price: 850000,  unlock: null },
      { id: 'ngoai-trang-loi-dinh',   type: 'outfit', name: 'Lôi Đình Chiến Thần',  price: 1000000, unlock: null },
      { id: 'ngoai-trang-huyet-sat',  type: 'outfit', name: 'Huyết Sát Ma Tôn',     price: 1500000, unlock: null },
      // D-24 — Đan dược (Sponsor chốt 14/12: đột phá cần đan, có tỉ lệ thất bại; tư chất nâng/đổi được nhưng rất khó)
      { id: 'truc-co-dan',    type: 'pill', name: 'Trúc Cơ Đan',    price: 200,  unlock: null },
      { id: 'ket-kim-dan',    type: 'pill', name: 'Kết Kim Đan',    price: 500,  unlock: { realm: 'truc-co' } },
      { id: 'nguyen-anh-dan', type: 'pill', name: 'Nguyên Anh Đan', price: 1000, unlock: { realm: 'ket-dan' } },
      { id: 'hoa-than-dan',   type: 'pill', name: 'Hóa Thần Đan',   price: 2000, unlock: { realm: 'nguyen-anh' } },
      { id: 'luyen-hu-dan',   type: 'pill', name: 'Luyện Hư Đan',   price: 3000, unlock: { realm: 'hoa-than' } },
      { id: 'hop-the-dan',    type: 'pill', name: 'Hợp Thể Đan',    price: 4500, unlock: { realm: 'luyen-hu' } },
      { id: 'dai-thua-dan',   type: 'pill', name: 'Đại Thừa Đan',   price: 6000, unlock: { realm: 'hop-the' } },
      { id: 'do-kiep-dan',    type: 'pill', name: 'Độ Kiếp Đan',    price: 8000, unlock: { realm: 'dai-thua' } },
      { id: 'ho-mach-dan',    type: 'pill', name: 'Hộ Mạch Đan',    price: 400,  unlock: null },
      { id: 'tien-pham-dan',  type: 'pill', name: 'Tiến Phẩm Đan',  price: 1500, unlock: null },
      { id: 'tay-tuy-dan',    type: 'pill', name: 'Tẩy Tủy Đan',    price: 3000, unlock: null },
    ],
  },
  // D-24 — Đột phá đại cảnh giới: cần đủ điều kiện + 1 viên đan đúng cảnh giới, rồi có tỉ lệ thành công.
  // Thất bại (D-30, Sponsor 15/12/2026 sửa INV-05): mất đan và random 1 trong failOutcomes.
  // Mức nặng nhất (Đạo cơ tổn hại) mất lossOfTotal tổng tu vi; nếu tu vi rơi dưới ngưỡng cảnh giới hiện tại thì rớt đúng 1 đại cảnh giới.
  breakthrough: {
    // Sponsor 14/12/2026: tạm TẮT điều kiện tuổi đạo + Thiên kiếp để thử trải nghiệm đột phá (chỉ cần đủ tu vi + có đan).
    // Bật lại (true) trước khi ra mắt.
    requireAgeAndTribulation: false,
    pills: {
      'truc-co':    { pill: 'truc-co-dan',    successRate: 0.8 },
      'ket-dan':    { pill: 'ket-kim-dan',    successRate: 0.7 },
      'nguyen-anh': { pill: 'nguyen-anh-dan', successRate: 0.6 },
      'hoa-than':   { pill: 'hoa-than-dan',   successRate: 0.5 },
      'luyen-hu':   { pill: 'luyen-hu-dan',   successRate: 0.45 },
      'hop-the':    { pill: 'hop-the-dan',    successRate: 0.4 },
      'dai-thua':   { pill: 'dai-thua-dan',   successRate: 0.35 },
      'do-kiep':    { pill: 'do-kiep-dan',    successRate: 0.3 },
    },
    hoMachBonus: 0.15,
    maxSuccessRate: 0.95,
    // D-39 (Sponsor chốt 23/12/2026): tư chất càng cao độ kiếp càng khó — Thần Cấp chỉ còn ~2% tỉ lệ của Hoàng Cấp,
    // gần như phải có Hộ Mạch Đan. Không dùng đan phụ vẫn giữ tối thiểu minSuccessRate (0,5%, kể cả bước lên Độ Kiếp).
    // Bù lại: tư chất cao thì chỉ số tăng mạnh hơn mỗi lần tiến cấp (stats.classMultiplier) và dễ gặp Viên Mãn.
    tuChatSuccessMult: { hoang: 1, huyen: 0.7, dia: 0.4, thien: 0.12, than: 0.02 },
    gradeSuccessMult: { ha: 1.05, trung: 1, thuong: 0.95, cuc: 0.9 },
    minSuccessRate: 0.005,
    // D-39: tới Đỉnh Phong thì cảm ngộ (random, lưu trước khi hiện — INV-04) xem có Viên Mãn không. Gặp Viên Mãn,
    // người chơi TỰ CHỌN: đột phá ngay, hoặc tu thêm extraSpan × khoảng cảnh giới để đột phá từ Viên Mãn
    // (+rateBonus tỉ lệ, chỉ số vĩnh viễn +statBonus mỗi lần).
    vienMan: {
      chance: { hoang: 0.05, huyen: 0.12, dia: 0.25, thien: 0.45, than: 0.75 },
      gradeBonus: { ha: 0, trung: 0.02, thuong: 0.05, cuc: 0.1 },
      extraSpan: 0.25,
      rateBonus: 0.1,
      statBonus: 0.05,
    },
    // D-39: thời gian trình diễn lôi kiếp 35–50 giây, cảnh giới đích và Phẩm Cấp tư chất càng cao càng lâu.
    tribulation: { minSec: 35, maxSec: 50, realmWeight: 0.55, secPerBolt: 3.2, vienManExtraBolts: 3 },
    failOutcomes: [
      { key: 'chan-dong', name: 'Kinh mạch chấn động', rate: 0.7,  lossOfExcess: 0.05, lossOfTotal: 0,   canDrop: false },
      { key: 'phan-phe',  name: 'Lôi kiếp phản phệ',   rate: 0.25, lossOfExcess: 0.3,  lossOfTotal: 0,   canDrop: false },
      { key: 'dao-co',    name: 'Đạo cơ tổn hại',      rate: 0.05, lossOfExcess: 0,    lossOfTotal: 0.7, canDrop: true },
    ],
  },
  // D-24 — Đan tư chất: chỉ dùng được dưới Nguyên Anh (như SIU khóa tư chất từ Nguyên Anh).
  rootPills: {
    tienPham: { successRate: 0.15 },
    tayTuy: { successRate: 0.2 },
    lockFromRealm: 'nguyen-anh',
  },
  // D-24 — Chỉ số nhân vật và trang bị chép SIU (chỉ hiển thị, chiến đấu làm sau; không đổi tu vi).
  stats: {
    base: 100, growth: 1.14, kMultiplier: 4,
    classMultiplier: { hoang: 1.0, huyen: 1.25, dia: 1.6, thien: 2.2, than: 3.5 },
    gradeMultiplier: { ha: 0.9, trung: 1.0, thuong: 1.15, cuc: 1.3 },
    // D-39: mỗi đại cảnh giới đã vượt, chỉ số gốc nhân thêm (1 + realmBonus) — tư chất cao độ kiếp khó nhưng tiến cấp mạnh hơn.
    realmBonus: { hoang: 0, huyen: 0.03, dia: 0.06, thien: 0.1, than: 0.18 },
    gear: {
      unit: 12, growth: 1.39,
      primaryOffense: { lucLuong: 4.0, tocDo: 1.3, chiMang: 3.5 },
      primaryDefense: { khiHuyet: 2.5, phongThu: 2.0 },
      secondaryOffense: 1.5, secondaryDefense: 1.0,
      rollRange: { ha: [0.85, 1.0], trung: [0.9, 1.05], thuong: [0.95, 1.1], cuc: [1.0, 1.15] },
    },
  },
  // D-24 — Linh Thú khởi đầu: tặng 1 con bậc Phàm khi Khai Linh để Động phủ luôn có thú đồng hành.
  starterPetTier: 'pham',
  // D-23 — Tỷ lệ hộp mù đồ ngoại hình (chép từ SIU EQUIPMENT_BOXES / EGG_SHOP_CONFIGS; INV-03, chỉ để ngắm).
  // gear: classRates theo thứ tự hoang, huyen, dia, thien, than; gradeRates theo ha, trung, thuong, cuc.
  // egg: tỷ lệ bậc Linh Thú; bậc Địa/Thiên của SIU chưa có ảnh nên dồn vào Huyền.
  blindBox: {
    gear: {
      'bao-hop-so-cap':    { classRates: [0.6, 0.3, 0.1, 0, 0],             gradeRates: [0.45, 0.33, 0.18, 0.04] },
      'bao-hop-trung-cap': { classRates: [0.55, 0.28, 0.16, 0.01, 0],       gradeRates: [0.35, 0.35, 0.24, 0.06] },
      'bao-hop-cao-cap':   { classRates: [0.55, 0.28, 0.159, 0.01, 0.001], gradeRates: [0.35, 0.28, 0.22, 0.15] },
    },
    egg: {
      'trung-so-cap':     { pham: 0.7, linh: 0.3,  huyen: 0,    than: 0 },
      'trung-trung-cap':  { pham: 0,   linh: 0.15, huyen: 0.85, than: 0 },
      'trung-cao-cap':    { pham: 0,   linh: 0,    huyen: 0.9,  than: 0.1 },
      'trung-than-thoai': { pham: 0,   linh: 0,    huyen: 0,    than: 1 },
    },
  },
  // D-27: phân rã trang bị chưa mặc ra CH (số của SIU, đổi Linh Thạch SIU → CH), random trong [min, max].
  gearDecompose: {
    hoang: { min: 10, max: 20 },
    huyen: { min: 20, max: 30 },
    dia:   { min: 30, max: 40 },
    thien: { min: 40, max: 50 },
    than:  { min: 50, max: 60 },
  },
  /** D-27: số lượng tối đa mỗi lần mua ở Tàng Bảo Các (đan, hộp mù, trứng). */
  shopMaxQty: 99,
  /** D-36: độ hiếm danh hiệu theo CH thưởng của thành tựu (thành tựu càng khó, danh hiệu càng hiếm). Chỉ là hình thức, không buff. */
  title: {
    rarityByMerit: [
      { key: 'pham',  name: 'Phàm',  maxMerit: 100 },
      { key: 'linh',  name: 'Linh',  maxMerit: 250 },
      { key: 'huyen', name: 'Huyền', maxMerit: 500 },
      { key: 'dia',   name: 'Địa',   maxMerit: 1000 },
      { key: 'thien', name: 'Thiên', maxMerit: 2_000 },
      // D-67: bậc Thần (thành tựu thưởng trên 2.000 CH, hiện có Viên Mãn Đạo Quả) và 2 danh hiệu Thần ngoài thành tựu.
      { key: 'than',  name: 'Thần',  maxMerit: 1_000_000 },
    ],
  },
  // D-25: Thành tựu — mốc một lần, đạt thì bấm nhận thưởng (CH, đan dược, huân chương thành tựu, danh hiệu).
  // stat: chỉ số được đếm (xem data/thanhTuu.ts). Huân chương thành tựu có buff theo độ hiếm như medal.rarities,
  // tổng buff huân chương vẫn bị kẹp ở medal.buffCap.
  achievements: [
    { id: 'so-nhap-dao-mon',      cat: 'tu-hanh',   stat: 'missionsDone', need: 1,   merit: 30 },
    { id: 'can-mien-bat-dai',     cat: 'tu-hanh',   stat: 'missionsDone', need: 30,  merit: 100,  pill: 'ho-mach-dan' },
    { id: 'bach-nhiem-vien-thanh',cat: 'tu-hanh',   stat: 'missionsDone', need: 100, merit: 300,  medal: { id: 'medal-tt-bach-nhiem', name: 'Bách Nhiệm Lệnh', rarity: 'pham' } },
    { id: 'nhat-nhat-vien-man',   cat: 'tu-hanh',   stat: 'fullDays',     need: 1,   merit: 50 },
    { id: 'thap-nhat-vien-man',   cat: 'tu-hanh',   stat: 'fullDays',     need: 10,  merit: 200,  pill: 'ho-mach-dan' },
    { id: 'that-nhat-dao-tam',    cat: 'tu-hanh',   stat: 'streak7',      need: 1,   merit: 150 },
    { id: 'tam-thap-kien-tri',    cat: 'tu-hanh',   stat: 'streakDays',   need: 30,  merit: 500,  medal: { id: 'medal-tt-kien-tam', name: 'Kiên Tâm Ấn', rarity: 'linh' } },
    { id: 'khai-kho-tich-thach',  cat: 'tich-luy',  stat: 'deposits',     need: 1,   merit: 50 },
    { id: 'thap-do-tu-linh',      cat: 'tich-luy',  stat: 'deposits',     need: 10,  merit: 200 },
    { id: 'bong-loc-quy-vi',      cat: 'tich-luy',  stat: 'incomes',      need: 1,   merit: 100 },
    { id: 'dat-thanh-tam-nguyen', cat: 'tich-luy',  stat: 'goalsDone',    need: 1,   merit: 500,  medal: { id: 'medal-tt-tam-nguyen', name: 'Tâm Nguyện Châu', rarity: 'huyen' } },
    { id: 'truc-co-ky-thanh',     cat: 'canh-gioi', stat: 'realm',        need: 1,   merit: 250,  pill: 'ho-mach-dan' },
    { id: 'kim-dan-so-hien',      cat: 'canh-gioi', stat: 'realm',        need: 2,   merit: 500,  medal: { id: 'medal-tt-kim-dan', name: 'Kim Đan Lệnh', rarity: 'linh' } },
    { id: 'nguyen-anh-xuat-khieu',cat: 'canh-gioi', stat: 'realm',        need: 3,   merit: 1000, pill: 'ho-mach-dan' }, // D-40: tư chất khóa từ Nguyên Anh nên thưởng Hộ Mạch thay Tiến Phẩm
    { id: 'hoa-than-van-dao',     cat: 'canh-gioi', stat: 'realm',        need: 4,   merit: 2000, pill: 'ho-mach-dan', nguyenThan: 'nt-thai-so-dao-thai' },
    { id: 'so-nhap-bao-cac',      cat: 'bao-cac',   stat: 'purchases',    need: 1,   merit: 30 },
    { id: 'ngu-thu-chi-su',       cat: 'bao-cac',   stat: 'pets',         need: 5,   merit: 200 },
    { id: 'than-thu-nhan-chu',    cat: 'bao-cac',   stat: 'thanPets',     need: 1,   merit: 500 },
    { id: 'toan-than-giap-tru',   cat: 'bao-cac',   stat: 'gearWorn',     need: 10,  merit: 300 },
    { id: 'huan-cong-hien-hach',  cat: 'bao-cac',   stat: 'medals',       need: 5,   merit: 300 },
    { id: 'nhat-nguyet-dao-linh', cat: 'dao-tam',   stat: 'daoAge',       need: 30,  merit: 100 },
    { id: 'bach-nhat-tu-hanh',    cat: 'dao-tam',   stat: 'daoAge',       need: 100, merit: 300,  medal: { id: 'medal-tt-bach-nhat', name: 'Bách Nhật Bài', rarity: 'pham' } },
    { id: 'nhat-nien-tu-hanh',    cat: 'dao-tam',   stat: 'daoAge',       need: 365, merit: 1000, medal: { id: 'medal-tt-nien-luan', name: 'Niên Luân Bảo Giám', rarity: 'huyen' }, outfit: 'ngoai-trang-thanh-long' }, // D-57
    // D-42: Tích Tiểu mỗi ngày — xét chuỗi dài nhất từng đạt (đứt chuỗi trước khi bấm nhận vẫn nhận được).
    { id: 'tich-tieu-that-nhat',  cat: 'dao-tam',   stat: 'tichTieuBest', need: 7,   merit: 100,  medal: { id: 'medal-tt-tich-tieu-7', name: 'Tích Tiểu Lệnh', rarity: 'pham' } },
    { id: 'tich-tieu-tam-thap',   cat: 'dao-tam',   stat: 'tichTieuBest', need: 30,  merit: 300,  medal: { id: 'medal-tt-tich-tieu-30', name: 'Tích Tiểu Ấn', rarity: 'linh' } },
    { id: 'tich-tieu-bach-nhat',  cat: 'dao-tam',   stat: 'tichTieuBest', need: 100, merit: 800,  medal: { id: 'medal-tt-tich-tieu-100', name: 'Tích Tiểu Châu', rarity: 'huyen' } },
    { id: 'tich-tieu-nhat-nien',  cat: 'dao-tam',   stat: 'tichTieuBest', need: 365, merit: 2000, medal: { id: 'medal-tt-tich-tieu-365', name: 'Tích Tiểu Bảo Giám', rarity: 'dia' }, outfit: 'ngoai-trang-long-hoang' }, // D-57
    // D-27: thành tựu đặc biệt — nhận đủ 23 thành tựu. D-42: 23 thành tựu bất kỳ. D-45: thưởng Nguyên Thần Hỗn Độn Bàn Cổ + Hỗn Độn Thiên Đế (pháp tướng cũ).
    { id: 'vien-man-dao-qua',     cat: 'dao-tam',   stat: 'claimed',      need: 23,  merit: 3000, nguyenThan: 'nt-hon-don-ban-co' },
  ],
  /**
   * D-42 — Tích Tiểu mỗi ngày (tùy chọn bật/tắt): mỗi ngày tự nhập một khoản ≥ minAmount, cộng vào số dư như tiết kiệm thường
   * (balance_records reason 'tich-tieu'). Thưởng theo CHUỖI NGÀY, không theo số tiền: +buffPerWeek mỗi 7 ngày liên tục (tối đa maxBuff,
   * chung trần medal.buffCap — INV-02), +missionMerit CH mỗi ngày, huân chương/thành tựu ở các mốc. Bùa Giữ Chuỗi: giữ tối đa maxFreezes,
   * lỡ ngày tự dùng 1 bùa/ngày; hết bùa thì đứt chuỗi. Không tính vào Đạo Tâm Bảng và điều kiện Thiên kiếp "nạp N lần".
   */
  tichTieu: {
    minAmount: 5000,
    maxFreezes: 2,
    giftFreezes: 2,
    freezePrice: 300,
    buffPerWeek: 0.01,
    maxBuff: 0.1,
    missionMerit: 10,
  },
  /**
   * D-40 — Nguyên Thần: mở khi lên Nguyên Anh, được quay MIỄN PHÍ đúng 1 lần (random crypto, lưu trước khi hiện).
   * Nguyên Thần ngoài vòng quay chỉ có bằng cách mua (CH) hoặc thành tựu. Chỉ số ngẫu nhiên lúc nhận (statCount chỉ số,
   * mỗi chỉ số +statRange), áp lên chỉ số gốc. Kỹ năng có tác dụng thật nhưng nhỏ: tỉ lệ độ kiếp (rateBonus, điểm %),
   * cơ duyên Viên Mãn (vienManBonus), giảm tu vi mất khi bại (failLossCut), bớt đạo lôi kiếp (boltCut), không rớt cảnh giới
   * (noDrop). Không tăng tốc tu luyện (INV-02). Chỉ Nguyên Thần đang dùng có tác dụng.
   */
  nguyenThan: {
    unlockRealm: 'nguyen-anh',
    tiers: [
      { key: 'thuong',     name: 'Thường',     wheelRate: 0.78,  statCount: 2, statRange: [0.03, 0.06], color: '#cbd5e1' },
      { key: 'hiem',       name: 'Hiếm',       wheelRate: 0.18,  statCount: 3, statRange: [0.05, 0.10], color: '#38bdf8' },
      { key: 'su-thi',     name: 'Sử Thi',     wheelRate: 0.035, statCount: 4, statRange: [0.08, 0.15], color: '#a855f7' },
      { key: 'than-thoai', name: 'Thần Thoại', wheelRate: 0.005, statCount: 5, statRange: [0.12, 0.22], color: '#f59e0b' },
      { key: 'doc-nhat',   name: 'Độc Nhất',   wheelRate: 0,     statCount: 5, statRange: [0.20, 0.30], color: '#f472b6' },
    ],
    roster: [
      { id: 'nt-thanh-moc',           tier: 'thuong',     source: 'wheel',       skill: { failLossCut: 0.1 } },
      { id: 'nt-huyen-thuy',          tier: 'thuong',     source: 'wheel',       skill: { vienManBonus: 0.02 } },
      { id: 'nt-xich-hoa',            tier: 'thuong',     source: 'wheel',       skill: { rateBonus: 0.01 } },
      { id: 'nt-loi-dinh-kiem-hon',   tier: 'hiem',       source: 'wheel',       skill: { rateBonus: 0.03, boltCut: 2 } },
      { id: 'nt-bang-phach-tien-hon', tier: 'hiem',       source: 'wheel',       skill: { failLossCut: 0.25 } },
      { id: 'nt-kim-bang-chien-hon',  tier: 'su-thi',     source: 'wheel',       skill: { rateBonus: 0.05, boltCut: 2 } },
      { id: 'nt-huyet-ma-chien-hon',  tier: 'su-thi',     source: 'shop',        price: 30000, unlockRealm: 'nguyen-anh', skill: { vienManBonus: 0.08, rateBonus: 0.02 } },
      { id: 'nt-thai-at-kim-tien',    tier: 'than-thoai', source: 'wheel',       skill: { rateBonus: 0.07, failLossCut: 0.4 } },
      { id: 'nt-tu-vi-de-tinh',       tier: 'than-thoai', source: 'shop',        price: 80000, unlockRealm: 'hoa-than', skill: { rateBonus: 0.08, vienManBonus: 0.1 } },
      { id: 'nt-thai-so-dao-thai',    tier: 'doc-nhat',   source: 'achievement', achievement: 'hoa-than-van-dao', skill: { rateBonus: 0.1, failLossCut: 0.5, noDrop: true } },
      { id: 'nt-hon-don-ban-co',      tier: 'doc-nhat',   source: 'achievement', achievement: 'vien-man-dao-qua', skill: { rateBonus: 0.12, vienManBonus: 0.15, noDrop: true, boltCut: 3 } },
      // D-45: 14 pháp tướng cũ (D-27, D-33) thành Nguyên Thần. Món bán không có kỹ năng giảm phạt (INV-10).
      { id: 'nt-thanh-lien-kiem-tien',   tier: 'thuong',     source: 'shop',        price: 6000,  unlockRealm: 'nguyen-anh', skill: { rateBonus: 0.01, vienManBonus: 0.01 } },
      { id: 'nt-bach-ho-khieu-nguyet',   tier: 'thuong',     source: 'shop',        price: 6000,  unlockRealm: 'nguyen-anh', skill: { rateBonus: 0.01, boltCut: 1 } },
      { id: 'nt-ky-lan-tuong-thuy',      tier: 'thuong',     source: 'shop',        price: 6000,  unlockRealm: 'nguyen-anh', skill: { vienManBonus: 0.03 } },
      { id: 'nt-kim-o-liet-nhat',        tier: 'hiem',       source: 'shop',        price: 15000, unlockRealm: 'nguyen-anh', skill: { rateBonus: 0.03 } },
      { id: 'nt-huyen-vu-tran-hai',      tier: 'hiem',       source: 'shop',        price: 15000, unlockRealm: 'nguyen-anh', skill: { rateBonus: 0.01, boltCut: 2 } },
      { id: 'nt-than-thu-kien-moc',      tier: 'hiem',       source: 'shop',        price: 15000, unlockRealm: 'nguyen-anh', skill: { vienManBonus: 0.05 } },
      { id: 'nt-bang-phuong-han-nguyet', tier: 'hiem',       source: 'shop',        price: 15000, unlockRealm: 'nguyen-anh', skill: { rateBonus: 0.02, vienManBonus: 0.03 } },
      { id: 'nt-con-bang-cuu-thien',     tier: 'su-thi',     source: 'shop',        price: 30000, unlockRealm: 'nguyen-anh', skill: { rateBonus: 0.04, boltCut: 2 } },
      { id: 'nt-loi-de-chan-thien',      tier: 'su-thi',     source: 'shop',        price: 30000, unlockRealm: 'hoa-than',   skill: { rateBonus: 0.05, boltCut: 3 } },
      { id: 'nt-tu-la-huyet-ma',         tier: 'su-thi',     source: 'shop',        price: 30000, unlockRealm: 'hoa-than',   skill: { rateBonus: 0.03, vienManBonus: 0.06 } },
      { id: 'nt-thai-cuc-dao-to',        tier: 'than-thoai', source: 'shop',        price: 60000, unlockRealm: 'luyen-hu',   skill: { rateBonus: 0.07, vienManBonus: 0.08 } },
      { id: 'nt-thanh-long-ngu-thien',   tier: 'than-thoai', source: 'achievement', achievement: 'hoa-than-van-dao',  skill: { rateBonus: 0.06, failLossCut: 0.3 } },
      { id: 'nt-cuu-vi-huyen-ho',        tier: 'su-thi',     source: 'achievement', achievement: 'nhat-nien-tu-hanh', skill: { vienManBonus: 0.08, failLossCut: 0.2 } },
      { id: 'nt-hon-don-thien-de',       tier: 'doc-nhat',   source: 'achievement', achievement: 'vien-man-dao-qua',  skill: { rateBonus: 0.1, failLossCut: 0.5, noDrop: true } },
    ],
  },
  /**
   * D-45 — Pháp bảo: đeo 1 món, hiện bên trái nhân vật ở Động phủ. Chỉ số random lúc nhận (statCount × statRange, % cộng vào
   * chỉ số gốc), chỉ để hiển thị và chiến đấu sau — không đổi tốc độ tu luyện (INV-02). Nhận bằng Bảo Hạp Pháp Bảo (CH, random
   * crypto, lưu trước hiệu ứng — INV-03/04) hoặc thành tựu. Trùng món vẫn nhận (chỉ số khác nhau).
   */
  phapBao: {
    boxPrice: 1500,
    maxOpen: 10,
    /** D-57/57b: mỗi Bảo Hạp có cơ duyên này (D-57d: 0,05%) cho thêm 1 bộ trong tienYPool chưa có (tối đa 1 bộ mỗi lần mở); trọng số theo phẩm.
     *  Bộ trong tienYPool và bộ thưởng thành tựu (achievements[].outfit) KHÔNG bán ở Tàng Bảo Các. */
    tienYRate: 0.0005,
    tienYPool: ['ngoai-trang-loi-dinh', 'ngoai-trang-huyet-sat'],
    tienYWeights: { linh: 50, huyen: 30, dia: 15, thien: 5 },
    tiers: [
      { key: 'pham',  name: 'Phàm',  rate: 0.6,   statCount: 1, statRange: [0.02, 0.04], color: '#cbd5e1' },
      { key: 'linh',  name: 'Linh',  rate: 0.28,  statCount: 2, statRange: [0.03, 0.06], color: '#4ade80' },
      { key: 'huyen', name: 'Huyền', rate: 0.09,  statCount: 2, statRange: [0.05, 0.09], color: '#38bdf8' },
      { key: 'dia',   name: 'Địa',   rate: 0.027, statCount: 3, statRange: [0.08, 0.12], color: '#a855f7' },
      { key: 'thien', name: 'Thiên', rate: 0.003, statCount: 4, statRange: [0.10, 0.16], color: '#f59e0b' },
    ],
    roster: [
      { id: 'pb-thanh-dong-kiem',      tier: 'pham',  source: 'box' },
      { id: 'pb-moc-linh-chau',        tier: 'pham',  source: 'box' },
      { id: 'pb-tu-kim-ho-lo',         tier: 'linh',  source: 'box' },
      { id: 'pb-bang-tam-ngoc-boi',    tier: 'linh',  source: 'box' },
      { id: 'pb-loi-van-phu-an',       tier: 'huyen', source: 'box' },
      { id: 'pb-huyet-ngoc-linh-dang', tier: 'huyen', source: 'box' },
      { id: 'pb-that-tinh-bao-kiem',   tier: 'dia',   source: 'box' },
      { id: 'pb-am-duong-bat-quai-kinh', tier: 'dia', source: 'box' },
      { id: 'pb-phien-thien-an',       tier: 'thien', source: 'box' },
      { id: 'pb-dong-hoang-chung',     tier: 'thien', source: 'box' },
      { id: 'pb-can-khon-dai',         tier: 'huyen', source: 'achievement', achievement: 'tich-tieu-bach-nhat' },
      { id: 'pb-tu-bao-bon',           tier: 'thien', source: 'achievement', achievement: 'tich-tieu-nhat-nien' },
    ],
  },
  /**
   * D-47 (YT-13, Sponsor chốt 27/12/2026) — Công pháp: mỗi thói quen gắn vào một cuốn công pháp.
   * Cấp và phẩm dùng cùng bảng với tư chất (spiritRoot.classes / grades), hệ số thưởng = hệ số cấp × hệ số phẩm.
   * Thưởng mỗi cuốn tối đa 1 lần/ngày, tổng tu vi từ Công pháp mỗi ngày có trần (INV-02). CH tách khỏi linh thạch (INV-10).
   */
  congPhap: {
    maxActive: 5,
    nhapMon: { count: 3, capRates: { hoang: 0.985, huyen: 0.015 } },
    phamRates: {
      hoang: [0.40, 0.35, 0.20, 0.05],
      huyen: [0.50, 0.30, 0.17, 0.03],
      dia:   [0.55, 0.28, 0.14, 0.03],
      thien: [0.60, 0.26, 0.12, 0.02],
      than:  [0.65, 0.24, 0.10, 0.01],
    },
    tanThu: { price: 100, cap: 'hoang' },
    /** D-49: mua tàn thư / mở hộp Tàng Kinh tối đa bấy nhiêu cuốn một lượt. */
    maxMua: 10,
    tangKinh: { price: 3000, capRates: { hoang: 0.70, huyen: 0.24, dia: 0.055, thien: 0.005 } },
    reward: { fullMerit: 4, miniMerit: 2, fullTuvi: 6, miniTuvi: 3, tuviMaxPerDay: 150 },
    /** D-48: linh căn có nguyên tố của cuốn thì thưởng luyện ×(1 + elementBonus). */
    elementBonus: 0.15,
    milestones: [
      { days: 7,  merit: 20 },
      { days: 21, merit: 50 },
      { days: 44, merit: 100 },
      { days: 66, merit: 300 },
    ],
    stages: [
      { key: 'nhap-mon',   name: 'Nhập Môn',   fromDays: 0 },
      { key: 'so-thanh',   name: 'Sơ Thành',   fromDays: 8 },
      { key: 'tieu-thanh', name: 'Tiểu Thành', fromDays: 22 },
      { key: 'dai-thanh',  name: 'Đại Thành',  fromDays: 45 },
      { key: 'vien-man',   name: 'Viên Mãn',   fromDays: 66 },
    ],
    /** Viên Mãn cần đủ 66 ngày luyện VÀ tự chấm "đã tự nhiên" từ mức này (thang 1–5). */
    vienManAuto: 4,
    /** Ngộ đạo khi Viên Mãn: tỉ lệ = base × hệ số cấp tư chất × hệ số phẩm tư chất. */
    ngoDao: { base: 0.02 },
    /** Hỏa hầu (0–1): làm bản đầy đủ / bản 2 phút tăng (1−h)×rate, lỡ 1 ngày theo lịch nhân keep. */
    hoaHau: { full: 0.045, mini: 0.03, missKeep: 0.97 },
    nameMax: 40,
  },
  /** D-27: toàn bộ pháp tướng (D-45: chỉ còn dùng để đổi pháp tướng cũ sang Nguyên Thần). source 'shop' = mua ở Tàng Bảo Các; 'achievement' = thưởng thành tựu đặc biệt. */
  phapTuong: [
    { id: 'pt-thanh-lien-kiem-tien',   name: 'Thanh Liên Kiếm Tiên',   chinese: '青莲剑仙', source: 'shop',        glow: '#7cc8ff' },
    { id: 'pt-kim-o-liet-nhat',        name: 'Kim Ô Liệt Nhật',        chinese: '金乌烈日', source: 'shop',        glow: '#ffb347' },
    { id: 'pt-bang-phuong-han-nguyet', name: 'Băng Phượng Hàn Nguyệt', chinese: '冰凤寒月', source: 'shop',        glow: '#a8f0ff' },
    // D-33
    { id: 'pt-bach-ho-khieu-nguyet',   name: 'Bạch Hổ Khiếu Nguyệt',   chinese: '白虎啸月', source: 'shop',        glow: '#e6ecff' },
    { id: 'pt-ky-lan-tuong-thuy',      name: 'Kỳ Lân Tường Thụy',      chinese: '麒麟祥瑞', source: 'shop',        glow: '#f5d06b' },
    { id: 'pt-huyen-vu-tran-hai',      name: 'Huyền Vũ Trấn Hải',      chinese: '玄武镇海', source: 'shop',        glow: '#4fd1c5' },
    { id: 'pt-than-thu-kien-moc',      name: 'Thần Thụ Kiến Mộc',      chinese: '神树建木', source: 'shop',        glow: '#7ee08a' },
    { id: 'pt-con-bang-cuu-thien',     name: 'Côn Bằng Cửu Thiên',     chinese: '鲲鹏九天', source: 'shop',        glow: '#8fd3ff' },
    { id: 'pt-loi-de-chan-thien',      name: 'Lôi Đế Chấn Thiên',      chinese: '雷帝震天', source: 'shop',        glow: '#b48cff' },
    { id: 'pt-tu-la-huyet-ma',         name: 'Tu La Huyết Ma',         chinese: '修罗血魔', source: 'shop',        glow: '#ff6a55' },
    { id: 'pt-thai-cuc-dao-to',        name: 'Thái Cực Đạo Tổ',        chinese: '太极道祖', source: 'shop',        glow: '#fff2c4' },
    { id: 'pt-thanh-long-ngu-thien',   name: 'Thanh Long Ngự Thiên',   chinese: '青龙御天', source: 'achievement', glow: '#5fe0a8' },
    { id: 'pt-cuu-vi-huyen-ho',        name: 'Cửu Vĩ Huyễn Hồ',        chinese: '九尾幻狐', source: 'achievement', glow: '#e08cff' },
    { id: 'pt-hon-don-thien-de',       name: 'Hỗn Độn Thiên Đế',       chinese: '混沌天帝', source: 'achievement', glow: '#ffe28a' },
  ],
} as const;
