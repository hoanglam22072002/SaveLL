import {describe, expect, it} from 'vitest';
import {balance} from '../config/balance';
import {ACHIEVEMENT_TEXT} from '../config/thanhTuu';
import {createInitialMockSnapshot} from './mockData';
import {buildSnapshot, type DbRows} from './supabaseLogic';
import {ACHIEVEMENTS, achievementRewardNames, achievementViews, claimableCount, historyFromRows, planClaim} from './thanhTuu';

const T0 = Date.parse('2026-12-01T00:00:00Z');
const iso = new Date(T0).toISOString();

function rows(over: Partial<DbRows> = {}): DbRows {
  return {
    character: {
      user_id: 'u1', dao_name: 'Lâm', created_at: iso, root_tier: 'hoang_trung', root_elements: ['Mộc'],
      realm: 'luyen-khi', sub_realm: 0, cultivation: 0, last_collect_at: iso, last_seen_at: iso, streak_days: 0, free_waivers_left: 2,
    },
    finance: {target_percent: 0.2, primary_source_id: 's1'},
    incomeSources: [{id: 's1', name: 'Lương', day_of_month: 10, is_primary: true, active: true}],
    incomeEvents: [],
    balanceRecords: [{id: 'b1', at: iso, amount: 5_000_000, prev_amount: 0, type: 'deposit', reason: 'Số dư ban đầu', penalty: 0}],
    goal: null,
    goalsDone: 0,
    missions: [],
    merit: [],
    medals: [],
    inventory: [],
    ...over,
  } as DbRows;
}

describe('D-25 Thành tựu', () => {
  it('mỗi thành tựu có chữ, số liệu và huân chương không trùng mã', () => {
    for (const a of ACHIEVEMENTS) expect(ACHIEVEMENT_TEXT[a.id]?.title).toBeTruthy();
    const ids = ACHIEVEMENTS.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
    const medals = ACHIEVEMENTS.flatMap((a) => (a.medal ? [a.medal.id] : []));
    expect(new Set(medals).size).toBe(medals.length);
    const total = ACHIEVEMENTS.reduce((s, a) => {
      const r = balance.medal.rarities.find((x) => x.key === a.medal?.rarity);
      return s + (r ? r.buff : 0);
    }, 0);
    expect(total).toBeLessThanOrEqual(balance.medal.buffCap);
  });

  it('đếm nhiệm vụ đã làm (trừ phần bấm bỏ), ngày viên mãn, chuỗi 7, lần cất, lương', () => {
    const merit = [
      {id: '1', at: iso, delta: 5, reason: 'mission', ref_id: '2026-12-01:checkIn'},
      {id: '2', at: iso, delta: 10, reason: 'mission', ref_id: '2026-12-01:abstain'},
      {id: '3', at: iso, delta: -10, reason: 'undo', ref_id: '2026-12-01:abstain'},
      {id: '4', at: iso, delta: 15, reason: 'fullDay', ref_id: '2026-12-01:fullDay'},
      {id: '5', at: iso, delta: 100, reason: 'streak', ref_id: '2026-12-07:streak7'},
      {id: '6', at: iso, delta: -200, reason: 'purchase', ref_id: 'truc-co-dan'},
    ] as DbRows['merit'];
    const h = historyFromRows(
      rows({merit, incomeEvents: [{id: 'e', source_id: 's1', period: '2026-12', at: iso, amount: 1, status: 'received'}]} as Partial<DbRows>),
    );
    expect(h).toEqual({missionsDone: 1, fullDays: 1, streak7: 1, deposits: 1, incomes: 1, goalsDone: 0, purchases: 1});
  });

  it('snapshot thật: dòng ẩn thành tựu không hiện trong túi đồ, đánh dấu đã nhận', () => {
    const inv = [{item_id: 'thanh-tuu-khai-kho-tich-thach', item_type: 'souvenir', obtained_at: iso, equipped: false, meta: {achievementId: 'x'}}];
    const s = buildSnapshot(rows({inventory: inv} as Partial<DbRows>), T0);
    expect(s.inventory).toHaveLength(0);
    const v = achievementViews(s).find((a) => a.def.id === 'khai-kho-tich-thach')!;
    expect(v.claimed).toBe(true);
    expect(planClaim(s, 'khai-kho-tich-thach', () => 0.5)).toMatchObject({ok: false});
  });

  it('chưa đạt thì không nhận được; đạt thì ra kế hoạch thưởng CH + đan + huân chương', () => {
    const s = buildSnapshot(rows(), T0);
    expect(planClaim(s, 'truc-co-ky-thanh', () => 0.5)).toMatchObject({ok: false, error: 'Chưa đạt điều kiện của thành tựu này.'});
    const ok = planClaim(s, 'khai-kho-tich-thach', () => 0.5);
    expect(ok).toMatchObject({ok: true, merit: 50, pills: [], medal: null, meritRef: 'thanh-tuu:khai-kho-tich-thach'});

    const truc = buildSnapshot(rows({character: {...rows().character!, realm: 'ket-dan'}}), T0);
    const p1 = planClaim(truc, 'truc-co-ky-thanh', () => 0);
    expect(p1).toMatchObject({ok: true, merit: 250, pills: [{item_type: 'pill', meta: {pillId: 'ho-mach-dan'}}]});
    const p2 = planClaim(truc, 'kim-dan-so-hien', () => 0);
    expect(p2).toMatchObject({ok: true, medal: {medal_id: 'medal-tt-kim-dan', rarity: 'linh'}});
    expect(truc.medals.find((m) => m.id === 'medal-tt-kim-dan')?.buffPercent).toBe(2);
  });

  it('bản demo: nhận thưởng cộng CH và không nhận lại được', async () => {
    const {MockRepository} = await import('./mockRepository');
    const repo = new MockRepository();
    const before = await repo.getSnapshot();
    const n = claimableCount(before);
    expect(n).toBeGreaterThan(0);
    const first = achievementViews(before).find((v) => v.unlocked && !v.claimed)!;
    const {snapshot, result} = await repo.claimAchievementMock(first.def.id);
    expect(result.merit).toBe(first.def.merit);
    expect(snapshot.character.meritPoints).toBe(before.character.meritPoints + first.def.merit);
    expect(claimableCount(snapshot)).toBe(n - 1);
    await expect(repo.claimAchievementMock(first.def.id)).rejects.toThrow();
    expect(createInitialMockSnapshot().claimedAchievements ?? []).toHaveLength(0);
  });
});

