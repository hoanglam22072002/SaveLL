import {VeIcon} from '../components/VeIcon';
import {ArrowDown, ArrowRightLeft, ArrowUp, ArrowUpDown, CalendarPlus, Check, ChevronDown, ChevronUp, Coins, Flame, Pencil, Sparkles, Store, Trash2, Wind} from 'lucide-react';
import {useRef, useState} from 'react';
import {balance} from '../config/balance';
import {CP_CAPS, CP_COLOR, CP_PHAMS, capIndex, capName, cpLabel, cpMoTa, sachOf, thoiQuenSach} from '../config/congPhap';
import {
  activeBooks,
  heOf,
  hopLinhCan,
  habitStats,
  icsFor,
  rewardOf,
  scheduled,
  stageIndex,
  stageOf,
  weekCompletion,
  weekKey,
  type CongPhap,
} from '../data/congPhap';
import {vnDay} from '../data/tichTieu';
import {formatNumber} from '../lib/format';
import {useAppStore} from '../store/useAppStore';
import {TichTieuCard} from '../components/TichTieuCard';
import {CpThongKe} from '../components/CpThongKe';
import {CpBookTile, CpBookTitle, CpHeatmap, CpName, CpRevealModal, HeChip, LinhNgoSheet, NgoDaoModal} from '../components/CongPhap';

/**
 * D-47 (YT-13) — tab Công pháp thay tab Nhiệm vụ: luyện thói quen theo Atomic Habits.
 * Mỗi thói quen gắn vào một cuốn công pháp; Tích Tiểu là một Công pháp. Có thống kê, lộ trình 66 ngày, ngộ đạo, tự soi tuần, xuất lịch nhắc.
 */
const C = balance.congPhap;
const pct = (x: number) => `${Math.round(x * 100)}%`;

