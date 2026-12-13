import {ArrowLeft} from 'lucide-react';
import {useState, type FormEvent} from 'react';
import {useAppStore} from '../../store/useAppStore';

export function LoginScreen() {
  const openDemoScreen = useAppStore((s) => s.openDemoScreen);
  const showToast = useAppStore((s) => s.showToast);

  const [email, setEmail] = useState('lam.dao.huu@example.com');
  const [password, setPassword] = useState('••••••••');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    showToast('Đăng nhập Supabase Auth sẽ làm ở US-24');
    openDemoScreen(null);
  };

  return (
    <div className="fixed inset-0 z-50 mx-auto flex w-full max-w-[480px] flex-col bg-[#14161F] px-4 pt-3 pb-6">
      <header className="flex h-12 items-center justify-between">
        <button
          type="button"
          onClick={() => openDemoScreen(null)}
          className="flex min-h-[44px] items-center gap-1.5 px-1 text-sm text-[#F3EEE3]/80 hover:text-[#F3EEE3]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Quay lại</span>
        </button>
        <span className="text-xs font-medium text-[#3FA38A]">Chế độ demo</span>
      </header>

      <div className="mt-6 flex-1">
        <p className="text-xs font-medium text-[#3FA38A]">Tích Tiểu Thành Tiên</p>
        <h1 className="font-display mt-1 text-2xl font-bold text-[#F3EEE3]">
          Nhập môn Động phủ
        </h1>
        <p className="mt-2 text-sm text-[#F3EEE3]/70">
          Đăng nhập bằng email để đồng bộ hành trình tiết kiệm của bạn. Không cần liên kết ngân hàng.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-medium text-[#F3EEE3]/80">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              required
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
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#F3EEE3]/15 bg-[#1B1E2A] px-3.5 text-sm text-[#F3EEE3] outline-none focus:border-[#3FA38A]"
            />
          </div>

          <button
            type="submit"
            className="mt-2 min-h-[50px] w-full rounded-xl bg-[#3FA38A] px-4 py-3 text-sm font-semibold text-[#14161F] hover:bg-[#49b399]"
          >
            Đăng nhập (US-24)
          </button>

          <button
            type="button"
            onClick={() => openDemoScreen('onboarding-intro')}
            className="min-h-[46px] w-full rounded-xl border border-[#F3EEE3]/15 bg-[#1B1E2A] px-4 py-2.5 text-xs font-medium text-[#F3EEE3]/85 hover:border-[#3FA38A]/45"
          >
            Xem lời dẫn nhập môn (Intro thiết lập từ từ)
          </button>
        </form>
      </div>
    </div>
  );
}
