import {describe, expect, it} from 'vitest';
import {formatDateVn, formatPercent, formatVnd} from './format';

describe('formatVnd (NFR-08)', () => {
  it('tách hàng nghìn bằng dấu chấm và thêm "đ"', () => {
    expect(formatVnd(1234567)).toBe('1.234.567đ');
  });

  it('làm tròn số lẻ và coi giá trị không hợp lệ là 0đ', () => {
    expect(formatVnd(1999.6)).toBe('2.000đ');
    expect(formatVnd(Number.NaN)).toBe('0đ');
  });
});

describe('formatDateVn (BR-14, giờ Asia/Ho_Chi_Minh)', () => {
  it('đổi sang ngày theo giờ Việt Nam, dạng dd/mm/yyyy', () => {
    // 20:00 UTC ngày 13/12 là 03:00 sáng 14/12 ở Việt Nam.
    expect(formatDateVn('2026-12-13T20:00:00Z')).toBe('14/12/2026');
  });
});

describe('formatPercent', () => {
  it('đổi tỷ lệ 0.2 thành 20%', () => {
    expect(formatPercent(0.2)).toBe('20%');
  });
});