function HabitCard({b, today, all}: {b: CongPhap; today: string; all: CongPhap[]}) {
  const congPhap = useAppStore((s) => s.congPhap);
  const snapshot = useAppStore((s) => s.snapshot);
  const [open, setOpen] = useState(false);
  const [edit, setEdit] = useState(false);
  const [move, setMove] = useState(false);
  const [ngo, setNgo] = useState(false);
  const [sureBo, setSureBo] = useState(false);
  const [menu, setMenu] = useState(false);
  const [busy, setBusy] = useState(false);
  const h = b.thoiQuen!;
  const st = habitStats(h, today);
  const stage = stageOf(h);
  const si = stageIndex(h);
  const next = C.stages[si + 1];
  const prog = next ? Math.min(1, (st.doneDays - stage.fromDays) / (next.fromDays - stage.fromDays)) : 1;
  const lg = h.log[today];
  const sched = scheduled(h, today);
  const ttToday = (snapshot?.tichTieu?.days ?? []).includes(today);
  const blockedTT = h.tichTieu && !ttToday;
  // D-49: cuốn hệ thống chỉ chuyển tu sang cuốn cùng dòng; thói quen tự đặt chỉ sang tàn thư đã đặt tên.
  const dong = sachOf(b.ma)?.dong;
  const targets = all.filter((x) => !x.thoiQuen && x.ten && x.itemId !== b.itemId && (dong ? sachOf(x.ma)?.dong === dong : !sachOf(x.ma)));
  const act = async (a: Parameters<typeof congPhap>[0]) => {
    setBusy(true);
    await congPhap(a);
    setBusy(false);
  };
  const full = rewardOf(b, 2, hopLinhCan(b, snapshot?.character.elements ?? []));
  // D-63: thẻ gọn — 1 hàng đầu (sách, tên, chuỗi, cảnh giới luyện + thanh tiến độ, nút đã luyện); chưa luyện thì thêm hàng nút luyện.
  // Chạm vào thẻ để mở thống kê và tùy chỉnh (mốc "Sau khi…", heatmap, sửa, chuyển tu, bỏ).
  return (
    <article
      className="overflow-hidden rounded-2xl border bg-[#1B1E2A]"
      style={{borderColor: `${CP_COLOR[b.cap]}40`, backgroundImage: `linear-gradient(100deg, ${CP_COLOR[b.cap]}1c, transparent 48%)`}}
    >
      <div className="flex items-center gap-2 p-3">
        <button type="button" onClick={() => setOpen((x) => !x)} aria-expanded={open} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          <CpBookTile b={b} size={48} />
          <span className="min-w-0 flex-1">
            {/* D-66: tên công pháp lên trên, xuống dòng khi dài (không cắt); tên thói quen nhỏ ở dưới */}
            <span className="flex items-start gap-1.5">
              <span className="min-w-0 flex-1 text-[14.5px] leading-snug [overflow-wrap:anywhere]">
                <CpName b={b} />
              </span>
              {st.streak > 0 && (
                <span className="mt-0.5 flex shrink-0 items-center gap-0.5 rounded-full bg-[#E8C46A]/12 px-1.5 text-[11px] leading-[18px] font-bold text-[#E8C46A]" aria-label={`Chuỗi ${st.streak} ngày`}>
                  <Flame className="h-3 w-3" aria-hidden="true" />
                  {st.streak}
                </span>
              )}
            </span>
            <span className="mt-0.5 block text-[12px] leading-snug text-[#F3EEE3]/75 [overflow-wrap:anywhere]">{h.ten}</span>
            <span className="mt-1 flex items-center gap-2 text-[11px]">
              <span className="shrink-0 font-semibold text-[#bff0e2]">{stage.name}</span>
              <span className="h-1 min-w-[24px] flex-1 overflow-hidden rounded-full bg-[#14161F]">
                <span className="block h-full rounded-full bg-[#3FA38A]" style={{width: `${Math.round(prog * 100)}%`}} />
              </span>
              <span className="shrink-0 tabular-nums text-[#F3EEE3]/60">{next ? `${st.doneDays}/${next.fromDays} ngày` : `${st.doneDays} ngày`}</span>
            </span>
          </span>
          {open ? <ChevronUp className="h-4 w-4 shrink-0 text-[#F3EEE3]/45" aria-hidden="true" /> : <ChevronDown className="h-4 w-4 shrink-0 text-[#F3EEE3]/45" aria-hidden="true" />}
        </button>
        {sched && lg ? (
          <button
            type="button"
            onClick={() => setMenu((x) => !x)}
            aria-expanded={menu}
            aria-label={`Đã luyện hôm nay, +${lg.m} CH. Mở tùy chọn`}
            className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-full bg-[#3FA38A] text-[#0b1a15] shadow-[0_0_14px_rgba(63,163,138,0.55)]"
          >
            <Check className="h-5 w-5" strokeWidth={3} aria-hidden="true" />
            <span className="text-[10px] leading-none font-bold">+{lg.m}</span>
          </button>
        ) : !sched ? (
          <span className="shrink-0 rounded-full bg-[#14161F] px-2.5 py-1 text-[11px] text-[#F3EEE3]/55">Nghỉ</span>
        ) : null}
      </div>

      {sched && !lg && st.brokenRisk && <p className="mx-3 mb-2 rounded-lg bg-rose-500/12 px-2.5 py-1.5 text-[11px] text-rose-200">Hôm qua đã lỡ. Đừng lỡ lần hai: bản 2 phút cũng được.</p>}

      {sched && lg && menu && (
        <div className="flex items-center gap-2 px-3 pb-3">
          <p className="flex-1 rounded-xl bg-[#3FA38A]/15 px-3 py-2 text-xs font-semibold text-[#bff0e2]">
            {lg.l === 2 ? 'Bản đầy đủ' : 'Bản 2 phút'} · +{lg.m} CH{lg.t ? ` · +${lg.t} tu vi` : ''}
          </p>
          {lg.l === 1 && (
            <button type="button" disabled={busy} onClick={() => act({kind: 'luyen', itemId: b.itemId, level: 2})} className="min-h-[44px] shrink-0 rounded-xl border border-[#3FA38A]/60 px-3 text-xs font-bold text-[#bff0e2]">
              Lên bản đủ
            </button>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              await act({kind: 'huy-luyen', itemId: b.itemId});
              setMenu(false);
            }}
            className="min-h-[44px] shrink-0 rounded-xl px-2.5 text-xs text-[#F3EEE3]/60"
          >
            Hủy
          </button>
        </div>
      )}
      {sched && !lg && (
        <div className="px-3 pb-3">
          {blockedTT ? (
            <p className="rounded-xl bg-[#D9A441]/10 px-3 py-2 text-center text-xs text-[#E8C46A]">Tích Tiểu hôm nay ở thẻ phía dưới rồi quay lại ghi nhận</p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <button type="button" disabled={busy} onClick={() => act({kind: 'luyen', itemId: b.itemId, level: 1})} className="min-h-[44px] min-w-0 rounded-xl border border-[#3FA38A]/60 px-2 py-1.5 text-xs font-bold text-[#bff0e2] active:scale-[0.97]">
                Bản 2 phút
                <span className="block truncate text-[11px] font-normal text-[#F3EEE3]/60">{h.ban2p}</span>
              </button>
              <button type="button" disabled={busy} onClick={() => act({kind: 'luyen', itemId: b.itemId, level: 2})} className="min-h-[44px] min-w-0 rounded-xl bg-[#3FA38A] px-2 py-1.5 text-xs font-bold text-[#0b1a15] active:scale-[0.97]">
                Đầy đủ · +{full.m} CH
                <span className="block truncate text-[11px] font-normal text-[#0b1a15]/70">{h.banDu}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {st.doneDays >= 45 && !h.ngoDao && (
        <div className="mx-3 mb-3 rounded-xl bg-[#14161F] p-2.5">
          <p className="text-[11.5px] text-[#F3EEE3]/80">Việc này đã tự nhiên chưa (không cần nghĩ vẫn làm)?</p>
          <div className="mt-1.5 grid grid-cols-5 gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" disabled={busy} onClick={() => act({kind: 'tu-chay', itemId: b.itemId, score: n})} className={`min-h-[40px] rounded-lg text-xs font-bold ${h.tuChay === n ? 'bg-[#D9A441] text-[#14161F]' : 'border border-[#F3EEE3]/15 text-[#F3EEE3]/70'}`}>
                {n}
              </button>
            ))}
          </div>
          <p className="mt-1 text-[11px] text-[#F3EEE3]/60">Viên Mãn khi đủ 66 ngày và chấm từ {C.vienManAuto} trở lên.</p>
        </div>
      )}
      {stage.key === 'vien-man' && !h.ngoDao && b.cap !== 'than' && (
        <div className="px-3 pb-3">
          <button type="button" onClick={() => setNgo(true)} className="relative min-h-[48px] w-full overflow-hidden rounded-xl bg-gradient-to-b from-[#E8C46A] to-[#C98F2E] text-sm font-bold text-[#14161F]">
            <span aria-hidden="true" className="bac-quet" />
            <Sparkles className="relative mr-1 inline h-4 w-4" aria-hidden="true" /> Viên Mãn — Ngộ đạo
          </button>
        </div>
      )}

      {open && (
        <div className="mx-3 space-y-2.5 border-t border-[#F3EEE3]/10 pt-2.5 pb-3">
          <p className="text-[12px] leading-snug text-[#F3EEE3]/80">
            {h.moc}, ta sẽ {h.ban2p.charAt(0).toLowerCase() + h.ban2p.slice(1)}.
          </p>
          <p className="text-[11px] text-[#F3EEE3]/60">
            {next ? `Còn ${Math.max(0, next.fromDays - st.doneDays)} ngày tới ${next.name} · ` : ''}Hỏa hầu {st.hoaHau}/100
          </p>
          {h.ngoDao && <p className="text-[11px] text-[#F3EEE3]/60">{h.ngoDao.ok ? 'Đã ngộ đạo thành công' : 'Đã thử ngộ đạo'} ngày {h.ngoDao.day.split('-').reverse().join('/')}</p>}
          <CpHeatmap heat={st.heat} />
          <div className="grid grid-cols-4 gap-1.5 text-center">
            {[
              ['7 ngày', pct(st.rate7)],
              ['30 ngày', pct(st.rate30)],
              ['90 ngày', pct(st.rate90)],
              ['Dài nhất', `${st.best}`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg bg-[#14161F] py-1.5">
                <div className="tabular-nums text-sm font-bold text-[#F3EEE3]">{v}</div>
                <div className="text-[11px] text-[#F3EEE3]/60">{k}</div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <HeChip b={b} />
          </div>
          <p className="text-[11.5px] leading-snug text-[#F3EEE3]/65">{cpMoTa(b.itemId, b.cap, heOf(b))}</p>
          <p className="text-[11px] text-[#F3EEE3]/60">
            Cứu chuỗi {st.saved} lần (lỡ 1 ngày rồi luyện lại ngay). {h.danhTinh ? `"${h.danhTinh}"` : ''}
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button type="button" onClick={() => setEdit(true)} className="flex min-h-[44px] items-center justify-center gap-1 rounded-xl border border-[#F3EEE3]/15 text-xs font-semibold text-[#F3EEE3]/85">
              <Pencil className="h-3.5 w-3.5" /> Sửa
            </button>
            <button type="button" disabled={!targets.length} onClick={() => setMove(true)} className="flex min-h-[44px] items-center justify-center gap-1 rounded-xl border border-[#F3EEE3]/15 text-xs font-semibold text-[#F3EEE3]/85 disabled:opacity-40">
              <ArrowRightLeft className="h-3.5 w-3.5" /> Chuyển tu
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => (sureBo ? act({kind: 'bo', itemId: b.itemId}) : setSureBo(true))}
              className={`flex min-h-[44px] items-center justify-center gap-1 rounded-xl border text-xs font-semibold ${sureBo ? 'border-rose-400 bg-rose-500/20 text-rose-100' : 'border-[#F3EEE3]/15 text-[#F3EEE3]/85'}`}
            >
              <Trash2 className="h-3.5 w-3.5" /> {sureBo ? 'Bấm lần nữa' : 'Bỏ'}
            </button>
          </div>
          {sureBo && <p className="text-[11px] text-rose-200">Bỏ thói quen sẽ xóa nhật ký luyện của nó, cuốn công pháp quay về Tàng Kinh.</p>}
        </div>
      )}
      {edit && <LinhNgoSheet book={b} mode="sua" onClose={() => setEdit(false)} />}
      {ngo && <NgoDaoModal book={b} onClose={() => setNgo(false)} />}
      {move && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/70" onClick={() => setMove(false)}>
          <div className="w-full max-w-md space-y-2 rounded-t-3xl bg-[#1B1E2A] p-4 pb-6" onClick={(e) => e.stopPropagation()}>
            <p className="font-display text-sm font-bold text-[#F3EEE3]">Chuyển tu "{h.ten}" sang cuốn nào?</p>
            <p className="text-[11px] text-[#F3EEE3]/60">Giữ nguyên chuỗi ngày, Hỏa hầu và nhật ký; thưởng tính theo cuốn mới.</p>
            {targets.map((t) => (
              <button
                key={t.itemId}
                type="button"
                disabled={busy}
                onClick={async () => {
                  await act({kind: 'chuyen-tu', from: b.itemId, to: t.itemId});
                  setMove(false);
                }}
                className="flex min-h-[56px] w-full items-center gap-3 rounded-xl border border-[#F3EEE3]/10 bg-[#14161F] p-2 text-left"
              >
                <CpBookTile b={t} size={44} />
                <CpBookTitle b={t} />
              </button>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}

function SavingsChart() {
  const snapshot = useAppStore((s) => s.snapshot);
  const pts = [...(snapshot?.balanceRecords ?? [])].sort((a, b) => a.recordedAt.localeCompare(b.recordedAt)).slice(-60);
  if (pts.length < 2) return null;
  const max = Math.max(...pts.map((p) => p.amount), 1);
  const W = 300;
  const H = 70;
  const d = pts.map((p, i) => `${(i / (pts.length - 1)) * W},${H - (p.amount / max) * (H - 6) - 3}`).join(' ');
  return (
    <div>
      <div className="flex items-center justify-between text-[11px] text-[#F3EEE3]/60">
        <span>Số dư linh thạch (tiết kiệm)</span>
        <span className="tabular-nums text-[#E8C46A]">{formatNumber(pts[pts.length - 1].amount)}đ</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 h-[70px] w-full" role="img" aria-label="Biểu đồ số dư tiết kiệm theo thời gian">
        <polyline points={d} fill="none" stroke="#D9A441" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function TuSoiTuan({today}: {today: string}) {
  const snapshot = useAppStore((s) => s.snapshot);
  const congPhap = useAppStore((s) => s.congPhap);
  const week = weekKey(today);
  const cur = snapshot?.cpTuSoi?.[week];
  const [f, setF] = useState({giu: cur?.giu ?? '', lo: cur?.lo ?? '', doi: cur?.doi ?? ''});
  const [open, setOpen] = useState(false);
  const q: [keyof typeof f, string][] = [
    ['giu', 'Tuần này giữ được gì?'],
    ['lo', 'Lỡ vì sao?'],
    ['doi', 'Tuần sau đổi mốc hay thu nhỏ việc gì?'],
  ];
  return (
    <section className="rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-4">
      <button type="button" onClick={() => setOpen((x) => !x)} className="flex min-h-[40px] w-full items-center justify-between text-left">
        <span className="font-display text-sm font-semibold text-[#F3EEE3]">Tự soi tuần {week.split('-').reverse().slice(0, 2).join('/')}</span>
        <span className="text-[11px] text-[#F3EEE3]/60">{cur ? 'Đã ghi' : 'Chưa ghi'}</span>
      </button>
      {open && (
        <div className="mt-2 space-y-2">
          {q.map(([k, label]) => (
            <label key={k} className="block">
              <span className="text-[11px] font-semibold text-[#F3EEE3]/70">{label}</span>
              <textarea value={f[k]} maxLength={200} rows={2} onChange={(e) => setF((x) => ({...x, [k]: e.target.value}))} className="mt-1 w-full rounded-xl border border-[#F3EEE3]/15 bg-[#14161F] p-2.5 text-sm text-[#F3EEE3]" />
            </label>
          ))}
          <button type="button" onClick={() => congPhap({kind: 'tu-soi', week, ...f})} className="min-h-[44px] w-full rounded-full bg-[#F3EEE3] text-sm font-bold text-[#14161F]">
            Lưu tự soi
          </button>
        </div>
      )}
    </section>
  );
}

export function CongPhapScreen() {
  const snapshot = useAppStore((s) => s.snapshot);
  const congPhap = useAppStore((s) => s.congPhap);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const showToast = useAppStore((s) => s.showToast);
  const [nmIds, setNmIds] = useState<string[] | null>(null);
  const [pickTT, setPickTT] = useState(false);
  const [sheet, setSheet] = useState<{b: CongPhap; tt: boolean} | null>(null);
  const [busy, setBusy] = useState(false);
  const tab = useAppStore((s) => s.cpTab);
  const setTab = useAppStore((s) => s.setCpTab);
  const [loc, setLoc] = useState<string>('all');
  // D-51: lãng quên (bỏ nhanh) cuốn chưa luyện — nhấn giữ hoặc nút "Lãng quên", chọn theo cấp, một hộp xác nhận.
  const [quen, setQuen] = useState(false);
  const [chon, setChon] = useState<Set<string>>(new Set());
  const [hoiQuen, setHoiQuen] = useState(false);
  const lp = useRef<{t: ReturnType<typeof setTimeout> | null; fired: boolean}>({t: null, fired: false});
  const [xep, setXep] = useState<string[] | null>(null);
  if (!snapshot) return null;
  const today = vnDay(Date.now());
  const books = snapshot.congPhap ?? [];
  const active = activeBooks(books);
  const idle = books.filter((b) => !b.thoiQuen);
  const hasNhapMon = Boolean(snapshot.cpNhapMon) || books.some((b) => b.nguon === 'nhap-mon');
  const todayDone = active.filter((b) => b.thoiQuen!.log[today]).length;
  const todayDue = active.filter((b) => scheduled(b.thoiQuen!, today)).length;
  const wk = weekCompletion(books, today);
  const ranked = active.map((b) => ({b, r: habitStats(b.thoiQuen!, today).rate30})).sort((x, y) => y.r - x.r);
  const ttBound = books.some((b) => b.thoiQuen?.tichTieu);
  const ring = todayDue ? Math.min(1, todayDone / todayDue) : 0;
  const tabs = [
    {id: 'hom-nay' as const, label: 'Hôm nay', n: todayDue - todayDone},
    {id: 'tang-kinh' as const, label: 'Tàng Kinh', n: idle.length},
    {id: 'thong-ke' as const, label: 'Thống kê', n: 0},
  ];
  // Tàng Kinh: cấp cao lên trước, rồi phẩm cao; lọc theo cấp, tàn thư chưa ngộ là một nhóm riêng.
  const groupOf = (b: CongPhap) => (b.nguon === 'tan-thu' && !b.ten ? 'tan-thu' : b.cap);
  const sorted = [...idle].sort((a, b) => capIndex(b.cap) - capIndex(a.cap) || CP_PHAMS.indexOf(b.pham) - CP_PHAMS.indexOf(a.pham));
  const caps = [...[...CP_CAPS].reverse().filter((c) => sorted.some((b) => groupOf(b) === c)).map((c) => ({k: c as string, label: capName(c).replace(/ Cấp$/i, ''), n: sorted.filter((b) => groupOf(b) === c).length, color: CP_COLOR[c]})), ...(sorted.some((b) => groupOf(b) === 'tan-thu') ? [{k: 'tan-thu', label: 'Tàn thư', n: sorted.filter((b) => groupOf(b) === 'tan-thu').length, color: '#e2c275'}] : [])];
  const shown = loc === 'all' ? sorted : sorted.filter((b) => groupOf(b) === loc);
  const togChon = (ids: string[]) =>
    setChon((prev) => {
      const n = new Set(prev);
      const on = ids.every((id) => n.has(id));
      for (const id of ids) {
        if (on) n.delete(id);
        else n.add(id);
      }
      return n;
    });
  const nhanGiu = (id: string) => ({
    onPointerDown: () => {
      lp.current.fired = false;
      if (lp.current.t) clearTimeout(lp.current.t);
      lp.current.t = setTimeout(() => {
        lp.current.fired = true;
        setQuen(true);
        setChon((prev) => new Set([...prev, id]));
        navigator.vibrate?.(15);
      }, 450);
    },
    onPointerUp: () => lp.current.t && clearTimeout(lp.current.t),
    onPointerLeave: () => lp.current.t && clearTimeout(lp.current.t),
    onPointerCancel: () => lp.current.t && clearTimeout(lp.current.t),
    onContextMenu: (e: {preventDefault: () => void}) => e.preventDefault(),
  });
  const capChips = [...caps].map((c) => ({...c, ids: sorted.filter((b) => groupOf(b) === c.k).map((b) => b.itemId)}));
  const thoatQuen = () => {
    setQuen(false);
    setChon(new Set());
    setHoiQuen(false);
  };
  const lamQuen = async () => {
    setBusy(true);
    const r = await congPhap({kind: 'lang-quen', itemIds: [...chon]});
    setBusy(false);
    if (r) thoatQuen();
  };

  const nhapMon = async () => {
    setBusy(true);
    const r = await congPhap({kind: 'nhap-mon'});
    setBusy(false);
    if (r) setNmIds(r.ids);
  };
  const downloadIcs = () => {
    const ics = icsFor(books, today);
    if (!ics) {
      showToast('Đặt giờ nhắc cho thói quen (Sửa) rồi tải lịch.');
      return;
    }
    const url = URL.createObjectURL(new Blob([ics], {type: 'text/calendar'}));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cong-phap-nhac.ics';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="space-y-4 px-4 pt-4 pb-6">
      <section aria-label="Tóm tắt Công pháp hôm nay" className="rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-3.5">
        <div className="flex items-center gap-3">
          <div className="relative h-14 w-14 shrink-0">
            <svg viewBox="0 0 36 36" className="h-14 w-14 -rotate-90" aria-hidden="true">
              <circle cx="18" cy="18" r="15.5" fill="none" stroke="#14161F" strokeWidth="4" />
              <circle cx="18" cy="18" r="15.5" fill="none" stroke="#3FA38A" strokeWidth="4" strokeLinecap="round" strokeDasharray={`${ring * 97.4} 97.4`} />
            </svg>
            <span className="tabular-nums absolute inset-0 flex items-center justify-center text-[13px] font-bold text-[#F3EEE3]">{todayDue ? `${todayDone}/${todayDue}` : '—'}</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[#F3EEE3]">
              {todayDue ? (todayDone >= todayDue ? 'Đã luyện đủ hôm nay' : `Còn ${todayDue - todayDone} việc hôm nay`) : active.length ? 'Hôm nay nghỉ theo lịch' : 'Chưa luyện cuốn nào'}
            </p>
            <p className="mt-0.5 text-[11.5px] leading-snug text-[#F3EEE3]/60">
              {wk.total ? `Tuần ${pct(wk.done / wk.total)} · ` : ''}
              {active.length}/{C.maxActive} cuốn đang luyện
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1 whitespace-nowrap">
            <Coins className="h-4 w-4 text-[#D9A441]" aria-hidden="true" />
            <span className="tabular-nums text-sm font-bold text-[#D9A441]">{formatNumber(snapshot.character.meritPoints)}</span>
          </div>
        </div>
      </section>

      {/* D-49: chia 3 mục cho gọn — Hôm nay (luyện), Tàng Kinh (cuốn chưa lĩnh ngộ), Thống kê */}
      <div className="sticky top-16 z-20 -mx-4 bg-[#0E1017]/95 px-4 py-2 backdrop-blur-md">
        <div role="tablist" aria-label="Mục Công pháp" className="grid grid-cols-3 gap-1 rounded-full border border-[#F3EEE3]/10 bg-[#1B1E2A] p-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => {
                setTab(t.id);
                if (t.id !== 'tang-kinh') thoatQuen();
              }}
              className={`flex min-h-[40px] items-center justify-center gap-1 rounded-full text-[13px] font-semibold transition-colors ${tab === t.id ? 'bg-[#F3EEE3] text-[#14161F]' : 'text-[#F3EEE3]/70'}`}
            >
              {t.label}
              {t.n > 0 && <span className={`tabular-nums rounded-full px-1.5 text-[11px] leading-[18px] ${tab === t.id ? 'bg-[#14161F]/10' : 'bg-[#F3EEE3]/10'}`}>{t.n}</span>}
            </button>
          ))}
        </div>
      </div>

      {tab === 'hom-nay' && (
        <>
          {!hasNhapMon && (
            <section className="relative overflow-hidden rounded-2xl border border-[#D9A441]/50 bg-gradient-to-b from-[#2a2414] to-[#1B1E2A] p-4 text-center">
              <span aria-hidden="true" className="bac-quet" />
              <VeIcon name="cong-phap" className="relative mx-auto block h-14 w-14" />
              <p className="relative mt-2 font-display text-base font-bold text-[#E8C46A]">Nhập môn nhận công pháp</p>
              <p className="relative mt-1 text-xs text-[#F3EEE3]/75">Tông môn tặng {C.nhapMon.count} cuốn công pháp ngẫu nhiên, mỗi cuốn có sẵn một thói quen để luyện. Cao nhất là Huyền cấp, rất hiếm.</p>
              <button type="button" disabled={busy} onClick={nhapMon} className="relative mt-3 min-h-[48px] w-full rounded-full bg-[#D9A441] text-sm font-bold text-[#14161F] disabled:opacity-60">
                Mở {C.nhapMon.count} cuốn công pháp
              </button>
            </section>
          )}
          {active.length > 1 && (
            <div className="flex items-center justify-between px-1">
              <span className="text-[12px] text-[#F3EEE3]/60">
                {xep ? 'Bấm mũi tên để đổi chỗ' : todayDue ? `Hôm nay ${todayDone}/${todayDue} đã luyện` : 'Hôm nay nghỉ theo lịch'}
              </span>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  if (!xep) return setXep(active.map((b) => b.itemId));
                  setBusy(true);
                  await congPhap({kind: 'sap-xep', itemIds: xep});
                  setBusy(false);
                  setXep(null);
                }}
                className={`flex min-h-[36px] items-center gap-1 rounded-full px-3 text-xs font-semibold ${xep ? 'bg-[#3FA38A] text-[#0b1a15]' : 'border border-[#F3EEE3]/15 text-[#F3EEE3]/80'}`}
              >
                {xep ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />}
                {xep ? 'Xong' : 'Sắp xếp'}
              </button>
            </div>
          )}
          {xep
            ? xep.map((id, i) => {
                const b = active.find((x) => x.itemId === id);
                if (!b) return null;
                const doi = (d: -1 | 1) =>
                  setXep((o) => {
                    if (!o) return o;
                    const n = [...o];
                    [n[i], n[i + d]] = [n[i + d], n[i]];
                    return n;
                  });
                return (
                  <div key={id} className="flex items-center gap-3 rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-2 pl-3">
                    <CpBookTile b={b} size={36} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm leading-snug [overflow-wrap:anywhere]">
                        <CpName b={b} />
                      </p>
                      <p className="text-[11px] leading-snug text-[#F3EEE3]/70 [overflow-wrap:anywhere]">{b.thoiQuen!.ten}</p>
                    </div>
                    <button type="button" aria-label={`Đưa ${b.thoiQuen!.ten} lên`} disabled={i === 0} onClick={() => doi(-1)} className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#F3EEE3]/15 text-[#F3EEE3]/85 disabled:opacity-30">
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button type="button" aria-label={`Đưa ${b.thoiQuen!.ten} xuống`} disabled={i === xep.length - 1} onClick={() => doi(1)} className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#F3EEE3]/15 text-[#F3EEE3]/85 disabled:opacity-30">
                      <ArrowDown className="h-4 w-4" />
                    </button>
                  </div>
                );
              })
            : active.map((b) => <HabitCard key={b.itemId} b={b} today={today} all={books} />)}
          {hasNhapMon && active.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[#F3EEE3]/15 p-5 text-center">
              <p className="text-sm text-[#F3EEE3]/80">Chưa có công pháp nào đang luyện.</p>
              <button type="button" onClick={() => setTab('tang-kinh')} className="mt-3 min-h-[44px] rounded-full bg-[#3FA38A] px-5 text-sm font-bold text-[#0b1a15]">
                Chọn cuốn ở Tàng Kinh
              </button>
            </div>
          )}
          <TichTieuCard />
        </>
      )}

      {tab === 'tang-kinh' && (
        <section aria-label="Tàng Kinh — cuốn chưa lĩnh ngộ" className={`space-y-3 ${quen ? 'pb-36' : ''}`}>
          {idle.length > 0 && (
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11.5px] text-[#F3EEE3]/60">Chạm để lĩnh ngộ · nhấn giữ để chọn nhiều</p>
              {!quen && (
                <button type="button" onClick={() => setQuen(true)} className="flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 text-[11px] font-bold text-rose-300">
                  <Wind className="h-3.5 w-3.5" aria-hidden="true" /> Lãng quên
                </button>
              )}
            </div>
          )}
          {caps.length > 1 && (
            <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4">
              {[{k: 'all', label: 'Tất cả', n: idle.length, color: '#F3EEE3'}, ...caps].map((c) => (
                <button
                  key={c.k}
                  type="button"
                  aria-pressed={loc === c.k}
                  onClick={() => setLoc(c.k)}
                  className={`flex min-h-[36px] shrink-0 items-center gap-1 rounded-full border px-3 text-xs font-semibold ${loc === c.k ? 'border-transparent bg-[#F3EEE3] text-[#14161F]' : 'border-[#F3EEE3]/15 text-[#F3EEE3]/75'}`}
                >
                  {c.k !== 'all' && <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{background: c.color}} />}
                  {c.label}
                  <span className="tabular-nums opacity-60">{c.n}</span>
                </button>
              ))}
            </div>
          )}
          {shown.length > 0 ? (
            <div className="grid grid-cols-2 gap-2.5">
              {shown.map((b) => {
                const tq = sachOf(b.ma) ? thoiQuenSach(b.ma!, b.pham) : null;
                const tanThu = b.nguon === 'tan-thu' && !b.ten;
                return (
                  <button
                    key={b.itemId}
                    type="button"
                    {...nhanGiu(b.itemId)}
                    onClick={() => {
                      if (lp.current.fired) {
                        lp.current.fired = false;
                        return;
                      }
                      if (quen) return togChon([b.itemId]);
                      setSheet({b, tt: false});
                    }}
                    className={`relative flex select-none flex-col items-center rounded-2xl border bg-[#1B1E2A] p-2.5 text-center active:scale-[0.98] [-webkit-touch-callout:none] ${chon.has(b.itemId) ? 'ring-2 ring-rose-400' : ''}`}
                    style={{borderColor: `${CP_COLOR[b.cap]}40`}}
                  >
                    {quen && (
                      <span className={`absolute top-2 right-2 z-[2] flex h-6 w-6 items-center justify-center rounded-full border ${chon.has(b.itemId) ? 'border-rose-400 bg-rose-500 text-white' : 'border-[#F3EEE3]/30 bg-[#14161F]/80'}`}>
                        {chon.has(b.itemId) && <Check className="h-4 w-4" />}
                      </span>
                    )}
                    <CpBookTile b={b} size={76} />
                    <p className="mt-2 min-h-[2.5em] text-[13px] leading-tight [overflow-wrap:anywhere]">
                      <CpName b={b} />
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#F3EEE3]/55">{cpLabel(b.cap, b.pham)}</p>
                    <p className="mt-1 line-clamp-1 text-[12px] font-semibold text-[#bff0e2]">{tq ? tq.banDu : tanThu ? 'Tự viết thói quen' : (b.ten ?? '')}</p>
                    <span className={`mt-2 flex min-h-[36px] w-full items-center justify-center rounded-full text-xs font-bold ${quen ? (chon.has(b.itemId) ? 'bg-rose-500 text-white' : 'border border-[#F3EEE3]/20 text-[#F3EEE3]/70') : 'bg-[#3FA38A] text-[#0b1a15]'}`}>
                      {quen ? (chon.has(b.itemId) ? 'Đã chọn' : 'Chọn') : tanThu ? 'Ngộ tàn thư' : 'Lĩnh ngộ'}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#F3EEE3]/15 p-5 text-center text-sm text-[#F3EEE3]/75">Tàng Kinh đang trống. Mua thêm tàn thư hoặc mở hộp công pháp ở Tàng Bảo Các.</div>
          )}
          {!ttBound && <p className="text-[11px] text-[#E8C46A]">Muốn Tích Tiểu thành một Công pháp: mua tàn thư {C.tanThu.price} CH rồi gắn vào.</p>}
          <button type="button" onClick={() => setActiveTab('tang-bao-cac')} className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] text-sm font-semibold text-[#F3EEE3]/85">
            <Store className="h-4 w-4 text-[#E8C46A]" aria-hidden="true" /> Mua tàn thư, hộp công pháp
          </button>
        </section>
      )}

      {/* D-60: Thống kê làm lại — chuỗi tu hành, bảng chuỗi mọi thói quen, hành trình 66 ngày, lịch đạo tâm, nhịp tuần */}
      {tab === 'thong-ke' && (
        <CpThongKe
          books={books}
          today={today}
          onLuyen={() => {
            setTab('hom-nay');
            window.scrollTo({top: 0});
          }}
          tools={
            <>
              <SavingsChart />
              <button type="button" onClick={downloadIcs} className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#F3EEE3]/15 text-xs font-semibold text-[#F3EEE3]/85">
                <CalendarPlus className="h-4 w-4" aria-hidden="true" /> Tải lịch nhắc vào điện thoại (.ics)
              </button>
              <TuSoiTuan today={today} />
              <p className="text-[11px] leading-relaxed text-[#F3EEE3]/55">
                Mỗi thói quen là một cuốn công pháp. Luyện bản 2 phút vẫn tính; lỡ 1 ngày không sao, đừng lỡ 2 ngày liền. Trung bình khoảng 66 ngày một thói quen mới thành nếp.
              </p>
            </>
          }
        />
      )}

      {quen && tab === 'tang-kinh' && (
        <div className="fixed inset-x-0 bottom-[76px] z-[45] mx-auto w-full max-w-[480px] px-3">
          <div className="space-y-2 rounded-2xl border border-rose-500/30 bg-[#1B1E2A]/95 p-3 shadow-2xl backdrop-blur-md">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#F3EEE3]/75">
                Đã chọn <b className="text-[#F3EEE3]">{chon.size}</b> cuốn
              </span>
              <span className="flex gap-3">
                <button type="button" onClick={() => setChon(new Set(shown.map((b) => b.itemId)))} className="min-h-[32px] font-semibold text-cyan-300">
                  Chọn hết
                </button>
                <button type="button" onClick={thoatQuen} className="min-h-[32px] font-semibold text-[#F3EEE3]/70">
                  Hủy
                </button>
              </span>
            </div>
            {capChips.length > 0 && (
              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
                <span className="shrink-0 text-[11px] font-semibold text-[#F3EEE3]/55">Theo cấp:</span>
                {capChips.map((c) => {
                  const on = c.ids.every((id) => chon.has(id));
                  return (
                    <button
                      key={c.k}
                      type="button"
                      aria-pressed={on}
                      onClick={() => togChon(c.ids)}
                      className={`flex min-h-[32px] shrink-0 items-center gap-1 rounded-full border px-2.5 text-[11px] font-semibold ${on ? 'border-transparent bg-[#F3EEE3] text-[#14161F]' : 'border-[#F3EEE3]/15 text-[#F3EEE3]/80'}`}
                    >
                      <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{background: c.color}} />
                      {c.label}
                      <span className="tabular-nums opacity-60">{c.ids.length}</span>
                    </button>
                  );
                })}
              </div>
            )}
            <button
              type="button"
              disabled={!chon.size}
              onClick={() => setHoiQuen(true)}
              className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-rose-500 text-sm font-bold text-white disabled:opacity-40"
            >
              <Wind className="h-4 w-4" aria-hidden="true" /> Lãng quên ({chon.size})
            </button>
          </div>
        </div>
      )}
      {hoiQuen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-6" onClick={() => !busy && setHoiQuen(false)}>
          <div role="alertdialog" aria-modal="true" aria-label="Xác nhận lãng quên công pháp" className="w-full max-w-xs space-y-3 rounded-2xl border border-rose-500/30 bg-[#1B1E2A] p-4 text-center" onClick={(e) => e.stopPropagation()}>
            <Wind className="mx-auto h-8 w-8 text-rose-300" aria-hidden="true" />
            <p className="text-sm font-bold text-[#F3EEE3]">Lãng quên {chon.size} cuốn công pháp?</p>
            <p className="text-xs leading-relaxed text-[#F3EEE3]/70">Công pháp đã lãng quên sẽ tan biến khỏi Tàng Kinh, không lấy lại được và không hoàn Điểm cống hiến.</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" disabled={busy} onClick={() => setHoiQuen(false)} className="min-h-[44px] rounded-xl border border-[#F3EEE3]/20 text-sm font-semibold text-[#F3EEE3]/85">
                Giữ lại
              </button>
              <button type="button" disabled={busy} onClick={lamQuen} className="min-h-[44px] rounded-xl bg-rose-500 text-sm font-bold text-white disabled:opacity-60">
                Lãng quên
              </button>
            </div>
          </div>
        </div>
      )}
      {nmIds && !pickTT && (
        <CpRevealModal
          ids={nmIds}
          title="Nhập môn — nhận công pháp"
          onClose={() => setNmIds(null)}
          footer={
            <div className="space-y-2">
              {!ttBound && idle.some((x) => !sachOf(x.ma)) && (
                <button type="button" onClick={() => setPickTT(true)} className="min-h-[48px] w-full rounded-full bg-[#D9A441] text-sm font-bold text-[#14161F]">
                  Chọn cuốn để luyện Tích Tiểu
                </button>
              )}
              <button type="button" onClick={() => setNmIds(null)} className="min-h-[44px] w-full rounded-full border border-[#F3EEE3]/20 text-sm font-semibold text-[#F3EEE3]/85">
                Để sau
              </button>
            </div>
          }
        />
      )}
      {pickTT && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/70" onClick={() => setPickTT(false)}>
          <div className="w-full max-w-md space-y-2 rounded-t-3xl bg-[#1B1E2A] p-4 pb-6" onClick={(e) => e.stopPropagation()}>
            <p className="font-display text-sm font-bold text-[#F3EEE3]">Luyện Tích Tiểu bằng cuốn nào?</p>
            <p className="text-[11px] text-[#F3EEE3]/60">Cuốn phẩm cao thưởng nhiều hơn. Sau này đổi được bằng Chuyển tu.</p>
            {idle.filter((x) => !sachOf(x.ma)).map((b) => (
              <button
                key={b.itemId}
                type="button"
                onClick={() => {
                  setPickTT(false);
                  setNmIds(null);
                  setSheet({b, tt: true});
                }}
                className="flex min-h-[56px] w-full items-center gap-3 rounded-xl border border-[#F3EEE3]/10 bg-[#14161F] p-2 text-left"
              >
                <CpBookTile b={b} size={44} />
                <CpBookTitle b={b} />
              </button>
            ))}
          </div>
        </div>
      )}
      {sheet && <LinhNgoSheet book={sheet.b} mode="linh-ngo" tichTieuPreset={sheet.tt} onClose={() => setSheet(null)} />}
    </div>
  );
}
