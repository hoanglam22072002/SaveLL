import {Apple, Dumbbell, Heart, PawPrint, Sparkles} from 'lucide-react';
import {useState} from 'react';
import {petDisplayName} from '../../config/baoCac';
import {SPIRIT_BEAST_IDS, spiritBeast, type SpiritBeastId} from '../../config/ngoaiHinh';
import {LinhThuIcon, LINH_THU_TIER_NAME} from '../../components/LinhThuIcon';
import {useAppStore} from '../../store/useAppStore';
import type {InventoryItem} from '../../types';

/**
 * D-59 — Màn Linh Thú (mở từ menu ảnh đại diện và ô Linh Thú ở Hồ sơ).
 * Thú đồng hành hiện lớn kèm hào quang theo bậc, bộ sưu tập đủ 39 con (con chưa có hiện bóng mờ),
 * và khu "Nuôi dưỡng" để dành cho tính năng nuôi Linh Thú làm sau (hiện chỉ là lối vào, chưa có tác dụng).
 * Chỉ để ngắm, không đổi tu vi (INV-02, INV-10).
 */
const TIER_ORDER = ['than', 'huyen', 'linh', 'pham'] as const;
const TIER_TEXT: Record<string, string> = {
  pham: 'text-slate-300',
  linh: 'text-emerald-300',
  huyen: 'text-sky-300',
  than: 'text-amber-300',
};
const TIER_BG: Record<string, string> = {
  pham: 'from-[#2a2620] to-[#14161F]',
  linh: 'from-[#123a2d] to-[#14161F]',
  huyen: 'from-[#1c2a5a] to-[#14161F]',
  than: 'from-[#3a2c10] to-[#14161F]',
};

const NUOI_DUONG = [
  {icon: Apple, ten: 'Cho ăn', moTa: 'Cho Linh Thú ăn linh quả mỗi ngày.'},
  {icon: Heart, ten: 'Thân thiết', moTa: 'Gắn bó lâu ngày, Linh Thú quấn chủ hơn.'},
  {icon: Dumbbell, ten: 'Huấn luyện', moTa: 'Dạy Linh Thú vài chiêu cùng đạo hữu.'},
  {icon: Sparkles, ten: 'Tiến hóa', moTa: 'Đổi sang hình thái mới khi đủ duyên.'},
];

function petIdOf(inv: InventoryItem): string {
  return inv.meta?.petId ?? inv.itemId.replace(/^pet-/, '');
}

