import {describe, expect, it} from 'vitest';
import {chuoiNgayGui, demoPlayers, fromDbRows, rankPlayers, type BxhPlayer} from './bangXepHang';

const TODAY = '2026-12-22';
const p = (id: string, o: Partial<BxhPlayer>): BxhPlayer => ({
  userId: id,
  daoName: id,
  gender: 'nam',
  realmKey: 'luyen-khi',
  rootKey: 'hoang_trung',
  cultivation: 0,
  depositDays: [],
  ...o,
});

describe('chuoiNgayGui (D-31)', () => {
  it('đếm lùi từ hôm nay', () => {
    expect(chuoiNgayGui(['2026-12-22', '2026-12-21', '2026-12-20', '2026-12-18'], TODAY)).toBe(3);
  });
  it('hôm nay chưa gửi thì vẫn giữ chuỗi tới hôm qua', () => {
    expect(chuoiNgayGui(['2026-12-21', '2026-12-20'], TODAY)).toBe(2);
  });
  it('bỏ quá 1 ngày thì chuỗi về 0', () => {
    expect(chuoiNgayGui(['2026-12-20', '2026-12-19'], TODAY)).toBe(0);
  });
  it('qua ranh giới tháng', () => {
    expect(chuoiNgayGui(['2026-12-01', '2026-11-30', '2026-11-29'], '2026-12-01')).toBe(3);
  });
});

describe('rankPlayers (D-31)', () => {
  const players = [
    p('A', {realmKey: 'ket-dan', cultivation: 150_000, rootKey: 'hoang_cuc', depositDays: ['2026-12-22']}),
    p('B', {realmKey: 'ket-dan', cultivation: 300_000, rootKey: 'dia_ha', depositDays: ['2026-12-10', '2026-12-11']}),
    p('C', {realmKey: 'nguyen-anh', cultivation: 400_000, rootKey: 'dia_ha', depositDays: ['2026-12-22', '2026-12-21', '2026-12-20']}),
    p('D', {realmKey: 'luyen-khi', cultivation: 10, rootKey: 'than_ha', depositDays: ['2026-12-21', '2026-12-20', '2026-12-19']}),
  ];

  it('Phong Thần Bảng: cảnh giới trước, tu vi sau', () => {
    const r = rankPlayers('phong-than', players, 'A', TODAY);
    expect(r.rows.map((x) => x.daoName)).toEqual(['C', 'B', 'A', 'D']);
    expect(r.me?.rank).toBe(3);
  });

  it('Thiên Tài Bảng: Phẩm Cấp, Phẩm Chất, rồi tu vi', () => {
    const r = rankPlayers('thien-tai', players, null, TODAY);
    expect(r.rows.map((x) => x.daoName)).toEqual(['D', 'C', 'B', 'A']);
    expect(r.me).toBeNull();
  });

  it('Đạo Tâm Bảng: chuỗi ngày gửi, hòa thì số ngày gửi; không xét tiền', () => {
    const r = rankPlayers('dao-tam', players, 'B', TODAY);
    expect(r.rows.map((x) => x.daoName)).toEqual(['C', 'D', 'A', 'B']);
    expect(r.rows[0].chuoiNgayGui).toBe(3);
    expect(r.rows[3].chuoiNgayGui).toBe(0);
    expect(r.rows[3].soNgayGui).toBe(2);
  });

  it('chỉ trả top limit nhưng vẫn có hạng của mình', () => {
    const r = rankPlayers('phong-than', players, 'D', TODAY, 2);
    expect(r.rows).toHaveLength(2);
    expect(r.me?.rank).toBe(4);
    expect(r.total).toBe(4);
  });

  it('dòng kết quả không có số tiền hay số tu vi', () => {
    const r = rankPlayers('phong-than', players, 'A', TODAY);
    for (const row of r.rows) {
      expect(Object.keys(row).sort()).toEqual(['chuoiNgayGui', 'daoName', 'gender', 'isMe', 'rank', 'realmKey', 'rootKey', 'soNgayGui']);
    }
  });

  it('dữ liệu demo xếp được cả 3 bảng', () => {
    for (const k of ['phong-than', 'thien-tai', 'dao-tam'] as const) {
      const r = rankPlayers(k, demoPlayers(TODAY), null, TODAY);
      expect(r.rows).toHaveLength(12);
    }
  });
});

describe('fromDbRows (D-31)', () => {
  it('đổi dòng SQL, tách top và hạng của mình ngoài top', () => {
    const rows = [
      {rank: '1', dao_name: 'X', gender: 'nu', realm: 'truc-co', root_tier: 'dia_cuc', chuoi_ngay_gui: 5, so_ngay_gui: '9', is_me: false, total: '60'},
      {rank: 57, dao_name: 'Tôi', gender: 'nam', realm: 'luyen-khi', root_tier: 'hoang_ha', chuoi_ngay_gui: 0, so_ngay_gui: 1, is_me: true, total: 60},
    ];
    const r = fromDbRows('dao-tam', rows, false);
    expect(r.rows.map((x) => x.daoName)).toEqual(['X']);
    expect(r.me?.rank).toBe(57);
    expect(r.total).toBe(60);
    expect(r.rows[0].gender).toBe('nu');
  });
  it('bảng rỗng', () => {
    expect(fromDbRows('phong-than', [], true)).toMatchObject({rows: [], me: null, hidden: true, total: 0});
  });
});
