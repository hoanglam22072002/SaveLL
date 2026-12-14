import {Check, Circle, Coins} from 'lucide-react';
import {balance} from '../config/balance';
import {formatNumber} from '../lib/format';
import {useAppStore} from '../store/useAppStore';

export function NhiemVuScreen() {
  const snapshot = useAppStore((s) => s.snapshot);
  const toggleMissionMock = useAppStore((s) => s.toggleMissionMock);

  if (!snapshot) return null;

  const {character, missions, streakCalendar} = snapshot;
  const completedCount = missions.filter((m) => m.completed).length;
  const totalCount = missions.length;
  const allCompleted = completedCount === totalCount;

  return (
    <div className="space-y-4 px-4 pt-4 pb-6">
      {/* Số dư CH ở góc trên */}
      <div className="flex items-center justify-between rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] px-4 py-3">
        <div>
          <p className="text-xs text-[#F3EEE3]/65">Công đức tích lũy hôm nay</p>
          <p className="tabular-nums mt-0.5 text-sm font-semibold text-[#F3EEE3]">
            {completedCount}/{totalCount} nhiệm vụ · Chuỗi {character.streakDays} ngày
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-right">
          <Coins className="h-4 w-4 text-[#D9A441]" aria-hidden="true" />
          <span className="tabular-nums text-base font-bold text-[#D9A441]">
            {formatNumber(character.meritPoints)} CH
          </span>
        </div>
      </div>

      {/* Lịch 7 ô chuỗi */}
      <section
        aria-label="Lịch chuỗi 7 ngày"
        className="rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-4"
      >
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-sm font-semibold text-[#F3EEE3]">
            Chuỗi 7 ngày tu luyện
          </h2>
          <span className="tabular-nums text-xs text-[#D9A441]">
            Mốc 7 ngày: +{balance.mission.rewards.streak7} CH
          </span>
        </div>

        <div className="mt-3 grid grid-cols-7 gap-1.5">
          {streakCalendar.map((day) => (
            <div
              key={day.dateLabel}
              className={`flex flex-col items-center justify-center rounded-xl border py-2 text-center ${
                day.completed
                  ? 'border-[#3FA38A]/60 bg-[#3FA38A]/15 text-[#F3EEE3]'
                  : day.isToday
                    ? 'border-[#D9A441]/60 bg-[#14161F] text-[#D9A441]'
                    : 'border-[#F3EEE3]/10 bg-[#14161F] text-[#F3EEE3]/45'
              }`}
            >
              <span className="text-[11px] font-medium">{day.label}</span>
              <span className="tabular-nums mt-0.5 text-[10px] opacity-80">{day.dateLabel}</span>
              <span className="mt-1 flex h-4 w-4 items-center justify-center">
                {day.completed ? (
                  <Check className="h-3.5 w-3.5 text-[#3FA38A]" aria-label="Đã hoàn thành" />
                ) : (
                  <Circle className="h-3 w-3 opacity-35" aria-hidden="true" />
                )}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Thưởng Viên mãn ngày */}
      <section
        aria-label="Thưởng Viên mãn ngày"
        className={`rounded-2xl border p-4 ${
          allCompleted
            ? 'border-[#D9A441]/60 bg-[#D9A441]/10'
            : 'border-[#F3EEE3]/10 bg-[#1B1E2A]'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-sm font-semibold text-[#F3EEE3]">
              Viên mãn ngày ({completedCount}/{totalCount})
            </h2>
            <p className="mt-0.5 text-xs text-[#F3EEE3]/70">
              Làm đủ {totalCount} nhiệm vụ là tự cộng thưởng thêm{' '}
              <span className="tabular-nums font-semibold text-[#D9A441]">
                +{balance.mission.rewards.fullDay} CH
              </span>
            </p>
          </div>
          {/* D-24: đủ 5 nhiệm vụ thì thưởng Viên mãn tự cộng khi bấm nhiệm vụ cuối (bỏ đánh dấu thì trừ lại). */}
          <span
            className={`flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-semibold ${
              allCompleted
                ? 'border border-[#D9A441]/60 bg-[#D9A441]/15 text-[#E8C46A]'
                : 'border border-[#F3EEE3]/10 bg-[#14161F] text-[#F3EEE3]/40'
            }`}
          >
            {allCompleted ? <><Check className="h-3.5 w-3.5" /> Đã nhận</> : 'Chưa đủ'}
          </span>
        </div>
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
              <p className="mt-1 text-[11px] text-[#3FA38A]">
                {mission.completed ? 'Đã hoàn thành' : 'Chưa xác nhận'}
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
    </div>
  );
}
