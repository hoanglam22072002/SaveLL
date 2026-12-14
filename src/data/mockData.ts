import {achievementMedals} from './thanhTuu';
import {rootKeyName} from '../config/linhCan';
import {balance} from '../config/balance';
import type {AppSnapshot} from './repository';
import type {Medal, MedalRarityKey, ShopItem} from '../types';

const ownedMedalNames = new Set(['Ống Heo Đất', 'Tâm Không Trà Sữa']);

function buildInitialMedals(): Medal[] {
  const medals: Medal[] = [];
  for (const rarity of balance.medal.rarities) {
    const names = balance.medal.list[rarity.key as MedalRarityKey];
    names.forEach((name, idx) => {
      const owned = ownedMedalNames.has(name);
      medals.push({
        id: `medal-${rarity.key}-${idx + 1}`,
        name,
        rarityKey: rarity.key,
        rarityName: rarity.name,
        buffPercent: Math.round(rarity.buff * 100),
        owned,
        unlockedAt: owned ? '2026-12-05T09:00:00+07:00' : null,
      });
    });
  }
  // D-25: huân chương thành tựu.
  for (const m of achievementMedals()) {
    const r = balance.medal.rarities.find((x) => x.key === m.rarity)!;
    medals.push({id: m.id, name: m.name, rarityKey: m.rarity, rarityName: r.name, buffPercent: Math.round(r.buff * 100), owned: false, unlockedAt: null});
  }
  return medals;
}

function buildShopItems(): ShopItem[] {
  return balance.shop.catalog.map((item) => ({
    id: item.id,
    type: item.type,
    name: item.name,
    price: item.price,
    unlock: item.unlock ? ({...item.unlock} as ShopItem['unlock']) : null,
  }));
}