export function LinhThuPanel() {
  const snapshot = useAppStore((s) => s.snapshot);
  const toggleEquip = useAppStore((s) => s.toggleEquipItemMock);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const [loc, setLoc] = useState<'all' | (typeof TIER_ORDER)[number]>('all');

  const pets = (snapshot?.inventory ?? []).filter((i) => i.itemType === 'pet');
  const ownedIds = new Set(pets.map(petIdOf));
  const dongHanh = pets.find((p) => p.equipped);
  const dhId = dongHanh ? petIdOf(dongHanh) : null;
  const dh = dhId && (SPIRIT_BEAST_IDS as readonly string[]).includes(dhId) ? spiritBeast(dhId as SpiritBeastId) : null;

  const all = [...SPIRIT_BEAST_IDS].sort((a, b) => TIER_ORDER.indexOf(a.split('-')[0] as never) - TIER_ORDER.indexOf(b.split('-')[0] as never));
  // Con đã có lên trước, rồi theo bậc từ cao xuống thấp
  const shown = all
    .filter((id) => loc === 'all' || id.startsWith(`${loc}-`))
    .sort((a, b) => Number(!ownedIds.has(a)) - Number(!ownedIds.has(b)));
  const invOf = (id: string) => pets.find((p) => petIdOf(p) === id);

  return (
    <div className="space-y-4">
      {/* Thú đồng hành */}
      <section className={`relative overflow-hidden rounded-3xl border border-[#F3EEE3]/10 bg-gradient-to-b ${TIER_BG[dh?.tier ?? 'pham']} px-4 pt-4 pb-5`}>
        <h4 className="flex items-center gap-2 text-sm font-bold text-[#F3EEE3]">
          <PawPrint className="h-4 w-4 text-emerald-400" /> Linh Thú Đồng Hành
        </h4>
        {dh && dhId ? (
          <div className="mt-2 flex flex-col items-center">
            <div className={`lt-hero thu-bac-${dh.tier} relative flex h-[190px] w-[220px] items-end justify-center`}>
              <img src={`/assets/ngoai-hinh/linh-thu-fx/hao-quang-${dh.tier}.webp`} alt="" aria-hidden="true" className="lt-hero-hq" />
              <img src={dh.image} alt={petDisplayName(dhId)} className="thu-anh relative z-[2] mb-3 max-h-[150px] w-auto max-w-[170px] object-contain" />
            </div>
            <div className="mt-1 text-base font-bold text-[#F3EEE3]">{petDisplayName(dhId)}</div>
            <div className={`text-xs font-semibold ${TIER_TEXT[dh.tier]}`}>{LINH_THU_TIER_NAME[dh.tier]}</div>
          </div>
        ) : (
          <div className="mt-3 rounded-2xl border border-dashed border-[#F3EEE3]/15 p-4 text-center">
            <p className="text-xs text-[#F3EEE3]/70">Chưa chọn Linh Thú đồng hành.</p>
            {pets.length === 0 && (
              <button onClick={() => setActiveTab('tang-bao-cac')} className="mt-2 min-h-[40px] text-xs font-bold text-amber-300">
                Mua Trứng Linh Thú ở Bảo các ›
              </button>
            )}
          </div>
        )}
      </section>

      {/* Nuôi dưỡng — dành chỗ cho tính năng nuôi Linh Thú sau này */}
      <section className="space-y-2 rounded-3xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-[#F3EEE3]">Nuôi Dưỡng</h4>
          <span className="rounded-full border border-amber-300/30 bg-amber-300/10 px-2 py-0.5 text-[11px] font-semibold text-amber-200">Sắp mở</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {NUOI_DUONG.map(({icon: Icon, ten, moTa}) => (
            <div key={ten} aria-disabled="true" className="rounded-2xl border border-[#F3EEE3]/10 bg-[#14161F] p-3 opacity-70">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#F3EEE3]">
                <Icon className="h-3.5 w-3.5 text-emerald-300" /> {ten}
              </div>
              <p className="mt-1 text-[11px] leading-snug text-[#F3EEE3]/70">{moTa}</p>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-[#F3EEE3]/60">Linh Thú vẫn chỉ để ngắm, không đổi tốc độ tu luyện.</p>
      </section>

      {/* Bộ sưu tập */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-[#F3EEE3]">Bộ Sưu Tập</h4>
          <span className="text-xs font-semibold text-[#F3EEE3]/70">
            {ownedIds.size}/{SPIRIT_BEAST_IDS.length}
          </span>
        </div>
        <div className="flex gap-1.5 overflow-x-auto">
          {(['all', ...TIER_ORDER] as const).map((t) => (
            <button
              key={t}
              onClick={() => setLoc(t)}
              className={`min-h-[36px] shrink-0 rounded-full border px-3 text-xs font-semibold ${
                loc === t ? 'border-emerald-400/60 bg-emerald-400/15 text-emerald-200' : 'border-[#F3EEE3]/10 text-[#F3EEE3]/70'
              }`}
            >
              {t === 'all' ? 'Tất cả' : LINH_THU_TIER_NAME[t]}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-[#F3EEE3]/60">Chạm Linh Thú đã có để chọn đồng hành.</p>
        <div className="grid grid-cols-3 gap-3">
          {shown.map((id) => {
            const inv = invOf(id);
            const tier = id.split('-')[0];
            if (!inv) {
              return (
                <div key={id} className="flex flex-col items-center gap-1.5" title="Chưa có">
                  <div className="flex h-[92px] w-[92px] items-center justify-center rounded-2xl border border-[#F3EEE3]/10 bg-[#14161F]">
                    <img src={spiritBeast(id).image} alt="" className="max-h-[72px] max-w-[72px] opacity-25 brightness-0 invert-[.35]" />
                  </div>
                  <span className="text-[11px] font-semibold text-[#F3EEE3]/45">???</span>
                  <span className="text-[10.5px] text-[#F3EEE3]/45">{LINH_THU_TIER_NAME[tier]}</span>
                </div>
              );
            }
            return (
              <button
                key={id}
                onClick={() => void toggleEquip(inv.itemId)}
                title={inv.equipped ? 'Đang đồng hành' : 'Chạm để chọn đồng hành'}
                className="flex flex-col items-center gap-1.5"
              >
                <div className="relative">
                  <LinhThuIcon petId={id} size={92} />
                  {inv.equipped && (
                    <span className="absolute -top-1.5 -right-1.5 z-30 rounded-full bg-[#3FA38A] px-1.5 py-0.5 text-[10px] font-bold text-[#14161F]">
                      Đồng hành
                    </span>
                  )}
                </div>
                <span className="max-w-full truncate text-[11px] font-semibold text-[#F3EEE3]">{petDisplayName(id)}</span>
                <span className={`text-[10.5px] ${TIER_TEXT[tier]}`}>{LINH_THU_TIER_NAME[tier]}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
