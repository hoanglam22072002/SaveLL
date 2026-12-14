import {readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {PGlite} from '@electric-sql/pglite';
import {describe, expect, it} from 'vitest';

// US-29: chạy toàn bộ migration trên Postgres thật (PGlite, trong bộ nhớ),
// rồi chạy kịch bản kiểm tra RLS dùng chung với Supabase thật (rls_check.sql).
const root = join(__dirname, '..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const migrations = readdirSync(join(root, 'migrations'))
  .filter((f) => f.endsWith('.sql'))
  .sort()
  .map((f) => read(join('migrations', f)));
const authStub = read('tests/supabase-auth-stub.sql');
const rlsCheck = read('tests/rls_check.sql');

async function freshDatabase() {
  const db = new PGlite();
  await db.exec(authStub);
  for (const sql of migrations) {
    await db.exec(sql);
  }
  return db;
}

describe('Supabase schema (US-29, INV-08)', () => {
  it('chạy migration trên dự án trống ra đủ 16 bảng (15 + app_admins D-26), bảng nào cũng bật RLS', async () => {
    const db = await freshDatabase();
    const {rows} = await db.query<{tablename: string; rowsecurity: boolean}>(
      "select tablename, rowsecurity from pg_tables where schemaname = 'public' order by tablename",
    );
    expect(rows).toHaveLength(16);
    expect(rows.filter((r) => !r.rowsecurity)).toEqual([]);
    await db.close();
  });

  it('A và B không đọc/sửa/ghi được dữ liệu của nhau; nhật ký chỉ thêm; CH không âm; anon không thấy gì', async () => {
    const db = await freshDatabase();
    const results = await db.exec(rlsCheck);
    expect(results.at(-1)?.rows[0]).toEqual({ket_qua: 'US-29: RLS đạt'});
    await db.close();
  });

  it('kịch bản kiểm tra bắt được lỗi khi một bảng quên bật RLS', async () => {
    const db = await freshDatabase();
    await db.exec('alter table public.characters disable row level security');
    await expect(db.exec(rlsCheck)).rejects.toThrow(/RLS LỖI/);
    await db.close();
  });
});
