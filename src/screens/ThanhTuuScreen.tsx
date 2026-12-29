import {achievementRewardNames} from '../data/thanhTuu';
import {DanhHieuBadge} from '../components/DanhHieuBadge';
import {TITLE_GROUP_NAME, TITLE_RARITIES, titleRarity, type TitleGroup} from '../config/danhHieu';
import {extraTitleViews} from '../data/danhHieu';
import {vnDay} from '../data/tichTieu';
import {MedalCollection} from './thanhTuu/MedalCollection';
import {Award, Check, ChevronDown, Gift, Lock, Medal as MedalIcon, Sparkles} from 'lucide-react';
import {VeIcon} from '../components/VeIcon';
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

/** D-34: `embedded` = nằm trong tab Hồ sơ (bỏ lề ngoài). */
export function ThanhTuuScreen({embedded = false}: {embedded?: boolean} = {}) {
  const snapshot = useAppStore((s) => s.snapshot);
  const claim = useAppStore((s) => s.claimAchievement);
  const setTitle = useAppStore((s) => s.setTitle);
  const [filter, setFilter] = useState<Filter>('all');
  const [busy, setBusy] = useState<string | null>(null);
  const [result, setResult] = useState<AchievementClaimResult | null>(null);
  // D-35: Xếp hạng tách thành tab con riêng của Hồ sơ; Danh hiệu (thưởng của thành tựu) chuyển vào đây.
  const [view, setView] = useState<'thanh-tuu' | 'huan-chuong' | 'danh-hieu'>('thanh-tuu');
  const [openId, setOpenId] = useState<string | null>(null);

  const views = useMemo(() => (snapshot ? achievementViews(snapshot) : []), [snapshot]);
  if (!snapshot) return null;

  const claimable = views.filter((v) => v.unlocked && !v.claimed);
  const claimed = views.filter((v) => v.claimed);
  const equippedTitle = snapshot.equippedTitleId ?? null;
  const extraViews = extraTitleViews(snapshot, vnDay(Date.now()));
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
    <div className={embedded ? 'space-y-3' : 'space-y-3 px-4 pt-4 pb-6'}>
      {/* D-34: tóm tắt gọn một dòng */}
      <div className="flex items-center gap-3 rounded-2xl border border-[#D9A441]/25 bg-gradient-to-r from-[#2A2416] to-[#1B1E2A] px-3.5 py-2.5">
        <VeIcon name="cup" className="h-8 w-8 drop-shadow-[0_0_6px_rgba(232,196,106,0.45)]" />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between text-[11px]">
            <span className="font-semibold text-[#F3EEE3]">Đã nhận {claimed.length}/{views.length}</span>
            {claimable.length > 0 && <span className="font-bold text-[#E8C46A]">{claimable.length} phần thưởng chờ</span>}
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#F3EEE3]/10">
            <div className="h-full rounded-full bg-gradient-to-r from-[#3FA38A] to-[#E8C46A]" style={{width: `${(claimed.length / Math.max(1, views.length)) * 100}%`}} />
          </div>
        </div>
      </div>

      {/* D-27: bộ sưu tập huân chương chuyển từ tab Cảnh giới sang đây */}
      <div className="grid grid-cols-3 gap-1 rounded-2xl border border-[#F3EEE3]/10 bg-[#14161F] p-1">
        {(
          [
            ['thanh-tuu', 'Thành Tựu'],
            ['huan-chuong', 'Huân Chương'],
            ['danh-hieu', 'Danh Hiệu'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setView(id)}
            className={`min-h-[40px] rounded-xl text-xs font-bold transition ${
              view === id ? 'bg-[#D9A441]/20 text-[#E8C46A]' : 'text-[#F3EEE3]/55'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {view === 'huan-chuong' && <MedalCollection medals={snapshot.medals} />}
      {/* D-36: chọn danh hiệu đang dùng; mỗi độ hiếm một kiểu, chưa khai phá thì hiện mờ */}
      {view === 'danh-hieu' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-3">
            <div className="min-w-0 space-y-1.5">
              <div className="text-[11px] font-bold tracking-widest text-[#F3EEE3]/60 uppercase">Đang dùng</div>
              {equippedTitle ? (
                <DanhHieuBadge id={equippedTitle} size="lg" />
              ) : (
                <p className="text-xs text-[#F3EEE3]/55">Chưa chọn — bấm một danh hiệu đã khai phá bên dưới.</p>
              )}
            </div>
            {equippedTitle && (
              <button
                onClick={() => void setTitle(null)}
                className="shrink-0 rounded-lg border border-[#F3EEE3]/15 px-2.5 py-1.5 text-[11px] font-semibold text-[#F3EEE3]/70"
              >
                Bỏ
              </button>
            )}
          </div>
          {/* D-60: danh hiệu theo cảnh giới, chuỗi tu hành, Công pháp — tự khai phá khi đạt */}
          {(['canh-gioi', 'chuoi', 'cong-phap'] as TitleGroup[]).map((g) => {
            const list = extraViews.filter((v) => v.def.group === g);
            return (
              <div key={g} className="space-y-2">
                <div className="flex items-baseline justify-between">
                  <span className="text-[11px] font-bold tracking-widest text-[#F3EEE3]/60 uppercase">{TITLE_GROUP_NAME[g]}</span>
                  <span className="font-mono text-[11.5px] text-[#F3EEE3]/60">
                    {list.filter((v) => v.earned).length}/{list.length}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {list.map((v) =>
                    v.earned ? (
                      <button
                        key={v.def.id}
                        onClick={() => void setTitle(v.def.id)}
                        title={v.def.hint}
                        className={`relative rounded-full transition active:scale-95 ${equippedTitle === v.def.id ? 'ring-2 ring-[#3FA38A] ring-offset-2 ring-offset-[#14161F]' : ''}`}
                        aria-pressed={equippedTitle === v.def.id}
                      >
                        <DanhHieuBadge id={v.def.id} />
                        {equippedTitle === v.def.id && (
                          <span className="absolute -top-1.5 -right-1 z-10 flex h-4 w-4 items-center justify-center rounded-full bg-[#3FA38A] text-[#14161F]">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </button>
                    ) : (
                      <span key={v.def.id} title={`${v.def.hint}${v.progress ? ` (${v.progress})` : ''}`} className="flex flex-col items-start gap-0.5">
                        <DanhHieuBadge id={v.def.id} locked />
                        <span className="pl-1 text-[10.5px] text-[#F3EEE3]/50">{v.def.hint}</span>
                      </span>
                    ),
                  )}
                </div>
              </div>
            );
          })}
          <div className="text-[11px] font-bold tracking-widest text-[#F3EEE3]/60 uppercase">Theo thành tựu</div>
          {[...TITLE_RARITIES].reverse().map((r) => {
            const list = views
              .filter((v) => titleRarity(v.def.id) === r.key)
              .sort((x, y) => Number(y.claimed) - Number(x.claimed));
            if (!list.length) return null;
            const owned = list.filter((v) => v.claimed).length;
            return (
              <div key={r.key}>
                <div className="mb-2 flex items-baseline justify-between">
                  <span className={`text-xs font-bold dh-nhan-${r.key}`}>{r.name} phẩm</span>
                  <span className="font-mono text-[11.5px] text-[#F3EEE3]/60">
                    {owned}/{list.length}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {list.map((v) =>
                    v.claimed ? (
                      <button
                        key={v.def.id}
                        onClick={() => void setTitle(v.def.id)}
                        className={`relative rounded-full transition active:scale-95 ${
                          equippedTitle === v.def.id ? 'ring-2 ring-[#3FA38A] ring-offset-2 ring-offset-[#14161F]' : ''
                        }`}
                        aria-pressed={equippedTitle === v.def.id}
                      >
                        <DanhHieuBadge id={v.def.id} />
                        {equippedTitle === v.def.id && (
                          <span className="absolute -top-1.5 -right-1 z-10 flex h-4 w-4 items-center justify-center rounded-full bg-[#3FA38A] text-[#14161F]">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </button>
                    ) : (
                      <span key={v.def.id} title="Đạt thành tựu cùng tên để khai phá">
                        <DanhHieuBadge id={v.def.id} locked />
                      </span>
                    ),
                  )}
                </div>
              </div>
            );
          })}
          <p className="text-[11.5px] text-[#F3EEE3]/60">
            Danh hiệu chỉ để thể hiện, không tăng tu vi. Nhận thưởng thành tựu, lên cảnh giới, giữ chuỗi tu hành và luyện Công pháp để khai phá thêm danh hiệu.
          </p>
        </div>
      )}

      {view === 'thanh-tuu' && (
      <>
      {/* Lọc */}
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        {chips.map((c) => (
          <button
            key={c.id}
            onClick={() => setFilter(c.id)}
            className={`min-h-[36px] shrink-0 rounded-full border px-3 text-xs font-semibold whitespace-nowrap transition ${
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
        <p className="rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-5 text-center text-xs text-[#F3EEE3]/60">
          Chưa có thành tựu nào ở mục này.
        </p>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] divide-y divide-[#F3EEE3]/8">
        {shown.map((v) => {
          const text = ACHIEVEMENT_TEXT[v.def.id];
          const cat = ACHIEVEMENT_CATEGORIES.find((c) => c.id === v.def.cat)!;
          const ready = v.unlocked && !v.claimed;
          const pct = Math.min(100, (v.progress / v.def.need) * 100);
          const medalRarity = v.def.medal ? balance.medal.rarities.find((r) => r.key === v.def.medal!.rarity) : null;
          const isOpen = openId === v.def.id;
          return (
            <div key={v.def.id} className={ready ? 'bg-[#D9A441]/8' : ''}>
              <div className="flex items-center gap-3 px-3 py-2.5">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : v.def.id)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  aria-expanded={isOpen}
                >
                  {/* D-69: biểu tượng thành tựu vẽ bằng Gemini (huy hiệu tròn viền vàng); chưa đạt thì xám mờ, đã nhận có dấu tích */}
                  <span className={`tt-icon relative h-11 w-11 shrink-0 ${v.claimed ? 'tt-icon-nhan' : v.unlocked ? 'tt-icon-san' : 'tt-icon-khoa'}`}>
                    <img
                      src={`/assets/ngoai-hinh/thanh-tuu/${v.def.id}.webp`}
                      alt=""
                      className="h-full w-full object-contain"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                    {v.claimed && (
                      <span className="absolute -right-0.5 -bottom-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#3FA38A] text-[#0b1a15] ring-2 ring-[#1B1E2A]">
                        <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                      </span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-[13px] leading-snug font-semibold ${v.unlocked ? 'text-[#F3EEE3]' : 'text-[#F3EEE3]/70'}`}>{text.title}</span>
                    {v.claimed ? (
                      <span className="block text-[11.5px] text-[#3FA38A]">Đã nhận · +{formatNumber(v.def.merit)} CH</span>
                    ) : (
                      <span className="mt-1 flex items-center gap-2">
                        <span className="h-1 flex-1 overflow-hidden rounded-full bg-[#F3EEE3]/10">
                          <span className={`block h-full rounded-full ${ready ? 'bg-[#E8C46A]' : 'bg-[#3FA38A]'}`} style={{width: `${pct}%`}} />
                        </span>
                        <span className="shrink-0 font-mono text-[11px] text-[#F3EEE3]/55">
                          {formatNumber(Math.min(v.progress, v.def.need))}/{formatNumber(v.def.need)}
                        </span>
                      </span>
                    )}
                  </span>
                  <ChevronDown className={`h-4 w-4 shrink-0 text-[#F3EEE3]/35 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {ready ? (
                  <button
                    onClick={() => void onClaim(v.def.id)}
                    disabled={busy !== null}
                    className="min-h-[40px] shrink-0 rounded-lg bg-gradient-to-r from-[#D9A441] to-[#E8C46A] px-3 text-xs font-bold whitespace-nowrap text-[#14161F]"
                  >
                    <span className="inline-flex items-center gap-1"><Gift className="h-3 w-3" /> {busy === v.def.id ? '…' : 'Nhận'}</span>
                  </button>
                ) : v.claimed ? (
                  <Check className="h-4 w-4 shrink-0 text-[#3FA38A]" aria-label="Đã nhận" />
                ) : (
                  <Lock className="h-3.5 w-3.5 shrink-0 text-[#F3EEE3]/30" aria-label="Chưa đạt" />
                )}
              </div>
              {isOpen && (
                <div className="space-y-2 px-3 pb-3 pl-[52px]">
                  <p className="text-[11.5px] leading-snug text-[#F3EEE3]/65">
                    {text.description} <span className="text-cyan-400/80">{text.chinese}</span>
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`rounded-full border px-2 py-[1px] text-[10.5px] font-bold ${cat.classes}`}>{cat.label}</span>
                    <span className="inline-flex items-center gap-1 rounded-lg border border-[#D9A441]/30 bg-[#D9A441]/10 px-1.5 py-0.5 text-[11.5px] font-bold text-[#E8C46A]">
                      <img src={ITEM_ICONS.diemCongHien} alt="" className="h-3.5 w-3.5 object-contain" />+{formatNumber(v.def.merit)} CH
                    </span>
                    {v.def.pill && (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-1.5 py-0.5 text-[11.5px] font-semibold text-emerald-300">
                        {ITEM_META[v.def.pill]?.image && <img src={ITEM_META[v.def.pill].image} alt="" className="h-3.5 w-3.5 object-contain" />}
                        {pillName(v.def.pill)}
                      </span>
                    )}
                    {v.def.medal && medalRarity && (
                      <span className={`inline-flex items-center gap-1 rounded-lg border bg-[#14161F] px-1.5 py-0.5 text-[11.5px] font-semibold ${RARITY_COLOR[v.def.medal.rarity]}`}>
                        <MedalIcon className="h-3 w-3" />
                        {v.def.medal.name} +{Math.round(medalRarity.buff * 100)}%
                      </span>
                    )}
                    {/* D-45: Nguyên Thần (gồm pháp tướng cũ) và Pháp bảo thưởng */}
                    {achievementRewardNames(v.def.id).nguyenThan.map((n) => (
                      <span key={n} className="inline-flex items-center gap-1 rounded-lg border border-amber-400/40 bg-amber-500/10 px-1.5 py-0.5 text-[11.5px] font-semibold text-amber-200">
                        <Sparkles className="h-3 w-3" /> Nguyên Thần {n}
                      </span>
                    ))}
                    {/* D-57: ngoại trang có hiệu ứng thưởng */}
                    {achievementRewardNames(v.def.id).ngoaiTrang.map((n) => (
                      <span key={n} className="inline-flex items-center gap-1 rounded-lg border border-fuchsia-400/40 bg-fuchsia-500/10 px-1.5 py-0.5 text-[11.5px] font-semibold text-fuchsia-200">
                        <Sparkles className="h-3 w-3" /> Ngoại trang {n}
                      </span>
                    ))}
                    {achievementRewardNames(v.def.id).phapBao.map((n) => (
                      <span key={n} className="inline-flex items-center gap-1 rounded-lg border border-sky-400/40 bg-sky-500/10 px-1.5 py-0.5 text-[11.5px] font-semibold text-sky-200">
                        <Sparkles className="h-3 w-3" /> Pháp bảo {n}
                      </span>
                    ))}
                    <span className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/25 bg-cyan-400/5 px-1.5 py-0.5 text-[11.5px] text-cyan-300/90">
                      <Award className="h-3 w-3" /> Danh hiệu
                    </span>
                  </div>
                </div>
              )}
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
              <VeIcon name="cup" className="h-12 w-12" />
            </div>
            <div>
              <div className="font-mono text-[11px] tracking-widest text-[#E8C46A] uppercase">Thành Tựu Đạt Thành</div>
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
              {result.nguyenThanName && (
                <div className="flex items-center gap-2 rounded-xl bg-[#14161F] px-3 py-2 text-amber-200">
                  <Sparkles className="h-4 w-4" /> Nguyên Thần: {result.nguyenThanName} (đổi ở Hồ sơ)
                </div>
              )}
              {result.phapBaoName && (
                <div className="flex items-center gap-2 rounded-xl bg-[#14161F] px-3 py-2 text-sky-200">
                  <Sparkles className="h-4 w-4" /> Pháp bảo: {result.phapBaoName} (đeo ở Hồ sơ)
                </div>
              )}
              {result.ngoaiTrangName && (
                <div className="flex items-center gap-2 rounded-xl bg-[#14161F] px-3 py-2 text-fuchsia-200">
                  <Sparkles className="h-4 w-4" /> Ngoại trang: {result.ngoaiTrangName} (mặc ở Hồ sơ → Túi đồ)
                </div>
              )}
              {result.medalName && (
                <div className="flex items-center gap-2 rounded-xl bg-[#14161F] px-3 py-2 text-sky-300">
                  <MedalIcon className="h-4 w-4" /> Huân chương: {result.medalName}
                </div>
              )}
              <div className="flex items-center gap-2 rounded-xl bg-[#14161F] px-3 py-2 text-cyan-300">
                <Award className="h-4 w-4 shrink-0" /> Danh hiệu mới — chọn ở mục Danh Hiệu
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
