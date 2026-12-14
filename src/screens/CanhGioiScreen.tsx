import {Award, CheckCircle2, Circle, Lock, Zap} from 'lucide-react';
import {useState} from 'react';
import {breakthroughStatus, successRate} from '../data/tuLuyen';
import type {BreakthroughResult} from '../data/repository';
import {balance} from '../config/balance';
import {formatNumber} from '../lib/format';
import {useAppStore} from '../store/useAppStore';

export function CanhGioiScreen() {
  const snapshot = useAppStore((s) => s.snapshot);
  const breakthrough = useAppStore((s) => s.breakthrough);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const [useHoMach, setUseHoMach] = useState(false);
  const [phase, setPhase] = useState<'idle' | 'running' | 'done'>('idle');
  const [result, setResult] = useState<BreakthroughResult | null>(null);

  if (!snapshot) return null;
  const status = breakthroughStatus(snapshot);
  const rate = status ? successRate(status.baseRate, useHoMach && status.hoMachCount > 0) : 0;
  const doBreakthrough = async () => {
    setPhase('running');
    const [r] = await Promise.all([breakthrough(useHoMach), new Promise((ok) => setTimeout(ok, 1800))]);
    if (!r) {
      setPhase('idle');
      return;
    }
    setResult(r);
    setPhase('done');
  };

  const {character, medals} = snapshot;
  const currentIdx = balance.realms.findIndex((r) => r.key === character.realmKey);

  const ownedCount = medals.filter((m) => m.owned).length;

  return (
    <div className="space-y-4 px-4 pt-4 pb-6">
      {/* D-24: Đột phá bằng đan dược, có tỉ lệ thất bại; kết quả lưu trước khi hiện hiệu ứng */}
      {status && (
        <section aria-label="Đột phá" className="rounded-2xl border border-[#D9A441]/40 bg-[#1B1E2A] p-4">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-[#F3EEE3]">Đột phá lên {status.next.name}</h2>
            <span className="text-xs text-[#D9A441]">Tỉ lệ thành công {Math.round(rate * 100)}%</span>
          </div>
          <ul className="mt-3 space-y-2.5 text-sm">
            {status.conditions.map((c) => (
              <li key={c.label} className="flex items-start gap-2">
                {c.done ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3FA38A]" aria-hidden="true" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#F3EEE3]/40" aria-hidden="true" />
                )}
                <div>
                  <p className="font-medium text-[#F3EEE3]">{c.label}</p>
                  <p className="text-xs text-[#F3EEE3]/65 tabular-nums">{c.detail}</p>
                </div>
              </li>
            ))}
          </ul>
          <label className={`mt-3 flex items-center gap-2 text-xs ${status.hoMachCount ? 'text-[#F3EEE3]/80' : 'text-[#F3EEE3]/40'}`}>
            <input
              type="checkbox"
              disabled={!status.hoMachCount}
              checked={useHoMach && status.hoMachCount > 0}
              onChange={(e) => setUseHoMach(e.target.checked)}
            />
            Dùng kèm Hộ Mạch Đan (+15%, đang có {status.hoMachCount} viên)
          </label>
          <p className="mt-2 text-[11px] text-[#F3EEE3]/50">
            Thất bại: mất đan và 5% tu vi vượt ngưỡng cảnh giới hiện tại, không rớt cảnh giới.
          </p>
          <button
            type="button"
            disabled={!status.ready || phase !== 'idle'}
            onClick={doBreakthrough}
            className={`mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${
              status.ready
                ? 'bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 text-white shadow-lg'
                : 'border border-[#F3EEE3]/15 bg-[#14161F] text-[#F3EEE3]/50'
            }`}
          >
            {status.ready ? <Zap className="h-4 w-4" aria-hidden="true" /> : <Lock className="h-4 w-4" aria-hidden="true" />}
            <span>{status.ready ? 'Độ Kiếp Đột Phá' : 'Chưa đủ điều kiện'}</span>
          </button>
          {!status.conditions[status.conditions.length - 1].done && (
            <button
              type="button"
              onClick={() => setActiveTab('tang-bao-cac')}
              className="mt-2 w-full text-center text-xs text-[#3FA38A] underline"
            >
              Mua {status.pillName} ở Tàng Bảo Các
            </button>
          )}
        </section>
      )}

      {phase !== 'idle' && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="w-full max-w-xs space-y-4 rounded-3xl border border-amber-500/40 bg-[#14161F] p-6 text-center shadow-2xl">
            {phase === 'running' && (
              <div className="space-y-3 py-6">
                <div className="mx-auto flex h-20 w-20 animate-spin items-center justify-center rounded-full border-4 border-amber-400 border-t-transparent text-2xl">
                  ⚡
                </div>
                <p className="animate-pulse text-xs font-semibold text-amber-300">Thiên kiếp giáng xuống... vận đan phá cảnh!</p>
              </div>
            )}
            {phase === 'done' && result && (
              <>
                <div className={`font-mono text-[10px] tracking-widest uppercase ${result.success ? 'text-amber-300' : 'text-rose-300'}`}>
                  {result.success ? 'Đột Phá Thành Công' : 'Đột Phá Thất Bại'}
                </div>
                <div className="text-4xl">{result.success ? '🌟' : '💥'}</div>
                <p className="text-lg font-bold text-[#F3EEE3]">
                  {result.success ? `Bước vào ${result.realmName}!` : 'Kinh mạch phản phệ'}
                </p>
                <p className="text-xs text-[#F3EEE3]/70">
                  {result.success
                    ? result.medalName
                      ? `Nhận huân chương ${result.medalName} — tốc độ tu luyện tăng.`
                      : 'Tâm cảnh viên mãn.'
                    : `Mất đan và ${result.tuviLoss.toLocaleString('vi-VN')} tu vi. Tích lũy thêm rồi thử lại.`}
                </p>
                <button
                  onClick={() => setPhase('idle')}
                  className="w-full rounded-full bg-[#F3EEE3] py-2.5 text-xs font-semibold text-[#14161F]"
                >
                  Tiếp tục tu luyện
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Danh sách 9 đại cảnh giới */}
      <section
        aria-label="9 đại cảnh giới"
        className="rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-4"
      >
        <h2 className="font-display text-sm font-semibold text-[#F3EEE3]">
          Cửu Đại Cảnh Giới
        </h2>
        <div className="mt-3 divide-y divide-[#F3EEE3]/8">
          {balance.realms.map((realm, index) => {
            const isCurrent = realm.key === character.realmKey;
            const isPassed = index < currentIdx;
            return (
              <div
                key={realm.key}
                className={`flex items-center justify-between gap-3 py-2.5 ${
                  isCurrent ? 'text-[#F3EEE3]' : 'text-[#F3EEE3]/60'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span
                      className={`text-sm font-semibold ${
                        isCurrent ? 'text-[#3FA38A]' : ''
                      }`}
                    >
                      {index + 1}. {realm.name}
                    </span>
                    {isCurrent && (
                      <span className="text-xs font-medium text-[#D9A441]">
                        · Hiện tại ({character.subRealmName})
                      </span>
                    )}
                    {isPassed && <span className="text-xs text-[#3FA38A]">· Đã qua</span>}
                  </div>
                </div>
                <div className="tabular-nums shrink-0 text-right text-xs">
                  <span>{formatNumber(realm.threshold)} tu vi</span>
                  <span className="mx-1" aria-hidden="true">
                    ·
                  </span>
                  <span>{formatNumber(realm.minDaysAge)} ngày</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Lưới bộ sưu tập 14 huân chương */}
      <section
        aria-label="Bộ sưu tập 14 huân chương"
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

        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {medals.map((medal) => (
            <div
              key={medal.id}
              className={`rounded-xl border p-3 ${
                medal.owned
                  ? 'border-[#D9A441]/55 bg-[#14161F]'
                  : 'border-[#F3EEE3]/10 bg-[#14161F]/60'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <Award
                  className={`h-4 w-4 shrink-0 ${
                    medal.owned ? 'text-[#D9A441]' : 'text-[#F3EEE3]/30'
                  }`}
                  aria-hidden="true"
                />
                <span className="text-[11px] font-medium text-[#F3EEE3]/65">
                  {medal.rarityName}
                </span>
              </div>
              <p
                className={`mt-2 text-xs font-semibold ${
                  medal.owned ? 'text-[#F3EEE3]' : 'text-[#F3EEE3]/45'
                }`}
              >
                {medal.owned ? medal.name : '? (Chưa khai mở)'}
              </p>
              <p className="tabular-nums mt-0.5 text-[11px] text-[#3FA38A]">
                +{medal.buffPercent}% tụ linh
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
