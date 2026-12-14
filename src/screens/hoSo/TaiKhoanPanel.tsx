import {Download, LogOut, RotateCcw, Upload} from 'lucide-react';
import {useEffect, useRef, useState, type ChangeEvent} from 'react';
import {PWAInstallButton} from '../../components/PWAInstallButton';
import {balance} from '../../config/balance';
import {formatPercent, formatVnd} from '../../lib/format';
import {useAppStore} from '../../store/useAppStore';

export function TaiKhoanPanel() {
  const snapshot = useAppStore((s) => s.snapshot);
  const session = useAppStore((s) => s.session);
  const accountDaoName = useAppStore((s) => s.accountDaoName);
  const accountCharacterLoading = useAppStore((s) => s.accountCharacterLoading);
  const accountCharacterError = useAppStore((s) => s.accountCharacterError);
  const refreshAccountCharacter = useAppStore((s) => s.refreshAccountCharacter);
  const signOutAccount = useAppStore((s) => s.signOutAccount);
  const openDemoScreen = useAppStore((s) => s.openDemoScreen);
  const exportJsonMock = useAppStore((s) => s.exportJsonMock);
  const importJsonMock = useAppStore((s) => s.importJsonMock);
  const resetDemoData = useAppStore((s) => s.resetDemoData);
  const showToast = useAppStore((s) => s.showToast);

  const [jsonPreview, setJsonPreview] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (session) {
      void refreshAccountCharacter();
    }
  }, [session?.userId, refreshAccountCharacter]);

  if (!snapshot) return null;

  const {goal, incomeSources, currentBalance} = snapshot;

  const handleExport = async () => {
    const raw = await exportJsonMock();
    setJsonPreview(raw);
    const blob = new Blob([raw], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tich-tieu-thanh-tien-sao-luu.json';
    link.click();
    URL.revokeObjectURL(url);
    showToast('Đã xuất tệp sao lưu JSON');
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await importJsonMock(text);
      setJsonPreview(null);
    } catch {
      showToast('Tệp JSON không hợp lệ');
    } finally {
      event.target.value = '';
    }
  };

  return (
    <div className="space-y-4 px-4 pt-4 pb-6">
      {/* Tài khoản (chỉ hiện khi đã đăng nhập Supabase Auth) */}
      {session && (
        <section
          aria-label="Tài khoản"
          className="space-y-3 rounded-2xl border border-[#3FA38A]/30 bg-[#1B1E2A] p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-sm font-semibold text-[#F3EEE3]">
              Tài khoản
            </h2>
            <span className="text-[11px] font-medium text-[#3FA38A]">Đã đăng nhập</span>
          </div>

          <dl className="divide-y divide-[#F3EEE3]/8 text-sm">
            <div className="flex items-center justify-between gap-3 py-2">
              <dt className="shrink-0 text-[#F3EEE3]/70">Email</dt>
              <dd className="min-w-0 truncate font-medium text-[#F3EEE3]">
                {session.email}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-2">
              <dt className="shrink-0 text-[#F3EEE3]/70">Đạo hiệu</dt>
              <dd className="min-w-0 truncate font-semibold text-[#F3EEE3]">
                {accountCharacterLoading
                  ? 'Đang tải...'
                  : accountCharacterError
                    ? accountCharacterError
                    : (accountDaoName ?? 'Chưa tạo nhân vật')}
              </dd>
            </div>
          </dl>

          <button
            type="button"
            disabled={signingOut}
            onClick={async () => {
              setSigningOut(true);
              try {
                await signOutAccount();
              } finally {
                setSigningOut(false);
              }
            }}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#F3EEE3]/15 bg-[#14161F] px-4 py-2 text-xs font-medium text-[#F3EEE3]/85 hover:border-[#3FA38A]/45 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogOut className="h-4 w-4 text-[#3FA38A]" aria-hidden="true" />
            <span>{signingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}</span>
          </button>
        </section>
      )}

      {/* Mục tiêu & Quỹ */}
      <section
        aria-label="Mục tiêu tiết kiệm"
        className="rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-4"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-sm font-semibold text-[#F3EEE3]">
            Mục tiêu & Quỹ
          </h2>
          <button
            type="button"
            onClick={() => openDemoScreen('setup')}
            className="min-h-[44px] px-2 text-xs font-medium text-[#3FA38A] hover:underline"
          >
            Mở Thiết lập
          </button>
        </div>

        <dl className="mt-2 divide-y divide-[#F3EEE3]/8 text-sm">
          <div className="flex items-center justify-between py-2">
            <dt className="text-[#F3EEE3]/70">Tỷ lệ để dành mục tiêu</dt>
            <dd className="tabular-nums font-semibold text-[#3FA38A]">
              {formatPercent(goal.savePercent)} thu nhập
            </dd>
          </div>
          <div className="flex items-center justify-between py-2">
            <dt className="text-[#F3EEE3]/70">Quỹ mục tiêu</dt>
            <dd className="font-semibold text-[#F3EEE3]">{goal.name}</dd>
          </div>
          <div className="flex items-center justify-between py-2">
            <dt className="text-[#F3EEE3]/70">Đích đến</dt>
            <dd className="tabular-nums font-semibold text-[#F3EEE3]">
              {formatVnd(currentBalance)} / {formatVnd(goal.targetAmount)}
            </dd>
          </div>
        </dl>
      </section>

      {/* Danh sách nguồn thu */}
      <section
        aria-label="Danh sách nguồn thu"
        className="rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-4"
      >
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-sm font-semibold text-[#F3EEE3]">
            Nguồn thu ({incomeSources.length}/{balance.income.maxSources})
          </h2>
          <button
            type="button"
            onClick={() => openDemoScreen('income-receive')}
            className="min-h-[44px] px-2 text-xs font-medium text-[#3FA38A] hover:underline"
          >
            Nhập lương về
          </button>
        </div>

        <ul className="mt-2 divide-y divide-[#F3EEE3]/8">
          {incomeSources.map((src) => (
            <li key={src.id} className="flex items-center justify-between py-2.5 text-sm">
              <span className="font-medium text-[#F3EEE3]">{src.name}</span>
              <span className="tabular-nums text-xs text-[#F3EEE3]/70">
                Ngày {src.payDay} hằng tháng
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Cài đặt PWA */}
      <section
        aria-label="Cài đặt ứng dụng"
        className="space-y-2.5 rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-4"
      >
        <h2 className="font-display text-sm font-semibold text-[#F3EEE3]">
          Ứng dụng & Khởi hành
        </h2>
        <PWAInstallButton />
        <button
          type="button"
          onClick={() => openDemoScreen('onboarding-intro')}
          className="flex min-h-[44px] w-full items-center justify-center rounded-xl border border-[#F3EEE3]/15 bg-[#14161F] px-4 py-2.5 text-xs font-medium text-[#F3EEE3]/85 hover:border-[#3FA38A]/45"
        >
          Xem lại lời dẫn nhập môn (Intro)
        </button>
      </section>

      {/* Sao lưu / Khôi phục JSON & Xóa dữ liệu */}
      <section
        aria-label="Dữ liệu và tài khoản"
        className="space-y-2.5 rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-4"
      >
        <h2 className="font-display text-sm font-semibold text-[#F3EEE3]">
          Sao lưu & Dữ liệu
        </h2>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#F3EEE3]/15 bg-[#14161F] px-3 py-2 text-xs font-medium text-[#F3EEE3] hover:border-[#3FA38A]/45"
          >
            <Download className="h-4 w-4 text-[#3FA38A]" aria-hidden="true" />
            <span>Sao lưu JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#F3EEE3]/15 bg-[#14161F] px-3 py-2 text-xs font-medium text-[#F3EEE3] hover:border-[#3FA38A]/45"
          >
            <Upload className="h-4 w-4 text-[#3FA38A]" aria-hidden="true" />
            <span>Khôi phục JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>

        {jsonPreview && (
          <pre className="max-h-36 overflow-auto rounded-xl bg-[#14161F] p-2.5 text-[11px] text-[#F3EEE3]/75">
            {jsonPreview}
          </pre>
        )}

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#F3EEE3]/15 bg-[#14161F] px-4 py-2 text-xs font-medium text-[#F3EEE3]/80 hover:text-[#F3EEE3]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Xóa dữ liệu & đặt lại mẫu</span>
          </button>
        ) : (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D9A441]/50 bg-[#14161F] p-2.5">
            <span className="text-xs text-[#F3EEE3]/85">Khôi phục lại dữ liệu demo ban đầu?</span>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[40px] rounded-lg px-3 text-xs text-[#F3EEE3]/70"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={async () => {
                  await resetDemoData();
                  setConfirmReset(false);
                }}
                className="min-h-[40px] rounded-lg bg-[#D9A441] px-3 text-xs font-semibold text-[#14161F]"
              >
                Đồng ý
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
