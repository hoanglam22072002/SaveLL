/** D-43 — logo công ty SIU (Senior Intern Universe) + tên app + slogan, dùng ở màn bắt đầu và đăng nhập. */
export const SIU_LOGO = '/assets/brand/siu-logo.webp';

export function BrandHeader({size = 'md'}: {size?: 'lg' | 'md' | 'sm'}) {
  const logo = size === 'lg' ? 'h-36 w-36' : size === 'md' ? 'h-20 w-20' : 'h-12 w-12';
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <div className="relative">
        <span className="br-hao-quang absolute inset-0 rounded-full" aria-hidden="true" />
        <img src={SIU_LOGO} alt="Senior Intern Universe" className={`relative ${logo} rounded-full shadow-2xl ring-2 ring-[#D9A441]/40`} />
      </div>
      {size !== 'sm' && (
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#EDEAE0]/55">Senior Intern Universe</p>
          <h1 className={`font-display font-black tracking-wide text-[#EDEAE0] ${size === 'lg' ? 'mt-1 text-3xl' : 'mt-0.5 text-xl'}`}>
            TÍCH TIỂU THÀNH TIÊN
          </h1>
          <p className="mt-1 text-[11px] tracking-[0.25em] text-[#D9A441]/85">積小成仙 · TU TIÊN BẰNG TIẾT KIỆM</p>
        </div>
      )}
    </div>
  );
}
