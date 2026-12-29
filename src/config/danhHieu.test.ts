import {describe, expect, it} from 'vitest';
import {balance} from './balance';
import {TITLE_RARITIES, titleRarity, titleText} from './danhHieu';
import {buildSnapshot, type DbRows} from '../data/supabaseLogic';
import {achievementViews} from '../data/thanhTuu';

describe('D-36 Danh hiệu', () => {
  it('mọi thành tựu có danh hiệu và độ hiếm; ngưỡng CH tăng dần', () => {
    for (const a of balance.achievements) {
      expect(titleText(a.id)?.title).toBeTruthy();
      expect(TITLE_RARITIES.map((r) => r.key)).toContain(titleRarity(a.id));
    }
    const caps = TITLE_RARITIES.map((r) => r.maxMerit);
    expect([...caps].sort((x, y) => x - y)).toEqual(caps);
  });

  it('thành tựu khó hơn cho danh hiệu hiếm hơn', () => {
    expect(titleRarity('so-nhap-dao-mon')).toBe('pham');
    expect(titleRarity('nhat-nien-tu-hanh')).toBe('dia');
    expect(titleRarity('vien-man-dao-qua')).toBe('than');
    expect(titleRarity('dh-chuoi-1000')).toBe('than');
    const keys = TITLE_RARITIES.map((r) => r.key);
    for (const r of keys) expect(balance.achievements.some((a) => titleRarity(a.id) === r)).toBe(true);
  });

  it('bản demo: chỉ chọn được danh hiệu đã khai phá, bỏ được', async () => {
    const {MockRepository} = await import('../data/mockRepository');
    const repo = new MockRepository();
    const s0 = await repo.getSnapshot();
    const ready = achievementViews(s0).find((v) => v.unlocked && !v.claimed)!;
    await expect(repo.setTitleMock(ready.def.id)).rejects.toThrow();
    await repo.claimAchievementMock(ready.def.id);
    const s1 = await repo.setTitleMock(ready.def.id);
    expect(s1.equippedTitleId).toBe(ready.def.id);
    const s2 = await repo.setTitleMock(null);
    expect(s2.equippedTitleId).toBeNull();
  });

  it('bản thật: danh hiệu đang dùng là dòng ẩn thanh-tuu-<id> có equipped', () => {
    const iso = '2026-12-01T00:00:00.000Z';
    const rows = {
      character: {
        user_id: 'u1', dao_name: 'Lâm', created_at: iso, root_tier: 'hoang_trung', root_elements: ['Mộc'],
        realm: 'luyen-khi', sub_realm: 0, cultivation: 0, last_collect_at: iso, last_seen_at: iso, streak_days: 0, free_waivers_left: 2,
      },
      finance: {target_percent: 0.2, primary_source_id: 's1'},
      incomeSources: [{id: 's1', name: 'Lương', day_of_month: 10, is_primary: true, active: true}],
      incomeEvents: [],
      balanceRecords: [{id: 'b1', at: iso, amount: 5_000_000, prev_amount: 0, type: 'deposit', reason: 'Số dư ban đầu', penalty: 0}],
      goal: null, goalsDone: 0, missions: [], merit: [], medals: [],
      inventory: [
        {item_id: 'thanh-tuu-so-nhap-dao-mon', item_type: 'souvenir', obtained_at: iso, equipped: false, meta: {achievementId: 'so-nhap-dao-mon'}},
        {item_id: 'thanh-tuu-khai-kho-tich-thach', item_type: 'souvenir', obtained_at: iso, equipped: true, meta: {achievementId: 'khai-kho-tich-thach'}},
      ],
    } as unknown as DbRows;
    const s = buildSnapshot(rows, Date.parse(iso));
    expect(s.equippedTitleId).toBe('khai-kho-tich-thach');
    expect(s.character.equippedSouvenirIds).toHaveLength(0);
  });
});
