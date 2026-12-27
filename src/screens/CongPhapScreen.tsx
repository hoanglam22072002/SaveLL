import {ArrowRightLeft, BookOpen, CalendarPlus, ChevronDown, ChevronUp, Coins, Flame, Pencil, Sparkles, Store, Trash2} from 'lucide-react';
import {useState} from 'react';
import {balance} from '../config/balance';
import {CP_COLOR, cpMoTa, sachOf} from '../config/congPhap';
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
  return (
    <article className="rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-3.5" style={{borderColor: `${CP_COLOR[b.cap]}40`}}>
      <div className="flex items-start gap-3">
        <CpBookTile b={b} size={56} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold text-[#F3EEE3]">{h.ten}</p>
          <p className="truncate text-[12px]">
            <CpName b={b} />
          </p>
          <p className="mt-0.5 text-[11.5px] leading-snug text-[#F3EEE3]/70">
            {h.moc}, ta sẽ {h.ban2p.charAt(0).toLowerCase() + h.ban2p.slice(1)}.
          </p>
        </div>
        <div className="shrink-0 text-right">
          <div className="flex items-center justify-end gap-1 text-sm font-bold text-[#E8C46A]">
            <Flame className="h-4 w-4" aria-hidden="true" />
            {st.streak}
          </div>
          <div className="text-[11px] text-[#F3EEE3]/60">chuỗi ngày</div>
        </div>
      </div>

      <div className="mt-2.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[#bff0e2]">
            {stage.name} · {st.doneDays} ngày luyện
          </span>
          <span className="text-[#F3EEE3]/60">Hỏa hầu {st.hoaHau}/100</span>
        </div>
        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#14161F]">
          <div className="h-full rounded-full bg-[#3FA38A]" style={{width: `${Math.round(prog * 100)}%`}} />
        </div>
        {next && <p className="mt-0.5 text-[11px] text-[#F3EEE3]/60">Còn {Math.max(0, next.fromDays - st.doneDays)} ngày tới {next.name}</p>}
      </div>

      {st.brokenRisk && <p className="mt-2 rounded-lg bg-rose-500/12 px-2.5 py-1.5 text-[11.5px] text-rose-200">Hôm qua đã lỡ. Lỡ một lần là bình thường, đừng để lỡ lần hai: làm bản 2 phút cũng được.</p>}

      <div className="mt-2.5">
        {!sched ? (
          <p className="rounded-xl bg-[#14161F] px-3 py-2.5 text-center text-xs text-[#F3EEE3]/60">Hôm nay nghỉ theo lịch</p>
        ) : lg ? (
          <div className="flex items-center gap-2">
            <p className="flex-1 rounded-xl bg-[#3FA38A]/15 px-3 py-2.5 text-xs font-semibold text-[#bff0e2]">
              Đã luyện {lg.l === 2 ? 'bản đầy đủ' : 'bản 2 phút'} · +{lg.m} CH{lg.t ? ` · +${lg.t} tu vi` : ''}
            </p>
            {lg.l === 1 && (
              <button type="button" disabled={busy} onClick={() => act({kind: 'luyen', itemId: b.itemId, level: 2})} className="min-h-[44px] shrink-0 rounded-xl border border-[#3FA38A]/60 px-3 text-xs font-bold text-[#bff0e2]">
                Lên bản đủ
              </button>
            )}
            <button type="button" disabled={busy} onClick={() => act({kind: 'huy-luyen', itemId: b.itemId})} className="min-h-[44px] shrink-0 rounded-xl px-2.5 text-xs text-[#F3EEE3]/60">
              Hủy
            </button>
          </div>
        ) : blockedTT ? (
          <p className="rounded-xl bg-[#D9A441]/10 px-3 py-2.5 text-center text-xs text-[#E8C46A]">Tích Tiểu hôm nay ở thẻ phía trên rồi quay lại ghi nhận</p>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <button type="button" disabled={busy} onClick={() => act({kind: 'luyen', itemId: b.itemId, level: 1})} className="min-h-[48px] rounded-xl border border-[#3FA38A]/60 px-2 text-xs font-bold text-[#bff0e2] active:scale-[0.97]">
              Bản 2 phút
              <span className="block text-[11px] font-normal text-[#F3EEE3]/60">{h.ban2p}</span>
            </button>
            <button type="button" disabled={busy} onClick={() => act({kind: 'luyen', itemId: b.itemId, level: 2})} className="min-h-[48px] rounded-xl bg-[#3FA38A] px-2 text-xs font-bold text-[#0b1a15] active:scale-[0.97]">
              Bản đầy đủ · +{full.m} CH
              <span className="block text-[11px] font-normal text-[#0b1a15]/70">{h.banDu}</span>
            </button>
          </div>
        )}
      </div>

      {st.doneDays >= 45 && !h.ngoDao && (
        <div className="mt-2.5 rounded-xl bg-[#14161F] p-2.5">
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
        <button type="button" onClick={() => setNgo(true)} className="relative mt-2.5 min-h-[48px] w-full overflow-hidden rounded-xl bg-gradient-to-b from-[#E8C46A] to-[#C98F2E] text-sm font-bold text-[#14161F]">
          <span aria-hidden="true" className="bac-quet" />
          <Sparkles className="relative mr-1 inline h-4 w-4" aria-hidden="true" /> Viên Mãn — Ngộ đạo
        </button>
      )}
      {h.ngoDao && <p className="mt-2 text-center text-[11px] text-[#F3EEE3]/60">{h.ngoDao.ok ? 'Đã ngộ đạo thành công' : 'Đã thử ngộ đạo'} ngày {h.ngoDao.day.split('-').reverse().join('/')}</p>}

      <button type="button" onClick={() => setOpen((x) => !x)} className="mt-2 flex min-h-[40px] w-full items-center justify-center gap-1 text-xs font-semibold text-[#F3EEE3]/70">
        {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />} Thống kê và tùy chỉnh
      </button>
      {open && (
        <div className="space-y-2.5 border-t border-[#F3EEE3]/10 pt-2.5">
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
  if (!snapshot) return null;
  const today = vnDay(Date.now());
  const books = snapshot.congPhap ?? [];
  const active = activeBooks(books);
  const idle = books.filter((b) => !b.thoiQuen);
  const hasNhapMon = books.some((b) => b.nguon === 'nhap-mon');
  const todayDone = active.filter((b) => b.thoiQuen!.log[today]).length;
  const todayDue = active.filter((b) => scheduled(b.thoiQuen!, today)).length;
  const wk = weekCompletion(books, today);
  const ranked = active.map((b) => ({b, r: habitStats(b.thoiQuen!, today).rate30})).sort((x, y) => y.r - x.r);
  const ttBound = books.some((b) => b.thoiQuen?.tichTieu);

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
      <section aria-label="Tóm tắt Công pháp hôm nay" className="rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#F3EEE3]/60">Hôm nay</p>
            <p className="tabular-nums mt-0.5 text-sm font-semibold text-[#F3EEE3]">
              {todayDue ? `${todayDone}/${todayDue} Công pháp` : 'Chưa luyện Công pháp nào'}
              {wk.total ? ` · tuần này ${pct(wk.done / wk.total)}` : ''}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 whitespace-nowrap">
            <Coins className="h-4 w-4 text-[#D9A441]" aria-hidden="true" />
            <span className="tabular-nums text-base font-bold text-[#D9A441]">{formatNumber(snapshot.character.meritPoints)} CH</span>
          </div>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-[#F3EEE3]/60">
          Mỗi thói quen là một cuốn công pháp. Luyện bản 2 phút vẫn tính; lỡ 1 ngày không sao, đừng lỡ 2 ngày liền. Trung bình khoảng 66 ngày một thói quen mới thành nếp.
        </p>
      </section>

      {!hasNhapMon && (
        <section className="relative overflow-hidden rounded-2xl border border-[#D9A441]/50 bg-gradient-to-b from-[#2a2414] to-[#1B1E2A] p-4 text-center">
          <span aria-hidden="true" className="bac-quet" />
          <BookOpen className="relative mx-auto h-10 w-10 text-[#E8C46A]" aria-hidden="true" />
          <p className="relative mt-2 font-display text-base font-bold text-[#E8C46A]">Nhập môn nhận công pháp</p>
          <p className="relative mt-1 text-xs text-[#F3EEE3]/75">Tông môn tặng {C.nhapMon.count} cuốn công pháp ngẫu nhiên, mỗi cuốn có sẵn một thói quen để luyện. Cao nhất là Huyền cấp, rất hiếm.</p>
          <button type="button" disabled={busy} onClick={nhapMon} className="relative mt-3 min-h-[48px] w-full rounded-full bg-[#D9A441] text-sm font-bold text-[#14161F] disabled:opacity-60">
            Mở {C.nhapMon.count} cuốn công pháp
          </button>
        </section>
      )}

      <TichTieuCard />

      {active.length > 0 && (
        <section aria-label="Công pháp đang luyện" className="space-y-3">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-base font-semibold text-[#F3EEE3]">Đang luyện</h2>
            <span className="text-[11px] text-[#F3EEE3]/60">
              {active.length}/{C.maxActive}
            </span>
          </div>
          {active.map((b) => (
            <HabitCard key={b.itemId} b={b} today={today} all={books} />
          ))}
        </section>
      )}

      {idle.length > 0 && (
        <section aria-label="Tàng Kinh — cuốn chưa luyện" className="rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-4">
          <h2 className="font-display text-sm font-semibold text-[#F3EEE3]">Tàng Kinh · chưa lĩnh ngộ</h2>
          <div className="mt-2 space-y-2">
            {idle.map((b) => (
              <div key={b.itemId} className="rounded-xl bg-[#14161F] p-2.5">
                <div className="flex items-start gap-3">
                  <CpBookTile b={b} size={60} />
                  <CpBookTitle b={b} className="flex-1" moTa />
                </div>
                <button type="button" onClick={() => setSheet({b, tt: false})} className="mt-2 min-h-[44px] w-full rounded-full bg-[#3FA38A] text-xs font-bold text-[#0b1a15]">
                  {b.nguon === 'tan-thu' && !b.ten ? 'Ngộ tàn thư' : 'Lĩnh ngộ'}
                </button>
              </div>
            ))}
          </div>
          {!ttBound && <p className="mt-2 text-[11px] text-[#E8C46A]">Gợi ý: muốn Tích Tiểu thành một Công pháp thì mua tàn thư {C.tanThu.price} CH ở Tàng Bảo Các rồi gắn vào.</p>}
        </section>
      )}

      {active.length > 0 && (
        <section aria-label="Thống kê tổng" className="space-y-3 rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-4">
          <h2 className="font-display text-sm font-semibold text-[#F3EEE3]">Thống kê</h2>
          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="rounded-xl bg-[#14161F] p-2.5">
              <div className="tabular-nums text-lg font-bold text-[#bff0e2]">{wk.total ? pct(wk.done / wk.total) : '—'}</div>
              <div className="text-[11px] text-[#F3EEE3]/60">Hoàn thành 7 ngày</div>
            </div>
            <div className="rounded-xl bg-[#14161F] p-2.5">
              <div className="tabular-nums text-lg font-bold text-[#E8C46A]">{active.reduce((s, b) => s + habitStats(b.thoiQuen!, today).doneDays, 0)}</div>
              <div className="text-[11px] text-[#F3EEE3]/60">Tổng ngày luyện</div>
            </div>
          </div>
          {ranked.length > 1 && ranked[0].r > ranked[ranked.length - 1].r && (
            <p className="text-[11.5px] text-[#F3EEE3]/75">
              Vững nhất: <b className="text-[#bff0e2]">{ranked[0].b.thoiQuen!.ten}</b> ({pct(ranked[0].r)} trong 30 ngày). Cần chú ý: <b className="text-rose-200">{ranked[ranked.length - 1].b.thoiQuen!.ten}</b> ({pct(ranked[ranked.length - 1].r)}).
            </p>
          )}
          <SavingsChart />
          <button type="button" onClick={downloadIcs} className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#F3EEE3]/15 text-xs font-semibold text-[#F3EEE3]/85">
            <CalendarPlus className="h-4 w-4" aria-hidden="true" /> Tải lịch nhắc vào điện thoại (.ics)
          </button>
        </section>
      )}

      {active.length > 0 && <TuSoiTuan today={today} />}

      <button type="button" onClick={() => setActiveTab('tang-bao-cac')} className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] text-sm font-semibold text-[#F3EEE3]/85">
        <Store className="h-4 w-4 text-[#E8C46A]" aria-hidden="true" /> Tàn thư {C.tanThu.price} CH và hộp công pháp ở Tàng Bảo Các
      </button>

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
