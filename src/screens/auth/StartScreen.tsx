import {ArrowLeft, Eye, EyeOff, KeyRound, Loader2, Lock, LogIn, Mail, MailCheck, ShieldCheck, Sparkles, UserPlus, Wallet} from 'lucide-react';
import {useEffect, useMemo, useState, type FormEvent} from 'react';
import {BrandHeader} from '../../components/BrandHeader';
import {CHAM_NGON, LOI_DAN} from '../../config/chamNgon';
import {supabase} from '../../lib/supabase';
import {useAppStore} from '../../store/useAppStore';

/**
 * D-43 — Màn bắt đầu: logo SIU + châm ngôn → Đăng nhập / Đăng ký (một màn, 2 tab) → kiểm tra email / quên mật khẩu.
 * Không liên kết ngân hàng, không hỏi số tiền ở đây (INV-01).
 */
type Step = 'intro' | 'splash' | 'auth' | 'check-email' | 'forgot';

const INTRO_LINE_MS = 1700; // mỗi dòng lời dẫn hiện cách nhau
const INTRO_HOLD_MS = 2600; // dòng cuối hiện xong, chờ rồi tự sang màn logo
type Mode = 'signin' | 'signup';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LAST_EMAIL_KEY = 'tlt-last-email';
const MIN_PASSWORD = 6;
const RESEND_COOLDOWN = 60;

function readLastEmail(): string {
  try {
    return localStorage.getItem(LAST_EMAIL_KEY) ?? '';
  } catch {
    return '';
  }
}
function saveLastEmail(email: string) {
  try {
    localStorage.setItem(LAST_EMAIL_KEY, email);
  } catch {
    /* trình duyệt chặn lưu trữ: bỏ qua */
  }
}

export function Shell({children}: {children: React.ReactNode}) {
  return (
    <div className="br-nen fixed inset-0 z-[60] overflow-y-auto text-[#EDEAE0]">
      <div className="relative mx-auto flex min-h-full w-full max-w-[440px] flex-col justify-center px-6 py-8">{children}</div>
    </div>
  );
}

const inputCls =
  'w-full rounded-xl border border-white/10 bg-black/25 px-3.5 py-3 text-sm text-[#EDEAE0] placeholder-[#EDEAE0]/45 outline-none transition focus:border-[#D9A441]/70';

