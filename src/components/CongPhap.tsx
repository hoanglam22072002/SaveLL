import {Check, Sparkles, X} from 'lucide-react';
import {useState} from 'react';
import {balance} from '../config/balance';
import {CP_COLOR, HE_COLOR, WEEKDAY_SHORT, capIndex, cpImage, cpLabel, cpMoTa, sachOf, templatesFor, thoiQuenSach, type CpTemplate} from '../config/congPhap';
import {bookName, heOf, hopLinhCan, ngoDaoChance, type CongPhap, type HabitInput, type HabitStats} from '../data/congPhap';
import {formatNumber} from '../lib/format';
import {useAppStore} from '../store/useAppStore';
import {ThanKhaiMo, useKhaiMo, type KhaiMoBac} from './ThanKhaiMo';
import {BacBung, BacSau, BacTruoc, bacFrame, toRung} from './BacFx';

/** D-47 — các mảnh giao diện Công pháp: ô sách (hiệu ứng theo cấp D-46), lịch nhiệt, form lĩnh ngộ, ngộ đạo, cửa hàng Tàng Kinh Các. */
const C = balance.congPhap;

export function cpRung(b: Pick<CongPhap, 'cap'>) {
  return toRung(capIndex(b.cap));
}

/** D-48: ô sách là ảnh vẽ (màu theo nguyên tố, kiểu theo cấp) trong khung hiệu ứng 5 tầng (D-46). */
export function CpBookTile({b, size = 64}: {b: Pick<CongPhap, 'cap' | 'ten' | 'nguon' | 'he' | 'itemId'>; size?: number}) {
  const rung = cpRung(b);
  const f = bacFrame(rung, CP_COLOR[b.cap]);
  const tanThu = b.nguon === 'tan-thu' && !b.ten;
  return (
    <div className={`${f.className} flex shrink-0 items-center justify-center rounded-xl`} style={{...f.style, width: size, height: size}}>
      <BacSau rung={rung} />
      <img src={cpImage(b.cap, heOf(b), tanThu)} alt="" className="relative z-[1] h-full w-full object-contain p-[6%]" loading="lazy" />
      <BacTruoc rung={rung} hat={size >= 56} />
    </div>
  );
}

/** Tên công pháp: màu đẹp dần theo cấp (CSS .cp-ten-<cấp>). */
export function CpName({b, className = ''}: {b: Pick<CongPhap, 'cap' | 'ten' | 'nguon'>; className?: string}) {
  return <span className={`cp-ten cp-ten-${b.cap} font-display font-bold ${className}`}>{bookName(b)}</span>;
}

export function HeChip({b}: {b: Pick<CongPhap, 'he' | 'itemId'>}) {
  const snapshot = useAppStore((s) => s.snapshot);
  const he = heOf(b);
  const hop = hopLinhCan(b, snapshot?.character.elements ?? []);
  return (
    <>
      <span className="inline-flex items-center whitespace-nowrap rounded-full border px-1.5 py-px text-[11px] font-semibold" style={{borderColor: `${HE_COLOR[he]}66`, color: HE_COLOR[he]}}>
        Hệ {he}
      </span>
      {hop && (
        <span className="inline-flex items-center whitespace-nowrap rounded-full bg-[#D9A441]/15 px-1.5 py-px text-[11px] font-semibold text-[#E8C46A]">
          Hợp linh căn +{Math.round(balance.congPhap.elementBonus * 100)}%
        </span>
      )}
    </>
  );
}

