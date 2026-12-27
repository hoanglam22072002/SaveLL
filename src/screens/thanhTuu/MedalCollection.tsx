import {Award} from 'lucide-react';
import {balance} from '../../config/balance';
import type {Medal} from '../../types';

/** Bộ sưu tập huân chương (D-27: chuyển từ tab Cảnh giới sang tab Thành tựu). */
export function MedalCollection({medals}: {medals: Medal[]}) {
  const ownedCount = medals.filter((m) => m.owned).length;
  return (
      <section
        aria-label="Bộ sưu tập huân chương"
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
                  medal.owned ? 'text-[#F3EEE3]' : 'text-[#F3EEE3]/60'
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
  );
}
