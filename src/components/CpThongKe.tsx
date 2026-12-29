import {AlertCircle, ChevronDown, ChevronUp, Flame, Trophy} from 'lucide-react';
import {useState, type ReactNode} from 'react';
import {balance} from '../config/balance';
import {activeBooks, habitStats, nextMilestone, tuHanhStats, weekday, type CongPhap, type HabitStats} from '../data/congPhap';
import {CpBookTile, CpHeatmap} from './CongPhap';
import {LuaChuoi} from './LuaChuoi';

/**
 * D-60 — Tab Thống kê của Công pháp: thấy chuỗi của mọi thói quen để có động lực luyện liên tục.
 * Đạo tâm hôm nay → Bảng chuỗi 14/28 ngày → Cần giữ chuỗi → Hành trình 66 ngày → Lịch đạo tâm → Kỷ lục & nhịp tuần → Công cụ.
 * Chỉ hiển thị, tính từ nhật ký luyện; không đổi thưởng hay tu vi.
 */
const C = balance.congPhap;
const THU = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const pct = (x: number) => `${Math.round(x * 100)}%`;
const card = 'space-y-3 rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-4';

type Cell = 'full' | 'mini' | 'miss' | 'off' | 'none' | 'today' | 'saved';
const CELL: Record<Cell, string> = {
  full: 'bg-[#3FA38A]',
  mini: 'bg-[#3FA38A]/45',
  saved: 'bg-[#3FA38A] ring-2 ring-[#E8C46A]/80 ring-inset',
  miss: 'border border-rose-400/60',
  off: 'bg-[#F3EEE3]/[0.04]',
  none: 'bg-transparent',
  today: 'border border-dashed border-[#F3EEE3]/35',
};

function cellsOf(st: HabitStats, n: number): {day: string; s: Cell}[] {
  // Ngày luyện ngay sau đúng 1 ngày lỡ = cứu chuỗi theo luật "không lỡ hai lần"
  const all = st.heat.map((c, i) => {
    const p1 = st.heat[i - 1]?.s;
    const p2 = st.heat[i - 2]?.s;
    const s: Cell = (c.s === 'full' || c.s === 'mini') && p1 === 'miss' && p2 !== 'miss' ? 'saved' : (c.s as Cell);
    return {day: c.day, s};
  });
  return all.slice(-n);
}

