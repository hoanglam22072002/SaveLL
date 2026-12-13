/**
 * Xác định app có đang bắt buộc phải đăng nhập hay không.
 * - Không có khóa Supabase (chế độ demo) -> false
 * - Có khóa nhưng chưa có session -> true
 * - Có khóa và đã đăng nhập -> false
 */
export function needsLogin(hasSupabase: boolean, session: unknown | null): boolean {
  return hasSupabase && session == null;
}
