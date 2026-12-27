import {Lock, Sparkles} from 'lucide-react';
import {useState} from 'react';
import {NguyenThanCard} from '../../components/NguyenThanCard';
import {balance} from '../../config/balance';
import {NGUYEN_THAN, NT_TIERS} from '../../config/nguyenThan';
import {ACHIEVEMENT_TEXT} from '../../config/thanhTuu';
import {canSpin, equippedNguyenThan, nguyenThanUnlocked, ownedNguyenThan, wheelUsed} from '../../data/nguyenThan';
import {formatNumber} from '../../lib/format';
import {useAppStore} from '../../store/useAppStore';
import {VongQuayNguyenThan} from '../canhGioi/VongQuayNguyenThan';

/** D-40 — Hồ sơ → Nguyên Thần: đang dùng, bộ sưu tập theo bậc, cách nhận từng cái (quay / mua / thành tựu). */
export function NguyenThanPanel() {
  const snapshot = useAppStore((s) => s.snapshot);
  const equip = useAppStore((s) => s.equipNguyenThan);
  const buy = useAppStore((s) => s.buyNguyenThan);
  const [wheelOpen, setWheelOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!snapshot) return null;
  const owned = ownedNguyenThan(snapshot);
  const cur = equippedNguyenThan(snapshot);
  const curDef = NGUYEN_THAN.find((n) => n.id === cur?.id);
  const unlocked = nguyenThanUnlocked(snapshot);
  const realmName = (k?: string) => balance.realms.find((r) => r.key === k)?.name ?? '';

  return (
    <div className="space-y-4">
      {!unlocked && (
        <div className="rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-4 text-sm text-[#F3EEE3]/75">
          <Lock className="mb-1 h-4 w-4 text-amber-300" /> Lên <b>Nguyên Anh</b> thì Nguyên Thần xuất khiếu: được quay miễn phí 1 lần, đồng thời tư chất bị
          khóa chặt, không đan dược nào đổi được nữa.
        </div>
      )}
      {canSpin(snapshot) && (
        <button
          onClick={() => setWheelOpen(true)}
          className="nt-moi flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 text-sm font-bold text-white"
        >
          <Sparkles className="h-4 w-4" /> Mở Vòng Quay Nguyên Thần (miễn phí 1 lần)
        </button>
      )}
      {curDef && cur && (
        <div>
          <h3 className="mb-2 text-xs font-semibold text-[#F3EEE3]/60">Nguyên Thần đang dùng</h3>
          <NguyenThanCard
            def={curDef}
            owned={cur}
            footer={
              <button onClick={() => void equip(null)} className="mt-2 w-full text-center text-[11px] text-[#F3EEE3]/55 underline">
                Thu hồi (không dùng)
              </button>
            }
          />
        </div>
      )}
      {NT_TIERS.map((t) => (
        <section key={t.key}>
          <h3 className="mb-2 text-sm font-bold" style={{color: t.color}}>
            {t.name} · {t.statCount} chỉ số +{Math.round(t.statRange[0] * 100)}–{Math.round(t.statRange[1] * 100)}%
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {NGUYEN_THAN.filter((n) => n.tier === t.key).map((n) => {
              const o = owned.find((x) => x.id === n.id);
              let how = '';
              if (n.source === 'wheel') how = wheelUsed(snapshot) ? 'Chỉ có từ vòng quay' : 'Có thể quay ra';
              if (n.source === 'achievement') how = `Thành tựu: ${ACHIEVEMENT_TEXT[n.achievement ?? '']?.title ?? n.achievement}`;
              const shopLocked = n.unlockRealm && balance.realms.findIndex((r) => r.key === snapshot.character.realmKey) < balance.realms.findIndex((r) => r.key === n.unlockRealm);
              return (
                <NguyenThanCard
                  key={n.id}
                  def={n}
                  owned={o}
                  size="sm"
                  locked={!o}
                  onClick={o && !o.equipped ? () => void equip(n.id) : undefined}
                  footer={
                    <div className="mt-1 text-center text-[11px]">
                      {o ? (
                        <span className={o.equipped ? 'text-emerald-300' : 'text-[#F3EEE3]/60'}>{o.equipped ? 'Đang dùng' : 'Bấm để dùng'}</span>
                      ) : n.source === 'shop' ? (
                        <button
                          disabled={busy || Boolean(shopLocked)}
                          onClick={async (e) => {
                            e.stopPropagation();
                            setBusy(true);
                            await buy(n.id);
                            setBusy(false);
                          }}
                          className="w-full rounded-md bg-amber-400 px-1 py-1 font-bold text-[#1B1E2A] disabled:bg-[#F3EEE3]/15 disabled:text-[#F3EEE3]/60"
                        >
                          {shopLocked ? `Mở khi ${realmName(n.unlockRealm)}` : `Mua ${formatNumber(n.price ?? 0)} CH`}
                        </button>
                      ) : (
                        <span className="text-[#F3EEE3]/60">{how}</span>
                      )}
                    </div>
                  }
                />
              );
            })}
          </div>
        </section>
      ))}
      <p className="text-[11px] text-[#F3EEE3]/60">
        Chỉ số Nguyên Thần ngẫu nhiên lúc nhận, cộng vào chỉ số gốc. Kỹ năng có tác dụng thật khi độ kiếp (không tăng tốc tu luyện); chỉ Nguyên Thần đang
        dùng có tác dụng. Khi có chiến đấu, mỗi kỹ năng sẽ có thêm tác dụng trong trận.
      </p>
      {wheelOpen && <VongQuayNguyenThan onClose={() => setWheelOpen(false)} />}
    </div>
  );
}
