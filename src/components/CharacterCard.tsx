import {Zap} from 'lucide-react';
import type {CSSProperties} from 'react';
import {AvatarFrame} from './AvatarFrame';
import {DanhHieuBadge} from './DanhHieuBadge';
import {balance} from '../config/balance';
import {rootNameStyle} from '../config/linhCan';
import {formatNumber} from '../lib/format';
import type {Character} from '../types';

interface CharacterCardProps {
  character: Character;
  /** D-36: danh hiệu đang dùng (mã thành tựu). */
  titleId?: string | null;
  /** Đủ điều kiện đột phá thì nút sáng nhấp nháy. */
  canBreak: boolean;
  /** Còn cảnh giới kế tiếp (chưa viên mãn). */
  hasNext: boolean;
  onBreak: () => void;
  /** D-39: tên tiểu cảnh giới hiển thị (Viên Mãn ghi đè Đỉnh Phong). */
  subLabel?: string;
}

/**
 * D-35 — Thẻ nhân vật gọn ở Động phủ: ảnh đại diện + khung, cảnh giới, tư chất, tuổi đạo, thanh tu vi, nút Đột phá.
 * Tên đạo hữu đã có ở thanh trên nên không lặp lại.
 */
export function CharacterCard({character, titleId, canBreak, hasNext, onBreak, subLabel}: CharacterCardProps) {
  const realmIdx = Math.max(0, balance.realms.findIndex((r) => r.key === character.realmKey));
  const next = balance.realms[realmIdx + 1];
  const ratio = next ? Math.min(1, Math.max(0, character.cultivationXp / Math.max(1, next.threshold))) : 1;
  const tc = rootNameStyle(character.qiClass, character.qiGrade);

  return (
    <section aria-label="Thông tin tu sĩ" className="flex items-center gap-3 rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-3">
      <div className="shrink-0">
        <AvatarFrame frameId={character.equippedFrameId} element={character.primaryElement} size={58} outfitItemId={character.equippedOutfitId} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[14px] font-semibold text-[#7fd6bf]">
            {character.realmName} · {subLabel ?? character.subRealmName}
          </span>
          <button
            type="button"
            onClick={onBreak}
            className={`relative flex min-h-[36px] shrink-0 items-center gap-1 overflow-hidden rounded-lg px-2.5 text-xs font-bold ${
              canBreak
                ? 'bg-gradient-to-b from-[#E8C46A] to-[#C98F2E] text-[#14161F] shadow-[0_2px_10px_rgba(217,164,65,0.45)] active:scale-[0.97]'
                : 'border border-[#F3EEE3]/15 text-[#F3EEE3]/75'
            }`}
          >
            {canBreak && <span aria-hidden="true" className="bac-quet" />}
            <Zap className="relative h-3 w-3" aria-hidden="true" />
            {hasNext ? 'Đột phá' : 'Cảnh giới'}
          </button>
        </div>
        <div className="mt-1 flex min-w-0 flex-wrap items-center gap-1.5 text-[11.5px] text-[#F3EEE3]/55">
          <span
            className={`truncate rounded border border-[#F3EEE3]/10 bg-[#0E1017]/60 px-1.5 py-[1px] text-[11px] font-bold ${tc.className}`}
            style={tc.style as CSSProperties}
          >
            {character.spiritRootName}
          </span>
          {titleId ? (
            <DanhHieuBadge id={titleId} size="sm" />
          ) : (
            <span className="shrink-0">· {formatNumber(character.daoAgeDays)} ngày tuổi đạo</span>
          )}
        </div>
        <div
          className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#14161F]"
          role="progressbar"
          aria-valuenow={character.cultivationXp}
          aria-valuemin={0}
          aria-valuemax={next ? next.threshold : character.cultivationXp}
          aria-label="Tiến độ tu vi"
        >
          <div className="h-full rounded-full bg-gradient-to-r from-[#3FA38A] to-[#7fd6bf] transition-[width] duration-300" style={{width: `${Math.round(ratio * 100)}%`}} />
        </div>
        <div className="mt-1 flex flex-wrap justify-between gap-x-2 text-[11px] tabular-nums text-[#F3EEE3]/70">
          <span className="whitespace-nowrap">
            {formatNumber(character.cultivationXp)}
            {next ? ` / ${formatNumber(next.threshold)}` : ''} tu vi
          </span>
          <span className="whitespace-nowrap">{next ? `${Math.floor(ratio * 100)}% tới ${next.name}` : 'Viên mãn'}</span>
        </div>
      </div>
    </section>
  );
}
