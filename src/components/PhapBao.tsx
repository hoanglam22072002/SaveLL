import {Sparkles, X} from 'lucide-react';
import {useState} from 'react';
import {balance} from '../config/balance';
import {PHAP_BAO, PHAP_BAO_BOX_IMAGE, PB_TIERS, pbTierInfo, phapBaoDef, phapBaoImage} from '../config/phapBao';
import {ACHIEVEMENT_TEXT} from '../config/thanhTuu';
import {OUTFIT_OF_ITEM} from '../config/baoCac';
import {DEFAULT_GENDER, outfitImage} from '../config/ngoaiHinh';
import {KhiBayLuon} from './KhiBayLuon';
import {ownedPhapBao, type PhapBaoOwned} from '../data/phapBao';
import {BacBung, BacTruoc, bacFrame, toRung} from './BacFx';
import {formatNumber} from '../lib/format';
import {useAppStore} from '../store/useAppStore';
import {ThanKhaiMo, useKhaiMo} from './ThanKhaiMo';

/** D-45 — Pháp bảo: ô ảnh có viền màu theo bậc, danh sách đã có (đeo / gỡ), cửa hàng Bảo Hạp + kết quả khai mở. */
const STAT_SHORT: Record<string, string> = {khiHuyet: 'Khí Huyết', lucLuong: 'Lực Lượng', phongThu: 'Phòng Thủ', tocDo: 'Tốc Độ', chiMang: 'Chí Mạng'};

export function statLine(rolls: PhapBaoOwned['rolls']): string {
  return Object.entries(rolls)
    .map(([k, v]) => `${STAT_SHORT[k] ?? k} +${((v ?? 0) * 100).toFixed(1).replace('.', ',')}%`)
    .join(' · ');
}

export function pbRung(id: string) {
  const def = phapBaoDef(id);
  return toRung(def ? PB_TIERS.findIndex((t) => t.key === def.tier) : 0);
}

/**
 * D-49: hào quang Pháp bảo vẽ bằng Gemini (5 bậc Phàm → Thiên, nền tách trong suốt), xoay chậm sau vật phẩm.
 * `trong`: nằm trong ô (nhỏ hơn); không có thì dùng cho Pháp bảo bay cạnh nhân vật ở Động phủ.
 */
export function PbHaoQuang({id, trong = false}: {id: string; trong?: boolean}) {
  const def = phapBaoDef(id);
  if (!def) return null;
  return <img src={`/assets/ngoai-hinh/phap-bao/fx/hao-quang-${def.tier}.webp`} alt="" aria-hidden="true" className={`pb-hq pb-hq-r${pbRung(id)} ${trong ? 'pb-hq-trong' : ''}`} />;
}

/** D-46: ô Pháp bảo mang hiệu ứng theo bậc (BacFx). `glow` giữ cho tương thích, không còn dùng. */
export function PhapBaoTile({id, size = 64}: {id: string; size?: number; glow?: boolean}) {
  const def = phapBaoDef(id);
  if (!def) return null;
  const rung = pbRung(id);
  const f = bacFrame(rung, pbTierInfo(def.tier).color);
  return (
    <div className={`${f.className} flex shrink-0 items-center justify-center rounded-xl`} style={{...f.style, width: size, height: size}}>
      <PbHaoQuang id={id} trong />
      <img src={phapBaoImage(id)} alt={def.name} className="relative z-[1] h-full w-full object-contain p-1" />
      <BacTruoc rung={rung} hat={size >= 56} />
    </div>
  );
}

