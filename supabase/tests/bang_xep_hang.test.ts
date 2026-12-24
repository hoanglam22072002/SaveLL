import {readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {PGlite} from '@electric-sql/pglite';
import {describe, expect, it} from 'vitest';

// D-31: chạy hàm SQL bang_xep_hang trên Postgres thật (PGlite) — đúng luật xếp hạng, đúng quyền, không lộ số tiền.
const root = join(__dirname, '..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const migrations = readdirSync(join(root, 'migrations'))
  .filter((f) => f.endsWith('.sql'))
  .sort()
  .map((f) => read(join('migrations', f)));

const A = 'aaaaaaaa-0000-4000-8000-00000000000a';
const B = 'bbbbbbbb-0000-4000-8000-00000000000b';
const C = 'cccccccc-0000-4000-8000-00000000000c';
const H = 'dddddddd-0000-4000-8000-00000000000d';

async function seeded() {
  const db = new PGlite();
  await db.exec(read('tests/supabase-auth-stub.sql'));
  for (const sql of migrations) await db.exec(sql);
  await db.exec(`
    insert into auth.users (id) values ('${A}'), ('${B}'), ('${C}'), ('${H}');
    insert into public.characters (user_id, dao_name, root_tier, root_elements, realm, cultivation, show_on_leaderboard) values
      ('${A}', 'Đạo hữu A', 'hoang_cuc', array['Mộc'], 'ket-dan', 150000, true),
      ('${B}', 'Đạo hữu B', 'dia_ha', array['Kim'], 'ket-dan', 300000, true),
      ('${C}', 'Đạo hữu C', 'than_ha', array['Hỏa'], 'luyen-khi', 10, true),
      ('${H}', 'Người ẩn', 'than_cuc', array['Thủy'], 'do-kiep', 99999999, false);
    -- A gửi 3 ngày liên tục tới hôm nay; B gửi 5 ngày nhưng đã đứt; C gửi hôm qua và hôm kia.
    insert into public.balance_records (user_id, amount, prev_amount, type, at)
    select '${A}', 1000 * g, 0, 'deposit', now() - make_interval(days => g) from generate_series(0, 2) g;
    insert into public.balance_records (user_id, amount, prev_amount, type, at)
    select '${B}', 90000000, 0, 'deposit', now() - make_interval(days => 10 + g) from generate_series(0, 4) g;
    insert into public.balance_records (user_id, amount, prev_amount, type, at)
    select '${C}', 500, 0, 'deposit', now() - make_interval(days => g) from generate_series(1, 2) g;
    insert into public.balance_records (user_id, amount, prev_amount, type, at) values ('${A}', 0, 3000, 'withdraw', now());
  `);
  return db;
}

async function asUser(db: PGlite, uid: string, kind: string) {
  await db.exec(`set role authenticated; set request.jwt.claim.sub = '${uid}';`);
  const r = await db.query<Record<string, unknown>>(`select * from public.bang_xep_hang('${kind}', 50)`);
  await db.exec('reset role;');
  return r.rows;
}

describe('Hàm bang_xep_hang (D-31)', () => {
  it('Phong Thần Bảng: cảnh giới rồi tu vi; người ẩn không có mặt; đánh dấu đúng "mình"', async () => {
    const db = await seeded();
    const rows = await asUser(db, A, 'phong-than');
    expect(rows.map((r) => r.dao_name)).toEqual(['Đạo hữu B', 'Đạo hữu A', 'Đạo hữu C']);
    expect(rows.map((r) => r.is_me)).toEqual([false, true, false]);
    expect(Number(rows[0].total)).toBe(3);
    await db.close();
  });

  it('Thiên Tài Bảng: Phẩm Cấp rồi Phẩm Chất', async () => {
    const db = await seeded();
    const rows = await asUser(db, B, 'thien-tai');
    expect(rows.map((r) => r.dao_name)).toEqual(['Đạo hữu C', 'Đạo hữu B', 'Đạo hữu A']);
    await db.close();
  });

  it('Đạo Tâm Bảng: chuỗi ngày gửi hiện tại, không xét số tiền', async () => {
    const db = await seeded();
    const rows = await asUser(db, C, 'dao-tam');
    expect(rows.map((r) => [r.dao_name, r.chuoi_ngay_gui, r.so_ngay_gui])).toEqual([
      ['Đạo hữu A', 3, 3],
      ['Đạo hữu C', 2, 2],
      ['Đạo hữu B', 0, 5],
    ]);
    await db.close();
  });

  it('D-42: Tích Tiểu mỗi ngày không tính vào Đạo Tâm Bảng', async () => {
    const db = await seeded();
    // C Tích Tiểu thêm hôm nay và 3 ngày trước nữa: không được nối thành chuỗi 3 hay tăng số ngày gửi.
    await db.exec(`
      insert into public.balance_records (user_id, amount, prev_amount, type, reason, at)
      select '${C}', 6000, 1000, 'deposit', 'tich-tieu', now() - make_interval(days => g) from generate_series(0, 0) g;
      insert into public.balance_records (user_id, amount, prev_amount, type, reason, at)
      values ('${C}', 6000, 1000, 'deposit', 'tich-tieu', now() - make_interval(days => 3));
    `);
    const rows = await asUser(db, C, 'dao-tam');
    expect(rows.find((r) => r.dao_name === 'Đạo hữu C')).toMatchObject({chuoi_ngay_gui: 2, so_ngay_gui: 2});
    await db.close();
  });

  it('không trả cột tiền, tu vi hay ảnh; loại bảng sai thì rỗng', async () => {
    const db = await seeded();
    const rows = await asUser(db, A, 'phong-than');
    expect(Object.keys(rows[0]).sort()).toEqual(
      ['chuoi_ngay_gui', 'dao_name', 'gender', 'is_me', 'rank', 'realm', 'root_tier', 'so_ngay_gui', 'total'].sort(),
    );
    expect(await asUser(db, A, 'gi-do')).toEqual([]);
    await db.close();
  });

  it('người chưa đăng nhập (anon) không gọi được', async () => {
    const db = await seeded();
    await db.exec('set role anon;');
    await expect(db.query(`select * from public.bang_xep_hang('phong-than', 50)`)).rejects.toThrow(/permission denied/);
    await db.close();
  });
});
