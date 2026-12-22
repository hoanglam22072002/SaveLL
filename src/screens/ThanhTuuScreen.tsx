import {phapTuongDef} from '../config/phapTuong';
import {MedalCollection} from './thanhTuu/MedalCollection';
import {BangXepHang} from './thanhTuu/BangXepHang';
import {Award, Check, Gift, Lock, Medal as MedalIcon, Sparkles, Trophy} from 'lucide-react';
import {useMemo, useState} from 'react';
import {balance} from '../config/balance';
import {ITEM_META} from '../config/baoCac';
import {ITEM_ICONS} from '../config/ngoaiHinh';
import {ACHIEVEMENT_CATEGORIES, ACHIEVEMENT_TEXT, type AchievementCategory} from '../config/thanhTuu';
import type {AchievementClaimResult} from '../data/repository';
import {achievementViews, type AchievementView} from '../data/thanhTuu';
import {formatNumber} from '../lib/format';
import {useAppStore} from '../store/useAppStore';

/**
 * D-25 — Trang "Thành Tựu" (theo AchievementsView của SIU): mốc một lần ghi nhận cả hành trình,
 * tách khỏi Nhiệm vụ ngày. Mỗi thẻ: biểu tượng, tên Việt + Hán, nhóm, cách đạt, tiến độ, phần thưởng, nút nhận.
 */
type Filter = 'all' | 'claimable' | AchievementCategory;

const pillName = (id: string) => balance.shop.catalog.find((i) => i.id === id)?.name ?? id;
const RARITY_COLOR: Record<string, string> = {
  pham: 'text-[#F3EEE3]/80 border-[#F3EEE3]/20',
  linh: 'text-emerald-300 border-emerald-400/40',
  huyen: 'text-sky-300 border-sky-400/40',
  dia: 'text-purple-300 border-purple-400/40',
  thien: 'text-amber-300 border-amber-400/50',
};

function order(v: AchievementView): number {
  if (v.unlocked && !v.claimed) return 0;
  if (!v.claimed) return 1 + (1 - Math.min(1, v.progress / v.def.need));
  return 3;
}

