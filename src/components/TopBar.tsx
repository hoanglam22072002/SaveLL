import {
  Award,
  CalendarDays,
  ChevronDown,
  Flame,
  Gem,
  Layers,
  LogOut,
  ShoppingBag,
  Sparkles,
  User,
  UserCog,
  Wallet,
  Zap,
  Mountain,
  ScrollText,
  Store,
  UserRound,
  Trophy,
  Crown,
  type LucideIcon,
} from 'lucide-react';
import {useState, type CSSProperties} from 'react';
import {balance} from '../config/balance';
import {classInfo, rootNameStyle} from '../config/linhCan';
import {formatNumber, formatVnd} from '../lib/format';
import {useAppStore, type MainTab} from '../store/useAppStore';
import {AvatarFrame} from './AvatarFrame';
import {claimableCount} from '../data/thanhTuu';

interface TopBarProps {
  title: string;
}

/**
 * Thanh trên cùng. D-24 (theo Navbar SIU): ảnh đại diện ở góc trên phải, có số tiểu cảnh giới;
 * bấm vào mở menu tài khoản: thông tin nhân vật, thanh tu vi, linh thạch, chuỗi ngày, lối tắt, cài đặt.
 */
/** Biểu tượng tiêu đề theo tab — cùng bộ với thanh dưới (BottomNav). */
const TAB_ICON: Record<MainTab, LucideIcon> = {
  'dong-phu': Mountain,
  'nhiem-vu': ScrollText,
  'canh-gioi': Zap,
  'thanh-tuu': Trophy,
  'tang-bao-cac': Store,
  'ho-so': UserRound,
};

