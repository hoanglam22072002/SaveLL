import {describe, expect, it} from 'vitest';
import {needsLogin} from './authGate';

describe('needsLogin (US-24)', () => {
  it('trả về false khi không có khóa Supabase (chế độ demo)', () => {
    expect(needsLogin(false, null)).toBe(false);
    expect(needsLogin(false, {userId: 'u1', email: 'a@b.com'})).toBe(false);
  });

  it('trả về true khi có khóa Supabase nhưng chưa đăng nhập', () => {
    expect(needsLogin(true, null)).toBe(true);
  });

  it('trả về false khi có khóa Supabase và đã đăng nhập', () => {
    expect(needsLogin(true, {userId: 'u1', email: 'a@b.com'})).toBe(false);
  });
});