export function createInitialMockSnapshot(): AppSnapshot {
  const defaultGoalPercent = balance.goal.defaultPercent;
  const currentBalance = 3_500_000;
  const periodTargetAmount = 3_000_000;
  const periodSavedAmount = 2_100_000;

  return {
    character: {
      id: 'demo-lam-dao-huu',
      daoName: 'Lâm Đạo Hữu',
      spiritRootKey: 'huyen_thuong',
      spiritRootName: rootKeyName('huyen_thuong'),
      qiClass: 'huyen',
      qiGrade: 'thuong',
      gender: 'nam',
      avatarUrl: null,
      primaryElement: 'Mộc',
      elements: ['Mộc', 'Thủy', 'Thổ'],
      realmKey: 'luyen-khi',
      realmName: balance.realms[0].name,
      subRealmName: balance.subRealms[1].name, // Trung kỳ: 12.340/20.000 = 62% (BR-02, Hậu kỳ từ 66%)
      cultivationXp: 12_340,
      daoAgeDays: 9,
      meritPoints: 120,
      streakDays: 5,
      fullDayStreak7Count: 0,
      equippedFrameId: 'khung-truc-lam',
      equippedSouvenirIds: ['binh-linh-tra'],
      equippedBackgroundId: null,
      equippedOutfitId: null,
      equippedPetId: 'pet-huyen-bich-doc-thiem',
      createdAt: '2026-12-01T08:00:00+07:00',
    },
    incomeSources: [
      {
        id: 'income-salary-1',
        name: 'Lương công ty',
        payDay: 10,
        isActive: true,
      },
    ],
    incomeEvents: [
      {
        id: 'event-dec-2026',
        sourceId: 'income-salary-1',
        sourceName: 'Lương công ty',
        amount: 15_000_000,
        suggestedSaveAmount: Math.round(15_000_000 * defaultGoalPercent),
        receivedAt: '2026-12-10T09:30:00+07:00',
      },
    ],
    balanceRecords: [
      {
        id: 'bal-1',
        amount: 2_500_000,
        delta: 2_500_000,
        note: 'Khởi tạo Túi Càn Khôn',
        recordedAt: '2026-12-01T08:00:00+07:00',
      },
      {
        id: 'bal-2',
        amount: currentBalance,
        delta: 1_000_000,
        note: 'Nạp linh thạch kỳ lương tháng 12',
        recordedAt: '2026-12-08T19:15:00+07:00',
      },
    ],
    currentBalance,
    goal: {
      id: 'goal-du-phong',
      name: 'Quỹ dự phòng',
      targetAmount: 15_000_000,
      currentAmount: currentBalance,
      savePercent: defaultGoalPercent,
      periodSavedAmount,
      periodTargetAmount,
      completedCount: 0,
    },
    missions: [
      {
        id: 'm-checkin',
        key: 'checkIn',
        title: 'Điểm danh',
        description: 'Khai mở động phủ, giữ nhịp tu hành mỗi ngày',
        meritReward: balance.mission.rewards.checkIn,
        completed: true,
      },
      {
        id: 'm-abstain',
        key: 'abstain',
        title: 'Nhịn Tâm ma',
        description: 'Kiềm chế một khoản chi tiêu bốc đồng trong ngày',
        meritReward: balance.mission.rewards.abstain,
        completed: true,
      },
      {
        id: 'm-minigoal',
        key: 'miniGoal',
        title: 'Tiểu mục tiêu tiết kiệm',
        description: `Để dành tối thiểu ${(balance.mission.miniGoal.default / 1000).toLocaleString('vi-VN')}k vào quỹ dự phòng`,
        meritReward: balance.mission.rewards.miniGoal,
        completed: true,
      },
      {
        id: 'm-pushups',
        key: 'pushUps',
        title: 'Rèn thân – hít đất',
        description: `Hoàn thành ${balance.mission.pushUps.default} nhịp vận công rèn thể phách`,
        meritReward: balance.mission.rewards.pushUps,
        completed: false,
      },
      {
        id: 'm-reflection',
        key: 'reflection',
        title: 'Tự vấn cuối ngày',
        description: 'Nhìn lại dòng tiền hôm nay trước giờ tý',
        meritReward: balance.mission.rewards.reflection,
        completed: false,
      },
    ],
    meritLedger: [
      {
        id: 'merit-1',
        delta: 100,
        reason: 'Lễ nhập môn Đạo hữu (dữ liệu mẫu)',
        createdAt: '2026-12-01T08:05:00+07:00',
      },
      {
        id: 'merit-2',
        delta: 20,
        reason: 'Hoàn thành nhiệm vụ ngày mẫu',
        createdAt: '2026-12-08T21:00:00+07:00',
      },
    ],
    medals: buildInitialMedals(),
    shopItems: buildShopItems(),
    inventory: [
      {
        itemId: 'khung-truc-lam',
        purchasedAt: '2026-12-02T10:00:00+07:00',
        equipped: true,
        itemType: 'frame',
      },
      {
        itemId: 'binh-linh-tra',
        purchasedAt: '2026-12-03T18:00:00+07:00',
        equipped: true,
        itemType: 'souvenir',
      },
      {
        itemId: 'pet-huyen-bich-doc-thiem',
        purchasedAt: '2026-12-04T18:00:00+07:00',
        equipped: true,
        itemType: 'pet',
        meta: {petId: 'huyen-bich-doc-thiem'},
      },
      {
        itemId: 'gear-giap-huyen-thuong-demo01',
        purchasedAt: '2026-12-05T18:00:00+07:00',
        equipped: true,
        itemType: 'gear',
        meta: {slot: 'giap', qiClass: 'huyen', qiGrade: 'thuong'},
      },
    ],
    idleArray: {
      accumulatedHours: 14,
      pendingCultivationXp: 245,
      lastCollectedAt: '2026-12-08T10:55:00+07:00',
    },
    streakCalendar: [
      {label: 'T5', dateLabel: '03/12', completed: false, isToday: false},
      {label: 'T6', dateLabel: '04/12', completed: true, isToday: false},
      {label: 'T7', dateLabel: '05/12', completed: true, isToday: false},
      {label: 'CN', dateLabel: '06/12', completed: true, isToday: false},
      {label: 'T2', dateLabel: '07/12', completed: true, isToday: false},
      {label: 'T3', dateLabel: '08/12', completed: true, isToday: false},
      {label: 'T4', dateLabel: '09/12', completed: false, isToday: true},
    ],
    withdrawContext: {
      freeWaiversRemaining: balance.withdraw.freeWaiversPerQuarter,
      depositCount: 1,
      reconcileCount: 0,
    },
  };
}
