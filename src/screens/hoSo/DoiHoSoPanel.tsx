import {ImagePlus, Link2, Save, UserRound, X} from 'lucide-react';
import {useRef, useState, type ChangeEvent, type FormEvent} from 'react';
import {spiritBeast, type SpiritBeastId} from '../../config/ngoaiHinh';
import {AvatarFrame} from '../../components/AvatarFrame';
import {useAppStore} from '../../store/useAppStore';

/** Thu nhỏ ảnh tải lên thành JPEG vuông 128px (khoảng 6 KB) để lưu gọn trong Supabase. */
function resizeToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const size = 128;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Trình duyệt không hỗ trợ xử lý ảnh.'));
      const side = Math.min(img.width, img.height);
      ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => reject(new Error('Không đọc được ảnh này.'));
    img.src = url;
  });
}

/**
 * Đổi tên & ảnh đại diện (theo CharacterView SIU): đạo hiệu, giới tính, ảnh đại diện
 * (nhân vật mặc định, một Linh Thú đã có, ảnh tải từ máy hoặc dán liên kết).
 */
export function DoiHoSoPanel({onClose}: {onClose: () => void}) {
  const character = useAppStore((s) => s.snapshot!.character);
  const inventory = useAppStore((s) => s.snapshot!.inventory);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const showToast = useAppStore((s) => s.showToast);
  const [name, setName] = useState(character.daoName);
  const [gender, setGender] = useState(character.gender);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(character.avatarUrl);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const pets = inventory.filter((i) => i.itemType === 'pet' && i.meta?.petId).map((i) => spiritBeast(i.meta!.petId as SpiritBeastId));

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      setAvatarUrl(await resizeToDataUrl(f));
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không đọc được ảnh này.');
    }
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const ok = await updateProfile({daoName: name, gender, avatarUrl});
    setSaving(false);
    if (ok) onClose();
  };

  const input =
    'w-full rounded-xl border border-[#F3EEE3]/12 bg-[#14161F] px-3 py-2.5 text-sm text-[#F3EEE3] outline-none focus:border-[#3FA38A]';
  const choice = (active: boolean) =>
    `rounded-xl border-2 p-0.5 transition ${active ? 'border-amber-400' : 'border-transparent hover:border-[#F3EEE3]/20'}`;

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-[#F3EEE3]/10 bg-[#1B1E2A] p-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-bold text-[#F3EEE3]">Đổi Tên & Ảnh Đại Diện</h4>
        <button type="button" onClick={onClose} className="text-[#F3EEE3]/60">
          <X className="h-4 w-4" />
        </button>
      </div>

      <label className="block space-y-1.5 text-xs font-bold text-[#F3EEE3]/70">
        Đạo hiệu
        <input value={name} onChange={(e) => setName(e.target.value)} minLength={2} maxLength={20} required className={input} />
      </label>

      <div className="space-y-1.5">
        <div className="text-xs font-bold text-[#F3EEE3]/70">Giới tính nhân vật</div>
        <div className="grid grid-cols-2 gap-2">
          {(['nam', 'nu'] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGender(g)}
              className={`rounded-xl border py-2.5 text-xs font-bold transition ${
                gender === g
                  ? g === 'nam'
                    ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                    : 'border-rose-400 bg-rose-500/20 text-rose-200'
                  : 'border-[#F3EEE3]/10 bg-[#14161F] text-[#F3EEE3]/60'
              }`}
            >
              {g === 'nam' ? 'Nam' : 'Nữ'}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-xs font-bold text-[#F3EEE3]/70">Ảnh đại diện</div>
        <div className="flex items-center gap-4">
          <AvatarFrame
            frameId={character.equippedFrameId}
            element={character.primaryElement}
            size={88}
            outfitItemId={character.equippedOutfitId}
            avatarUrl={avatarUrl}
            genderOverride={gender}
          />
          <div className="min-w-0 flex-1 space-y-2">
            <input ref={fileRef} type="file" accept="image/*" onChange={(e) => void onFile(e)} className="hidden" />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#F3EEE3]/25 bg-[#14161F] px-3 py-2 text-xs text-[#F3EEE3]/70 hover:text-[#F3EEE3]"
            >
              <ImagePlus className="h-4 w-4" /> Tải ảnh từ máy
            </button>
            <div className="flex items-center gap-2">
              <Link2 className="h-4 w-4 shrink-0 text-[#F3EEE3]/40" />
              <input
                type="url"
                value={avatarUrl && !avatarUrl.startsWith('data:') && !avatarUrl.startsWith('/') ? avatarUrl : ''}
                onChange={(e) => setAvatarUrl(e.target.value.trim() || null)}
                placeholder="Dán liên kết ảnh..."
                className="w-full rounded-xl border border-[#F3EEE3]/12 bg-[#14161F] px-3 py-2 font-mono text-[11px] text-[#F3EEE3] outline-none"
              />
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5 pt-1">
          <button type="button" title="Dùng nhân vật" onClick={() => setAvatarUrl(null)} className={choice(avatarUrl === null)}>
            <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#14161F]">
              <UserRound className="h-5 w-5 text-[#3FA38A]" />
            </span>
          </button>
          {pets.map((p) => (
            <button key={p.id} type="button" title="Dùng Linh Thú" onClick={() => setAvatarUrl(p.image)} className={choice(avatarUrl === p.image)}>
              <img src={p.image} alt="" className="h-11 w-11 rounded-lg bg-[#14161F] object-cover" />
            </button>
          ))}
        </div>
        <p className="text-[11px] text-[#F3EEE3]/60">
          Mặc định là mặt nhân vật. Có thể chọn Linh Thú đã thu phục, tải ảnh riêng (tự thu nhỏ còn 128px) hoặc dán liên kết.
        </p>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 py-3 text-xs font-bold text-white shadow-lg transition hover:from-blue-500 hover:to-purple-500 disabled:opacity-60"
      >
        <Save className="h-4 w-4" /> {saving ? 'Đang lưu...' : 'Lưu Thay Đổi Hồ Sơ'}
      </button>
    </form>
  );
}
