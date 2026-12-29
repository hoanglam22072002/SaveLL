import {balance} from '../../config/balance';
import type {Medal} from '../../types';

/** Bộ sưu tập huân chương (D-27: chuyển từ tab Cảnh giới sang tab Thành tựu). D-69: ảnh huân chương vẽ theo độ hiếm. */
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

        <div className="mt-3 grid grid-cols-3 gap-2">
          {medals.map((medal) => (
            <div
              key={medal.id}
              className={`hc-o hc-o-${medal.rarityKey} flex flex-col items-center rounded-xl border px-1.5 pt-2 pb-2.5 text-center ${
                medal.owned ? 'hc-co' : 'hc-chua border-[#F3EEE3]/10 bg-[#14161F]/60'
              }`}
            >
              <img src={`/assets/ngoai-hinh/huan-chuong/hc-${medal.rarityKey}.webp`} alt="" className="hc-anh h-16 w-16 object-contain" />
              <p className={`mt-1 text-[11.5px] leading-tight font-semibold ${medal.owned ? 'text-[#F3EEE3]' : 'text-[#F3EEE3]/55'}`}>
                {medal.owned ? medal.name : 'Chưa khai mở'}
              </p>
              <p className={`hc-nhan-${medal.rarityKey} mt-0.5 text-[11px] font-medium`}>{medal.rarityName}</p>
              <p className="tabular-nums text-[11px] text-[#3FA38A]">+{medal.buffPercent}% tụ linh</p>
            </div>
          ))}
        </div>
      </section>
  );
}
