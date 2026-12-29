import {nguyenThanDef, nguyenThanImage, tierIndex, tierInfo} from '../config/nguyenThan';
import {PB_TIERS, pbTierInfo, phapBaoDef, phapBaoImage} from '../config/phapBao';
import {BacTruoc, toRung} from './BacFx';
import {PbHaoQuang} from './PhapBao';
import {equippedNguyenThan} from '../data/nguyenThan';
import {equippedPhapBao} from '../data/phapBao';
import {TuLuyenAura} from './TuLuyenAura';
import {KhiBayLuon} from './KhiBayLuon';
import {balance} from '../config/balance';
import {
  backgroundFor,
  DEFAULT_GENDER,
  DEFAULT_OUTFIT_ID,
  meditateImage,
  spiritBeast,
  type SpiritBeastId,
} from '../config/ngoaiHinh';
import {BACKGROUND_IMAGE, OUTFIT_OF_ITEM} from '../config/baoCac';
import {tierColor} from '../config/linhCan';
import type {CSSProperties, ReactNode} from 'react';

/** Hạt linh khí bay lên quanh nhân vật (vị trí cố định để không nhấp nháy khi vẽ lại). */
const KHI = [
  {x: 12, y: 30, d: 0, t: 3.2},
  {x: 28, y: 10, d: 1.1, t: 3.8},
  {x: 50, y: 0, d: 0.5, t: 3.4},
  {x: 70, y: 14, d: 1.8, t: 3.6},
  {x: 86, y: 34, d: 0.9, t: 3.1},
  {x: 40, y: 50, d: 2.4, t: 4},
  {x: 62, y: 46, d: 1.5, t: 3.5},
];
const SAO = [
  {x: -8, y: 8, d: 0},
  {x: 88, y: 0, d: 0.7},
  {x: 96, y: 62, d: 1.4},
  {x: -4, y: 70, d: 2.1},
  {x: 44, y: -12, d: 1},
];
import {useAppStore} from '../store/useAppStore';
import {useNgoaiHinhDemo} from '../store/useNgoaiHinhDemo';
import type {Character} from '../types';

interface DongPhuHeroProps {
  character: Character;
  /** D-34: dải thông tin đè lên đáy cảnh (cảnh giới, tu vi, nút Đột phá). */
  children?: ReactNode;
}