export function CpThongKe({books, today, onLuyen, tools}: {books: CongPhap[]; today: string; onLuyen: () => void; tools: ReactNode}) {
  const [days, setDays] = useState<14 | 28>(14);
  const [moCongCu, setMoCongCu] = useState(false);
  const [mo, setMo] = useState<string | null>(null);
  const active = activeBooks(books);
  if (!active.length) {
    return <div className="rounded-2xl border border-dashed border-[#F3EEE3]/15 p-5 text-center text-sm text-[#F3EEE3]/75">Luyện ít nhất một công pháp để xem thống kê.</div>;
  }
  const th = tuHanhStats(active, today);
  const rows = active
    .map((b) => ({b, st: habitStats(b.thoiQuen!, today)}))
    .sort((x, y) => y.st.streak - x.st.streak || y.st.rate30 - x.st.rate30);
  const canGiu = rows.filter((r) => r.st.brokenRisk);
  const toBest = th.best > th.streak ? th.best - th.streak : 0;
  const maxWd = Math.max(0.01, ...th.weekdayRate.map((r) => r ?? 0));
  const yeuNhat = th.weekdayRate.reduce<number | null>((m, r, i) => (r === null ? m : m === null || r < (th.weekdayRate[m] ?? 1) ? i : m), null);

  return (
    <div className="space-y-3">
      {/* 1. Đạo tâm hôm nay */}
      <section aria-label="Đạo tâm hôm nay" className={card}>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-[#14161F] p-3">
            <div className="flex items-center gap-1 text-[11px] text-[#F3EEE3]/65">
              <LuaChuoi n={th.streak} size={16} /> Chuỗi tu hành
            </div>
            <div className="mt-0.5 tabular-nums text-2xl font-bold text-[#bff0e2]">
              {th.streak} <span className="text-sm font-semibold">ngày</span>
            </div>
            <div className="text-[11px] text-[#F3EEE3]/60">{toBest ? `Kỷ lục ${th.best} · còn ${toBest} ngày nữa là phá` : th.streak ? 'Đang là kỷ lục mới!' : 'Luyện 1 cuốn hôm nay để nhóm lửa'}</div>
          </div>
          <div className="rounded-xl bg-[#14161F] p-3">
            <div className="flex items-center gap-1 text-[11px] text-[#F3EEE3]/65">
              <Trophy className="h-3.5 w-3.5 text-[#E8C46A]" aria-hidden="true" /> Ngày viên mãn
            </div>
            <div className="mt-0.5 tabular-nums text-2xl font-bold text-[#E8C46A]">
              {th.vienMan} <span className="text-sm font-semibold">ngày</span>
            </div>
            <div className="text-[11px] text-[#F3EEE3]/60">Luyện đủ mọi cuốn có lịch · kỷ lục {th.vienManBest}</div>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1.5" role="img" aria-label="7 ngày gần nhất">
          {th.last7.map((d) => {
            const r = d.due ? d.done / d.due : d.done ? 1 : 0;
            return (
              <div key={d.day} className="flex flex-col items-center gap-1">
                <span className={`h-6 w-full rounded-md ${r >= 1 ? 'bg-[#3FA38A]' : r > 0 ? 'bg-[#3FA38A]/45' : d.day === today ? 'border border-dashed border-[#F3EEE3]/35' : 'bg-[#F3EEE3]/[0.06]'}`} />
                <span className={`text-[10.5px] ${d.day === today ? 'font-bold text-[#F3EEE3]' : 'text-[#F3EEE3]/55'}`}>{d.day === today ? 'Nay' : THU[weekday(d.day)]}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Bảng chuỗi toàn bộ thói quen */}
      <section aria-label="Bảng chuỗi thói quen" className={card}>
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#F3EEE3]">Bảng chuỗi</h3>
          <div className="flex rounded-full border border-[#F3EEE3]/10 p-0.5">
            {([14, 28] as const).map((n) => (
              <button key={n} type="button" aria-pressed={days === n} onClick={() => setDays(n)} className={`min-h-[30px] rounded-full px-2.5 text-[11px] font-semibold ${days === n ? 'bg-[#F3EEE3] text-[#14161F]' : 'text-[#F3EEE3]/70'}`}>
                {n === 14 ? '14 ngày' : '4 tuần'}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-1">
          {rows.map(({b, st}) => {
            const h = b.thoiQuen!;
            const open = mo === b.itemId;
            return (
              <div key={b.itemId}>
                <button type="button" onClick={() => setMo(open ? null : b.itemId)} aria-expanded={open} className="grid min-h-[40px] w-full grid-cols-[92px_minmax(0,1fr)_40px] items-center gap-2 text-left">
                  <span className="line-clamp-2 text-[12px] leading-tight font-semibold break-words text-[#F3EEE3]">{h.ten}</span>
                  <span className="grid gap-[2px]" style={{gridTemplateColumns: `repeat(${days}, minmax(0, 1fr))`}} role="img" aria-label={`${h.ten}: chuỗi ${st.streak} ngày`}>
                    {cellsOf(st, days).map((c) => (
                      <span key={c.day} title={c.day} className={`${days === 14 ? 'h-3.5' : 'h-2.5'} rounded-[3px] ${CELL[c.s]}`} />
                    ))}
                  </span>
                  <span className="flex items-center justify-end gap-0.5 tabular-nums text-[12px] font-bold text-[#bff0e2]">
                    {st.brokenRisk ? <AlertCircle className="h-3.5 w-3.5 text-amber-300" aria-label="Cần giữ chuỗi" /> : <LuaChuoi n={st.streak} size={14} />}
                    {st.streak}
                  </span>
                </button>
                {open && (
                  <div className="mb-2 space-y-2 rounded-xl bg-[#14161F] p-3">
                    <div className="flex items-center gap-2">
                      <CpBookTile b={b} size={36} />
                      <div className="min-w-0 text-[11px] text-[#F3EEE3]/70">
                        <div>Kỷ lục {st.best} ngày · cứu chuỗi {st.saved} lần · Hỏa hầu {st.hoaHau}</div>
                        <div>
                          7 ngày {pct(st.rate7)} · 30 ngày {pct(st.rate30)} · 90 ngày {pct(st.rate90)}
                        </div>
                      </div>
                    </div>
                    <CpHeatmap heat={st.heat} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10.5px] text-[#F3EEE3]/60">
          {(
            [
              ['full', 'Đầy đủ'],
              ['mini', '2 phút'],
              ['saved', 'Cứu chuỗi'],
              ['miss', 'Lỡ'],
              ['off', 'Không có lịch'],
            ] as [Cell, string][]
          ).map(([k, t]) => (
            <span key={k} className="flex items-center gap-1">
              <span className={`inline-block h-2.5 w-2.5 rounded-[3px] ${CELL[k]}`} /> {t}
            </span>
          ))}
        </div>
        <p className="text-[11px] text-[#F3EEE3]/55">Chạm một hàng để xem chi tiết cuốn.</p>
      </section>

      {/* 3. Cần giữ chuỗi */}
      {canGiu.map(({b, st}) => (
        <section key={b.itemId} aria-label="Cần giữ chuỗi" className="space-y-2 rounded-2xl border border-amber-300/30 bg-amber-300/[0.06] p-3">
          <p className="flex items-start gap-1.5 text-[12px] text-[#F3EEE3]/90">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
            <span>
              <b className="text-amber-200">{b.thoiQuen!.ten}</b> lỡ hôm qua — luyện hôm nay để giữ chuỗi {st.streak} ngày. Lỡ 1 ngày không sao, đừng lỡ 2 ngày liền.
            </span>
          </p>
          <button type="button" onClick={onLuyen} className="min-h-[40px] w-full rounded-xl bg-[#D9A441] text-xs font-bold text-[#14161F]">
            Luyện ngay
          </button>
        </section>
      ))}

      {/* 4. Hành trình 66 ngày */}
      <section aria-label="Hành trình 66 ngày" className={card}>
        <h3 className="text-sm font-bold text-[#F3EEE3]">Hành trình 66 ngày</h3>
        {rows.map(({b, st}) => {
          const h = b.thoiQuen!;
          const nm = nextMilestone(h);
          const stg = [...C.stages].reverse().find((s) => st.doneDays >= s.fromDays) ?? C.stages[0];
          const nextStg = C.stages.find((s) => s.fromDays > st.doneDays);
          return (
            <div key={b.itemId} className="space-y-1">
              <div className="flex items-baseline justify-between gap-2 text-[11.5px]">
                <span className="truncate font-semibold text-[#F3EEE3]">
                  {h.ten} <span className="font-normal text-[#F3EEE3]/60">· {stg.name}</span>
                </span>
                <span className="shrink-0 tabular-nums text-[#F3EEE3]/70">{Math.min(st.doneDays, 66)}/66</span>
              </div>
              <div className="relative h-2 rounded-full bg-[#F3EEE3]/[0.07]">
                <span className="absolute inset-y-0 left-0 rounded-full bg-[#3FA38A]" style={{width: `${Math.min(1, st.doneDays / 66) * 100}%`}} />
                {C.milestones.map((m) => (
                  <span key={m.days} aria-hidden="true" className={`absolute -top-0.5 h-3 w-[2px] rounded ${st.doneDays >= m.days ? 'bg-[#E8C46A]' : 'bg-[#F3EEE3]/30'}`} style={{left: `${(m.days / 66) * 100}%`}} />
                ))}
              </div>
              <div className="text-[11px] text-[#F3EEE3]/60">
                {nm ? `Còn ${nm.left} ngày luyện tới mốc ${nm.at} ngày${nextStg && nextStg.fromDays <= nm.at + 1 ? ` (${nextStg.name})` : ''} · +${nm.merit} CH` : 'Đã đi hết hành trình 66 ngày'}
              </div>
            </div>
          );
        })}
      </section>

      {/* 5. Lịch đạo tâm */}
      <section aria-label="Lịch đạo tâm" className={card}>
        <div className="flex items-baseline justify-between">
          <h3 className="text-sm font-bold text-[#F3EEE3]">Lịch đạo tâm</h3>
          <span className="text-[11px] text-[#F3EEE3]/55">12 tuần · đậm = làm được nhiều</span>
        </div>
        <div className="flex gap-[3px]" role="img" aria-label="Lịch đạo tâm 12 tuần">
          {Array.from({length: 12}, (_, c) => th.heat.slice(c * 7, c * 7 + 7)).map((col, i) => (
            <div key={i} className="flex flex-1 flex-col gap-[3px]">
              {col.map((d) => (
                <span
                  key={d.day}
                  title={`${d.day}${d.ratio === null ? '' : ` · ${pct(d.ratio)}`}`}
                  className={`aspect-square w-full rounded-[3px] ${d.ratio === null ? 'bg-[#F3EEE3]/[0.04]' : d.ratio === 0 ? (d.day === today ? 'border border-dashed border-[#F3EEE3]/35' : 'bg-rose-400/20') : ''}`}
                  style={d.ratio ? {background: `rgba(63,163,138,${0.25 + 0.75 * d.ratio})`} : undefined}
                />
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* 6. Kỷ lục & nhịp tuần */}
      <section aria-label="Kỷ lục và nhịp tuần" className={card}>
        <h3 className="text-sm font-bold text-[#F3EEE3]">Kỷ lục & nhịp tuần</h3>
        <div className="grid grid-cols-2 gap-2 text-center">
          {[
            [th.best, 'Chuỗi dài nhất'],
            [th.totalDays, 'Ngày có luyện'],
            [th.totalLuot, 'Lượt luyện'],
            [th.saved, 'Lần cứu chuỗi'],
          ].map(([v, t]) => (
            <div key={t as string} className="rounded-xl bg-[#14161F] p-2.5">
              <div className="tabular-nums text-lg font-bold text-[#F3EEE3]">{v}</div>
              <div className="text-[11px] text-[#F3EEE3]/60">{t}</div>
            </div>
          ))}
        </div>
        <div className="flex h-16 items-end gap-1.5" role="img" aria-label="Tỉ lệ luyện theo thứ trong tuần">
          {[1, 2, 3, 4, 5, 6, 0].map((w) => {
            const r = th.weekdayRate[w];
            return (
              <div key={w} className="flex flex-1 flex-col items-center gap-1">
                <span className={`w-full rounded-t-md ${w === yeuNhat && r !== null && r < 0.8 ? 'bg-rose-300/70' : 'bg-[#3FA38A]/80'}`} style={{height: `${r === null ? 4 : 6 + (r / maxWd) * 40}px`}} />
                <span className="text-[10.5px] text-[#F3EEE3]/55">{THU[w]}</span>
              </div>
            );
          })}
        </div>
        {yeuNhat !== null && (th.weekdayRate[yeuNhat] ?? 1) < 0.8 && (
          <p className="text-[11px] text-[#F3EEE3]/65">
            Hay lỡ vào <b className="text-rose-200">{yeuNhat === 0 ? 'Chủ nhật' : `thứ ${yeuNhat + 1}`}</b> ({pct(th.weekdayRate[yeuNhat] ?? 0)}) — đặt giờ nhắc riêng cho ngày này.
          </p>
        )}
      </section>

      {/* 7. Công cụ */}
      <section className="rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A]">
        <button type="button" onClick={() => setMoCongCu((v) => !v)} aria-expanded={moCongCu} className="flex min-h-[48px] w-full items-center justify-between px-4 text-sm font-bold text-[#F3EEE3]">
          Công cụ: tiết kiệm, tự soi tuần, lịch nhắc
          {moCongCu ? <ChevronUp className="h-4 w-4" aria-hidden="true" /> : <ChevronDown className="h-4 w-4" aria-hidden="true" />}
        </button>
        {moCongCu && <div className="space-y-3 px-4 pb-4">{tools}</div>}
      </section>
      <p className="flex items-center gap-1 px-1 text-[11px] leading-relaxed text-[#F3EEE3]/55">
        <Flame className="h-3.5 w-3.5 shrink-0 text-[#3FA38A]" aria-hidden="true" /> Bản 2 phút vẫn tính chuỗi. Khoảng 66 ngày một thói quen thành nếp.
      </p>
    </div>
  );
}

/** Chuỗi tu hành hiện tại cho ảnh đại diện (0 nếu chưa luyện). */
export function chuoiTuHanh(books: CongPhap[] | undefined, today: string): number {
  if (!books?.length) return 0;
  return tuHanhStats(activeBooks(books), today).streak;
}

