import {balance} from '../config/balance';

export interface RealmInfo {
  /** Chỉ số đại cảnh giới trong balance.realms. */
  index: number;
  key: string;
  name: string;
  threshold: number;
  /** Ngưỡng đại cảnh giới kế tiếp; null ở cảnh giới cuối. */
  nextThreshold: number | null;
  /** Chỉ số tiểu cảnh giới trong balance.subRealms. */
  subIndex: number;
  subName: string;
  /** Tỷ lệ đã đi trong khoảng tới ngưỡng kế, kẹp [0, 1]. Cảnh giới cuối: 1 (chờ PM chốt, thẻ mục 6). */
  progress: number;
}

/** Đại cảnh giới cao nhất có ngưỡng ≤ tu vi (chỉ xét tu vi, chưa xét tuổi đạo và Thiên kiếp). */
export function realmIndexByCultivation(tuvi: number): number {
  let idx = 0;
  for (let i = 0; i < balance.realms.length; i++) {
    if (tuvi >= balance.realms[i].threshold) idx = i;
  }
  return idx;
}

/**
 * Tiểu cảnh giới (BR-02) của nhân vật đang ở đại cảnh giới `realmIndex`:
 * mốc subRealms[].at của khoảng tu vi từ ngưỡng hiện tại tới ngưỡng kế.
 * Bị chặn ở cổng (tuổi đạo, Thiên kiếp) thì tu vi có thể vượt ngưỡng kế: vẫn là tiểu cảnh giới cuối.
 */
export function realmInfo(tuvi: number, realmIndex: number): RealmInfo {
  const realm = balance.realms[realmIndex];
  if (!realm) throw new Error(`Đại cảnh giới không hợp lệ: ${realmIndex}`);
  const next = balance.realms[realmIndex + 1];
  // Cảnh giới cuối không có ngưỡng kế: coi như tiểu cảnh giới cuối, tiến độ 100% (chờ PM chốt).
  let progress = 1;
  let subIndex = balance.subRealms.length - 1;
  if (next) {
    subIndex = 0;
    const span = next.threshold - realm.threshold;
    progress = Math.min(1, Math.max(0, (tuvi - realm.threshold) / span));
    for (let i = 0; i < balance.subRealms.length; i++) {
      if (progress >= balance.subRealms[i].at) subIndex = i;
    }
  }
  return {
    index: realmIndex,
    key: realm.key,
    name: realm.name,
    threshold: realm.threshold,
    nextThreshold: next ? next.threshold : null,
    subIndex,
    subName: balance.subRealms[subIndex].name,
    progress,
  };
}

/** realmOf(tuvi): cảnh giới + tiểu cảnh giới chỉ theo tu vi. */
export function realmOf(tuvi: number): RealmInfo {
  return realmInfo(tuvi, realmIndexByCultivation(tuvi));
}

/** Đã đủ tu vi để lên đại cảnh giới kế chưa. Cổng tuổi đạo và Thiên kiếp làm ở US-16/17. */
export function hasCultivationForNextRealm(tuvi: number, realmIndex: number): boolean {
  const next = balance.realms[realmIndex + 1];
  return next !== undefined && tuvi >= next.threshold;
}
