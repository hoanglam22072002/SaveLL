import {CheckCircle2, Circle, Lock, Sparkles, Zap} from 'lucide-react';
import {useEffect, useState} from 'react';
import {breakthroughStatus, canBreak, needsVienManRoll, subRealmLabel, tuChatSuccessMult, vienManChance, vienManOf, vienManTarget} from '../data/tuLuyen';
import {DoKiepOverlay, fmtRate} from './canhGioi/DoKiepOverlay';
import {NguyenThanBanner} from './canhGioi/NguyenThanBanner';
import {balance} from '../config/balance';
import {formatNumber} from '../lib/format';
import {useAppStore} from '../store/useAppStore';

/** D-39: mỗi cảnh giới chỉ cảm ngộ Viên Mãn 1 lần — chặn gọi trùng khi màn render lại. */
const rolling = new Set<string>();

export function CanhGioiScreen() {
  const snapshot = useAppStore((s) => s.snapshot);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const [doKiepOpen, setDoKiepOpen] = useState(false);
  const adminSkip = useAppStore((s) => s.isAdmin && s.adminCfg.skipConditions);
  const rollVienMan = useAppStore((s) => s.rollVienMan);
  const chooseVienMan = useAppStore((s) => s.chooseVienMan);
  const mustRoll = snapshot ? needsVienManRoll(snapshot) : false;
  const rollKey = snapshot?.character.realmKey ?? '';

  // D-39: vừa tới Đỉnh Phong → cảm ngộ Viên Mãn (random crypto, lưu trước khi hiện).
  useEffect(() => {
    if (!mustRoll || rolling.has(rollKey)) return;
    rolling.add(rollKey);
    void rollVienMan().finally(() => rolling.delete(rollKey));
  }, [mustRoll, rollKey, rollVienMan]);

  if (!snapshot) return null;
  const status = breakthroughStatus(snapshot);
  const rate = status ? status.baseRate : 0;
  const canGo = status ? canBreak(status, adminSkip) : false;
  const vm = vienManOf(snapshot);
  const vmTarget = vienManTarget(snapshot);
  const vmCfg = balance.breakthrough.vienMan;
  const tuChatMult = tuChatSuccessMult(snapshot);


  const {character} = snapshot;
  const currentIdx = balance.realms.findIndex((r) => r.key === character.realmKey);


  return (
    <div className="space-y-4 px-4 pt-1 pb-6">
      <NguyenThanBanner />
      {/* D-24: Đột phá bằng đan dược, có tỉ lệ thất bại; kết quả lưu trước khi hiện hiệu ứng */}
      {status && (
        <section aria-label="Đột phá" className="rounded-2xl border border-[#D9A441]/40 bg-[#1B1E2A] p-4">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-[#F3EEE3]">Đột phá lên {status.next.name}</h2>
            <span className="text-xs text-[#D9A441]">Tỉ lệ {fmtRate(rate)}</span>
          </div>
          <p className="mt-1 text-[11px] text-[#F3EEE3]/55">
            Gốc {Math.round(status.rawRate * 100)}% × tư chất ×{tuChatMult.toFixed(2).replace('.', ',')}
            {status.vienMan ? ` + Viên Mãn ${Math.round(vmCfg.rateBonus * 100)}%` : ''}
            {status.ntBonus ? ` + Nguyên Thần ${Math.round(status.ntBonus * 100)}%` : ''}. Tư chất càng cao độ kiếp càng khó, bù lại
            tiến cấp sức mạnh càng lớn.
          </p>
          {vm?.hit && (
            <div className="mt-3 rounded-xl border border-amber-300/40 bg-amber-300/10 p-3">
              <p className="flex items-center gap-1.5 text-sm font-semibold text-amber-200">
                <Sparkles className="h-4 w-4" aria-hidden="true" /> Cơ duyên Viên Mãn
              </p>
              <p className="mt-1 text-xs text-[#F3EEE3]/75">
                Tu thêm tới {vmTarget?.toLocaleString('vi-VN')} tu vi rồi đột phá: tỉ lệ +{Math.round(vmCfg.rateBonus * 100)}%, chỉ số vĩnh viễn +
                {Math.round(vmCfg.statBonus * 100)}%, lôi kiếp thêm {balance.breakthrough.tribulation.vienManExtraBolts} đạo.
              </p>
              {vm.chosen === null && !vm.done && (
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => void chooseVienMan(true)}
                    className="min-h-[40px] rounded-lg bg-amber-400 px-2 text-xs font-semibold text-[#1B1E2A]"
                  >
                    Tu tới Viên Mãn
                  </button>
                  <button
                    type="button"
                    onClick={() => void chooseVienMan(false)}
                    className="min-h-[40px] rounded-lg border border-[#F3EEE3]/25 px-2 text-xs font-semibold text-[#F3EEE3]"
                  >
                    Đột phá ngay
                  </button>
                </div>
              )}
              {vm.chosen === true && !status.vienMan && (
                <button type="button" onClick={() => void chooseVienMan(false)} className="mt-2 text-[11px] text-[#F3EEE3]/60 underline">
                  Đổi ý: đột phá ngay
                </button>
              )}
              {vm.chosen === false && (
                <button type="button" onClick={() => void chooseVienMan(true)} className="mt-2 text-[11px] text-amber-200/80 underline">
                  Đã chọn đột phá ngay · Đổi ý: tu tới Viên Mãn
                </button>
              )}
            </div>
          )}
          {vm && !vm.hit && (
            <p className="mt-2 text-[11px] text-[#F3EEE3]/60">Đỉnh Phong lần này chưa gặp cơ duyên Viên Mãn.</p>
          )}
          {!vm && !mustRoll && (
            <p className="mt-2 text-[11px] text-[#F3EEE3]/60">
              Tới Đỉnh Phong có {Math.round(vienManChance(snapshot) * 100)}% cơ duyên Viên Mãn (tư chất càng cao càng dễ).
            </p>
          )}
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
          <p className="mt-3 text-xs text-[#F3EEE3]/70">
            Hộ Mạch Đan đang có: {status.hoMachCount} viên (+15% khi uống kèm, chọn ở bước chuẩn bị).
          </p>
          <p className="mt-2 text-[11px] text-[#F3EEE3]/60">
            Thất bại: mất đan và 5% tu vi vượt ngưỡng cảnh giới hiện tại, không rớt cảnh giới. Lôi kiếp kéo dài 35–50 giây tùy
            cảnh giới và tư chất.
          </p>
          <button
            type="button"
            disabled={!canGo}
            onClick={() => setDoKiepOpen(true)}
            className={`mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${
              canGo
                ? 'bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 text-white shadow-lg'
                : 'border border-[#F3EEE3]/15 bg-[#14161F] text-[#F3EEE3]/60'
            }`}
          >
            {canGo ? <Zap className="h-4 w-4" aria-hidden="true" /> : <Lock className="h-4 w-4" aria-hidden="true" />}
            <span>{canGo ? 'Độ Kiếp Đột Phá' : 'Chưa đủ điều kiện'}</span>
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

      {doKiepOpen && <DoKiepOverlay onClose={() => setDoKiepOpen(false)} />}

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
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span
                      className={`text-sm font-semibold whitespace-nowrap ${
                        isCurrent ? 'text-[#3FA38A]' : ''
                      }`}
                    >
                      {index + 1}. {realm.name}
                    </span>
                    {isCurrent && (
                      <span className="text-xs font-medium whitespace-nowrap text-[#D9A441]">
                        · Hiện tại ({subRealmLabel(snapshot)})
                      </span>
                    )}
                    {isPassed && <span className="text-xs text-[#3FA38A]">· Đã qua</span>}
                  </div>
                </div>
                <div className="tabular-nums shrink-0 text-right text-xs">
                  <span>{formatNumber(realm.threshold)} tu vi</span>
                  {balance.breakthrough.requireAgeAndTribulation && (
                    <>
                      <span className="mx-1" aria-hidden="true">·</span>
                      <span>{formatNumber(realm.minDaysAge)} ngày</span>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
}