function PasswordInput({id, value, onChange, placeholder, autoComplete}: {id: string; value: string; onChange: (v: string) => void; placeholder: string; autoComplete: string}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? 'text' : 'password'}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${inputCls} pr-11`}
      />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        aria-label={show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
        className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center text-[#EDEAE0]/55 hover:text-[#EDEAE0]"
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

function Notice({kind, children}: {kind: 'error' | 'ok'; children: React.ReactNode}) {
  return (
    <p
      role={kind === 'error' ? 'alert' : 'status'}
      className={`rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
        kind === 'error' ? 'border-rose-400/40 bg-rose-500/10 text-rose-200' : 'border-emerald-400/40 bg-emerald-500/10 text-emerald-200'
      }`}
    >
      {children}
    </p>
  );
}

export function StartScreen({mode = 'gate'}: {mode?: 'gate' | 'demo'}) {
  const openDemoScreen = useAppStore((s) => s.openDemoScreen);
  const showToast = useAppStore((s) => s.showToast);
  const signInWithEmail = useAppStore((s) => s.signInWithEmail);
  const signUpWithEmail = useAppStore((s) => s.signUpWithEmail);
  const requestPasswordReset = useAppStore((s) => s.requestPasswordReset);
  const resendSignupEmail = useAppStore((s) => s.resendSignupEmail);
  const hasSupabase = supabase !== null;

  const lastEmail = useMemo(readLastEmail, []);
  const [step, setStep] = useState<Step>('intro');
  const [shown, setShown] = useState(0);
  const [authMode, setAuthMode] = useState<Mode>(lastEmail ? 'signin' : 'signup');
  const [email, setEmail] = useState(lastEmail);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [idx, setIdx] = useState(() => Math.floor(Math.random() * CHAM_NGON.length));

  // D-43b: lời dẫn hiện từng dòng, hết thì tự sang màn logo.
  useEffect(() => {
    if (step !== 'intro') return;
    if (shown < LOI_DAN.length) {
      const t = window.setTimeout(() => setShown((n) => n + 1), shown === 0 ? 600 : INTRO_LINE_MS);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setStep('splash'), INTRO_HOLD_MS);
    return () => window.clearTimeout(t);
  }, [step, shown]);

  // Châm ngôn tự đổi mỗi 7 giây ở màn đầu.
  useEffect(() => {
    if (step !== 'splash') return;
    const t = window.setInterval(() => setIdx((i) => (i + 1) % CHAM_NGON.length), 7000);
    return () => window.clearInterval(t);
  }, [step]);
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  const reset = () => {
    setError(null);
    setOk(null);
  };
  const go = (s: Step) => {
    reset();
    setStep(s);
  };
  const enterDemo = () => {
    showToast('Bản dùng thử: dữ liệu mẫu, không lưu lên máy chủ');
    openDemoScreen(null);
  };

  const validEmail = () => {
    const e = email.trim();
    if (!e) return 'Vui lòng nhập email.';
    if (!EMAIL_PATTERN.test(e)) return 'Email chưa đúng định dạng (ví dụ: daohuu@gmail.com).';
    return null;
  };

  const onAuth = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    reset();
    const emErr = validEmail();
    if (emErr) return setError(emErr);
    if (!password) return setError('Vui lòng nhập mật khẩu.');
    if (authMode === 'signup') {
      if (password.length < MIN_PASSWORD) return setError(`Mật khẩu cần ít nhất ${MIN_PASSWORD} ký tự.`);
      if (password !== confirm) return setError('Hai lần nhập mật khẩu chưa khớp.');
    }
    if (!hasSupabase) return enterDemo();
    setBusy(true);
    try {
      const em = email.trim();
      if (authMode === 'signin') {
        const r = await signInWithEmail(em, password);
        if (r.error) setError(r.error);
        else saveLastEmail(em);
        return;
      }
      const r = await signUpWithEmail(em, password);
      if (r.error) return setError(r.error);
      saveLastEmail(em);
      if (r.needsEmailConfirmation) {
        setPassword('');
        setConfirm('');
        setCooldown(RESEND_COOLDOWN);
        setStep('check-email');
      }
    } finally {
      setBusy(false);
    }
  };

  const onResend = async () => {
    if (cooldown > 0 || busy) return;
    reset();
    setBusy(true);
    const r = await resendSignupEmail(email.trim());
    setBusy(false);
    if (r.error) setError(r.error);
    else {
      setOk('Đã gửi lại email xác nhận.');
      setCooldown(RESEND_COOLDOWN);
    }
  };

  const onForgot = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    reset();
    const emErr = validEmail();
    if (emErr) return setError(emErr);
    if (!hasSupabase) return setOk('Bản dùng thử không có tài khoản thật.');
    setBusy(true);
    const r = await requestPasswordReset(email.trim());
    setBusy(false);
    if (r.error) setError(r.error);
    else setOk(`Đã gửi link đặt lại mật khẩu tới ${email.trim()}. Mở email trên máy này và bấm link để đặt mật khẩu mới.`);
  };

  const back = (to: Step) => (
    <button type="button" onClick={() => go(to)} className="mb-5 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#EDEAE0]/75 hover:text-[#EDEAE0]">
      <ArrowLeft className="h-4 w-4" /> Quay lại
    </button>
  );

  if (step === 'intro') {
    const done = shown >= LOI_DAN.length;
    return (
      <div
        className="br-intro fixed inset-0 z-[60] flex cursor-pointer select-none flex-col items-center justify-center px-8 text-center text-[#EDEAE0]"
        onClick={() => (done ? setStep('splash') : setShown(LOI_DAN.length))}
        role="button"
        tabIndex={0}
        aria-label={done ? 'Chạm để tiếp tục' : 'Chạm để hiện hết lời dẫn'}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (done) setStep('splash');
            else setShown(LOI_DAN.length);
          }
        }}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setStep('splash');
          }}
          className="absolute right-4 top-[calc(1rem+env(safe-area-inset-top))] min-h-[44px] rounded-full px-3 text-sm font-semibold text-[#EDEAE0]/75 hover:text-[#EDEAE0]"
        >
          Bỏ qua ›
        </button>
        <div className="flex max-w-[340px] flex-col gap-4">
          {LOI_DAN.slice(0, shown).map((line, i) => {
            const last = i === LOI_DAN.length - 1;
            const latest = i === shown - 1;
            return (
              <p
                key={i}
                className={`br-loi-dan font-display leading-relaxed transition-opacity duration-700 ${
                  last ? 'mt-3 text-2xl font-bold text-[#E8B84A]' : `text-[17px] ${latest ? 'opacity-100' : 'opacity-55'}`
                }`}
              >
                {line}
              </p>
            );
          })}
        </div>
        <p className={`absolute bottom-[calc(2rem+env(safe-area-inset-bottom))] text-xs tracking-[0.3em] text-[#EDEAE0]/70 transition-opacity duration-700 ${done ? 'opacity-100' : 'opacity-0'}`}>
          CHẠM ĐỂ TIẾP TỤC
        </p>
      </div>
    );
  }

  if (step === 'splash') {
    const c = CHAM_NGON[idx];
    return (
      <Shell>
        {mode === 'demo' && (
          <button type="button" onClick={() => openDemoScreen(null)} className="absolute left-4 top-4 inline-flex items-center gap-1 text-xs text-[#EDEAE0]/60">
            <ArrowLeft className="h-4 w-4" /> Đóng
          </button>
        )}
        <div className="flex flex-col items-center gap-7 text-center">
          <BrandHeader size="lg" />
          <div key={idx} className="br-cham-ngon min-h-[112px] space-y-2 px-2">
            <p className="text-[11px] tracking-[0.4em] text-[#D9A441]/70">{c.han}</p>
            <p className="font-display text-lg leading-relaxed text-amber-100">「{c.chu}」</p>
            <p className="text-[13px] italic leading-relaxed text-[#EDEAE0]/80">{c.nghia}</p>
          </div>
          <div className="flex gap-1.5" aria-hidden="true">
            {CHAM_NGON.map((_, i) => (
              <span key={i} className={`h-1.5 rounded-full transition-all ${i === idx ? 'w-5 bg-[#D9A441]' : 'w-1.5 bg-white/20'}`} />
            ))}
          </div>
          <button
            type="button"
            onClick={() => (hasSupabase ? go('auth') : enterDemo())}
            className="flex min-h-[52px] items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 px-8 text-sm font-bold text-[#1d2e28] shadow-lg shadow-black/30 active:scale-95"
          >
            <Sparkles className="h-4 w-4" /> {hasSupabase ? 'Bước Vào Tiên Môn' : 'Vào bản dùng thử'}
          </button>
          <ul className="grid w-full grid-cols-3 gap-2 text-xs leading-snug text-[#EDEAE0]/80">
            <li className="flex flex-col items-center gap-1 rounded-xl bg-white/5 p-2">
              <ShieldCheck className="h-4 w-4 text-emerald-300" /> Không liên kết ngân hàng
            </li>
            <li className="flex flex-col items-center gap-1 rounded-xl bg-white/5 p-2">
              <Wallet className="h-4 w-4 text-amber-300" /> Tiền vẫn nằm ở tài khoản của bạn
            </li>
            <li className="flex flex-col items-center gap-1 rounded-xl bg-white/5 p-2">
              <Sparkles className="h-4 w-4 text-sky-300" /> Giữ tiền càng lâu tu vi càng cao
            </li>
          </ul>
        </div>
      </Shell>
    );
  }

  if (step === 'check-email') {
    return (
      <Shell>
        {back('auth')}
        <div className="mb-6">
          <BrandHeader size="sm" />
        </div>
        <div className="space-y-4 rounded-2xl border border-white/10 bg-black/20 p-5 text-center">
          <MailCheck className="mx-auto h-10 w-10 text-emerald-300" />
          <h2 className="font-display text-lg font-bold">Kiểm tra hộp thư</h2>
          <p className="text-sm text-[#EDEAE0]/75">
            Đã gửi link xác nhận tới <b className="text-[#EDEAE0]">{email.trim()}</b>. Bấm link trong email (xem cả mục Thư rác / Quảng cáo), rồi quay lại đăng nhập.
          </p>
          {error && <Notice kind="error">{error}</Notice>}
          {ok && <Notice kind="ok">{ok}</Notice>}
          <button
            type="button"
            onClick={() => {
              setAuthMode('signin');
              go('auth');
            }}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-sm font-bold text-[#1d2e28]"
          >
            <LogIn className="h-4 w-4" /> Đã xác nhận — Đăng nhập
          </button>
          <button type="button" disabled={cooldown > 0 || busy} onClick={() => void onResend()} className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#E8B84A] underline disabled:text-[#EDEAE0]/55 disabled:no-underline">
            {cooldown > 0 ? `Gửi lại email sau ${cooldown} giây` : 'Chưa nhận được? Gửi lại email'}
          </button>
        </div>
      </Shell>
    );
  }

  if (step === 'forgot') {
    return (
      <Shell>
        {back('auth')}
        <div className="mb-6">
          <BrandHeader size="sm" />
        </div>
        <h2 className="font-display text-xl font-bold">Quên mật khẩu</h2>
        <p className="mt-1 text-sm text-[#EDEAE0]/80">Nhập email đã đăng ký, app sẽ gửi link để đặt mật khẩu mới.</p>
        <form onSubmit={onForgot} noValidate className="mt-5 space-y-3">
          <input type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="daohuu@gmail.com" className={inputCls} aria-label="Email" />
          {error && <Notice kind="error">{error}</Notice>}
          {ok && <Notice kind="ok">{ok}</Notice>}
          <button type="submit" disabled={busy} className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-sm font-bold text-[#1d2e28] disabled:opacity-60">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />} Gửi link đặt lại mật khẩu
          </button>
        </form>
      </Shell>
    );
  }

  const isSignUp = authMode === 'signup';
  return (
    <Shell>
      {back('splash')}
      <div className="mb-5">
        <BrandHeader size="md" />
      </div>
      <div className="mb-4 flex rounded-2xl border border-white/10 bg-black/25 p-1" role="tablist">
        {(['signin', 'signup'] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={authMode === m}
            onClick={() => {
              reset();
              setAuthMode(m);
            }}
            className={`flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition ${
              authMode === m ? 'bg-[#EDEAE0] text-[#1d2e28] shadow' : 'text-[#EDEAE0]/70'
            }`}
          >
            {m === 'signin' ? <LogIn className="h-3.5 w-3.5" /> : <UserPlus className="h-3.5 w-3.5" />}
            {m === 'signin' ? 'Đăng nhập' : 'Đăng ký'}
          </button>
        ))}
      </div>
      <p className="mb-4 text-[13px] leading-relaxed text-[#EDEAE0]/80">
        {isSignUp
          ? 'Tạo tài khoản để lưu hành trình tu tiên lên máy chủ, đổi điện thoại vẫn giữ được. Chỉ cần email, không cần ngân hàng.'
          : 'Chào đạo hữu trở lại. Đăng nhập để tiếp tục tu luyện.'}
      </p>
      <form onSubmit={onAuth} noValidate className="space-y-3">
        <label className="block">
          <span className="mb-1 flex items-center gap-1.5 text-xs font-medium text-[#EDEAE0]/80">
            <Mail className="h-3.5 w-3.5 text-[#D9A441]" /> Email
          </span>
          <input type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="daohuu@gmail.com" className={inputCls} />
        </label>
        <div>
          <label htmlFor="start-password" className="mb-1 flex items-center gap-1.5 text-xs font-medium text-[#EDEAE0]/80">
            <Lock className="h-3.5 w-3.5 text-[#D9A441]" /> Mật khẩu
          </label>
          <PasswordInput
            id="start-password"
            value={password}
            onChange={setPassword}
            placeholder={isSignUp ? `Ít nhất ${MIN_PASSWORD} ký tự` : 'Nhập mật khẩu'}
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
          />
        </div>
        {isSignUp && (
          <div>
            <label htmlFor="start-confirm" className="mb-1 flex items-center gap-1.5 text-xs font-medium text-[#EDEAE0]/80">
              <KeyRound className="h-3.5 w-3.5 text-[#D9A441]" /> Nhập lại mật khẩu
            </label>
            <PasswordInput id="start-confirm" value={confirm} onChange={setConfirm} placeholder="Nhập lại để chắc chắn" autoComplete="new-password" />
            {password.length > 0 && password.length < MIN_PASSWORD && <p className="mt-1 text-[11px] text-amber-300">Còn thiếu {MIN_PASSWORD - password.length} ký tự.</p>}
          </div>
        )}
        {!isSignUp && (
          <div className="text-right">
            <button type="button" onClick={() => go('forgot')} className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#E8B84A] underline">
              Quên mật khẩu?
            </button>
          </div>
        )}
        {error && <Notice kind="error">{error}</Notice>}
        {ok && <Notice kind="ok">{ok}</Notice>}
        <button type="submit" disabled={busy} className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-sm font-bold text-[#1d2e28] shadow-lg shadow-black/30 disabled:opacity-60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : isSignUp ? <UserPlus className="h-4 w-4" /> : <LogIn className="h-4 w-4" />}
          {busy ? 'Đang xử lý...' : isSignUp ? 'Tạo tài khoản' : 'Đăng nhập'}
        </button>
      </form>
      <p className="mt-4 text-center text-xs text-[#EDEAE0]/70">
        {isSignUp ? 'Đã có tài khoản? ' : 'Chưa có tài khoản? '}
        <button
          type="button"
          onClick={() => {
            reset();
            setAuthMode(isSignUp ? 'signin' : 'signup');
          }}
          className="inline-flex min-h-[44px] items-center px-1 font-semibold text-[#EDEAE0] underline"
        >
          {isSignUp ? 'Đăng nhập' : 'Đăng ký ngay'}
        </button>
      </p>
    </Shell>
  );
}
