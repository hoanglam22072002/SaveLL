import {KeyRound, Loader2} from 'lucide-react';
import {useState, type FormEvent} from 'react';
import {BrandHeader} from '../../components/BrandHeader';
import {useAppStore} from '../../store/useAppStore';
import {Shell} from './StartScreen';

/** D-43 — mở từ link "đặt lại mật khẩu" trong email: nhập mật khẩu mới rồi vào app. */
export function NewPasswordScreen() {
  const updatePassword = useAppStore((s) => s.updatePassword);
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cls =
    'w-full rounded-xl border border-white/10 bg-black/25 px-3.5 py-3 text-sm text-[#EDEAE0] placeholder-[#EDEAE0]/35 outline-none focus:border-[#D9A441]/70';

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (pw.length < 6) return setError('Mật khẩu cần ít nhất 6 ký tự.');
    if (pw !== pw2) return setError('Hai lần nhập mật khẩu chưa khớp.');
    setBusy(true);
    const r = await updatePassword(pw);
    setBusy(false);
    if (r.error) setError(r.error);
  };

  return (
    <Shell>
      <div className="mb-6">
        <BrandHeader size="sm" />
      </div>
      <h2 className="font-display text-xl font-bold">Đặt mật khẩu mới</h2>
      <p className="mt-1 text-sm text-[#EDEAE0]/70">Nhập mật khẩu mới cho tài khoản của đạo hữu.</p>
      <form onSubmit={submit} className="mt-5 space-y-3">
        <input type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Mật khẩu mới (ít nhất 6 ký tự)" className={cls} />
        <input type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} placeholder="Nhập lại mật khẩu mới" className={cls} />
        {error && <p role="alert" className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">{error}</p>}
        <button type="submit" disabled={busy} className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-sm font-bold text-[#1d2e28] disabled:opacity-60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />} Lưu mật khẩu mới
        </button>
      </form>
    </Shell>
  );
}