export function ThanhTuuScreen() {
  const snapshot = useAppStore((s) => s.snapshot);
  const claim = useAppStore((s) => s.claimAchievement);
  const [filter, setFilter] = useState<Filter>('all');
  const [busy, setBusy] = useState<string | null>(null);
  const [result, setResult] = useState<AchievementClaimResult | null>(null);
  const [view, setView] = useState<'thanh-tuu' | 'huan-chuong' | 'xep-hang'>('thanh-tuu');

  const views = useMemo(() => (snapshot ? achievementViews(snapshot) : []), [snapshot]);
  if (!snapshot) return null;

  const claimable = views.filter((v) => v.unlocked && !v.claimed);
  const claimed = views.filter((v) => v.claimed);
  const shown = views
    .filter((v) => (filter === 'all' ? true : filter === 'claimable' ? v.unlocked && !v.claimed : v.def.cat === filter))
    .sort((a, b) => order(a) - order(b));

  const onClaim = async (id: string) => {
    setBusy(id);
    const r = await claim(id);
    setBusy(null);
    if (r) setResult(r);
  };

  const chips: {id: Filter; label: string}[] = [
    {id: 'all', label: 'Tất cả'},
    {id: 'claimable', label: `Có thể nhận${claimable.length ? ` (${claimable.length})` : ''}`},
    ...ACHIEVEMENT_CATEGORIES.map((c) => ({id: c.id as Filter, label: c.label})),
  ];

  return (
    <div className="space-y-4 px-4 pt-4 pb-6">
      {/* Bảng vinh danh */}
      <div className="relative overflow-hidden rounded-3xl border border-[#D9A441]/25 bg-gradient-to-br from-[#2A2416] via-[#1B1E2A] to-[#14161F] p-4 shadow-xl">
        <div className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full bg-[#D9A441]/15 blur-2xl" />
        <div className="relative flex items-center gap-3.5">
          <div className="rounded-2xl border border-[#D9A441]/40 bg-[#D9A441]/10 p-3 text-[#E8C46A]">
            <Trophy className="h-7 w-7" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-bold tracking-widest text-[#F3EEE3]/50 uppercase">Bảng Vinh Danh</div>
            <h2 className="font-display text-lg leading-tight text-[#F3EEE3]">Thành Tựu Đạo Tâm</h2>
            <p className="mt-0.5 text-[11px] text-[#F3EEE3]/60">
              Đã nhận {claimed.length}/{views.length} · {claimable.length > 0 ? `${claimable.length} phần thưởng đang chờ` : 'tiếp tục tu hành để mở khóa'}
            </p>
          </div>
        </div>
        <div className="relative mt-3 h-1.5 overflow-hidden rounded-full bg-[#F3EEE3]/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#3FA38A] to-[#E8C46A]"
            style={{width: `${(claimed.length / Math.max(1, views.length)) * 100}%`}}
          />
        </div>
      </div>

      {/* D-27: bộ sưu tập huân chương chuyển từ tab Cảnh giới sang đây */}
      <div className="grid grid-cols-3 gap-1 rounded-2xl border border-[#F3EEE3]/10 bg-[#14161F] p-1">
        {(
          [
            ['thanh-tuu', `Thành Tựu (${claimed.length}/${views.length})`],
            ['huan-chuong', `Huân Chương (${snapshot.medals.filter((m) => m.owned).length}/${snapshot.medals.length})`],
            ['xep-hang', 'Xếp Hạng'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setView(id)}
            className={`rounded-xl py-2 text-xs font-bold transition ${
              view === id ? 'bg-[#D9A441]/20 text-[#E8C46A]' : 'text-[#F3EEE3]/55'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {view === 'huan-chuong' && <MedalCollection medals={snapshot.medals} />}
      {view === 'xep-hang' && <BangXepHang />}

      {view === 'thanh-tuu' && (
      <>
      {/* Lọc */}
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        {chips.map((c) => (
          <button
            key={c.id}
            onClick={() => setFilter(c.id)}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap transition ${
              filter === c.id
                ? 'border-[#D9A441]/60 bg-[#D9A441]/15 text-[#E8C46A]'
                : 'border-[#F3EEE3]/10 bg-[#1B1E2A] text-[#F3EEE3]/60'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {shown.length === 0 && (
        <p className="rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-5 text-center text-xs text-[#F3EEE3]/50">
          Chưa có thành tựu nào ở mục này.
        </p>
      )}

      <div className="space-y-3">
        {shown.map((v) => {
          const text = ACHIEVEMENT_TEXT[v.def.id];
          const Icon = text.icon;
          const cat = ACHIEVEMENT_CATEGORIES.find((c) => c.id === v.def.cat)!;
          const ready = v.unlocked && !v.claimed;
          const pct = Math.min(100, (v.progress / v.def.need) * 100);
          const medalRarity = v.def.medal ? balance.medal.rarities.find((r) => r.key === v.def.medal!.rarity) : null;
          return (
            <div
              key={v.def.id}
              className={`rounded-2xl border p-3.5 transition ${
                ready
                  ? 'border-[#D9A441]/60 bg-gradient-to-br from-[#2A2416] to-[#1B1E2A] shadow-lg shadow-[#D9A441]/10'
                  : v.claimed
                    ? 'border-[#3FA38A]/30 bg-[#1B1E2A]'
                    : 'border-[#F3EEE3]/10 bg-[#1B1E2A]/70'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`shrink-0 rounded-xl border p-2.5 ${
                    v.unlocked ? 'border-[#D9A441]/40 bg-[#D9A441]/10 text-[#E8C46A]' : 'border-[#F3EEE3]/10 bg-[#14161F] text-[#F3EEE3]/35'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-1.5">
                    <span className={`text-[13.5px] font-bold ${v.unlocked ? 'text-[#F3EEE3]' : 'text-[#F3EEE3]/70'}`}>{text.title}</span>
                    <span className="text-[11px] text-cyan-400/90">{text.chinese}</span>
                  </div>
                  <span className={`mt-1 inline-block rounded-full border px-2 py-[1px] text-[9.5px] font-bold ${cat.classes}`}>{cat.label}</span>
                  <p className="mt-1.5 text-[11.5px] leading-snug text-[#F3EEE3]/60">{text.description}</p>
                </div>
              </div>

              {!v.claimed && (
                <div className="mt-2.5 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#F3EEE3]/10">
                    <div className={`h-full rounded-full ${ready ? 'bg-[#E8C46A]' : 'bg-[#3FA38A]'}`} style={{width: `${pct}%`}} />
                  </div>
                  <span className="font-mono text-[10.5px] text-[#F3EEE3]/55">
                    {formatNumber(Math.min(v.progress, v.def.need))}/{formatNumber(v.def.need)}
                  </span>
                </div>
              )}

              <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#F3EEE3]/8 pt-2.5">
                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-lg border border-[#D9A441]/30 bg-[#D9A441]/10 px-1.5 py-0.5 text-[10.5px] font-bold text-[#E8C46A]">
                    <img src={ITEM_ICONS.diemCongHien} alt="" className="h-3.5 w-3.5 object-contain" />+{formatNumber(v.def.merit)} CH
                  </span>
                  {v.def.pill && (
                    <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-1.5 py-0.5 text-[10.5px] font-semibold text-emerald-300">
                      {ITEM_META[v.def.pill]?.image && <img src={ITEM_META[v.def.pill].image} alt="" className="h-3.5 w-3.5 object-contain" />}
                      {pillName(v.def.pill)}
                    </span>
                  )}
                  {v.def.medal && medalRarity && (
                    <span className={`inline-flex items-center gap-1 rounded-lg border bg-[#14161F] px-1.5 py-0.5 text-[10.5px] font-semibold ${RARITY_COLOR[v.def.medal.rarity]}`}>
                      <MedalIcon className="h-3 w-3" />
                      {v.def.medal.name} +{Math.round(medalRarity.buff * 100)}%
                    </span>
                  )}
                  {v.def.phapTuong && (
                    <span className="inline-flex items-center gap-1 rounded-lg border border-purple-400/40 bg-purple-500/10 px-1.5 py-0.5 text-[10.5px] font-semibold text-purple-200">
                      <Sparkles className="h-3 w-3" /> Pháp tướng {phapTuongDef(v.def.phapTuong)?.name}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/25 bg-cyan-400/5 px-1.5 py-0.5 text-[10.5px] text-cyan-300/90">
                    <Award className="h-3 w-3" /> Danh hiệu
                  </span>
                </div>
                <button
                  onClick={() => ready && void onClaim(v.def.id)}
                  disabled={!ready || busy !== null}
                  className={`shrink-0 rounded-xl px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap transition ${
                    v.claimed
                      ? 'border border-[#3FA38A]/30 bg-[#3FA38A]/10 text-[#3FA38A]'
                      : ready
                        ? 'animate-pulse bg-gradient-to-r from-[#D9A441] to-[#E8C46A] font-bold text-[#14161F]'
                        : 'border border-[#F3EEE3]/10 bg-[#14161F] text-[#F3EEE3]/40'
                  }`}
                >
                  {v.claimed ? (
                    <span className="inline-flex items-center gap-1"><Check className="h-3 w-3" /> Đã nhận</span>
                  ) : ready ? (
                    <span className="inline-flex items-center gap-1"><Gift className="h-3 w-3" /> {busy === v.def.id ? 'Đang nhận…' : 'Nhận thưởng'}</span>
                  ) : (
                    <span className="inline-flex items-center gap-1"><Lock className="h-3 w-3" /> Chưa đạt</span>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      </>
      )}

      {result && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md" onClick={() => setResult(null)}>
          <div
            className="w-full max-w-xs space-y-4 rounded-3xl border border-[#D9A441]/50 bg-[#1B1E2A] p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#D9A441]/50 bg-[#D9A441]/15 text-[#E8C46A] shadow-[0_0_30px_rgba(217,164,65,0.35)]">
              <Trophy className="h-8 w-8" />
            </div>
            <div>
              <div className="font-mono text-[10px] tracking-widest text-[#E8C46A] uppercase">Thành Tựu Đạt Thành</div>
              <div className="font-display mt-1 text-lg text-[#F3EEE3]">{result.title}</div>
            </div>
            <div className="space-y-1.5 text-left text-xs">
              <div className="flex items-center gap-2 rounded-xl bg-[#14161F] px-3 py-2 text-[#E8C46A]">
                <img src={ITEM_ICONS.diemCongHien} alt="" className="h-4 w-4 object-contain" /> +{formatNumber(result.merit)} Điểm cống hiến
              </div>
              {result.pills.map((p, i) => (
                <div key={i} className="flex items-center gap-2 rounded-xl bg-[#14161F] px-3 py-2 text-emerald-300">
                  <Gift className="h-4 w-4" /> {p} ×1 (đã vào Túi Đồ)
                </div>
              ))}
              {result.phapTuongName && (
                <div className="flex items-center gap-2 rounded-xl bg-[#14161F] px-3 py-2 text-purple-200">
                  <Sparkles className="h-4 w-4" /> Pháp tướng: {result.phapTuongName} (đổi ở Túi Đồ)
                </div>
              )}
              {result.medalName && (
                <div className="flex items-center gap-2 rounded-xl bg-[#14161F] px-3 py-2 text-sky-300">
                  <MedalIcon className="h-4 w-4" /> Huân chương: {result.medalName}
                </div>
              )}
              <div className="flex items-center gap-2 rounded-xl bg-[#14161F] px-3 py-2 text-cyan-300">
                <Award className="h-4 w-4" /> Danh hiệu: {result.title}
              </div>
            </div>
            <button
              onClick={() => setResult(null)}
              className="w-full rounded-full bg-[#F3EEE3] py-2.5 text-xs font-semibold text-[#14161F] hover:opacity-90"
            >
              Thu Nhận
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