export function PhapBaoList({compact = false}: {compact?: boolean}) {
  const snapshot = useAppStore((s) => s.snapshot);
  const equip = useAppStore((s) => s.equipPhapBao);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const [busy, setBusy] = useState<string | null>(null);
  if (!snapshot) return null;
  const list = [...ownedPhapBao(snapshot)].sort((a, b) => {
    const ta = PB_TIERS.findIndex((t) => t.key === phapBaoDef(a.id)?.tier);
    const tb = PB_TIERS.findIndex((t) => t.key === phapBaoDef(b.id)?.tier);
    return Number(b.equipped) - Number(a.equipped) || tb - ta;
  });
  if (!list.length) {
    return (
      <div className="rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-4 text-center">
        <img src={PHAP_BAO_BOX_IMAGE} alt="" className="mx-auto h-24 w-24 object-contain" />
        <p className="mt-2 text-sm text-[#F3EEE3]/80">Đạo hữu chưa có Pháp bảo nào.</p>
        <button
          type="button"
          onClick={() => setActiveTab('tang-bao-cac')}
          className="mt-3 inline-flex min-h-[44px] items-center rounded-full bg-amber-400 px-5 text-sm font-bold text-[#14161F]"
        >
          Mở Bảo Hạp ở Tàng Bảo Các
        </button>
      </div>
    );
  }
  const onEquip = async (p: PhapBaoOwned) => {
    setBusy(p.itemId);
    await equip(p.equipped ? null : p.itemId);
    setBusy(null);
  };
  return (
    <ul className="space-y-2">
      {list.map((p) => {
        const def = phapBaoDef(p.id)!;
        const tier = pbTierInfo(def.tier);
        return (
          <li key={p.itemId} className={`flex items-center gap-3 rounded-2xl border bg-[#1B1E2A] p-2.5 ${p.equipped ? 'border-amber-300/60' : 'border-[#F3EEE3]/10'}`}>
            <PhapBaoTile id={p.id} size={compact ? 52 : 60} glow={p.equipped} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-sm font-semibold text-[#F3EEE3]">{def.name}</span>
                <span className="shrink-0 rounded-full px-1.5 py-0.5 text-[11px] font-bold text-[#14161F]" style={{background: tier.color}}>
                  {tier.name}
                </span>
              </div>
              <div className="mt-0.5 text-xs text-sky-200/90">{statLine(p.rolls)}</div>
            </div>
            <button
              type="button"
              disabled={busy === p.itemId}
              onClick={() => void onEquip(p)}
              className={`min-h-[44px] shrink-0 rounded-xl px-3 text-xs font-bold ${
                p.equipped ? 'border border-[#F3EEE3]/20 text-[#F3EEE3]/80' : 'bg-amber-400 text-[#14161F]'
              } disabled:opacity-60`}
            >
              {p.equipped ? 'Gỡ ra' : 'Đeo'}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function PhapBaoShop() {
  const snapshot = useAppStore((s) => s.snapshot);
  const openBox = useAppStore((s) => s.openPhapBaoBox);
  const openHoSoTab = useAppStore((s) => s.openHoSoTab);
  const adminFree = useAppStore((s) => s.isAdmin && s.adminCfg.freeShop);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<PhapBaoOwned[] | null>(null);
  // D-62: mở ra Pháp bảo bậc Thiên (cao nhất) → màn khai mở Thiên phẩm.
  const pbThien = result?.filter((p) => phapBaoDef(p.id)?.tier === 'thien') ?? [];
  const khaiMo = useKhaiMo(pbThien.length ? result : null);
  /** D-57: ngoại trang có hiệu ứng nhận thêm nhờ cơ duyên. */
  const [tienY, setTienY] = useState<string | null>(null);
  /** D-61: số hộp vừa mở để "Mở tiếp" đúng số đó. */
  const [lastQty, setLastQty] = useState(1);
  if (!snapshot) return null;
  const price = balance.phapBao.boxPrice;
  const merit = snapshot.character.meritPoints;
  const onOpen = async (qty: number) => {
    setBusy(true);
    const r = await openBox(qty);
    setBusy(false);
    if (!r) return;
    setLastQty(qty);
    const all = ownedPhapBao(useAppStore.getState().snapshot ?? snapshot);
    setTienY(r.tienY);
    setResult(r.ids.map((id) => all.find((p) => p.itemId === id)).filter((x): x is PhapBaoOwned => Boolean(x)));
  };
  const achList = PHAP_BAO.filter((p) => p.source === 'achievement');
  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-2xl border border-amber-300/30 bg-gradient-to-b from-[#2a1d12] to-[#14161F]">
        <div className="flex items-center gap-3 p-3">
          <img src={PHAP_BAO_BOX_IMAGE} alt="" className="h-28 w-28 shrink-0 object-contain drop-shadow-[0_6px_18px_rgba(245,158,11,0.35)]" />
          <div className="min-w-0">
            <h3 className="font-display text-base font-bold text-amber-100">Bảo Hạp Pháp Bảo</h3>
            <div className="text-xs font-semibold text-amber-300/90">法宝宝匣</div>
            <p className="mt-1 text-xs leading-relaxed text-[#F3EEE3]/80">
              Mở ra một Pháp bảo ngẫu nhiên, chỉ số random lúc nhận. Trùng món vẫn giữ — chọn món mạnh nhất để đeo.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 border-t border-amber-300/15 p-3">
          <button
            type="button"
            disabled={busy || (!adminFree && merit < price)}
            onClick={() => void onOpen(1)}
            className="min-h-[48px] rounded-xl bg-amber-400 text-sm font-bold text-[#14161F] disabled:opacity-50"
          >
            Mở 1 · {formatNumber(adminFree ? 0 : price)} CH
          </button>
          <button
            type="button"
            disabled={busy || (!adminFree && merit < price * 10)}
            onClick={() => void onOpen(10)}
            className="min-h-[48px] rounded-xl border border-amber-300/50 text-sm font-bold text-amber-200 disabled:opacity-50"
          >
            Mở 10 · {formatNumber(adminFree ? 0 : price * 10)} CH
          </button>
        </div>
        <div className="space-y-1 border-t border-amber-300/15 p-3">
          <div className="text-xs font-semibold text-amber-300">Tỉ lệ</div>
          <div className="grid grid-cols-5 gap-1 text-center">
            {PB_TIERS.map((t) => (
              <div key={t.key} className="rounded-lg bg-black/30 px-1 py-1.5">
                <div className="text-xs font-bold" style={{color: t.color}}>
                  {t.name}
                </div>
                <div className="font-mono text-[11px] text-[#F3EEE3]/80">{(t.rate * 100).toFixed(t.rate < 0.01 ? 1 : 0).replace('.', ',')}%</div>
              </div>
            ))}
          </div>
          <p className="pt-1 text-[11px] text-[#F3EEE3]/60">Chỉ số chỉ để hiển thị và chiến đấu sau, không tăng tu vi (INV-02, INV-10).</p>
          <p className="text-[11px] font-semibold text-amber-200/90">
            ✦ Cơ duyên: mỗi hộp có {String(balance.phapBao.tienYRate * 100).replace('.', ',')}% nhận thêm một bộ ngoại trang có hiệu ứng không bán —{' '}
            {(balance.phapBao.tienYPool as readonly string[]).map((id) => balance.shop.catalog.find((c) => c.id === id)?.name ?? id).join(' hoặc ')} (bộ chưa có).
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-3">
        <div className="text-xs font-semibold text-[#F3EEE3]">Pháp bảo trong hộp</div>
        <div className="mt-2 grid grid-cols-5 gap-2">
          {PHAP_BAO.filter((p) => p.source === 'box').map((p) => (
            <div key={p.id} className="flex flex-col items-center gap-1" title={p.name}>
              <PhapBaoTile id={p.id} size={52} />
              <span className="line-clamp-2 text-center text-[11px] leading-tight text-[#F3EEE3]/75">{p.name}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 text-xs font-semibold text-[#F3EEE3]">Chỉ có ở thành tựu</div>
        <div className="mt-2 space-y-2">
          {achList.map((p) => (
            <div key={p.id} className="flex items-center gap-2">
              <PhapBaoTile id={p.id} size={44} />
              <div className="min-w-0 text-xs">
                <div className="font-semibold text-[#F3EEE3]">{p.name}</div>
                <div className="text-amber-200/90">Nhận khi đạt “{ACHIEVEMENT_TEXT[p.achievement ?? '']?.title ?? p.achievement}”</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() => openHoSoTab('nguyen-than')}
        className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] text-sm font-semibold text-[#F3EEE3]/85"
      >
        <Sparkles className="h-4 w-4 text-amber-300" /> Nguyên Thần (gồm pháp tướng cũ) mua ở Hồ sơ
      </button>

      {khaiMo.show && pbThien[0] && (
        <ThanKhaiMo
          bac="thien"
          visual={<PhapBaoTile id={pbThien[0].id} size={140} />}
          name={phapBaoDef(pbThien[0].id)?.name ?? ''}
          label="Pháp bảo · Bậc Thiên"
          more={pbThien.length - 1}
          onDone={khaiMo.dismiss}
        />
      )}
      {result && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md" onClick={() => { setResult(null); setTienY(null); }}>
          {(() => {
            const best = Math.max(...result.map((p) => pbRung(p.id)));
            const top = result.find((p) => pbRung(p.id) === best);
            const def = top ? phapBaoDef(top.id) : undefined;
            return best >= 4 && def ? <span aria-hidden="true" className="bac-chop" style={{['--bac' as string]: pbTierInfo(def.tier).color}} /> : null;
          })()}
          <div className="relative w-full max-w-sm space-y-3 rounded-3xl border border-amber-400/40 bg-[#14161F] p-5 text-center shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button type="button" aria-label="Đóng" onClick={() => { setResult(null); setTienY(null); }} className="absolute top-3 right-3 flex h-10 w-10 items-center justify-center text-[#F3EEE3]/70">
              <X className="h-4 w-4" />
            </button>
            <div className="font-display text-sm font-bold text-amber-300">Khai mở Bảo Hạp</div>
            {tienY && OUTFIT_OF_ITEM[tienY] && (
              <div className="pb-hien space-y-1 rounded-2xl border border-amber-300/60 bg-gradient-to-b from-[#3a2a10] to-[#14161F] p-3">
                <div className="text-xs font-bold tracking-wide text-amber-300">✦ Cơ duyên hiếm ✦</div>
                <div className="relative mx-auto h-36 w-28">
                  <KhiBayLuon outfit={OUTFIT_OF_ITEM[tienY]} gender={snapshot.character.gender ?? DEFAULT_GENDER} lop="sau" className="khi-xem" />
                  <img src={outfitImage(OUTFIT_OF_ITEM[tienY], snapshot.character.gender ?? DEFAULT_GENDER)} alt="" className="relative z-[2] h-full w-full object-contain" />
                </div>
                <div className="font-display text-base font-bold text-amber-100">{balance.shop.catalog.find((c) => c.id === tienY)?.name ?? tienY}</div>
                <div className="text-[11px] text-[#F3EEE3]/70">Ngoại trang có hiệu ứng — mặc ở Hồ sơ → Túi đồ → Ngoại Hình</div>
              </div>
            )}
            {result.length === 1 ? (
              (() => {
                const p = result[0];
                const def = phapBaoDef(p.id)!;
                const t = pbTierInfo(def.tier);
                return (
                  <div className="pb-hien space-y-2">
                    <div className="relative mx-auto w-fit" style={{['--bac' as string]: t.color}}>
                      <BacBung rung={pbRung(p.id)} />
                      <div className="relative z-[1]">
                        <PhapBaoTile id={p.id} size={128} />
                      </div>
                    </div>
                    <div className="text-[11px] font-bold" style={{color: t.color}}>
                      Bậc {t.name}
                    </div>
                    <div className="font-display text-lg font-bold" style={{color: t.color}}>
                      {def.name}
                    </div>
                    <div className="text-xs text-[#F3EEE3]/70">{def.lore}</div>
                    <div className="flex flex-wrap justify-center gap-x-2.5 gap-y-0.5 text-sm text-sky-200">
                      {statLine(p.rolls)
                        .split(' · ')
                        .map((x) => (
                          <span key={x} className="whitespace-nowrap">
                            {x}
                          </span>
                        ))}
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="grid max-h-[60vh] grid-cols-2 gap-2 overflow-y-auto">
                {result.map((p, i) => {
                  const def = phapBaoDef(p.id)!;
                  return (
                    <div key={p.itemId} className="pb-hien flex flex-col items-center gap-1 rounded-xl bg-[#1B1E2A] p-2" style={{animationDelay: `${i * 80}ms`}}>
                      <PhapBaoTile id={p.id} size={64} />
                      <div className="text-xs font-semibold" style={{color: pbTierInfo(def.tier).color}}>
                        {def.name}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {/* D-61: mở xong thì Mở tiếp (cùng số hộp) hoặc Đóng */}
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => { setResult(null); setTienY(null); }} className="min-h-[48px] rounded-full border border-[#F3EEE3]/20 text-sm font-semibold text-[#F3EEE3]/85">
                Đóng
              </button>
              <button
                type="button"
                disabled={busy || (!adminFree && (useAppStore.getState().snapshot?.character.meritPoints ?? 0) < price * lastQty)}
                onClick={() => void onOpen(lastQty)}
                className="min-h-[48px] rounded-full bg-amber-400 px-2 text-sm font-bold text-[#14161F] disabled:opacity-50"
              >
                {busy ? 'Đang mở…' : (<>Mở tiếp {lastQty}<span className="block text-[11px] font-semibold opacity-80">{formatNumber(adminFree ? 0 : price * lastQty)} CH</span></>)}
              </button>
            </div>
            <p className="text-[11px] text-[#F3EEE3]/60">Đeo ở Hồ sơ → Nhân vật → ô Pháp bảo.</p>
          </div>
        </div>
      )}
    </div>
  );
}
