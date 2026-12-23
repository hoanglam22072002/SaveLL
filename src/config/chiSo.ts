import {balance} from './balance';
import {QI_CLASSES, QI_GRADES, type QiClass, type QiGrade} from './linhCan';
import type {GearSlot, InventoryItem, StatBlock} from '../types';

/**
 * D-24 — Chỉ số nhân vật và trang bị theo công thức SIU Chinese (constants/cultivation.ts).
 * Chỉ để hiển thị (chiến đấu làm sau), không ảnh hưởng tu vi hay linh thạch.
 */
export const STAT_KEYS: {key: keyof StatBlock; label: string; color: string}[] = [
  {key: 'khiHuyet', label: 'Khí Huyết', color: 'text-red-300'},
  {key: 'lucLuong', label: 'Lực Lượng', color: 'text-amber-300'},
  {key: 'phongThu', label: 'Phòng Thủ', color: 'text-blue-300'},
  {key: 'tocDo', label: 'Tốc Độ', color: 'text-emerald-300'},
  {key: 'chiMang', label: 'Chí Mạng', color: 'text-rose-300'},
];

export function emptyStats(): StatBlock {
  return {khiHuyet: 0, lucLuong: 0, phongThu: 0, tocDo: 0, chiMang: 0};
}

/** Mốc tiểu cảnh giới toàn cục (1 = Luyện Khí Sơ kỳ), thay cho globalStageIndex của SIU. */
export function stageIndex(realmIndex: number, subIndex: number): number {
  return realmIndex * balance.subRealms.length + subIndex + 1;
}

export function baseStat(stage: number): number {
  return Math.round(balance.stats.base * Math.pow(balance.stats.growth, stage - 1));
}

export function tuChatStatMult(qiClass: QiClass, qiGrade: QiGrade): number {
  return balance.stats.classMultiplier[qiClass] * balance.stats.gradeMultiplier[qiGrade];
}

const OFFENSE: ('lucLuong' | 'tocDo' | 'chiMang')[] = ['lucLuong', 'tocDo', 'chiMang'];
const DEFENSE: ('khiHuyet' | 'phongThu')[] = ['khiHuyet', 'phongThu'];
const SECONDARY_OFFENSE: GearSlot[] = ['bao_tay', 'nhan', 'day_chuyen'];

/** SIU computeStatsForSlot: Vũ Khí đủ nhóm Công, Giáp đủ nhóm Thủ, ô phụ 1 chỉ số. */
export function gearStats(
  slot: GearSlot,
  qiClass: QiClass,
  qiGrade: QiGrade,
  roll: number,
  pickIndex = 0,
): StatBlock {
  const g = balance.stats.gear;
  const level = QI_CLASSES.indexOf(qiClass) * 4 + QI_GRADES.indexOf(qiGrade);
  const f = g.unit * Math.pow(g.growth, level);
  const s = emptyStats();
  if (slot === 'vu_khi') for (const k of OFFENSE) s[k] = Math.round(f * g.primaryOffense[k] * roll);
  else if (slot === 'giap') for (const k of DEFENSE) s[k] = Math.round(f * g.primaryDefense[k] * roll);
  else if (SECONDARY_OFFENSE.includes(slot)) s[OFFENSE[pickIndex % 3]] = Math.round(f * g.secondaryOffense * roll);
  else s[DEFENSE[pickIndex % 2]] = Math.round(f * g.secondaryDefense * roll);
  return s;
}

/** Hệ số roll theo phẩm chất (SIU GEAR_ROLL_RANGE), làm tròn 2 chữ số. */
export function rollRatio(qiGrade: QiGrade, r: number): number {
  const [min, max] = balance.stats.gear.rollRange[qiGrade];
  return Math.round((min + r * (max - min)) * 100) / 100;
}

/** Chỉ số của một món trang bị trong túi (món cũ chưa lưu chỉ số thì tính với roll 1,0). */
export function statsOfGear(inv: InventoryItem): StatBlock {
  const m = inv.meta;
  if (!m?.slot || !m.qiClass || !m.qiGrade) return emptyStats();
  return m.stats ?? gearStats(m.slot, m.qiClass, m.qiGrade, m.roll ?? 1);
}

export function sumStats(list: StatBlock[]): StatBlock {
  return list.reduce(
    (acc, s) => ({
      khiHuyet: acc.khiHuyet + s.khiHuyet,
      lucLuong: acc.lucLuong + s.lucLuong,
      phongThu: acc.phongThu + s.phongThu,
      tocDo: acc.tocDo + s.tocDo,
      chiMang: acc.chiMang + s.chiMang,
    }),
    emptyStats(),
  );
}

/** D-39: hệ số tiến cấp = (1 + realmBonus tư chất)^số đại cảnh giới đã vượt × (1 + statBonus Viên Mãn × số lần). */
export function powerMult(qiClass: QiClass, realmIdx: number, vienManDone = 0): number {
  return Math.pow(1 + balance.stats.realmBonus[qiClass], realmIdx) * (1 + balance.breakthrough.vienMan.statBonus * vienManDone);
}

/** Chỉ số hiển thị = gốc theo cảnh giới × tư chất × hệ số tiến cấp + trang bị đang mặc (SIU getDisplayStat). */
export function characterStats(
  realmIdx: number,
  subIdx: number,
  qiClass: QiClass,
  qiGrade: QiGrade,
  inventory: readonly InventoryItem[],
  vienManDone = 0,
  /** D-40: % chỉ số của Nguyên Thần đang dùng. */
  ntBonus: Partial<Record<keyof StatBlock, number>> = {},
) {
  const stage = stageIndex(realmIdx, subIdx);
  const base = Math.round(baseStat(stage) * tuChatStatMult(qiClass, qiGrade) * powerMult(qiClass, realmIdx, vienManDone));
  const b = (k: keyof StatBlock) => Math.round(base * (1 + (ntBonus[k] ?? 0)));
  const gear = sumStats(inventory.filter((i) => i.itemType === 'gear' && i.equipped).map(statsOfGear));
  const k = balance.stats.kMultiplier * baseStat(stage);
  const total: StatBlock = {
    khiHuyet: b('khiHuyet') + gear.khiHuyet,
    lucLuong: b('lucLuong') + gear.lucLuong,
    phongThu: b('phongThu') + gear.phongThu,
    tocDo: b('tocDo') + gear.tocDo,
    chiMang: b('chiMang') + gear.chiMang,
  };
  return {
    total,
    gear,
    phongThuReduction: total.phongThu / (total.phongThu + k),
    critRate: total.chiMang / (total.chiMang + k),
    speedMult: 1 + total.tocDo / (total.tocDo + k),
  };
}
