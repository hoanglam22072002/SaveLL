import type {Session} from '@supabase/supabase-js';
import {formatAuthError} from './authMessages';
import {supabase} from './supabase';

export interface AuthSession {
  userId: string;
  email: string;
}

export interface AuthResult {
  session: AuthSession | null;
  error: string | null;
}

export interface SignUpResult extends AuthResult {
  needsEmailConfirmation: boolean;
}

function toAuthSession(session: Session | null): AuthSession | null {
  if (!session?.user) return null;
  return {
    userId: session.user.id,
    email: session.user.email ?? '',
  };
}

/** Đăng nhập bằng email và mật khẩu qua Supabase Auth. */
export async function signIn(email: string, password: string): Promise<AuthResult> {
  if (!supabase) {
    return {session: null, error: 'Chưa cấu hình kết nối Supabase.'};
  }
  try {
    const {data, error} = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      return {session: null, error: formatAuthError(error)};
    }
    return {session: toAuthSession(data.session), error: null};
  } catch (err) {
    return {session: null, error: formatAuthError(err)};
  }
}

/** Tạo tài khoản mới bằng email và mật khẩu qua Supabase Auth. */
export async function signUp(email: string, password: string): Promise<SignUpResult> {
  if (!supabase) {
    return {
      session: null,
      needsEmailConfirmation: false,
      error: 'Chưa cấu hình kết nối Supabase.',
    };
  }
  try {
    const {data, error} = await supabase.auth.signUp({
      email: email.trim(),
      password,
      // D-43: link xác nhận quay về đúng trang app đang mở (Vercel hoặc máy anh).
      options: {emailRedirectTo: redirectUrl()},
    });
    if (error) {
      return {
        session: null,
        needsEmailConfirmation: false,
        error: formatAuthError(error),
      };
    }
    const nextSession = toAuthSession(data.session);
    return {
      session: nextSession,
      needsEmailConfirmation: nextSession === null,
      error: null,
    };
  } catch (err) {
    return {
      session: null,
      needsEmailConfirmation: false,
      error: formatAuthError(err),
    };
  }
}

function redirectUrl(): string | undefined {
  // Thêm '/' cuối để khớp mẫu 'https://<app>.vercel.app/**' trong Redirect URLs của Supabase (không khớp thì Supabase quay về Site URL là tên miền khác).
  return typeof window !== 'undefined' ? `${window.location.origin}/` : undefined;
}

/** D-43: gửi email đặt lại mật khẩu; bấm link trong email sẽ mở app ở chế độ đặt mật khẩu mới. */
export async function requestPasswordReset(email: string): Promise<{error: string | null}> {
  if (!supabase) return {error: 'Chưa cấu hình kết nối Supabase.'};
  try {
    const {error} = await supabase.auth.resetPasswordForEmail(email.trim(), {redirectTo: redirectUrl()});
    return {error: error ? formatAuthError(error) : null};
  } catch (err) {
    return {error: formatAuthError(err)};
  }
}

/** D-43: gửi lại email xác nhận đăng ký. */
export async function resendSignupEmail(email: string): Promise<{error: string | null}> {
  if (!supabase) return {error: 'Chưa cấu hình kết nối Supabase.'};
  try {
    const {error} = await supabase.auth.resend({type: 'signup', email: email.trim(), options: {emailRedirectTo: redirectUrl()}});
    return {error: error ? formatAuthError(error) : null};
  } catch (err) {
    return {error: formatAuthError(err)};
  }
}

/** D-43: đặt mật khẩu mới (sau khi mở link đặt lại mật khẩu, Supabase đã cấp phiên tạm). */
export async function updatePassword(password: string): Promise<{error: string | null}> {
  if (!supabase) return {error: 'Chưa cấu hình kết nối Supabase.'};
  try {
    const {error} = await supabase.auth.updateUser({password});
    return {error: error ? formatAuthError(error) : null};
  } catch (err) {
    return {error: formatAuthError(err)};
  }
}

/** Đăng xuất khỏi phiên Supabase Auth hiện tại. */
export async function signOut(): Promise<{error: string | null}> {
  if (!supabase) {
    return {error: null};
  }
  try {
    const {error} = await supabase.auth.signOut();
    if (error) {
      return {error: formatAuthError(error)};
    }
    return {error: null};
  } catch (err) {
    return {error: formatAuthError(err)};
  }
}

/** Lấy phiên đăng nhập hiện tại từ Supabase Auth (localStorage mặc định). */
export async function getSession(): Promise<AuthSession | null> {
  if (!supabase) {
    return null;
  }
  try {
    const {data, error} = await supabase.auth.getSession();
    if (error) return null;
    return toAuthSession(data.session);
  } catch {
    return null;
  }
}

/** Lắng nghe thay đổi trạng thái xác thực và trả về hàm hủy đăng ký. */
export function onAuthChange(cb: (session: AuthSession | null, event?: string) => void): () => void {
  if (!supabase) {
    return () => {};
  }
  const {data} = supabase.auth.onAuthStateChange((event, session) => {
    cb(toAuthSession(session), event);
  });
  return () => {
    data.subscription.unsubscribe();
  };
}

/** Đọc đạo hiệu nhân vật của tài khoản đang đăng nhập từ bảng characters qua RLS (INV-08). */
export async function fetchCharacterDaoName(): Promise<{
  daoName: string | null;
  error: string | null;
}> {
  if (!supabase) {
    return {daoName: null, error: null};
  }
  try {
    const {data, error} = await supabase
      .from('characters')
      .select('dao_name')
      .maybeSingle();
    if (error) {
      return {daoName: null, error: 'Không tải được đạo hiệu từ máy chủ.'};
    }
    return {daoName: data?.dao_name ?? null, error: null};
  } catch {
    return {daoName: null, error: 'Không kết nối được máy chủ để tải đạo hiệu.'};
  }
}
