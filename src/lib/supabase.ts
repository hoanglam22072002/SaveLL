import {createClient, type SupabaseClient} from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const hasSupabaseEnv = Boolean(
  supabaseUrl && supabaseUrl.trim().length > 0 && supabaseAnonKey && supabaseAnonKey.trim().length > 0,
);

// Thiếu biến môi trường thì không tạo client; không báo lỗi và không viết key cứng.
// Lưu ý: có env KHÔNG có nghĩa là app đang lưu dữ liệu thật. Nhãn "Chế độ demo" dựa vào
// repository.kind (xem TopBar), vì tới khi xong US-24 app vẫn dùng MockRepository.

export const supabase: SupabaseClient | null = hasSupabaseEnv
  ? createClient(supabaseUrl!.trim(), supabaseAnonKey!.trim())
  : null;