export function CpBookTitle({b, className = '', moTa = false}: {b: CongPhap; className?: string; moTa?: boolean}) {
  const tq = !b.thoiQuen && sachOf(b.ma) ? thoiQuenSach(b.ma!, b.pham) : null;
  return (
    <div className={`min-w-0 ${className}`}>
      <p className="line-clamp-2 text-sm leading-snug">
        <CpName b={b} />
      </p>
      <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-[#F3EEE3]/60">
        <span>
          {cpLabel(b.cap, b.pham)}
          {b.tuDat ? ' · tự đặt tên' : ''}
        </span>
        <HeChip b={b} />
      </p>
      {tq && (
        <p className="mt-1 text-[12px] font-semibold text-[#bff0e2]">
          Luyện: {tq.banDu} mỗi ngày
        </p>
      )}
      {moTa && <p className="mt-1 line-clamp-3 text-[11.5px] leading-snug text-[#F3EEE3]/65">{cpMoTa(b.itemId, b.cap, heOf(b), b.nguon === 'tan-thu' && !b.ten)}</p>}
    </div>
  );
}

const HEAT_CLASS: Record<HabitStats['heat'][number]['s'], string> = {
  full: 'bg-[#3FA38A]',
  mini: 'bg-[#3FA38A]/50',
  miss: 'bg-rose-500/35',
  off: 'border border-[#F3EEE3]/10',
  none: 'bg-[#F3EEE3]/5',
  today: 'border border-[#D9A441]',
};

/** Lịch nhiệt 12 tuần: mỗi cột một tuần, ô đậm = bản đầy đủ, nhạt = bản 2 phút, đỏ = lỡ. */
export function CpHeatmap({heat}: {heat: HabitStats['heat']}) {
  const cols = Array.from({length: 12}, (_, c) => heat.slice(c * 7, c * 7 + 7));
  return (
    <div className="flex gap-[3px]" role="img" aria-label="Lịch luyện 12 tuần gần nhất">
      {cols.map((col, i) => (
        <div key={i} className="flex flex-1 flex-col gap-[3px]">
          {col.map((d) => (
            <span key={d.day} title={d.day} className={`aspect-square w-full rounded-[3px] ${HEAT_CLASS[d.s]}`} />
          ))}
        </div>
      ))}
    </div>
  );
}

const TICH_TIEU_TPL: CpTemplate = {
  id: 'tich-tieu',
  cap: 'hoang',
  ten: 'Tích Tiểu',
  danhTinh: 'Ta là người để dành mỗi ngày',
  moc: 'Sau bữa tối',
  ban2p: 'Tích Tiểu số nhỏ nhất',
  banDu: 'Tích Tiểu đúng số đã đặt',
};

function Field({label, value, onChange, placeholder, max = 80}: {label: string; value: string; onChange: (v: string) => void; placeholder?: string; max?: number}) {
  return (
    <label className="block">
      <span className="text-[11px] font-semibold text-[#F3EEE3]/70">{label}</span>
      <input
        value={value}
        maxLength={max}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 min-h-[44px] w-full rounded-xl border border-[#F3EEE3]/15 bg-[#14161F] px-3 text-sm text-[#F3EEE3] placeholder:text-[#F3EEE3]/35 focus:border-[#3FA38A] focus:outline-none"
      />
    </label>
  );
}

/** Form lĩnh ngộ (gắn thói quen vào cuốn) hoặc sửa thói quen. Kế hoạch "Sau khi… ta sẽ…" là bắt buộc (implementation intention). */
export function LinhNgoSheet({book, mode, tichTieuPreset = false, onClose}: {book: CongPhap; mode: 'linh-ngo' | 'sua'; tichTieuPreset?: boolean; onClose: () => void}) {
  const snapshot = useAppStore((s) => s.snapshot);
  const congPhap = useAppStore((s) => s.congPhap);
  const h = book.thoiQuen;
  // D-49: cuốn hệ thống có sẵn thói quen và mức luyện; chỉ tàn thư mới tự viết thói quen.
  const preset = sachOf(book.ma) ? thoiQuenSach(book.ma!, book.pham) : null;
  const start =
    h ?? (preset ? {...preset, ngay: [0, 1, 2, 3, 4, 5, 6], gio: null, tichTieu: false} : tichTieuPreset ? {...TICH_TIEU_TPL, ngay: [0, 1, 2, 3, 4, 5, 6], gio: null, tichTieu: true} : null);
  const [f, setF] = useState<HabitInput>({
    ten: start?.ten ?? '',
    danhTinh: start?.danhTinh ?? '',
    moc: start?.moc ?? '',
    ban2p: start?.ban2p ?? '',
    banDu: start?.banDu ?? '',
    ngay: start?.ngay ?? [0, 1, 2, 3, 4, 5, 6],
    gio: start?.gio ?? null,
    tichTieu: start?.tichTieu ?? false,
    tenCongPhap: '',
  });
  const [busy, setBusy] = useState(false);
  const needName = book.nguon === 'tan-thu' && !book.tuDat;
  const ttTaken = (snapshot?.congPhap ?? []).some((x) => x.itemId !== book.itemId && x.thoiQuen?.tichTieu);
  const set = (k: keyof HabitInput, v: HabitInput[keyof HabitInput]) => setF((x) => ({...x, [k]: v}));
  const useTpl = (t: CpTemplate, tt: boolean) => setF((x) => ({...x, ten: t.ten, danhTinh: t.danhTinh, moc: t.moc, ban2p: t.ban2p, banDu: t.banDu, tichTieu: tt}));
  const submit = async () => {
    setBusy(true);
    const r = await congPhap(mode === 'linh-ngo' ? {kind: 'linh-ngo', itemId: book.itemId, input: f} : {kind: 'sua', itemId: book.itemId, input: f});
    setBusy(false);
    if (r) onClose();
  };
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-4 pb-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start gap-3">
          <CpBookTile b={book} size={52} />
          <div className="min-w-0 flex-1">
            <p className="text-xs text-[#F3EEE3]/60">{mode === 'linh-ngo' ? 'Lĩnh ngộ — gắn một thói quen vào cuốn này' : 'Sửa thói quen'}</p>
            <CpBookTitle b={book} moTa />
          </div>
          <button type="button" aria-label="Đóng" onClick={onClose} className="flex h-11 w-11 items-center justify-center rounded-full text-[#F3EEE3]/70">
            <X className="h-5 w-5" />
          </button>
        </div>

        {preset && (
          <div className="mt-3 rounded-xl border border-[#3FA38A]/30 bg-[#3FA38A]/10 p-3">
            <p className="text-[11px] font-semibold text-[#F3EEE3]/70">Thói quen của cuốn này (cấp càng cao càng khó)</p>
            <p className="mt-1 text-sm font-bold text-[#bff0e2]">{preset.ten}</p>
            <div className="mt-1.5 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-[#14161F] p-2">
                <div className="text-[11px] text-[#F3EEE3]/60">Bản đầy đủ</div>
                <div className="font-semibold text-[#F3EEE3]">{preset.banDu}</div>
              </div>
              <div className="rounded-lg bg-[#14161F] p-2">
                <div className="text-[11px] text-[#F3EEE3]/60">Bản 2 phút (vẫn tính)</div>
                <div className="font-semibold text-[#F3EEE3]">{preset.ban2p}</div>
              </div>
            </div>
          </div>
        )}

        {mode === 'linh-ngo' && !preset && (
          <div className="mt-3">
            <p className="text-[11px] font-semibold text-[#F3EEE3]/70">Tàn thư: đạo hữu tự viết thói quen, hoặc chọn một gợi ý</p>
            <div className="no-scrollbar -mx-4 mt-1.5 flex gap-2 overflow-x-auto px-4">
              {!ttTaken && (
                <button type="button" onClick={() => useTpl(TICH_TIEU_TPL, true)} className={`min-h-[40px] shrink-0 rounded-full px-3 text-xs font-bold ${f.tichTieu ? 'bg-[#D9A441] text-[#14161F]' : 'border border-[#D9A441]/50 text-[#E8C46A]'}`}>
                  Tích Tiểu
                </button>
              )}
              {templatesFor('hoang').map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => useTpl(t, false)}
                  className={`flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold ${f.ten === t.ten && !f.tichTieu ? 'border-[#3FA38A] bg-[#3FA38A]/20 text-[#bff0e2]' : 'border-[#F3EEE3]/15 text-[#F3EEE3]/80'}`}
                >
                  <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{background: CP_COLOR[t.cap]}} />
                  {t.ten}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-3 space-y-2.5">
          {needName && <Field label="Tên công pháp (đạo hữu tự đặt)" value={f.tenCongPhap ?? ''} onChange={(v) => set('tenCongPhap', v)} placeholder="Ví dụ: Thanh Tâm Dạ Độc Quyết" max={C.nameMax} />}
          {!preset && <Field label="Thói quen" value={f.ten} onChange={(v) => set('ten', v)} placeholder="Đọc sách" max={40} />}
          <Field label="Ta là người…" value={f.danhTinh} onChange={(v) => set('danhTinh', v)} placeholder="Ta là người đọc sách" />
          <Field label="Mốc: Sau khi…" value={f.moc} onChange={(v) => set('moc', v)} placeholder="Sau khi lên giường" />
          {!preset && (
            <>
              <Field label="Bản 2 phút (nhỏ nhất vẫn tính là đã luyện)" value={f.ban2p} onChange={(v) => set('ban2p', v)} placeholder="Đọc 1 trang" />
              <Field label="Bản đầy đủ" value={f.banDu} onChange={(v) => set('banDu', v)} placeholder="Đọc 10 trang" />
            </>
          )}
          <div>
            <span className="text-[11px] font-semibold text-[#F3EEE3]/70">Ngày luyện</span>
            <div className="mt-1 grid grid-cols-7 gap-1">
              {[1, 2, 3, 4, 5, 6, 0].map((d) => {
                const on = f.ngay.includes(d);
                return (
                  <button key={d} type="button" aria-pressed={on} onClick={() => set('ngay', on ? f.ngay.filter((x) => x !== d) : [...f.ngay, d])} className={`min-h-[40px] rounded-lg text-xs font-bold ${on ? 'bg-[#3FA38A] text-[#0b1a15]' : 'border border-[#F3EEE3]/15 text-[#F3EEE3]/60'}`}>
                    {WEEKDAY_SHORT[d]}
                  </button>
                );
              })}
            </div>
          </div>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#F3EEE3]/70">Giờ nhắc (để xuất vào lịch điện thoại, không bắt buộc)</span>
            <input type="time" value={f.gio ?? ''} onChange={(e) => set('gio', e.target.value || null)} className="mt-1 min-h-[44px] w-full rounded-xl border border-[#F3EEE3]/15 bg-[#14161F] px-3 text-sm text-[#F3EEE3]" />
          </label>
        </div>
        {f.moc && f.ban2p && (
          <p className="mt-3 rounded-xl bg-[#3FA38A]/10 px-3 py-2 text-xs text-[#bff0e2]">
            {f.moc}, ta sẽ {f.ban2p.charAt(0).toLowerCase() + f.ban2p.slice(1)}.
          </p>
        )}
        <button type="button" disabled={busy} onClick={submit} className="mt-4 min-h-[48px] w-full rounded-full bg-[#D9A441] text-sm font-bold text-[#14161F] disabled:opacity-60">
          {mode === 'linh-ngo' ? 'Lĩnh ngộ, bắt đầu luyện' : 'Lưu'}
        </button>
      </div>
    </div>
  );
}

/** Ngộ đạo khi Viên Mãn: 1 lượt, tỉ lệ theo tư chất; D-49: thành công lên cuốn cấp trên cùng dòng, thói quen khó hơn, luyện lại 66 ngày. */
/** D-62: công pháp Thiên/Thần Cấp vừa nhận → màn khai mở riêng (sách bậc cao nhất trong lượt). */
function CpKhaiMo({books, k}: {books: CongPhap[]; k: unknown}) {
  const bacOf = (b: CongPhap) => (b.cap === 'than' ? 2 : b.cap === 'thien' ? 1 : 0);
  const best = books.reduce((m, b) => Math.max(m, bacOf(b)), 0);
  const top = best ? books.find((b) => bacOf(b) === best) : undefined;
  const km = useKhaiMo(top ? k : null);
  if (!km.show || !top) return null;
  const bac: KhaiMoBac = best === 2 ? 'than' : 'thien';
  return (
    <ThanKhaiMo
      bac={bac}
      visual={<CpBookTile b={top} size={140} />}
      name={bookName(top)}
      label={`Công pháp · ${cpLabel(top.cap, top.pham)}`}
      more={books.filter((b) => bacOf(b) === best).length - 1}
      onDone={km.dismiss}
    />
  );
}

export function NgoDaoModal({book, onClose}: {book: CongPhap; onClose: () => void}) {
  const snapshot = useAppStore((s) => s.snapshot);
  const congPhap = useAppStore((s) => s.congPhap);
  const [phase, setPhase] = useState<'hoi' | 'thanh' | 'truot'>('hoi');
  const [newId, setNewId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (!snapshot) return null;
  const chance = ngoDaoChance(snapshot.character.qiClass, snapshot.character.qiGrade);
  const nb = (snapshot.congPhap ?? []).find((b) => b.itemId === newId);
  const go = async () => {
    setBusy(true);
    const r = await congPhap({kind: 'ngo-dao', itemId: book.itemId});
    setBusy(false);
    if (!r) return;
    if (r.ngoDaoOk) {
      setNewId(r.ids[0]);
      setPhase('thanh');
    } else setPhase('truot');
  };
  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md" onClick={phase === 'thanh' ? undefined : onClose}>
      {phase === 'thanh' && nb && <CpKhaiMo books={[nb]} k={nb.itemId} />}
      {phase === 'thanh' && nb && cpRung(nb) >= 4 && <span aria-hidden="true" className="bac-chop" style={{['--bac' as string]: CP_COLOR[nb.cap]}} />}
      <div className="relative w-full max-w-sm space-y-3 rounded-3xl border border-amber-400/40 bg-[#14161F] p-5 text-center" onClick={(e) => e.stopPropagation()}>
        {phase === 'hoi' && (
          <>
            <p className="font-display text-base font-bold text-amber-200">Ngộ đạo</p>
            <p className="text-sm text-[#F3EEE3]/80">
              "{book.thoiQuen?.ten}" đã Viên Mãn. Đạo hữu có một lần ngộ đạo, tỉ lệ <b className="text-amber-200">{(chance * 100).toFixed(1).replace('.', ',')}%</b> theo tư chất. Thành công sẽ lên cuốn cấp trên, thói quen khó hơn và luyện lại hành trình 66 ngày.
            </p>
            <button type="button" disabled={busy} onClick={go} className="min-h-[48px] w-full rounded-full bg-[#D9A441] text-sm font-bold text-[#14161F] disabled:opacity-60">
              <Sparkles className="mr-1 inline h-4 w-4" aria-hidden="true" /> Ngộ đạo
            </button>
          </>
        )}
        {phase === 'truot' && (
          <>
            <p className="font-display text-base font-bold text-[#F3EEE3]">Chưa ngộ được</p>
            <p className="text-sm text-[#F3EEE3]/75">Đạo tâm đã vững dù chưa ngộ. Thói quen vẫn Viên Mãn, phần thưởng mốc 66 ngày đã nhận.</p>
            <button type="button" onClick={onClose} className="min-h-[48px] w-full rounded-full bg-[#F3EEE3] text-sm font-bold text-[#14161F]">
              Tiếp tục tu luyện
            </button>
          </>
        )}
        {phase === 'thanh' && nb && (
          <>
            <p className="font-display text-base font-bold text-amber-200">Ngộ đạo thành công</p>
            <div className="relative mx-auto w-fit pb-1" style={{['--bac' as string]: CP_COLOR[nb.cap]}}>
              <BacBung rung={cpRung(nb)} />
              <div className="relative z-[1]">
                <CpBookTile b={nb} size={112} />
              </div>
            </div>
            <p className="text-xs font-bold" style={{color: CP_COLOR[nb.cap]}}>
              {cpLabel(nb.cap, nb.pham)}
            </p>
            <div className="flex justify-center">
              <HeChip b={nb} />
            </div>
            <p className="text-sm leading-snug">
              <CpName b={nb} />
            </p>
            <p className="text-[11.5px] text-[#F3EEE3]/65">{cpMoTa(nb.itemId, nb.cap, heOf(nb))}</p>
            {nb.thoiQuen && (
              <p className="rounded-xl bg-[#3FA38A]/10 px-3 py-2 text-xs text-[#bff0e2]">
                Thói quen lên cấp: <b>{nb.thoiQuen.banDu}</b> mỗi ngày (bản 2 phút: {nb.thoiQuen.ban2p}). Luyện lại hành trình 66 ngày, Viên Mãn lại thì ngộ đạo tiếp được.
              </p>
            )}
            <button type="button" onClick={onClose} className="min-h-[48px] w-full rounded-full bg-[#D9A441] text-sm font-bold text-[#14161F]">
              Nhận và luyện tiếp
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/** Kết quả nhận cuốn mới (nhập môn, mua): lật lần lượt, hiệu ứng theo cấp. */
export function CpRevealModal({ids, title, footer, onClose}: {ids: string[]; title: string; footer?: React.ReactNode; onClose: () => void}) {
  const snapshot = useAppStore((s) => s.snapshot);
  const books = (snapshot?.congPhap ?? []).filter((b) => ids.includes(b.itemId));
  const best = books.reduce((m, b) => Math.max(m, cpRung(b)), 1);
  const top = books.find((b) => cpRung(b) === best);
  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md" onClick={onClose}>
      <CpKhaiMo books={books} k={ids.join(',')} />
      {best >= 3 && top && <span aria-hidden="true" className="bac-chop" style={{['--bac' as string]: CP_COLOR[top.cap]}} />}
      <div className="relative max-h-[90vh] w-full max-w-sm space-y-3 overflow-y-auto rounded-3xl border border-amber-400/40 bg-[#14161F] p-5 text-center" onClick={(e) => e.stopPropagation()}>
        <p className="font-display text-sm font-bold text-amber-300">
          {title}
          {books.length > 3 ? ` · ${books.length} cuốn` : ''}
        </p>
        <div className={`grid gap-3 ${books.length > 1 ? 'grid-cols-3' : 'grid-cols-1'}`}>
          {books.map((b, i) => (
            <div key={b.itemId} className="pb-hien flex flex-col items-center gap-1.5" style={{animationDelay: `${i * (books.length > 3 ? 150 : 350)}ms`}}>
              <div className="relative" style={{['--bac' as string]: CP_COLOR[b.cap]}}>
                <BacBung rung={cpRung(b)} />
                <div className="relative z-[1]">
                  <CpBookTile b={b} size={books.length > 3 ? 64 : books.length > 1 ? 72 : 112} />
                </div>
              </div>
              <p className="text-xs leading-tight [overflow-wrap:anywhere]">
                <CpName b={b} />
              </p>
              <p className="text-[11px] text-[#F3EEE3]/60">{cpLabel(b.cap, b.pham)}</p>
              {books.length === 1 && (
                <>
                  <HeChip b={b} />
                  <p className="text-[11.5px] leading-snug text-[#F3EEE3]/65">{cpMoTa(b.itemId, b.cap, heOf(b), b.nguon === 'tan-thu' && !b.ten)}</p>
                </>
              )}
            </div>
          ))}
        </div>
        {footer ?? (
          <button type="button" onClick={onClose} className="min-h-[48px] w-full rounded-full bg-[#F3EEE3] text-sm font-bold text-[#14161F]">
            Nhận
          </button>
        )}
      </div>
    </div>
  );
}

/** Tàng Kinh Các trong Tàng Bảo Các: tàn thư (rẻ, luôn Hoàng, tự đặt tên) và hộp công pháp. */
export function CongPhapShop() {
  const snapshot = useAppStore((s) => s.snapshot);
  const congPhap = useAppStore((s) => s.congPhap);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const [ids, setIds] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  /** D-61: lượt mua vừa rồi để "Mở tiếp" / "Mua tiếp" đúng loại và số lượng. */
  const [last, setLast] = useState<{loai: 'tan-thu' | 'tang-kinh'; soLuong: number} | null>(null);
  if (!snapshot) return null;
  const merit = snapshot.character.meritPoints;
  const buy = async (loai: 'tan-thu' | 'tang-kinh', soLuong = 1) => {
    setBusy(true);
    const r = await congPhap({kind: 'mua', loai, soLuong});
    setBusy(false);
    if (r) {
      setIds(r.ids);
      setLast({loai, soLuong});
    }
  };
  const giaLast = last ? (last.loai === 'tan-thu' ? C.tanThu.price : C.tangKinh.price) * last.soLuong : 0;
  const rates = C.tangKinh.capRates as Record<string, number>;
  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-[#e2c275]/30 bg-[#1B1E2A] p-4">
        <div className="flex items-start gap-3">
          <CpBookTile b={{cap: 'hoang', ten: null, nguon: 'tan-thu', itemId: 'mau-tan-thu'}} size={60} />
          <div className="min-w-0 flex-1">
            <p className="font-display text-base font-bold text-[#e2c275]">Tàn thư</p>
            <p className="mt-0.5 text-xs text-[#F3EEE3]/75">Mang về ngộ: đạo hữu tự ghi thói quen muốn luyện và tự đặt tên công pháp. Luôn ra Hoàng cấp.</p>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" disabled={busy || merit < C.tanThu.price} onClick={() => buy('tan-thu')} className="min-h-[44px] rounded-full bg-[#D9A441] text-sm font-bold text-[#14161F] disabled:opacity-50">
            Mua 1 · {formatNumber(C.tanThu.price)} CH
          </button>
          <button type="button" disabled={busy || merit < C.tanThu.price * 5} onClick={() => buy('tan-thu', 5)} className="min-h-[44px] rounded-full border border-[#D9A441]/60 text-sm font-bold text-[#E8C46A] disabled:opacity-50">
            Mua 5 · {formatNumber(C.tanThu.price * 5)} CH
          </button>
        </div>
      </div>
      <div className="rounded-2xl border border-[#38bdf8]/30 bg-[#1B1E2A] p-4">
        <div className="flex items-start gap-3">
          <CpBookTile b={{cap: 'dia', ten: 'x', nguon: 'tang-kinh', he: 'Lôi', itemId: 'mau-tang-kinh'}} size={60} />
          <div className="min-w-0 flex-1">
            <p className="font-display text-base font-bold text-sky-200">Hộp công pháp Tàng Kinh Các</p>
            <p className="mt-0.5 text-xs text-[#F3EEE3]/75">Một cuốn công pháp ngẫu nhiên có tên sẵn. Có cơ hội ra Địa, Thiên cấp. Thần cấp chỉ có từ ngộ đạo.</p>
          </div>
        </div>
        <div className="mt-2 grid grid-cols-4 gap-1 text-center text-[11px]">
          {(['hoang', 'huyen', 'dia', 'thien'] as const).map((k) => (
            <div key={k} className="rounded-lg bg-[#14161F] py-1.5">
              <div className="font-semibold" style={{color: CP_COLOR[k]}}>
                {k === 'hoang' ? 'Hoàng' : k === 'huyen' ? 'Huyền' : k === 'dia' ? 'Địa' : 'Thiên'}
              </div>
              <div className="text-[#F3EEE3]/60">{String(Math.round(rates[k] * 1000) / 10).replace('.', ',')}%</div>
            </div>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" disabled={busy || merit < C.tangKinh.price} onClick={() => buy('tang-kinh')} className="min-h-[44px] rounded-full bg-sky-400 text-sm font-bold text-[#0b1622] disabled:opacity-50">
            Mở 1 · {formatNumber(C.tangKinh.price)} CH
          </button>
          <button type="button" disabled={busy || merit < C.tangKinh.price * C.maxMua} onClick={() => buy('tang-kinh', C.maxMua)} className="min-h-[44px] rounded-full border border-sky-300/60 text-sm font-bold text-sky-100 disabled:opacity-50">
            Mở {C.maxMua} · {formatNumber(C.tangKinh.price * C.maxMua)} CH
          </button>
        </div>
      </div>
      <p className="text-center text-[11px] text-[#F3EEE3]/60">Cuốn mới nằm ở tab Công pháp → Tàng Kinh, bấm "Lĩnh ngộ" để gắn thói quen.</p>
      {ids && (
        <CpRevealModal
          ids={ids}
          title="Nhận công pháp"
          onClose={() => setIds(null)}
          footer={
            <div className="space-y-2">
              {/* D-61: mở xong thì Mở tiếp (cùng loại, cùng số) hoặc Đóng */}
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setIds(null)} className="min-h-[48px] rounded-full border border-[#F3EEE3]/20 text-sm font-semibold text-[#F3EEE3]/85">
                  Đóng
                </button>
                {last && (
                  <button
                    type="button"
                    disabled={busy || (useAppStore.getState().snapshot?.character.meritPoints ?? 0) < giaLast}
                    onClick={() => void buy(last.loai, last.soLuong)}
                    className="min-h-[48px] rounded-full bg-[#D9A441] px-2 text-sm font-bold text-[#14161F] disabled:opacity-50"
                  >
                    {busy ? 'Đang mở…' : (<>{last.loai === 'tan-thu' ? 'Mua' : 'Mở'} tiếp {last.soLuong}<span className="block text-[11px] font-semibold opacity-80">{formatNumber(giaLast)} CH</span></>)}
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setIds(null);
                  setActiveTab('cong-phap');
                }}
                className="min-h-[40px] w-full text-xs font-semibold text-[#bff0e2]"
              >
                <Check className="mr-1 inline h-4 w-4" aria-hidden="true" />
                Tới Công pháp để lĩnh ngộ
              </button>
            </div>
          }
        />
      )}
    </div>
  );
}
