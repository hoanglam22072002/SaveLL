import {VeIcon} from '../../components/VeIcon';
import {useState} from 'react';
import {canSpin} from '../../data/nguyenThan';
import {useAppStore} from '../../store/useAppStore';
import {VongQuayNguyenThan} from './VongQuayNguyenThan';

/** D-40: đã lên Nguyên Anh mà chưa quay → thẻ mời mở Vòng Quay Nguyên Thần (Động phủ, màn Đột phá). */
export function NguyenThanBanner() {
  const snapshot = useAppStore((s) => s.snapshot);
  const [open, setOpen] = useState(false);
  if (!snapshot || (!canSpin(snapshot) && !open)) return null;
  return (
    <>
      {canSpin(snapshot) && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="nt-moi flex w-full items-center gap-3 rounded-2xl border border-amber-300/50 bg-gradient-to-r from-amber-500/20 via-rose-500/15 to-purple-600/20 p-3 text-left"
        >
          <VeIcon name="nguyen-than" className="h-9 w-9" />
          <span>
            <span className="block text-sm font-bold text-amber-200">Nguyên Thần xuất khiếu</span>
            <span className="block text-[11px] text-[#F3EEE3]/70">Đã thành Nguyên Anh — quay miễn phí 1 lần để ngưng tụ Nguyên Thần.</span>
          </span>
        </button>
      )}
      {open && <VongQuayNguyenThan onClose={() => setOpen(false)} />}
    </>
  );
}
