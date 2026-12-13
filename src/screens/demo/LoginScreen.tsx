import {ArrowLeft} from 'lucide-react';
import {useState, type FormEvent} from 'react';
import {repository} from '../../data/mockRepository';
import {supabase} from '../../lib/supabase';
import {useAppStore} from '../../store/useAppStore';

interface LoginScreenProps {
  mode?: 'gate' | 'demo';
}

type AuthFormMode = 'signin' | 'signup';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginScreen({mode = 'demo'}: LoginScreenProps) {
  const openDemoScreen = useAppStore((s) => s.openDemoScreen);
  const showToast = useAppStore((s) => s.showToast);
  const signInWithEmail = useAppStore((s) => s.signInWithEmail);
  const signUpWithEmail = useAppStore((s) => s.signUpWithEmail);

  const hasSupabase = supabase !== null;
  const isGate = mode === 'gate';
  const isDemoMode = repository.kind === 'mock';

  const [authMode, setAuthMode] = useState<AuthFormMode>('signin');
  const [email, setEmail] = useState(() => (hasSupabase ? '' : 'lam.dao.huu@example.com'));
  const [password, setPassword] = useState(() => (hasSupabase ? '' : 'demo1234'));
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const switchAuthMode = (nextMode: AuthFormMode) => {
    if (submitting) return;
    setAuthMode(nextMode);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const trimmedEmail = email.trim();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!trimmedEmail) {
      setErrorMsg('Vui lòng nhập địa chỉ email.');
      return;
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setErrorMsg('Địa chỉ email chưa đúng định dạng.');
      return;
    }
    if (!password) {
      setErrorMsg('Vui lòng nhập mật khẩu.');
      return;
    }
    if (authMode === 'signup' && password.length < 6) {
      setErrorMsg('Mật khẩu cần ít nhất 6 ký tự.');
      return;
    }

    if (!hasSupabase) {
      if (authMode === 'signup') {
        setSuccessMsg('Chế độ demo: chưa có khóa Supabase để tạo tài khoản thật.');
        return;
      }
      showToast('Chế độ demo: chưa có khóa Supabase nên vào thẳng dữ liệu mẫu');
      openDemoScreen(null);
      return;
    }

    setSubmitting(true);
    try {
      if (authMode === 'signin') {
        const {error} = await signInWithEmail(trimmedEmail, password);
        if (error) {
          setErrorMsg(error);
        }
        return;
      }

      const {needsEmailConfirmation, error} = await signUpWithEmail(trimmedEmail, password);
      if (error) {
        setErrorMsg(error);
        return;
      }
      if (needsEmailConfirmation) {
        setSuccessMsg('Đã gửi email xác nhận, mở email rồi quay lại đăng nhập');
        setAuthMode('signin');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const containerClass = isGate
    ? 'mx-auto flex min-h-dvh w-full max-w-[480px] flex-col border-x border-[#F3EEE3]/8 bg-[#14161F] px-4 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))]'
    : 'fixed inset-0 z-50 mx-auto flex w-full max-w-[480px] flex-col overflow-y-auto bg-[#14161F] px-4 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))]';

  const isSignUp = authMode === 'signup';

  return (
    <div className={containerClass}>
      <header className="flex h-12 shrink-0 items-center justify-between">
        {!isGate ? (
          <button
            type="button"
            onClick={() => openDemoScreen(null)}
            className="flex min-h-[44px] items-center gap-1.5 px-1 text-sm text-[#F3EEE3]/80 hover:text-[#F3EEE3]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Quay lại</span>
          </button>
        ) : (
          <span className="text-xs font-medium text-[#3FA38A]">Tích Tiểu Thành Tiên</span>
        )}

        {!isGate && isDemoMode && (
          <span className="text-xs font-medium text-[#3FA38A]">Chế độ demo</span>
        )}
      </header>

      <div className="mt-4 flex flex-1 flex-col">
        <div>
          {!isGate && (
            <p className="text-xs font-medium text-[#3FA38A]">Tích Tiểu Thành Tiên</p>
          )}
          <h1 className="font-display mt-1 text-2xl font-bold text-[#F3EEE3]">
            {isSignUp ? 'Tạo tài khoản' : 'Nhập môn Động phủ'}
          </h1>
          <p className="mt-2 text-sm text-[#F3EEE3]/70">
            {isSignUp
              ? 'Đăng ký bằng email và mật khẩu để lưu giữ hành trình tích lũy của riêng bạn. Không cần liên kết ngân hàng.'
              : 'Đăng nhập bằng email để đồng bộ hành trình tiết kiệm của bạn. Không cần liên kết ngân hàng.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-1 flex-col justify-between gap-6">
          <div className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-medium text-[#F3EEE3]/80">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="daohuu@example.com"
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#F3EEE3]/15 bg-[#1B1E2A] px-3.5 text-sm text-[#F3EEE3] outline-none focus:border-[#3FA38A]"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-medium text-[#F3EEE3]/80">
                Mật khẩu
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isSignUp ? 'Ít nhất 6 ký tự' : 'Nhập mật khẩu'}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#F3EEE3]/15 bg-[#1B1E2A] px-3.5 text-sm text-[#F3EEE3] outline-none focus:border-[#3FA38A]"
              />
            </div>

            {errorMsg && (
              <p
                role="alert"
                className="rounded-xl border border-[#D9A441]/55 bg-[#D9A441]/12 px-3.5 py-2.5 text-xs leading-relaxed text-[#F3EEE3]"
              >
                {errorMsg}
              </p>
            )}

            {successMsg && (
              <p
                role="status"
                className="rounded-xl border border-[#3FA38A]/55 bg-[#3FA38A]/12 px-3.5 py-2.5 text-xs leading-relaxed text-[#F3EEE3]"
              >
                {successMsg}
              </p>
            )}
          </div>

          <div className="space-y-2.5 pt-4">
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[50px] w-full rounded-xl bg-[#3FA38A] px-4 py-3 text-sm font-semibold text-[#14161F] transition-colors hover:bg-[#49b399] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? isSignUp
                  ? 'Đang tạo tài khoản...'
                  : 'Đang đăng nhập...'
                : isSignUp
                  ? 'Tạo tài khoản'
                  : 'Đăng nhập'}
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={() => switchAuthMode(isSignUp ? 'signin' : 'signup')}
              className="flex min-h-[44px] w-full items-center justify-center rounded-xl border border-[#F3EEE3]/15 bg-[#1B1E2A] px-4 py-2.5 text-xs font-medium text-[#F3EEE3]/85 hover:border-[#3FA38A]/45 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSignUp ? 'Đã có tài khoản? Đăng nhập' : 'Tạo tài khoản'}
            </button>

            {!isGate && (
              <button
                type="button"
                disabled={submitting}
                onClick={() => openDemoScreen('onboarding-intro')}
                className="flex min-h-[44px] w-full items-center justify-center rounded-xl px-4 py-2 text-xs font-medium text-[#F3EEE3]/65 hover:text-[#F3EEE3]"
              >
                Xem lời dẫn nhập môn (Intro thiết lập từ từ)
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
