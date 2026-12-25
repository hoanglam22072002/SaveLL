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
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#EDEAE0]/75">Senior Intern Universe</p>
          <h1 className={`font-display font-black tracking-wide text-[#EDEAE0] ${size === 'lg' ? 'mt-1 text-[28px] leading-tight' : 'mt-0.5 text-xl'} [text-wrap:balance]`}>
            TÍCH TIỂU THÀNH TIÊN
          </h1>
          <p className="mt-1 text-xs tracking-[0.2em] text-[#E8B84A]">積小成仙 · TU TIÊN BẰNG TIẾT KIỆM</p>
        </div>
      )}
    </div>
  );
}