describe('Đan lưu dự phòng (CSDL chưa có loại pill)', () => {
  it('dòng souvenir có meta.pillId vẫn hiện là đan', () => {
    const inv = [{item_id: 'pill-truc-co-dan-abc', item_type: 'souvenir', obtained_at: iso, equipped: false, meta: {pillId: 'truc-co-dan'}}];
    const s = buildSnapshot(rows({inventory: inv} as Partial<DbRows>), T0);
    expect(s.inventory[0]).toMatchObject({itemType: 'pill', meta: {pillId: 'truc-co-dan'}});
  });
});

describe('D-45 thành tựu tặng Nguyên Thần / Pháp bảo (pháp tướng cũ đã gộp vào Nguyên Thần)', () => {
  it('Hóa Thần Vấn Đạo tặng Thái Sơ Đạo Thai + Thanh Long Ngự Thiên; Tích Tiểu Nhất Niên tặng Tụ Bảo Bồn', () => {
    expect(achievementRewardNames('hoa-than-van-dao').nguyenThan).toEqual(['Thái Sơ Đạo Thai', 'Thanh Long Ngự Thiên']);
    expect(achievementRewardNames('tich-tieu-nhat-nien').phapBao).toEqual(['Tụ Bảo Bồn']);
    const inv = ACHIEVEMENTS.filter((a) => a.id !== 'vien-man-dao-qua').map((a) => ({
      item_id: `thanh-tuu-${a.id}`, item_type: 'souvenir', obtained_at: iso, equipped: false, meta: {achievementId: a.id},
    }));
    const all = buildSnapshot(rows({inventory: inv} as Partial<DbRows>), T0);
    expect(planClaim(all, 'vien-man-dao-qua', () => 0)).toMatchObject({ok: true});
  });
  it('dòng pháp tướng cũ (souvenir + meta.phapTuongId) vẫn đọc ra loại phap-tuong để app đổi sang Nguyên Thần', () => {
    const inv = [{item_id: 'pt-kim-o-liet-nhat', item_type: 'souvenir', obtained_at: iso, equipped: true, meta: {phapTuongId: 'pt-kim-o-liet-nhat'}}];
    const s = buildSnapshot(rows({inventory: inv} as Partial<DbRows>), T0);
    expect(s.inventory[0].itemType).toBe('phap-tuong');
  });
});
