import {describe, expect, it} from 'vitest';
import {
  buildSnapshot,
  emptySnapshot,
  planBalanceUpdate,
  planBuy,
  planCollect,
  planEquip,
  planNewCharacter,
  planToggleMission,
  vnDate,
  type DbRows,
} from './supabaseLogic';

const T0 = Date.parse('2026-12-01T00:00:00Z');
const H = 3_600_000;

function rows(over: Partial<DbRows> = {}, charOver: Partial<NonNullable<DbRows['character']>> = {}): DbRows {
  return {
    character: {
      user_id: 'u1',
      dao_name: 'Lâm',
      created_at: new Date(T0).toISOString(),
      root_tier: 'hoang_trung',
      root_elements: ['Mộc'],
      realm: 'luyen-khi',
      sub_realm: 0,
      cultivation: 0,
      last_collect_at: new Date(T0).toISOString(),
      last_seen_at: new Date(T0).toISOString(),
      streak_days: 0,
      free_waivers_left: 2,
      ...charOver,
    },
    finance: {target_percent: 0.2, primary_source_id: 's1'},
    incomeSources: [{id: 's1', name: 'Lương', day_of_month: 10, is_primary: true, active: true}],
    incomeEvents: [],
    balanceRecords: [
      {id: 'b1', at: new Date(T0).toISOString(), amount: 5_000_000, prev_amount: 0, type: 'deposit', reason: 'Số dư ban đầu', penalty: 0},
    ],
    goal: {id: 'g1', name: 'Quỹ dự phòng', amount: 15_000_000, status: 'active'},
    goalsDone: 0,
    missions: [],
    merit: [],
    medals: [],
    inventory: [],
    ...over,
  };
}

describe('US-42 snapshot từ dòng bảng', () => {
  it('chưa có nhân vật → needsSetup', () => {
    expect(buildSnapshot(rows({character: null}), T0).needsSetup).toBe(true);
    expect(emptySnapshot(T0).character.daoName).toBe('Chưa tạo nhân vật');
  });

  it('đọc đúng số dư, tư chất, tu vi treo', () => {
    const s = buildSnapshot(rows(), T0 + 2 * H);
    expect(s.needsSetup).toBe(false);
    expect(s.currentBalance).toBe(5_000_000);
    expect(s.character.spiritRootName).toBe('Hoàng Cấp Trung Phẩm');
    // R = 10 × √50 × 1 ≈ 70,71/giờ → 2 giờ ≈ 141
    expect(s.idleArray.pendingCultivationXp).toBe(141);
    expect(s.missions).toHaveLength(3); // D-48: còn 3 nhiệm vụ ngày
  });

  it('ảnh đại diện lưu trong túi đồ (chưa có cột avatar_url) được đọc ra và ẩn khỏi túi', () => {
    const s = buildSnapshot(
      rows({inventory: [{item_id: 'ho-so-anh-dai-dien', item_type: 'souvenir', obtained_at: '', equipped: false, meta: {avatarUrl: 'data:x'} as never}]}),
      T0,
    );
    expect(s.character.avatarUrl).toBe('data:x');
    expect(s.inventory).toHaveLength(0);
  });

  it('khóa linh căn cũ (vd "tam") rơi về Hoàng Trung, không vỡ', () => {
    expect(buildSnapshot(rows({}, {root_tier: 'tam'}), T0).character.spiritRootKey).toBe('hoang_trung');
  });
});

describe('US-42 kế hoạch ghi', () => {
  it('Khai Linh lần đầu: tư chất + số dư ban đầu', () => {
    const seq = [0.5, 0.1, 0.0];
    const p = planNewCharacter(
      {daoName: 'Lâm', payDay: 10, savePercent: 0.2, goalName: 'Quỹ', goalTarget: 10_000_000, initialBalance: 3_000_000},
      T0,
      () => seq.shift()!,
    );
    expect(p.character.root_tier).toBe('hoang_ha');
    expect(p.character.root_elements).toEqual(['Kim']);
    expect(p.balanceRecord?.amount).toBe(3_000_000);
  });

  it('thu linh khí: cộng tu vi, dời mốc; đồng hồ lùi thì không cộng', () => {
    const c = planCollect(rows(), T0 + H);
    expect(c.event?.delta).toBeCloseTo(70.71, 1);
    expect(c.patch?.last_collect_at).toBe(new Date(T0 + H).toISOString());
    const back = planCollect(rows({}, {last_seen_at: new Date(T0 + 5 * H).toISOString()}), T0 + H);
    expect(back.clockRewound).toBe(true);
    expect(back.event).toBeNull();
  });

  it('số dư tăng → deposit; giảm nhỏ → adjust không phạt; giảm lớn → withdraw có phạt', () => {
    const base = rows({}, {cultivation: 10_000});
    expect(planBalanceUpdate(base, 6_000_000, T0).record.type).toBe('deposit');
    const small = planBalanceUpdate(base, 4_960_000, T0);
    expect(small.record.type).toBe('adjust');
    expect(small.penaltyEvent).toBeNull();
    const big = planBalanceUpdate(base, 2_500_000, T0);
    expect(big.record.type).toBe('withdraw');
    // P = floor(0,5 × 0,30 × 10.000) = 1.500
    expect(big.penaltyEvent?.delta).toBe(-1500);
    expect(big.patch.cultivation).toBe(8500);
  });

  it('nhiệm vụ: bấm xong cộng CH, bấm lại trừ CH', () => {
    const now = T0 + 3 * H;
    const first = planToggleMission(rows(), 'checkIn', now);
    expect(first.merit.delta).toBeGreaterThan(0);
    const again = planToggleMission(
      rows({missions: [{date: vnDate(now), mission_key: 'checkIn', status: 'done'}]}),
      'checkIn',
      now,
    );
    expect(again.merit.reason).toBe('undo');
    expect(again.mission.status).toBe('open');
  });

  it('mua thiếu CH bị chặn; đủ CH thì trừ đúng giá', () => {
    expect(planBuy(rows(), 'khung-truc-lam').ok).toBe(false);
    const p = planBuy(rows({merit: [{id: 'm', at: '', delta: 350, reason: 'mission', ref_id: null}]}), 'khung-truc-lam');
    expect(p.ok && p.cost).toBe(300);
  });

  it('trang bị khung thứ hai gỡ khung cũ', () => {
    const r = rows({
      inventory: [
        {item_id: 'khung-truc-lam', item_type: 'frame', obtained_at: '', equipped: true},
        {item_id: 'khung-may-chieu', item_type: 'frame', obtained_at: '', equipped: false},
      ],
    });
    expect(planEquip(r, 'khung-may-chieu')).toEqual({unequip: ['khung-truc-lam'], itemId: 'khung-may-chieu', equipped: true});
    expect(buildSnapshot(r, T0).character.equippedFrameId).toBe('khung-truc-lam');
  });
});
