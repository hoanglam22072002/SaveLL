import {Crown, EyeOff, Flame, RefreshCw} from 'lucide-react';
import {useCallback, useEffect, useState} from 'react';
import {balance} from '../../config/balance';
import {parseRootKey, rootKeyName, tierColor} from '../../config/linhCan';
import {outfitImage} from '../../config/ngoaiHinh';
import {repository} from '../../data';
import {BXH_TABS, type BxhKind, type BxhResult, type BxhRow} from '../../data/bangXepHang';
import {useAppStore} from '../../store/useAppStore';

/**
 * D-31 — Bảng xếp hạng (YT-07): Phong Thần Bảng (cảnh giới, tu vi), Thiên Tài Bảng (tư chất), Đạo Tâm Bảng (chuỗi ngày gửi).
 * Chỉ hiện đạo hiệu, cảnh giới, tư chất, số ngày gửi — không bao giờ hiện số tiền hay số tu vi.
 * Kết quả giữ 5 phút để không gọi Supabase liên tục (INV-09 chi phí 0đ).
 */
const CACHE_MS = 5 * 60_000;
const cache = new Map<string, {at: number; data: BxhResult}>();

const realmName = (key: string) => balance.realms.find((r) => r.key === key)?.name ?? key;
const MEDAL = ['#E8C46A', '#C9D1DB', '#D08A5A'];

function Avatar({gender}: {gender: 'nam' | 'nu'}) {
  return (
    <span className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[#F3EEE3]/15 bg-[#232838]">
      <img src={outfitImage('thanh-sam', gender)} alt="" className="h-[180%] w-full object-cover object-top" loading="lazy" />
    </span>
  );
}

function Detail({kind, r}: {kind: BxhKind; r: BxhRow}) {
  if (kind === 'phong-than') return <span className="text-[#E8C46A]">{realmName(r.realmKey)}</span>;
  if (kind === 'thien-tai') {
    const p = parseRootKey(r.rootKey);
    return <span style={{color: p ? tierColor(p.qiClass) : undefined}}>{rootKeyName(r.rootKey)}</span>;
  }
  return (
    <span className="inline-flex items-center gap-1 text-orange-300">
      <Flame className="h-3 w-3" /> {r.chuoiNgayGui} ngày liên tục
      <span className="text-[#F3EEE3]/60">· {r.soNgayGui} ngày đã gửi</span>
    </span>
  );
}

function Row({kind, r}: {kind: BxhKind; r: BxhRow}) {
  const top = r.rank <= 3;
  return (
    <li
      className={`flex items-center gap-3 rounded-2xl border px-3 py-2.5 ${
        r.isMe ? 'border-[#3FA38A]/60 bg-[#3FA38A]/10' : 'border-[#F3EEE3]/8 bg-[#1B1E2A]'
      }`}
    >
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold"
        style={top ? {background: `${MEDAL[r.rank - 1]}26`, color: MEDAL[r.rank - 1]} : {color: 'rgba(243,238,227,0.55)'}}
      >
        {r.rank === 1 ? <Crown className="h-4 w-4" /> : r.rank}
      </span>
      <Avatar gender={r.gender} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold text-[#F3EEE3]">
          {r.daoName}
          {r.isMe && <span className="ml-1.5 rounded-full bg-[#3FA38A]/25 px-1.5 py-0.5 text-[11px] font-bold text-[#7FD8BF]">Bạn</span>}
        </div>
        <div className="truncate text-[11px]">
          <Detail kind={kind} r={r} />
        </div>
      </div>
    </li>
  );
}

export function BangXepHang() {
  const repoKind = useAppStore((s) => s.repoKind);
  const show = useAppStore((s) => s.snapshot?.character.showOnLeaderboard !== false);
  const setVisible = useAppStore((s) => s.setLeaderboardVisible);
  const [kind, setKind] = useState<BxhKind>('phong-than');
  const [data, setData] = useState<BxhResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    async (force = false) => {
      const key = `${repoKind}:${kind}`;
      const hit = cache.get(key);
      if (!force && hit && Date.now() - hit.at < CACHE_MS) {
        setData(hit.data);
        setError(null);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const d = await repository.getLeaderboard(kind);
        cache.set(key, {at: Date.now(), data: d});
        setData(d);
      } catch (e) {
        setData(null);
        setError(e instanceof Error ? e.message : 'Không tải được bảng xếp hạng.');
      } finally {
        setLoading(false);
      }
    },
    [kind, repoKind],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const toggle = async () => {
    setBusy(true);
    const ok = await setVisible(!show);
    setBusy(false);
    if (ok) {
      cache.clear();
      void load(true);
    }
  };

  const tab = BXH_TABS.find((t) => t.id === kind)!;
  const meOutside = data?.me && !data.rows.some((r) => r.isMe) ? data.me : null;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-1 rounded-2xl border border-[#F3EEE3]/10 bg-[#14161F] p-1">
        {BXH_TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setKind(t.id)}
            className={`rounded-xl py-2 text-[11px] leading-tight font-bold transition ${
              kind === t.id ? 'bg-[#D9A441]/20 text-[#E8C46A]' : 'text-[#F3EEE3]/55'
            }`}
          >
            {t.name}
            <span className="block text-[11px] font-normal opacity-70">{t.chinese}</span>
          </button>
        ))}
      </div>

      <div className="flex items-start justify-between gap-2 px-1">
        <p className="text-[11px] text-[#F3EEE3]/60">
          {tab.rule}
          {data ? ` · ${data.total} đạo hữu trên bảng` : ''}
        </p>
        <button
          onClick={() => void load(true)}
          disabled={loading}
          aria-label="Tải lại bảng xếp hạng"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#F3EEE3]/70 disabled:opacity-40"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {error && (
        <p className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-center text-xs text-rose-200">{error}</p>
      )}
      {!error && loading && !data && (
        <p className="rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-5 text-center text-xs text-[#F3EEE3]/60">Đang mở bảng...</p>
      )}
      {!error && data && data.rows.length === 0 && (
        <p className="rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-5 text-center text-xs text-[#F3EEE3]/60">
          Chưa có đạo hữu nào trên bảng.
        </p>
      )}

      {data && data.rows.length > 0 && (
        <ol className="space-y-2">
          {data.rows.map((r) => (
            <Row key={`${r.rank}-${r.daoName}`} kind={kind} r={r} />
          ))}
        </ol>
      )}

      {meOutside && (
        <div className="sticky bottom-20">
          <ol>
            <Row kind={kind} r={meOutside} />
          </ol>
        </div>
      )}

      <div className="flex items-center gap-3 rounded-2xl border border-[#F3EEE3]/10 bg-[#14161F] p-3">
        <EyeOff className="h-4 w-4 shrink-0 text-[#F3EEE3]/60" />
        <p className="flex-1 text-[11px] text-[#F3EEE3]/60">
          {show ? 'Đạo hiệu của đạo hữu đang hiện trên bảng.' : 'Đạo hữu đang ẩn khỏi bảng xếp hạng.'} Bảng không bao giờ hiện số tiền hay số tu
          vi.
        </p>
        <button
          onClick={() => void toggle()}
          disabled={busy}
          role="switch"
          aria-checked={show}
          aria-label="Hiện đạo hiệu trên bảng xếp hạng"
          className={`relative h-6 w-11 shrink-0 rounded-full transition disabled:opacity-50 ${show ? 'bg-[#3FA38A]' : 'bg-[#F3EEE3]/20'}`}
        >
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform left-0.5 ${show ? 'translate-x-5' : 'translate-x-0'}`} />
        </button>
      </div>
    </div>
  );
}
