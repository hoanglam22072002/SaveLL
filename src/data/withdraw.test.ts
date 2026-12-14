import {describe, expect, it} from 'vitest';
import {planWithdraw, type DbRows} from './supabaseLogic';

const T0 = Date.parse('2026-12-01T00:00:00Z');
const iso = new Date(T0).toISOString();
function rows(over: Partial<NonNullable<DbRows['character']>> = {}, goalAmount = 15_000_000): DbRows {
  return {
    character: {
      user_id: 'u1', dao_name: 'Lâm', created_at: iso, root_tier: 'hoang_trung', root_elements: ['Mộc'],
      realm: 'truc-co', sub_realm: 0, cultivation: 60_000, last_collect_at: iso, last_seen_at: iso, streak_days: 0, free_waivers_left: 2,
      ...over,
    },
    finance: {target_percent: 0.2, primary_source_id: 's1'},
    incomeSources: [],
    incomeEvents: [],
    balanceRecords: [{id: 'b1', at: iso, amount: 10_000_000, prev_amount: 0, type: 'deposit', reason: null, penalty: 0}],
    goal: {id: 'g1', name: 'Quỹ', amount: goalAmount, status: 'active'},
    goalsDone: 0, missions: [], merit: [], medals: [], inventory: [],
  } as DbRows;
}

describe('US-07 rút linh thạch', () => {
  it('rút thường bị phạt tu vi, không rớt cảnh giới', () => {
    const p = planWithdraw(rows(), 5_000_000, 'unplanned', false, T0);
    expect(p.ok).toBe(true);
    if (!p.ok) return;
    expect(p.result.penalty).toBeGreaterThan(0);
    expect(p.patch.cultivation).toBeGreaterThanOrEqual(20_000);
    expect(p.record).toMatchObject({type: 'withdraw', amount: 5_000_000, reason: 'Tiêu không kế hoạch'});
  });
  it('dùng lượt miễn phạt: không phạt, trừ 1 lượt; hết lượt thì báo lỗi', () => {
    const p = planWithdraw(rows(), 5_000_000, 'family', true, T0);
    expect(p).toMatchObject({ok: true, result: {penalty: 0, waived: true}, patch: {free_waivers_left: 1}});
    expect(planWithdraw(rows({free_waivers_left: 0}), 5_000_000, 'family', true, T0)).toMatchObject({ok: false});
  });
  it('Rút viên mãn khi quỹ đạt mục tiêu: không phạt (INV-05)', () => {
    const p = planWithdraw(rows({}, 8_000_000), 8_000_000, 'goal', false, T0);
    expect(p).toMatchObject({ok: true, result: {penalty: 0, fulfilled: true}});
  });
  it('điều chỉnh nhỏ không phạt; rút quá số dư bị chặn', () => {
    expect(planWithdraw(rows(), 30_000, 'other', false, T0)).toMatchObject({ok: true, result: {penalty: 0, minor: true}});
    expect(planWithdraw(rows(), 20_000_000, 'other', false, T0)).toMatchObject({ok: false});
  });
});
