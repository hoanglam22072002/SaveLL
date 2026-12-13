import {createInitialMockSnapshot} from './mockData';
import type {AppSnapshot, Repository} from './repository';

function cloneSnapshot(data: AppSnapshot): AppSnapshot {
  return JSON.parse(JSON.stringify(data)) as AppSnapshot;
}

export class MockRepository implements Repository {
  readonly kind = 'mock' as const;

  private state: AppSnapshot;

  constructor() {
    this.state = createInitialMockSnapshot();
  }

  async getSnapshot(): Promise<AppSnapshot> {
    return cloneSnapshot(this.state);
  }

  async toggleMissionMock(missionId: string): Promise<AppSnapshot> {
    this.state = {
      ...this.state,
      missions: this.state.missions.map((m) =>
        m.id === missionId ? {...m, completed: !m.completed} : m,
      ),
    };
    return cloneSnapshot(this.state);
  }

  async updateBalanceMock(newAmount: number, note = 'Cập nhật số dư (demo)'): Promise<AppSnapshot> {
    const safeAmount = Math.max(0, Math.round(newAmount));
    const delta = safeAmount - this.state.currentBalance;
    this.state = {
      ...this.state,
      currentBalance: safeAmount,
      goal: {
        ...this.state.goal,
        currentAmount: safeAmount,
        periodSavedAmount: Math.max(0, this.state.goal.periodSavedAmount + Math.max(0, delta)),
      },
      balanceRecords: [
        ...this.state.balanceRecords,
        {
          id: `bal-${Date.now()}`,
          amount: safeAmount,
          delta,
          note,
          recordedAt: new Date().toISOString(),
        },
      ],
    };
    return cloneSnapshot(this.state);
  }

  async collectIdleQiMock(): Promise<AppSnapshot> {
    this.state = {
      ...this.state,
      idleArray: {
        ...this.state.idleArray,
        accumulatedHours: 0,
        pendingCultivationXp: 0,
        lastCollectedAt: new Date().toISOString(),
      },
    };
    return cloneSnapshot(this.state);
  }

  async toggleEquipItemMock(itemId: string): Promise<AppSnapshot> {
    const targetItem = this.state.shopItems.find((i) => i.id === itemId);
    if (!targetItem) return cloneSnapshot(this.state);

    const existing = this.state.inventory.find((inv) => inv.itemId === itemId);
    if (!existing) return cloneSnapshot(this.state);

    const nextEquipped = !existing.equipped;
    const nextInventory = this.state.inventory.map((inv) => {
      const meta = this.state.shopItems.find((s) => s.id === inv.itemId);
      if (targetItem.type === 'frame' && meta?.type === 'frame') {
        return inv.itemId === itemId
          ? {...inv, equipped: nextEquipped}
          : {...inv, equipped: false};
      }
      return inv.itemId === itemId ? {...inv, equipped: nextEquipped} : inv;
    });

    const equippedFrameId =
      nextInventory.find((inv) => {
        const meta = this.state.shopItems.find((s) => s.id === inv.itemId);
        return meta?.type === 'frame' && inv.equipped;
      })?.itemId ?? null;

    const equippedSouvenirIds = nextInventory
      .filter((inv) => {
        const meta = this.state.shopItems.find((s) => s.id === inv.itemId);
        return meta?.type === 'souvenir' && inv.equipped;
      })
      .map((inv) => inv.itemId);

    this.state = {
      ...this.state,
      inventory: nextInventory,
      character: {
        ...this.state.character,
        equippedFrameId,
        equippedSouvenirIds,
      },
    };

    return cloneSnapshot(this.state);
  }

  async buyItemMock(itemId: string): Promise<AppSnapshot> {
    const item = this.state.shopItems.find((i) => i.id === itemId);
    const alreadyOwned = this.state.inventory.some((inv) => inv.itemId === itemId);
    if (!item || alreadyOwned) return cloneSnapshot(this.state);
    if (this.state.character.meritPoints < item.price) return cloneSnapshot(this.state);

    this.state = {
      ...this.state,
      character: {
        ...this.state.character,
        meritPoints: this.state.character.meritPoints - item.price,
      },
      inventory: [
        ...this.state.inventory,
        {
          itemId: item.id,
          purchasedAt: new Date().toISOString(),
          equipped: false,
        },
      ],
      meritLedger: [
        ...this.state.meritLedger,
        {
          id: `merit-${Date.now()}`,
          delta: -item.price,
          reason: `Mua ${item.name} (demo)`,
          createdAt: new Date().toISOString(),
        },
      ],
    };
    return cloneSnapshot(this.state);
  }

  async updateGoalSettingsMock(payload: {
    daoName?: string;
    payDay: number;
    savePercent: number;
    goalName: string;
    goalTarget: number;
    initialBalance: number;
  }): Promise<AppSnapshot> {
    this.state = {
      ...this.state,
      character: {
        ...this.state.character,
        daoName: payload.daoName?.trim() || this.state.character.daoName,
      },
      currentBalance: payload.initialBalance,
      incomeSources: this.state.incomeSources.map((src, idx) =>
        idx === 0 ? {...src, payDay: payload.payDay} : src,
      ),
      goal: {
        ...this.state.goal,
        name: payload.goalName.trim() || this.state.goal.name,
        targetAmount: Math.max(100_000, payload.goalTarget),
        currentAmount: payload.initialBalance,
        savePercent: payload.savePercent,
      },
    };
    return cloneSnapshot(this.state);
  }

  async exportJsonMock(): Promise<string> {
    return JSON.stringify(this.state, null, 2);
  }

  async importJsonMock(rawJson: string): Promise<AppSnapshot> {
    const parsed = JSON.parse(rawJson) as AppSnapshot;
    if (!parsed || !parsed.character || !parsed.goal) {
      throw new Error('Dữ liệu JSON không đúng cấu trúc Tích Tiểu Thành Tiên.');
    }
    this.state = cloneSnapshot(parsed);
    return cloneSnapshot(this.state);
  }

  async resetDemoData(): Promise<AppSnapshot> {
    this.state = createInitialMockSnapshot();
    return cloneSnapshot(this.state);
  }
}

export const repository: Repository = new MockRepository();
