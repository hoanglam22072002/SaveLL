import {ArrowDownToLine, ChevronRight, Sparkles} from 'lucide-react';
import {CharacterCard} from '../components/CharacterCard';
import {DongPhuHero} from '../components/DongPhuHero';
import {ITEM_ICONS} from '../config/ngoaiHinh';
import {balance} from '../config/balance';
import {formatNumber, formatPercent, formatVnd} from '../lib/format';
import {useAppStore} from '../store/useAppStore';

export function DongPhuScreen() {
  const snapshot = useAppStore((s) => s.snapshot);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const setBalanceSheetOpen = useAppStore((s) => s.setBalanceSheetOpen);
  const openDemoScreen = useAppStore((s) => s.openDemoScreen);
  const collectIdleQiMock = useAppStore((s) => s.collectIdleQiMock);

  if (!snapshot) return null;

  const {character, currentBalance, goal, missions, idleArray, shopItems} = snapshot;
  const completedMissions = missions.filter((m) => m.completed).length;
  const totalMissions = missions.length;

  const periodProgress =
    goal.periodTargetAmount > 0 ? Math.min(1, goal.periodSavedAmount / goal.periodTargetAmount) : 0;
  const goalProgress =
    goal.targetAmount > 0 ? Math.min(1, currentBalance / goal.targetAmount) : 0;

  return (
    <div className="space-y-4 px-4 pt-4 pb-6">
      {/* Khung cảnh Động phủ (US-37) */}
      <DongPhuHero character={character} />

      {/* Thẻ đạo hữu */}
      <CharacterCard character={character} shopItems={shopItems} />

      {/* Thanh tiến độ nhiệm vụ ngày (bấm để sang tab Nhiệm vụ) */}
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

      {/* Thẻ tiến độ kỳ này & quỹ mục tiêu */}
      <section
        aria-label="Tiến độ kỳ tiết kiệm"
        className="rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-4"
      >
        <h2 className="font-display text-sm font-semibold text-[#F3EEE3]">
          Tiến độ kỳ này
        </h2>
        <div className="mt-3 space-y-3">
          <div>
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="text-[#F3EEE3]/75">
                Đã để dành kỳ này (mục tiêu {formatPercent(goal.savePercent)} thu nhập)
              </span>
              <span className="tabular-nums shrink-0 font-semibold text-[#3FA38A]">
                {formatPercent(periodProgress)}
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#14161F]">
              <div
                className="h-full rounded-full bg-[#3FA38A]"
                style={{width: `${Math.round(periodProgress * 100)}%`}}
              />
            </div>
            <p className="tabular-nums mt-1 text-xs text-[#F3EEE3]/60">
              {formatVnd(goal.periodSavedAmount)} / {formatVnd(goal.periodTargetAmount)}
            </p>
          </div>

          <div className="border-t border-[#F3EEE3]/8 pt-3">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="text-[#F3EEE3]/75">{goal.name}</span>
              <span className="tabular-nums shrink-0 font-semibold text-[#F3EEE3]">
                {formatPercent(goalProgress)}
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#14161F]">
              <div
                className="h-full rounded-full bg-[#D9A441]"
                style={{width: `${Math.round(goalProgress * 100)}%`}}
              />
            </div>
            <p className="tabular-nums mt-1 text-xs text-[#F3EEE3]/60">
              {formatVnd(currentBalance)} / {formatVnd(goal.targetAmount)}
            </p>
          </div>
        </div>
      </section>

      {/* Tụ Linh Trận & Túi Càn Khôn đặt ở nửa dưới màn hình (thumb zone) */}
      <section
        aria-label="Tụ Linh Trận"
        className="rounded-2xl border border-[#3FA38A]/30 bg-[#1B1E2A] p-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-semibold text-[#F3EEE3]">
              Tụ Linh Trận
            </h2>
            <p className="tabular-nums mt-0.5 text-xs text-[#F3EEE3]/65">
              Đã tích {idleArray.accumulatedHours}/{balance.idle.maxHours} giờ · Chờ thu{' '}
              <span className="font-semibold text-[#3FA38A]">
                +{formatNumber(idleArray.pendingCultivationXp)} tu vi
              </span>
            </p>
          </div>
          <Sparkles className="h-5 w-5 shrink-0 text-[#3FA38A]" aria-hidden="true" />
        </div>

        <button
          type="button"
          onClick={collectIdleQiMock}
          className="mt-3 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#3FA38A]/50 bg-[#14161F] px-4 py-2.5 text-sm font-semibold text-[#3FA38A] transition-colors hover:bg-[#222635] active:scale-[0.99]"
        >
          <ArrowDownToLine className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Thu linh khí (+{formatNumber(idleArray.pendingCultivationXp)} tu vi)
          </span>
        </button>
      </section>

      {/* Thẻ Túi Càn Khôn - thao tác chính lớn nhất ở vùng ngón cái */}
      <section
        aria-label="Túi Càn Khôn"
        className="rounded-2xl border border-[#F3EEE3]/12 bg-[#1B1E2A] p-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-[#F3EEE3]/65">Túi Càn Khôn (Linh thạch)</p>
            <p className="tabular-nums mt-1 text-2xl font-bold text-[#F3EEE3]">
              {formatVnd(currentBalance)}
            </p>
          </div>
          <img src={ITEM_ICONS.linhThach} alt="" width={28} height={28} className="h-7 w-7 shrink-0" />
        </div>

        <button
          type="button"
          onClick={() => setBalanceSheetOpen(true)}
          className="mt-4 flex min-h-[50px] w-full items-center justify-center rounded-xl bg-[#3FA38A] px-4 py-3 text-sm font-semibold text-[#14161F] transition-colors hover:bg-[#49b399] active:scale-[0.99]"
        >
          Cập nhật số dư
        </button>

        <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
          <button
            type="button"
            onClick={() => openDemoScreen('income-receive')}
            className="min-h-[44px] px-2 font-medium text-[#3FA38A] hover:underline"
          >
            Lương vừa về?
          </button>
          <button
            type="button"
            onClick={() => openDemoScreen('withdraw')}
            className="min-h-[44px] px-2 font-medium text-[#F3EEE3]/70 hover:text-[#F3EEE3]"
          >
            Rút linh thạch
          </button>
        </div>
      </section>
    </div>
  );
}
