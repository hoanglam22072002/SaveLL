import {ArrowDownToLine, ChevronRight, Wallet, Zap} from 'lucide-react';
import {DongPhuHero} from '../components/DongPhuHero';
import {ITEM_ICONS} from '../config/ngoaiHinh';
import {balance} from '../config/balance';
import {breakthroughStatus, canBreak} from '../data/tuLuyen';
import {formatNumber, formatPercent, formatVnd} from '../lib/format';
import {useAppStore} from '../store/useAppStore';

/**
 * D-34 — Động phủ gọn: cảnh tu luyện + dải cảnh giới (đè đáy ảnh, có nút Đột phá),
 * rồi Túi Càn Khôn (số dư, thao tác chính) ngay dưới, không phải cuộn.
 */
export function DongPhuScreen() {
  const snapshot = useAppStore((s) => s.snapshot);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const setBalanceSheetOpen = useAppStore((s) => s.setBalanceSheetOpen);
  const openDemoScreen = useAppStore((s) => s.openDemoScreen);
  const collectIdleQiMock = useAppStore((s) => s.collectIdleQiMock);
  const adminSkip = useAppStore((s) => s.isAdmin && s.adminCfg.skipConditions);

  if (!snapshot) return null;

  const {character, currentBalance, goal, missions, idleArray} = snapshot;
  const completedMissions = missions.filter((m) => m.completed).length;
  const totalMissions = missions.length;

  const realmIdx = Math.max(0, balance.realms.findIndex((r) => r.key === character.realmKey));
  const nextRealm = balance.realms[realmIdx + 1];
  const xpTarget = nextRealm ? nextRealm.threshold : character.cultivationXp;
  const xpRatio = nextRealm ? Math.min(1, Math.max(0, character.cultivationXp / Math.max(1, nextRealm.threshold))) : 1;
  const status = breakthroughStatus(snapshot);
  const canGo = status ? canBreak(status, adminSkip) : false;

  const periodProgress =
    goal.periodTargetAmount > 0 ? Math.min(1, goal.periodSavedAmount / goal.periodTargetAmount) : 0;
  const goalProgress =
    goal.targetAmount > 0 ? Math.min(1, currentBalance / goal.targetAmount) : 0;
  const pendingXp = idleArray.pendingCultivationXp;

  return (
    <div className="space-y-3 px-4 pt-4 pb-6">
      {/* Khung cảnh Động phủ (US-37) + dải cảnh giới */}
      <DongPhuHero character={character}>
        <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#14161F] via-[#14161F]/90 to-transparent px-4 pt-7 pb-3">
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="truncate text-[14px] font-semibold text-[#7fd6bf]">
                {character.realmName} · {character.subRealmName}
              </div>
              <div
                className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-black/50"
                role="progressbar"
                aria-valuenow={character.cultivationXp}
                aria-valuemin={0}
                aria-valuemax={xpTarget}
                aria-label="Tiến độ tu vi"
              >
                <div className="h-full rounded-full bg-[#3FA38A] transition-[width] duration-300" style={{width: `${Math.round(xpRatio * 100)}%`}} />
              </div>
              <div className="mt-1 flex justify-between gap-2 text-[10px] whitespace-nowrap tabular-nums text-[#F3EEE3]/60">
                <span>
                  {formatNumber(character.cultivationXp)}
                  {nextRealm ? `/${formatNumber(nextRealm.threshold)}` : ''} tu vi
                </span>
                <span className="shrink-0">{formatNumber(character.daoAgeDays)} ngày tuổi đạo</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('canh-gioi')}
              className={`flex min-h-[40px] shrink-0 items-center gap-1 rounded-xl px-3 text-xs font-bold ${
                canGo
                  ? 'animate-pulse bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 text-white shadow-lg'
                  : 'border border-[#F3EEE3]/15 bg-black/40 text-[#F3EEE3]/80'
              }`}
            >
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              {status ? 'Đột phá' : 'Cảnh giới'}
            </button>
          </div>
        </div>
      </DongPhuHero>

      {/* Túi Càn Khôn — thao tác chính, đặt ngay dưới cảnh */}
      <section aria-label="Túi Càn Khôn" className="rounded-2xl border border-[#3FA38A]/30 bg-[#1B1E2A] p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#F3EEE3]/65">Linh thạch (số dư tiết kiệm)</p>
            <p className="tabular-nums mt-0.5 text-2xl font-bold text-[#F3EEE3]">{formatVnd(currentBalance)}</p>
          </div>
          <img src={ITEM_ICONS.linhThach} alt="" width={28} height={28} className="h-7 w-7 shrink-0" />
        </div>

        <button
          type="button"
          onClick={() => setBalanceSheetOpen(true)}
          className="mt-3 flex min-h-[50px] w-full items-center justify-center rounded-xl bg-[#3FA38A] px-4 py-3 text-sm font-semibold text-[#14161F] transition-colors hover:bg-[#49b399] active:scale-[0.99]"
        >
          Cập nhật số dư
        </button>

        <div className="mt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={collectIdleQiMock}
            disabled={pendingXp <= 0}
            className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#3FA38A]/50 bg-[#14161F] px-2 text-xs font-semibold text-[#3FA38A] transition-colors hover:bg-[#222635] disabled:opacity-50"
          >
            <ArrowDownToLine className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Thu linh khí +{formatNumber(pendingXp)}
          </button>
          <button
            type="button"
            onClick={() => openDemoScreen('income-receive')}
            className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#D9A441]/40 bg-[#14161F] px-2 text-xs font-semibold text-[#E8C46A] transition-colors hover:bg-[#222635]"
          >
            <Wallet className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Lương vừa về?
          </button>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-[#F3EEE3]/55">
          <span className="tabular-nums">
            Tụ Linh Trận {idleArray.accumulatedHours}/{balance.idle.maxHours} giờ
          </span>
          <button
            type="button"
            onClick={() => openDemoScreen('withdraw')}
            className="min-h-[36px] px-1 font-medium text-[#F3EEE3]/70 hover:text-[#F3EEE3]"
          >
            Rút linh thạch
          </button>
        </div>
      </section>

      {/* Nhiệm vụ ngày (bấm để sang tab Nhiệm vụ) */}
      <button
        type="button"
        onClick={() => setActiveTab('nhiem-vu')}
        className="flex min-h-[52px] w-full items-center justify-between gap-3 rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] px-4 py-3 text-left transition-colors hover:border-[#3FA38A]/45"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#F3EEE3]">Nhiệm vụ ngày</span>
            <span className="tabular-nums font-semibold text-[#D9A441]">
              {completedMissions}/{totalMissions}
            </span>
          </div>
          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#14161F]">
            <div
              className="h-full rounded-full bg-[#D9A441] transition-[width] duration-300"
              style={{width: `${Math.round((completedMissions / Math.max(1, totalMissions)) * 100)}%`}}
            />
          </div>
        </div>
        <ChevronRight className="h-4 w-4 shrink-0 text-[#F3EEE3]/50" aria-hidden="true" />
      </button>

      {/* Tiến độ kỳ này & quỹ mục tiêu */}
      <section aria-label="Tiến độ kỳ tiết kiệm" className="rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-4">
        <h2 className="font-display text-sm font-semibold text-[#F3EEE3]">Tiến độ kỳ này</h2>
        <div className="mt-3 space-y-3">
          <div>
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="text-[#F3EEE3]/75">Đã để dành kỳ này (mục tiêu {formatPercent(goal.savePercent)} thu nhập)</span>
              <span className="tabular-nums shrink-0 font-semibold text-[#3FA38A]">{formatPercent(periodProgress)}</span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#14161F]">
              <div className="h-full rounded-full bg-[#3FA38A]" style={{width: `${Math.round(periodProgress * 100)}%`}} />
            </div>
            <p className="tabular-nums mt-1 text-xs text-[#F3EEE3]/60">
              {formatVnd(goal.periodSavedAmount)} / {formatVnd(goal.periodTargetAmount)}
            </p>
          </div>

          <div className="border-t border-[#F3EEE3]/8 pt-3">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="text-[#F3EEE3]/75">{goal.name}</span>
              <span className="tabular-nums shrink-0 font-semibold text-[#F3EEE3]">{formatPercent(goalProgress)}</span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#14161F]">
              <div className="h-full rounded-full bg-[#D9A441]" style={{width: `${Math.round(goalProgress * 100)}%`}} />
            </div>
            <p className="tabular-nums mt-1 text-xs text-[#F3EEE3]/60">
              {formatVnd(currentBalance)} / {formatVnd(goal.targetAmount)}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