export function TopBar({title}: TopBarProps) {
  const activeTab = useAppStore((s) => s.activeTab);
  const claimable = useAppStore((s) => claimableCount(s.snapshot));
  const isAdmin = useAppStore((s) => s.isAdmin);
  const setDemoDrawerOpen = useAppStore((s) => s.setDemoDrawerOpen);
  const openDemoScreen = useAppStore((s) => s.openDemoScreen);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const openHoSoTab = useAppStore((s) => s.openHoSoTab);
  const signOutAccount = useAppStore((s) => s.signOutAccount);
  const snapshot = useAppStore((s) => s.snapshot);
  const session = useAppStore((s) => s.session);
  // Còn dùng dữ liệu giả (chưa đăng nhập) thì luôn hiện nhãn, để không tưởng số liệu đã lưu thật (US-42).
  const isDemoMode = useAppStore((s) => s.repoKind) === 'mock';
  const [open, setOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const c = snapshot?.character;
  const realmIdx = c ? Math.max(0, balance.realms.findIndex((r) => r.key === c.realmKey)) : 0;
  const subIdx = c ? Math.max(0, balance.subRealms.findIndex((r) => r.name === c.subRealmName)) : 0;
  const stage = realmIdx * balance.subRealms.length + subIdx + 1;
  const next = balance.realms[realmIdx + 1];
  const progress = c && next ? Math.min(100, (c.cultivationXp / next.threshold) * 100) : 100;
  const tc = c ? rootNameStyle(c.qiClass, c.qiGrade) : null;

  const go = (fn: () => void) => () => {
    fn();
    setOpen(false);
  };

  const item = 'flex w-full items-center gap-2 rounded-xl border border-[#F3EEE3]/10 bg-[#1B1E2A] px-3 py-2 text-xs font-bold text-[#F3EEE3] transition hover:opacity-80';

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#F3EEE3]/10 bg-[#14161F]/95 px-4 backdrop-blur-md">
      <div className="flex shrink-0 items-center gap-2">
        <span aria-hidden="true" className="relative flex h-10 w-10 shrink-0 items-center justify-center">
          {/* D-27: ảnh biểu tượng vẽ bằng AI theo từng tab (thay biểu tượng nét) */}
          <span className="absolute inset-1 rounded-full bg-[#D9A441]/15 blur-md" />
          <img src={`/assets/ngoai-hinh/tab/${activeTab}.webp`} alt="" width={40} height={40} className="relative h-10 w-10 object-contain drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]" />
        </span>
        <span className="font-display text-[17px] leading-none font-semibold tracking-wide whitespace-nowrap text-[#F3EEE3]">{title}</span>
        
      </div>

      <div className="flex min-w-0 items-center gap-1">
        {isDemoMode && (
          <button
            type="button"
            onClick={() => setDemoDrawerOpen(true)}
            aria-label="Màn hình demo"
            title="Màn hình demo"
            className="flex min-h-[44px] items-center gap-1.5 px-2 text-xs font-medium text-[#F3EEE3]/80 transition-colors hover:text-[#3FA38A]"
          >
            <Layers className="h-4 w-4 text-[#3FA38A]" aria-hidden="true" />
            <span className="text-[10px] font-semibold text-[#3FA38A]">Demo</span>
          </button>
        )}

        {c && !snapshot?.needsSetup && (
          <div className="relative flex min-w-0 items-center gap-2">
            {/* Như Navbar SIU: tên + cảnh giới + tư chất cạnh ảnh đại diện */}
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="flex min-w-0 flex-col items-end gap-[3px] overflow-hidden text-right"
              tabIndex={-1}
            >
              <span className="max-w-full truncate text-[13px] leading-none font-semibold text-[#F3EEE3]">{c.daoName}</span>
              <span className="max-w-full truncate text-[10.5px] leading-none text-cyan-300/90">
                {c.realmName} · {c.subRealmName}
              </span>
              {tc && (
                <span
                  className={`max-w-full truncate rounded-full border border-[#F3EEE3]/10 bg-[#0E1017]/60 px-1.5 py-[2px] text-[8.5px] leading-none font-bold tracking-wide uppercase ${tc.className}`}
                  style={tc.style as CSSProperties}
                >
                  {c.spiritRootName}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="relative block shrink-0 transition hover:opacity-90"
              title="Tài khoản"
              aria-label="Mở menu tài khoản"
            >
              <AvatarFrame frameId={c.equippedFrameId} element={c.primaryElement} size={50} outfitItemId={c.equippedOutfitId} />
              <span className="absolute -right-1 -bottom-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full border border-black bg-amber-500 px-0.5 text-[8px] font-black text-black">
                {stage}
              </span>
            </button>

            {open && (
              <>
                <div className="fixed inset-0 z-[90]" onClick={() => setOpen(false)} />
                <div className="absolute top-full right-0 z-[100] mt-2 max-h-[80vh] w-72 space-y-3 overflow-y-auto rounded-2xl border border-[#F3EEE3]/15 bg-[#14161F] p-4 text-[#F3EEE3] shadow-2xl">
                  <div className="flex items-center gap-3 border-b border-[#F3EEE3]/10 pb-3">
                    <AvatarFrame frameId={c.equippedFrameId} element={c.primaryElement} size={56} outfitItemId={c.equippedOutfitId} />
                    <div className="min-w-0 overflow-hidden">
                      <h4 className="truncate text-sm font-bold">{c.daoName}</h4>
                      <p className="truncate text-[11px] text-cyan-300">
                        {c.realmName} ({c.subRealmName})
                      </p>
                      {tc && (
                        <span
                          className={`mt-1 inline-block rounded-full border border-[#F3EEE3]/10 px-2 py-0.5 text-[9px] font-bold tracking-wider uppercase ${tc.className}`}
                          style={tc.style as CSSProperties}
                        >
                          {classInfo(c.qiClass).name}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-3">
                    <div className="mb-1.5 flex items-center justify-between text-[11px]">
                      <span className="flex items-center gap-1.5 font-medium text-[#F3EEE3]/70">
                        <Zap className="h-3.5 w-3.5 text-cyan-400" /> Tu vi
                      </span>
                      <span className="font-mono font-bold text-cyan-300">
                        {formatNumber(c.cultivationXp)}/{next ? formatNumber(next.threshold) : 'MAX'}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full border border-[#F3EEE3]/10 bg-black/40">
                      <div className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500" style={{width: `${progress}%`}} />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex items-center gap-2 rounded-xl border border-amber-500/20 bg-[#1B1E2A] p-2.5">
                      <Gem className="h-4 w-4 shrink-0 text-amber-400" />
                      <div className="overflow-hidden">
                        <div className="text-[9px] tracking-wide text-[#F3EEE3]/50 uppercase">Linh thạch</div>
                        <div className="truncate font-mono text-xs font-bold text-amber-300">{formatVnd(snapshot!.currentBalance)}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 rounded-xl border border-orange-500/20 bg-[#1B1E2A] p-2.5">
                      <Flame className="h-4 w-4 shrink-0 fill-orange-400 text-orange-400" />
                      <div className="overflow-hidden">
                        <div className="text-[9px] tracking-wide text-[#F3EEE3]/50 uppercase">Chuỗi</div>
                        <div className="truncate font-mono text-xs font-bold text-orange-300">{c.streakDays} ngày</div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-2.5">
                    <div className="flex items-center gap-2 text-[11px] font-medium text-[#F3EEE3]/70">
                      <CalendarDays className="h-3.5 w-3.5 text-amber-400" />
                      <span>Tuổi đạo</span>
                    </div>
                    <span className="font-mono text-xs font-bold text-amber-300">{c.daoAgeDays} ngày</span>
                  </div>

                  <div className="space-y-1.5 border-t border-[#F3EEE3]/10 pt-2">
                    <button onClick={go(() => openHoSoTab('info'))} className={item}>
                      <User className="h-3.5 w-3.5 text-cyan-400" /> Hồ Sơ Tu Tiên
                    </button>
                    <button onClick={go(() => setActiveTab('nhiem-vu'))} className={item}>
                      <Award className="h-3.5 w-3.5 text-amber-400" /> Nhiệm Vụ
                    </button>
                    <button onClick={go(() => setActiveTab('canh-gioi'))} className={item}>
                      <Zap className="h-3.5 w-3.5 text-rose-400" /> Đột Phá Cảnh Giới
                    </button>
                    <button onClick={go(() => setActiveTab('thanh-tuu'))} className={item}>
                      <Trophy className="h-3.5 w-3.5 text-[#E8C46A]" /> Thành Tựu
                      {claimable > 0 && (
                        <span className="ml-auto rounded-full bg-rose-500 px-1.5 text-[10px] leading-4 font-bold text-white">{claimable}</span>
                      )}
                    </button>
                    <button onClick={go(() => setActiveTab('tang-bao-cac'))} className={item}>
                      <ShoppingBag className="h-3.5 w-3.5 text-emerald-400" /> Tàng Bảo Các
                    </button>
                    {isAdmin && (
                      <button onClick={go(() => openHoSoTab('admin'))} className={`${item} border-rose-500/40`}>
                        <Crown className="h-3.5 w-3.5 text-rose-400" /> Thiên Đạo Lệnh (Admin)
                      </button>
                    )}
                    <button onClick={go(() => openHoSoTab('inventory'))} className={item}>
                      <Sparkles className="h-3.5 w-3.5 text-purple-400" /> Túi Đồ
                    </button>
                    {!isDemoMode && (
                      <button onClick={go(() => openDemoScreen('income-receive'))} className={item}>
                        <Wallet className="h-3.5 w-3.5 text-[#D9A441]" /> Nhận Lương Kỳ Này
                      </button>
                    )}
                  </div>

                  <div className="border-t border-[#F3EEE3]/10 pt-1">
                    <button
                      onClick={() => setSettingsOpen((v) => !v)}
                      className="flex w-full items-center justify-between px-1 py-2 text-[10px] font-bold tracking-wider text-[#F3EEE3]/50 uppercase"
                    >
                      Cài Đặt
                      <ChevronDown className={`h-3.5 w-3.5 transition-transform ${settingsOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {settingsOpen && (
                      <div className="space-y-1.5">
                        <button onClick={go(() => openHoSoTab('account'))} className={item}>
                          <UserCog className="h-3.5 w-3.5 text-cyan-400" /> Tài khoản & sao lưu
                        </button>
                        {session && (
                          <button
                            onClick={go(() => void signOutAccount())}
                            className="flex w-full items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-300"
                          >
                            <LogOut className="h-3.5 w-3.5" /> Đăng xuất
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
