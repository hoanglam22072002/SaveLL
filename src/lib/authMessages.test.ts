import {describe, expect, it} from 'vitest';
import {formatAuthError} from './authMessages';

describe('formatAuthError (US-24)', () => {
  it('chuyển lỗi sai mật khẩu sang tiếng Việt', () => {
    expect(formatAuthError({code: 'invalid_credentials', message: 'Invalid login credentials'})).toBe(
      'Email hoặc mật khẩu chưa đúng. Vui lòng kiểm tra lại.',
    );
    expect(formatAuthError({message: 'Invalid login credentials'})).toBe(
      'Email hoặc mật khẩu chưa đúng. Vui lòng kiểm tra lại.',
    );
  });

  it('chuyển lỗi email chưa xác nhận sang tiếng Việt', () => {
    expect(formatAuthError({code: 'email_not_confirmed', message: 'Email not confirmed'})).toBe(
      'Email chưa được xác nhận. Hãy mở hộp thư và bấm liên kết xác nhận trước khi đăng nhập.',
    );
    expect(formatAuthError({message: 'Email not confirmed'})).toBe(
      'Email chưa được xác nhận. Hãy mở hộp thư và bấm liên kết xác nhận trước khi đăng nhập.',
    );
  });

  it('chuyển lỗi đăng ký đang tắt sang tiếng Việt', () => {
    expect(
      formatAuthError({code: 'signup_disabled', message: 'Signups not allowed for this instance'}),
    ).toBe('Hệ thống đang tạm khóa đăng ký tài khoản mới.');
    expect(formatAuthError({message: 'Signups not allowed for this instance'})).toBe(
      'Hệ thống đang tạm khóa đăng ký tài khoản mới.',
    );
  });

  it('chuyển lỗi mất mạng sang tiếng Việt', () => {
    expect(formatAuthError({name: 'AuthRetryableFetchError', message: 'Failed to fetch', status: 0})).toBe(
      'Không kết nối được máy chủ. Vui lòng kiểm tra mạng và thử lại.',
    );
    expect(formatAuthError(new TypeError('Failed to fetch'))).toBe(
      'Không kết nối được máy chủ. Vui lòng kiểm tra mạng và thử lại.',
    );
  });

  it('chuyển lỗi email đã tồn tại, mật khẩu yếu và giới hạn tần suất', () => {
    expect(formatAuthError({code: 'user_already_exists', message: 'User already registered'})).toBe(
      'Email này đã có tài khoản. Hãy chuyển sang Đăng nhập.',
    );
    expect(formatAuthError({code: 'weak_password', message: 'Password should be at least 6 characters'})).toBe(
      'Mật khẩu cần ít nhất 6 ký tự.',
    );
    expect(formatAuthError({code: 'over_request_rate_limit', status: 429})).toBe(
      'Bạn thao tác quá nhanh, vui lòng đợi một lát rồi thử lại.',
    );
  });

  it('trả về thông báo chung cho lỗi khác hoặc dữ liệu rỗng', () => {
    expect(formatAuthError({code: 'unexpected_failure', message: 'Something strange'})).toBe(
      'Không thể xác thực lúc này. Vui lòng thử lại sau.',
    );
    expect(formatAuthError(null)).toBe('Không thể xác thực lúc này. Vui lòng thử lại sau.');
  });
});
