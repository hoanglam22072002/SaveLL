import {createClient, type SupabaseClient} from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const hasSupabaseEnv = Boolean(
  supabaseUrl && supabaseUrl.trim().length > 0 && supabaseAnonKey && supabaseAnonKey.trim().length > 0,
);

// Ở US-01 luôn dùng chế độ demo nếu thiếu biến môi trường; không báo lỗi và không viết key cứng.
export const isDemoMode = !hasSupabaseEnv;

export const supabase: SupabaseClient | null = hasSupabaseEnv
  ? createClient(supabaseUrl!.trim(), supabaseAnonKey!.trim())
  : null;
