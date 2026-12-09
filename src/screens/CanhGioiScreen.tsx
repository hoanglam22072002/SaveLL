import {Award, CheckCircle2, Circle, Lock} from 'lucide-react';
import {balance} from '../config/balance';
import {formatNumber} from '../lib/format';
import {useAppStore} from '../store/useAppStore';

export function CanhGioiScreen() {
  const snapshot = useAppStore((s) => s.snapshot);
  const showToast = useAppStore((s) => s.showToast);

  if (!snapshot) return null;

  const {character, medals, withdrawContext} = snapshot;
  const currentIdx = balance.realms.findIndex((r) => r.key === character.realmKey);
  const nextRealm = balance.realms[currentIdx + 1] ?? null;

  const missingXp = nextRealm ? Math.max(0, nextRealm.threshold - character.cultivationXp) : 0;
  const missingDays = nextRealm ? Math.max(0, nextRealm.minDaysAge - character.daoAgeDays) : 0;

  let tribulationLabel = 'Không yêu cầu';
  let tribulationMissing = '';
  let tribulationDone = true;

  if (nextRealm?.tribulation) {
    const trib = nextRealm.tribulation as {
      minDeposits?: number;
      streakDays?: number;
      goalPeriods?: number;
      reconciles?: number;
      goalsCompleted?: number;
    };
    if (trib.minDeposits !== undefined) {
      tribulationLabel = `Nạp tiết kiệm tối thiểu ${trib.minDeposits} lần`;
      const missing = Math.max(0, trib.minDeposits - withdrawContext.depositCount);
      tribulationDone = missing === 0;
      tribulationMissing = tribulationDone ? 'Đã đạt' : `Còn thiếu ${missing} lần nạp`;
    } else if (trib.streakDays !== undefined) {
      tribulationLabel = `Chuỗi ${trib.streakDays} ngày`;
      const missing = Math.max(0, trib.streakDays - character.streakDays);
      tribulationDone = missing === 0;
      tribulationMissing = tribulationDone ? 'Đã đạt' : `Còn thiếu ${missing} ngày`;
    }
  }

  const ownedCount = medals.filter((m) => m.owned).length;

  return (
    <div className="space-y-4 px-4 pt-4 pb-6">
      {/* Checklist 3 điều kiện độ kiếp */}
      {nextRealm && (
        <section
          aria-label="Điều kiện độ kiếp"
          className="rounded-2xl border border-[#D9A441]/40 bg-[#1B1E2A] p-4"
        >
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-[#F3EEE3]">
              Độ kiếp lên {nextRealm.name}
            </h2>
            <span className="text-xs text-[#D9A441]">3 điều kiện</span>
          </div>

          <ul className="mt-3 space-y-2.5 text-sm">
            <li className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2">
                {missingXp === 0 ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3FA38A]" aria-hidden="true" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#F3EEE3]/40" aria-hidden="true" />
                )}
                <div>
                  <p className="font-medium text-[#F3EEE3]">
                    Tu vi đạt {formatNumber(nextRealm.threshold)}
                  </p>
                  <p className="tabular-nums text-xs text-[#F3EEE3]/65">
                    {missingXp === 0
                      ? 'Đã đủ tu vi'
                      : `Còn thiếu ${formatNumber(missingXp)} tu vi`}
                  </p>
                </div>
              </div>
            </li>

            <li className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2">
                {missingDays === 0 ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3FA38A]" aria-hidden="true" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#F3EEE3]/40" aria-hidden="true" />
                )}
                <div>
                  <p className="font-medium text-[#F3EEE3]">
                    Tuổi đạo tối thiểu {nextRealm.minDaysAge} ngày
                  </p>
                  <p className="tabular-nums text-xs text-[#F3EEE3]/65">
                    {missingDays === 0
                      ? 'Đã đủ tuổi đạo'
                      : `Còn thiếu ${formatNumber(missingDays)} ngày`}
                  </p>
                </div>
              </div>
            </li>

            <li className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2">
                {tribulationDone ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3FA38A]" aria-hidden="true" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#F3EEE3]/40" aria-hidden="true" />
                )}
                <div>
                  <p className="font-medium text-[#F3EEE3]">Thiên kiếp: {tribulationLabel}</p>
                  <p className="text-xs text-[#F3EEE3]/65">{tribulationMissing}</p>
                </div>
              </div>
            </li>
          </ul>

          <button
            type="button"
            onClick={() =>
              showToast('Chưa đủ điều kiện độ kiếp — quy trình độ kiếp sẽ làm ở US-17')
            }
            className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#F3EEE3]/15 bg-[#14161F] px-4 py-2.5 text-sm font-semibold text-[#F3EEE3]/50"
          >
            <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Độ kiếp (Đang khóa · US-17)</span>
          </button>
        </section>
      )}

      {/* Danh sách 9 đại cảnh giới */}
      <section
        aria-label="9 đại cảnh giới"
        className="rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-4"
      >
        <h2 className="font-display text-sm font-semibold text-[#F3EEE3]">
          Cửu Đại Cảnh Giới
        </h2>
        <div className="mt-3 divide-y divide-[#F3EEE3]/8">
          {balance.realms.map((realm, index) => {
            const isCurrent = realm.key === character.realmKey;
            const isPassed = index < currentIdx;
            return (
              <div
                key={realm.key}
                className={`flex items-center justify-between gap-3 py-2.5 ${
                  isCurrent ? 'text-[#F3EEE3]' : 'text-[#F3EEE3]/60'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span
                      className={`text-sm font-semibold ${
                        isCurrent ? 'text-[#3FA38A]' : ''
                      }`}
                    >
                      {index + 1}. {realm.name}
                    </span>
                    {isCurrent && (
                      <span className="text-xs font-medium text-[#D9A441]">
                        · Hiện tại ({character.subRealmName})
                      </span>
                    )}
                    {isPassed && <span className="text-xs text-[#3FA38A]">· Đã qua</span>}
                  </div>
                </div>
                <div className="tabular-nums shrink-0 text-right text-xs">
                  <span>{formatNumber(realm.threshold)} tu vi</span>
                  <span className="mx-1" aria-hidden="true">
                    ·
                  </span>
                  <span>{formatNumber(realm.minDaysAge)} ngày</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Lưới bộ sưu tập 14 huân chương */}
      <section
        aria-label="Bộ sưu tập 14 huân chương"
        className="rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-4"
      >
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-sm font-semibold text-[#F3EEE3]">
            Bộ sưu tập huân chương ({ownedCount}/{medals.length})
          </h2>
          <span className="tabular-nums text-xs text-[#F3EEE3]/60">
            Trần buff +{Math.round(balance.medal.buffCap * 100)}%
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {medals.map((medal) => (
            <div
              key={medal.id}
              className={`rounded-xl border p-3 ${
                medal.owned
                  ? 'border-[#D9A441]/55 bg-[#14161F]'
                  : 'border-[#F3EEE3]/10 bg-[#14161F]/60'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <Award
                  className={`h-4 w-4 shrink-0 ${
                    medal.owned ? 'text-[#D9A441]' : 'text-[#F3EEE3]/30'
                  }`}
                  aria-hidden="true"
                />
                <span className="text-[11px] font-medium text-[#F3EEE3]/65">
                  {medal.rarityName}
                </span>
              </div>
              <p
                className={`mt-2 text-xs font-semibold ${
                  medal.owned ? 'text-[#F3EEE3]' : 'text-[#F3EEE3]/45'
                }`}
              >
                {medal.owned ? medal.name : '? (Chưa khai mở)'}
              </p>
              <p className="tabular-nums mt-0.5 text-[11px] text-[#3FA38A]">
                +{medal.buffPercent}% tụ linh
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
