import {Backpack, BarChart3, Crown, Layers, LogOut, PawPrint, Trophy, User, UserCog} from 'lucide-react';
import {useEffect, useState, type CSSProperties} from 'react';
import {createPortal} from 'react-dom';
import {classInfo, rootNameStyle} from '../config/linhCan';
import {subRealmLabel} from '../data/tuLuyen';
import {useAppStore} from '../store/useAppStore';
import {AvatarFrame} from './AvatarFrame';
import {DanhHieuBadge} from './DanhHieuBadge';
import {PWAInstallButton} from './PWAInstallButton';
import {claimableCount} from '../data/thanhTuu';
import {chuoiTuHanh} from './CpThongKe';
import {LuaChuoi} from './LuaChuoi';
import {vnDay} from '../data/tichTieu';

interface TopBarProps {
  title: string;
}

/**
 * Thanh trên cùng. D-24 (theo Navbar SIU): ảnh đại diện ở góc trên phải, có số tiểu cảnh giới;
 * bấm vào mở menu tài khoản. D-34: menu chỉ còn tên, cảnh giới, tư chất + Admin, Tài khoản, Đăng xuất.
 */
export function TopBar({title}: TopBarProps) {
  const activeTab = useAppStore((s) => s.activeTab);
  const isAdmin = useAppStore((s) => s.isAdmin);
  const claimable = useAppStore((s) => claimableCount(s.snapshot));
  const setDemoDrawerOpen = useAppStore((s) => s.setDemoDrawerOpen);
  const openHoSoTab = useAppStore((s) => s.openHoSoTab);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const setCpTab = useAppStore((s) => s.setCpTab);
  const signOutAccount = useAppStore((s) => s.signOutAccount);
  const snapshot = useAppStore((s) => s.snapshot);
  const session = useAppStore((s) => s.session);
  // Còn dùng dữ liệu giả (chưa đăng nhập) thì luôn hiện nhãn, để không tưởng số liệu đã lưu thật (US-42).
  const isDemoMode = useAppStore((s) => s.repoKind) === 'mock';
  const [open, setOpen] = useState(false);

  // D-48: header có backdrop-blur nên lớp phủ "fixed inset-0" đặt trong header chỉ phủ đúng header — bấm ra ngoài
  // không đóng menu. Lớp phủ giờ gắn thẳng vào body (dưới header, trên nội dung), thêm phím Esc và đóng khi đổi tab.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
  useEffect(() => setOpen(false), [activeTab]);

  const c = snapshot?.character;
  const tc = c ? rootNameStyle(c.qiClass, c.qiGrade) : null;
  // D-60: chuỗi tu hành (ngày liên tục có luyện ≥ 1 công pháp) — lửa xanh ở góc ảnh đại diện
  const chuoi = chuoiTuHanh(snapshot?.congPhap, vnDay(Date.now()));
  const moThongKe = () => {
    setCpTab('thong-ke');
    setActiveTab('cong-phap');
    setOpen(false);
  };

  const go = (fn: () => void) => () => {
    fn();
    setOpen(false);
  };

  const item = 'flex w-full min-w-0 items-center gap-2 rounded-xl border border-[#F3EEE3]/10 bg-[#1B1E2A] px-3 py-2 text-xs font-bold text-[#F3EEE3] transition hover:opacity-80';

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#F3EEE3]/10 bg-[#14161F]/95 px-4 backdrop-blur-md">
      {/* D-68: tiêu đề trang nhường chỗ cho tên, cảnh giới, tư chất (trước bị cắt "Hóa Thần · …", "HUYỀN C…") */}
      <div className="flex min-w-0 shrink items-center gap-2">
        <span aria-hidden="true" className="relative flex h-10 w-10 shrink-0 items-center justify-center">
          {/* D-27: ảnh biểu tượng vẽ bằng AI theo từng tab (thay biểu tượng nét) */}
          <span className="absolute inset-1 rounded-full bg-[#D9A441]/15 blur-md" />
          <img src={`/assets/ngoai-hinh/tab/${activeTab}.webp`} alt="" width={40} height={40} className="relative h-10 w-10 object-contain drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]" />
        </span>
        <span className="hidden truncate font-display text-[16px] leading-none font-semibold whitespace-nowrap text-[#F3EEE3] min-[390px]:inline">{title}</span>
        
      </div>

      <div className="flex shrink-0 items-center gap-1">
        {isDemoMode && (
          <button
            type="button"
            onClick={() => setDemoDrawerOpen(true)}
            aria-label="Màn hình demo"
            title="Màn hình demo"
            className="flex min-h-[44px] items-center gap-1.5 px-2 text-xs font-medium text-[#F3EEE3]/80 transition-colors hover:text-[#3FA38A]"
          >
            <Layers className="h-4 w-4 text-[#3FA38A]" aria-hidden="true" />
            <span className="hidden text-[11px] font-semibold text-[#3FA38A] min-[400px]:inline">Demo</span>
          </button>
        )}

        {c && !snapshot?.needsSetup && (
          <div className="relative flex shrink-0 items-center gap-2">
            {/* Như Navbar SIU: tên + cảnh giới + tư chất cạnh ảnh đại diện */}
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="flex max-w-[168px] min-w-0 flex-col items-end gap-[3px] overflow-hidden text-right"
              tabIndex={-1}
            >
              <span className="max-w-full truncate text-[13px] leading-none font-semibold text-[#F3EEE3]">{c.daoName}</span>
              <span className="max-w-full truncate text-[11.5px] leading-none text-cyan-300/90">
                {c.realmName} · {snapshot ? subRealmLabel(snapshot) : c.subRealmName}
              </span>
              {tc && (
                <span
                  className={`max-w-full truncate rounded-full border border-[#F3EEE3]/10 bg-[#0E1017]/60 px-1.5 py-[2px] text-[10.5px] leading-none font-bold whitespace-nowrap ${tc.className}`}
                  style={tc.style as CSSProperties}
                >
                  {c.spiritRootName}
                </span>
              )}
            </button>
            <span className="relative block shrink-0">
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="relative block shrink-0 transition hover:opacity-90"
              title="Tài khoản"
              aria-label="Mở menu tài khoản"
            >
              <AvatarFrame frameId={c.equippedFrameId} element={c.primaryElement} size={50} outfitItemId={c.equippedOutfitId} />
            </button>
            {/* D-61c/D-64: lửa đạo tâm ở góc dưới phải ảnh đại diện, không nền, không số; màu theo mốc chuỗi (luaBac) như mọi chỗ khác */}
            <button
              type="button"
              onClick={moThongKe}
              title={chuoi ? `Chuỗi tu hành ${chuoi} ngày` : 'Chưa có chuỗi tu hành — luyện 1 công pháp hôm nay'}
              aria-label={`Chuỗi tu hành ${chuoi} ngày, mở thống kê`}
              className="lua-goc absolute -right-2.5 -bottom-2 h-[28px] w-[28px]"
            >
              <LuaChuoi n={chuoi} size={28} />
            </button>
            </span>

            {open && (
              <>
                {createPortal(<div className="fixed inset-0 z-[25]" onClick={() => setOpen(false)} />, document.body)}
                <div className="absolute top-full right-0 z-[100] mt-2 max-h-[80vh] w-64 space-y-3 overflow-y-auto rounded-2xl border border-[#F3EEE3]/15 bg-[#14161F] p-4 text-[#F3EEE3] shadow-2xl">
                  <div className={`flex items-center gap-3 ${snapshot?.equippedTitleId ? '' : 'border-b border-[#F3EEE3]/10'} pb-3`}>
                    <AvatarFrame frameId={c.equippedFrameId} element={c.primaryElement} size={56} outfitItemId={c.equippedOutfitId} />
                    <div className="min-w-0 overflow-hidden">
                      <h4 className="truncate text-sm font-bold">{c.daoName}</h4>
                      <p className="truncate text-[11px] text-cyan-300">
                        {c.realmName} ({snapshot ? subRealmLabel(snapshot) : c.subRealmName})
                      </p>
                      {tc && (
                        <span
                          className={`mt-1 inline-block rounded-full border border-[#F3EEE3]/10 px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase ${tc.className}`}
                          style={tc.style as CSSProperties}
                        >
                          {classInfo(c.qiClass).name}
                        </span>
                      )}
                    </div>
                  </div>
                  {/* D-67b: danh hiệu (tấm biển) đứng riêng một hàng đủ rộng, không bị cắt mất đầu biển */}
                  {snapshot?.equippedTitleId && (
                    <div className="-mt-1 flex justify-center border-b border-[#F3EEE3]/10 pb-3">
                      <DanhHieuBadge id={snapshot.equippedTitleId} size="md" />
                    </div>
                  )}

                  {/* D-60: chuỗi tu hành, bấm để mở Công pháp → Thống kê */}
                  <button type="button" onClick={moThongKe} className="flex min-h-[40px] w-full items-center gap-2 rounded-xl border border-[#3FA38A]/30 bg-[#3FA38A]/10 px-3 text-left">
                    <LuaChuoi n={chuoi} size={22} />
                    <span className="text-xs font-bold whitespace-nowrap text-[#bff0e2]">{chuoi ? `Chuỗi tu hành ${chuoi} ngày` : 'Chưa có chuỗi tu hành'}</span>
                    <span className="ml-auto text-[11px] font-medium whitespace-nowrap text-[#F3EEE3]/60">Xem ›</span>
                  </button>
                  {/* D-35: 4 lối vào Hồ sơ (khớp 4 tab con) + tài khoản */}
                  <div className="grid grid-cols-2 gap-1.5">
                    <button onClick={go(() => openHoSoTab('info'))} className={item}>
                      <User className="h-3.5 w-3.5 shrink-0 text-cyan-400" /> Nhân vật
                    </button>
                    <button onClick={go(() => openHoSoTab('inventory'))} className={item}>
                      <Backpack className="h-3.5 w-3.5 shrink-0 text-purple-400" /> Túi đồ
                    </button>
                    {/* D-68b: số phần thưởng chờ nằm ở góc trên phải nút (trước nằm trong hàng, chữ to thì tràn sang nút Xếp hạng và bị đè) */}
                    <button onClick={go(() => openHoSoTab('thanh-tuu'))} className={`${item} relative`}>
                      <Trophy className="h-3.5 w-3.5 shrink-0 text-[#E8C46A]" /> <span className="min-w-0 truncate">Thành tựu</span>
                      {claimable > 0 && (
                        <span className="absolute -top-1.5 -right-1.5 z-10 min-w-[18px] rounded-full bg-rose-500 px-1 text-center text-[11px] leading-[18px] font-bold text-white ring-2 ring-[#14161F]" aria-label={`${claimable} phần thưởng chờ nhận`}>
                          {claimable}
                        </span>
                      )}
                    </button>
                    <button onClick={go(() => openHoSoTab('xep-hang'))} className={item}>
                      <BarChart3 className="h-3.5 w-3.5 shrink-0 text-emerald-400" /> Xếp hạng
                    </button>
                    {/* D-59: lối vào màn Linh Thú (sau mở rộng nuôi Linh Thú) */}
                    <button onClick={go(() => openHoSoTab('pets'))} className={`${item} col-span-2`}>
                      <PawPrint className="h-3.5 w-3.5 shrink-0 text-emerald-300" /> Linh Thú
                      <span className="ml-auto text-[11px] font-medium text-amber-200/80">Nuôi dưỡng sắp mở</span>
                    </button>
                  </div>
                  <div className="space-y-1.5 border-t border-[#F3EEE3]/10 pt-2">
                    <PWAInstallButton compact />
                    {isAdmin && (
                      <button onClick={go(() => openHoSoTab('admin'))} className={`${item} border-rose-500/40`}>
                        <Crown className="h-3.5 w-3.5 text-rose-400" /> Thiên Đạo Lệnh (Admin)
                      </button>
                    )}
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
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
