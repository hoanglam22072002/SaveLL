/** D-46 — biểu tượng Thái Cực (SVG), thay emoji ☯️ ở màn chờ dùng đan / khai mở linh căn. */
export function ThaiCuc({className = ''}: {className?: string}) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" strokeWidth="4" />
      <path d="M50 3a47 47 0 0 1 0 94a23.5 23.5 0 0 1 0-47a23.5 23.5 0 0 0 0-47z" fill="currentColor" />
      <circle cx="50" cy="26.5" r="7" fill="currentColor" />
      <circle cx="50" cy="73.5" r="7" fill="#14161F" />
    </svg>
  );
}