/** Khung cảnh Động phủ (US-37, docs/UI_DONG_PHU.md mục 3.1): nền theo cảnh giới, nhân vật chibi, Linh Thú, cảnh giới và tư chất. */
export function DongPhuHero({character, children}: DongPhuHeroProps) {
  // Xem thử ngoại hình chỉ có ở chế độ demo; đã đăng nhập thì mọi thứ lấy từ dữ liệu thật.
  const isDemo = useAppStore((s) => s.repoKind) === 'mock';
  const snapshot = useAppStore((s) => s.snapshot);
  const demoGender = useNgoaiHinhDemo((s) => s.gender);
  const demoRealm = useNgoaiHinhDemo((s) => s.realmKey);
  const demoOutfit = useNgoaiHinhDemo((s) => s.outfitId);
  const previewGender = isDemo ? demoGender : null;
  const previewRealm = isDemo ? demoRealm : null;
  const previewOutfit = isDemo ? demoOutfit : null;

  const gender = previewGender ?? character.gender ?? DEFAULT_GENDER;
  const realmKey = previewRealm ?? character.realmKey;
  // D-23: nhân vật ngồi thiền; ngoại trang, nền và Linh Thú lấy theo đồ đang dùng (đổi ở Hồ sơ).
  const outfitId =
    previewOutfit ?? (character.equippedOutfitId ? OUTFIT_OF_ITEM[character.equippedOutfitId] : undefined) ?? DEFAULT_OUTFIT_ID;
  const outfit = meditateImage(outfitId, gender);
  /** Bậc pháp tướng = chỉ số đại cảnh giới (Luyện Khí 0 = chưa có). */
  const phapTuong = Math.max(0, balance.realms.findIndex((r) => r.key === realmKey));
  // D-45: Nguyên Thần đang dùng đứng sau lưng (pháp tướng cũ đã gộp vào Nguyên Thần); Pháp bảo lơ lửng bên trái.
  const ntDef = snapshot ? nguyenThanDef(equippedNguyenThan(snapshot)?.id) : undefined;
  const ptRieng = ntDef ? {id: ntDef.id, glow: tierInfo(ntDef.tier).color, rung: toRung(tierIndex(ntDef.tier))} : undefined;
  const pbDef = snapshot ? phapBaoDef(equippedPhapBao(snapshot)?.id) : undefined;
  // D-46: Pháp bảo bậc càng cao càng nhiều lớp hiệu ứng (vòng pháp ấn, tia sáng, hạt linh quang).
  const pbRung = pbDef ? toRung(PB_TIERS.findIndex((t) => t.key === pbDef.tier)) : 1;
  /** D-32 (chỉnh 22/12): pháp tướng mạnh dần theo cảnh giới và Sơ/Trung/Hậu kỳ — cao hơn, sáng hơn từng bậc nhỏ. */
  const subIdx = Math.max(0, balance.subRealms.findIndex((s) => s.name === character.subRealmName));
  const ptStyle = {
    ['--pt-glow' as string]: ptRieng?.glow,
    // D-38: luôn nằm gọn trong khung 340px (đáy 70px + cao tối đa 246px + 8px bay lên), vẫn tăng dần theo cảnh giới và kỳ.
    height: `${Math.min(246, 200 + phapTuong * 5 + subIdx * 3)}px`,
    ['--pt-b' as string]: String(0.85 + phapTuong * 0.03 + subIdx * 0.03),
  } as CSSProperties;
  const background =
    !previewRealm && character.equippedBackgroundId && BACKGROUND_IMAGE[character.equippedBackgroundId]
      ? BACKGROUND_IMAGE[character.equippedBackgroundId]
      : backgroundFor(realmKey);
  const beast = character.equippedPetId
    ? spiritBeast(character.equippedPetId.replace(/^pet-/, '') as SpiritBeastId)
    : null;

  return (
    <section
      aria-label="Động phủ"
      className={`relative ${children ? 'h-[364px]' : 'h-[340px]'} overflow-hidden rounded-3xl border border-[#F3EEE3]/10 bg-[#14161F]`}
    >
      <img
        src={background}
        alt=""
        width={1344}
        height={756}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, rgba(20,22,31,0.7) 0%, rgba(20,22,31,0) 38%, rgba(20,22,31,0) 62%, rgba(20,22,31,0.85) 100%)',
        }}
      />


      {/* D-24: luồng linh khí quanh nhân vật (màu theo Phẩm Cấp tư chất) */}
      <div className={`absolute inset-x-0 flex justify-center ${children ? 'bottom-[58px]' : 'bottom-1'}`}>
        <div className="relative" style={{'--aura': tierColor(character.qiClass)} as CSSProperties}>
          {/* D-24: Pháp tướng — từ Trúc Cơ trở lên, bóng hư ảnh khổng lồ của chính nhân vật hiện sau lưng, càng lên cao càng rõ */}
          {/* D-27: pháp tướng mua / nhận từ thành tựu thay cho pháp tướng mặc định theo cảnh giới */}
          {/* D-56b/e: hiệu ứng ngoại trang nằm dưới Nguyên Thần (hòa trộn sáng) và hiệu ứng tư chất, không che chúng */}
          <KhiBayLuon outfit={outfitId} gender={gender} lop="sau" className="khi-dp" />
          {ptRieng && (
            <>
              <span aria-hidden="true" className={`phap-tuong-quang ${ptRieng.rung >= 3 ? `dp-q-r${ptRieng.rung}` : ''}`} style={{['--pt-glow' as string]: ptRieng.glow}} />
              <img src={nguyenThanImage(ptRieng.id)} alt="" aria-hidden="true" className={`phap-tuong-rieng ${ptRieng.rung >= 4 ? `dp-nt-r${ptRieng.rung}` : ''}`} style={ptStyle} />
            </>
          )}
          {!ptRieng && phapTuong > 0 && (
            <img
              src={outfit}
              alt=""
              aria-hidden="true"
              className="phap-tuong"
              style={{height: `${Math.min(290, 240 + phapTuong * 6)}px`, opacity: Math.min(0.42, 0.18 + phapTuong * 0.03)}}
            />
          )}
          {/* D-27: hiệu ứng tu luyện theo Phẩm Cấp tư chất (càng cao càng đẹp), Phẩm Chất làm đậm dần */}
          {/* D-32 (chỉnh 22/12): có pháp tướng thì khí tràng thu gọn quanh người, pháp tướng lùi lên cao làm nền (không đè nhau) */}
          {/* D-68: chỉ thu gọn khí tràng khi có Nguyên Thần; bóng pháp tướng mặc định giờ mờ nhẹ, không che khí tràng */}
          <TuLuyenAura qiClass={character.qiClass} qiGrade={character.qiGrade} gon={Boolean(ptRieng)} />
          {pbDef && (
            <div
              className={`pb-bay pb-r${pbRung} pointer-events-none absolute bottom-[96px] -left-[76px] z-[2] h-16 w-16`}
              style={{['--pb-color' as string]: pbTierInfo(pbDef.tier).color, ['--bac' as string]: pbTierInfo(pbDef.tier).color}}
              title={pbDef.name}
            >
              {/* D-49: hào quang vẽ bằng Gemini theo bậc (thay quầng, vòng, tia sáng CSS) */}
              <PbHaoQuang id={pbDef.id} />
              <img src={phapBaoImage(pbDef.id)} alt={pbDef.name} className="relative h-full w-full object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)]" />
              {pbRung >= 4 && <BacTruoc rung={pbRung} quet={false} />}
            </div>
          )}
          <img
            src={outfit}
            alt={`${character.daoName} đang ngồi thiền`}
            width={330}
            height={450}
            className="animate-dong-phu-tho relative z-[2] h-[200px] w-auto drop-shadow-[0_8px_12px_rgba(0,0,0,0.45)]"
          />
          <KhiBayLuon outfit={outfitId} gender={gender} lop="truoc" className="khi-dp" />
        </div>
      </div>

      {/* Linh Thú: hiệu ứng tăng theo bậc — Phàm đứng yên, không hiệu ứng; Linh bay nhẹ + quầng lục;
          Huyền thêm sao lấp lánh + quầng lam; Thần thêm vòng hào quang thất sắc xoay + hạt sáng bay lên. */}
      {beast && (
        <div className={`absolute right-6 ${children ? 'bottom-[62px]' : 'bottom-4'} thu-bac-${beast.tier}`}>
          {/* D-32 (chỉnh 22/12): hào quang Linh Thú vẽ bằng Gemini theo bậc (Linh lục, Huyền lam tím, Thần vàng thất sắc) */}
          {/* D-59: hào quang Phàm / Linh / Huyền vẽ lại bằng Gemini (Phàm thêm mới), Thần giữ nguyên */}
          <img src={`/assets/ngoai-hinh/linh-thu-fx/hao-quang-${beast.tier}.webp`} alt="" aria-hidden="true" className="thu-hao-quang" />
          {beast.tier === 'than' && (
            <>
              {KHI.slice(0, 5).map((k, i) => (
                <span
                  key={`k${i}`}
                  aria-hidden="true"
                  className="thu-than-hat"
                  style={{left: `${k.x}%`, bottom: `${k.y / 2}px`, animationDelay: `${k.d}s`}}
                />
              ))}
            </>
          )}
          {beast.tier === 'than' &&
            SAO.map((p, i) => (
              <span
                key={i}
                aria-hidden="true"
                className="dp-sao"
                style={{left: `${p.x}%`, top: `${p.y}%`, animationDelay: `${p.d}s`}}
              >
                ✦
              </span>
            ))}
          <img
            src={beast.image}
            alt="Linh Thú đồng hành"
            width={96}
            height={96}
            className="thu-anh relative h-[92px] w-auto max-w-[110px] object-contain"
          />
        </div>
      )}
      {children}
    </section>
  );
}
