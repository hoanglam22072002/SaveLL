interface AuthErrorLike {
  code?: string;
  message?: string;
  status?: number;
  name?: string;
}

function extractErrorInfo(error: unknown): AuthErrorLike {
  if (!error) return {};
  if (typeof error === 'string') return {message: error};
  if (typeof error === 'object') {
    const obj = error as Record<string, unknown>;
    return {
      code: typeof obj.code === 'string' ? obj.code : undefined,
      message: typeof obj.message === 'string' ? obj.message : undefined,
      status: typeof obj.status === 'number' ? obj.status : undefined,
      name: typeof obj.name === 'string' ? obj.name : undefined,
    };
  }
  return {};
}

/** Đổi lỗi từ Supabase Auth sang thông báo tiếng Việt dễ hiểu cho người dùng. */
export function formatAuthError(error: unknown): string {
  const {code, message = '', status, name} = extractErrorInfo(error);
  const normalizedCode = code?.toLowerCase();
  const lowerMsg = message.toLowerCase();

  if (
    normalizedCode === 'invalid_credentials' ||
    lowerMsg.includes('invalid login credentials') ||
    lowerMsg.includes('invalid credentials')
  ) {
    return 'Email hoặc mật khẩu chưa đúng. Vui lòng kiểm tra lại.';
  }

  if (normalizedCode === 'email_not_confirmed' || lowerMsg.includes('email not confirmed')) {
    return 'Email chưa được xác nhận. Hãy mở hộp thư và bấm liên kết xác nhận trước khi đăng nhập.';
  }

  if (
    normalizedCode === 'signup_disabled' ||
    normalizedCode === 'email_provider_disabled' ||
    lowerMsg.includes('signups not allowed') ||
    lowerMsg.includes('signup is disabled') ||
    lowerMsg.includes('signup disabled')
  ) {
    return 'Hệ thống đang tạm khóa đăng ký tài khoản mới.';
  }

  if (
    normalizedCode === 'user_already_exists' ||
    normalizedCode === 'email_exists' ||
    lowerMsg.includes('already registered') ||
    lowerMsg.includes('already exists')
  ) {
    return 'Email này đã có tài khoản. Hãy chuyển sang Đăng nhập.';
  }

  if (
    normalizedCode === 'weak_password' ||
    lowerMsg.includes('password should be at least') ||
    lowerMsg.includes('weak password')
  ) {
    return 'Mật khẩu cần ít nhất 6 ký tự.';
  }

  if (
    normalizedCode === 'email_address_invalid' ||
    lowerMsg.includes('unable to validate email') ||
    lowerMsg.includes('invalid email')
  ) {
    return 'Địa chỉ email chưa đúng định dạng.';
  }

  if (
    normalizedCode === 'over_request_rate_limit' ||
    normalizedCode === 'over_email_send_rate_limit' ||
    status === 429 ||
    lowerMsg.includes('rate limit') ||
    lowerMsg.includes('too many requests')
  ) {
    return 'Bạn thao tác quá nhanh, vui lòng đợi một lát rồi thử lại.';
  }

  if (
    name === 'AuthRetryableFetchError' ||
    status === 0 ||
    lowerMsg.includes('failed to fetch') ||
    lowerMsg.includes('networkerror') ||
    lowerMsg.includes('network request failed') ||
    lowerMsg.includes('fetch failed') ||
    lowerMsg.includes('load failed') ||
    lowerMsg.includes('network')
  ) {
    return 'Không kết nối được máy chủ. Vui lòng kiểm tra mạng và thử lại.';
  }

  return 'Không thể xác thực lúc này. Vui lòng thử lại sau.';
}
