import {Check, ChevronRight, Circle, Coins} from 'lucide-react';
import {balance} from '../config/balance';
import {formatNumber} from '../lib/format';
import {useAppStore} from '../store/useAppStore';

export function NhiemVuScreen() {
  const snapshot = useAppStore((s) => s.snapshot);
  const toggleMissionMock = useAppStore((s) => s.toggleMissionMock);
  const setActiveTab = useAppStore((s) => s.setActiveTab);

  if (!snapshot) return null;

  const {character, missions, streakCalendar} = snapshot;
  const completedCount = missions.filter((m) => m.completed).length;
  const totalCount = missions.length;
  const allCompleted = completedCount === totalCount;

  return (
    <div className="space-y-4 px-4 pt-4 pb-6">
      {/* D-34: một khối tóm tắt — hôm nay, CH, chuỗi 7 ngày, thưởng viên mãn */}
      <section
        aria-label="Tóm tắt nhiệm vụ hôm nay"
        className={`rounded-2xl border p-4 ${allCompleted ? 'border-[#D9A441]/50 bg-[#D9A441]/8' : 'border-[#F3EEE3]/10 bg-[#1B1E2A]'}`}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#F3EEE3]/60">Hôm nay</p>
            <p className="tabular-nums mt-0.5 text-sm font-semibold text-[#F3EEE3]">
              {completedCount}/{totalCount} nhiệm vụ · Chuỗi {character.streakDays} ngày
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 whitespace-nowrap">
            <Coins className="h-4 w-4 text-[#D9A441]" aria-hidden="true" />
            <span className="tabular-nums text-base font-bold text-[#D9A441]">{formatNumber(character.meritPoints)} CH</span>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-7 gap-1" aria-label="Lịch chuỗi 7 ngày">
          {streakCalendar.map((day) => (
            <div
              key={day.dateLabel}
              title={day.dateLabel}
              className={`flex flex-col items-center gap-0.5 rounded-lg border py-1 ${
                day.completed
                  ? 'border-[#3FA38A]/50 bg-[#3FA38A]/15 text-[#F3EEE3]'
                  : day.isToday
                    ? 'border-[#D9A441]/60 text-[#D9A441]'
                    : 'border-[#F3EEE3]/10 text-[#F3EEE3]/40'
              }`}
            >
              <span className="text-[11px] font-medium">{day.label}</span>
              {day.completed ? (
                <Check className="h-3 w-3 text-[#3FA38A]" aria-label="Đã hoàn thành" />
              ) : (
                <Circle className="h-2.5 w-2.5 opacity-40" aria-hidden="true" />
              )}
            </div>
          ))}
        </div>

        <p className="mt-2.5 text-[11px] text-[#F3EEE3]/60">
          Đủ {totalCount} nhiệm vụ:{' '}
          <span className={`font-semibold ${allCompleted ? 'text-[#E8C46A]' : 'text-[#D9A441]'}`}>
            +{balance.mission.rewards.fullDay} CH{allCompleted && <Check className="ml-0.5 inline h-3 w-3 align-[-0.1em]" aria-label="đã đủ" />}
          </span>
          {' · '}Mốc 7 ngày: <span className="font-semibold text-[#D9A441]">+{balance.mission.rewards.streak7} CH</span>
        </p>
      </section>

      {/* Danh sách 5 nhiệm vụ ngày */}
      <section aria-label="Danh sách nhiệm vụ ngày" className="space-y-2.5">
        {missions.map((mission) => (
          <div
            key={mission.id}
            className="flex items-center justify-between gap-3 rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-3.5"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-2">
                <h3 className="text-sm font-semibold text-[#F3EEE3]">{mission.title}</h3>
                <span className="tabular-nums shrink-0 text-xs font-semibold text-[#D9A441]">
                  +{mission.meritReward} CH
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#F3EEE3]/65">
                {mission.description}
              </p>
            </div>

            <button
              type="button"
              onClick={() => toggleMissionMock(mission.id)}
              className={`min-h-[44px] shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                mission.completed
                  ? 'border border-[#3FA38A]/50 bg-[#14161F] text-[#3FA38A]'
                  : 'bg-[#3FA38A] text-[#14161F] hover:bg-[#49b399]'
              }`}
            >
              {mission.completed ? 'Đã xong' : 'Xác nhận'}
            </button>
          </div>
        ))}
      </section>

      {/* D-48: Tích Tiểu chuyển sang tab Công pháp (là một Công pháp) */}
      <button
        type="button"
        onClick={() => setActiveTab('cong-phap')}
        className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] px-4 text-left text-xs text-[#F3EEE3]/75"
      >
        <span>Tích Tiểu và các thói quen luyện ở tab Công pháp</span>
        <ChevronRight className="h-4 w-4 shrink-0 text-[#F3EEE3]/60" aria-hidden="true" />
      </button>
    </div>
  );
}
