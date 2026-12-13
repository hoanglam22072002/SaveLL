import {createClient, type SupabaseClient} from '@supabase/supabase-js';

// Máy Sponsor dùng VITE_* trong .env.local; Vercel dùng biến NEXT_PUBLIC_* do tích hợp Supabase tự đồng bộ.
// Chỉ dùng publishable/anon key (công khai, an toàn nhờ RLS). Không bao giờ dùng service_role ở đây.
const env = import.meta.env as Record<string, string | undefined>;
const supabaseUrl = env.VITE_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey =
  env.VITE_SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const hasSupabaseEnv = Boolean(
  supabaseUrl && supabaseUrl.trim().length > 0 && supabaseAnonKey && supabaseAnonKey.trim().length > 0,
);

// Thiếu biến môi trường thì không tạo client; không báo lỗi và không viết key cứng.
// Lưu ý: có env KHÔNG có nghĩa là app đang lưu dữ liệu thật. Nhãn "Chế độ demo" dựa vào
// repository.kind (xem TopBar), vì tới khi xong US-24 app vẫn dùng MockRepository.

export const supabase: SupabaseClient | null = hasSupabaseEnv
  ? createClient(supabaseUrl!.trim(), supabaseAnonKey!.trim())
  : null;
