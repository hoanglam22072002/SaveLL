# Supabase — Tích Tiểu Thành Tiên

Thư mục này giữ toàn bộ schema cơ sở dữ liệu (US-29). Quy tắc: schema chỉ đổi qua file trong `migrations/`, không sửa tay trên dashboard (PROJECT_RULES mục 3).

| File | Dùng để |
|---|---|
| `migrations/20261213000000_init_schema.sql` | Tạo 15 bảng theo mô hình dữ liệu SRS, bật RLS `user_id = auth.uid()` cho mọi bảng (INV-08) |
| `tests/rls_check.sql` | Kiểm tra RLS với 2 tài khoản thử A, B; chạy xong tự ROLLBACK, không để lại dữ liệu |
| `tests/rls.test.ts` | Chạy migration + `rls_check.sql` trên Postgres trong bộ nhớ (PGlite) mỗi lần `npm test` |
| `tests/supabase-auth-stub.sql` | Giả lập phần `auth` của Supabase cho PGlite. **Không** chạy file này trên Supabase thật |

## Hiện trạng (13/12/2026)
- Dự án Supabase: `tich-tieu-thanh-tien` (ref `keidgpiowoynuzarunrk`), vùng Northeast Asia (Seoul, ap-northeast-2), gói Free.
- Đã chạy migration `20261213000000_init_schema.sql` và `tests/rls_check.sql` → **"US-29: RLS đạt"**. Kiểm tra thêm: 15 bảng, 15 bảng bật RLS, 54 policy, anon không có quyền nào, không còn tài khoản thử.
- `.env.local` trên máy Sponsor đã có URL + **publishable key** (`sb_publishable_…`, dùng cho biến `VITE_SUPABASE_ANON_KEY`; Supabase sẽ bỏ anon key kiểu cũ từ đầu 2027). Secret key không bao giờ dùng trong app.
- Đăng ký công khai đang BẬT để Sponsor tạo tài khoản ở US-24; email phải xác nhận. Tạo xong tài khoản thì TẮT đăng ký (Authentication → Sign In / Providers).
- Dự án `SIU Chinese` cùng tổ chức đang bị tạm dừng (paused).

## Các bước Sponsor tự làm (AI không đăng nhập hộ — D-16)

1. **Kiểm tra chỗ trống.** Gói Free cho tối đa 2 dự án đang chạy. Nếu đã đủ 2 (ví dụ có `hanzi-path` của SIU Chinese), tạm dừng (Pause) một dự án không dùng.
2. **Tạo dự án mới** tên `tich-tieu-thanh-tien`, vùng Singapore. Mật khẩu database do anh tự đặt và tự cất giữ. Không nhập thẻ thanh toán (INV-09).
3. **Tạo schema:** SQL Editor → New query → dán toàn bộ file `migrations/20261213000000_init_schema.sql` → Run. Kết quả phải là "Success".
4. **Kiểm tra RLS:** SQL Editor → New query → dán `tests/rls_check.sql` → Run. Đạt khi hiện `US-29: RLS đạt`. Nếu báo lỗi bắt đầu bằng `RLS LỖI` thì dừng, gửi lỗi đó cho AI.
5. **Lấy khóa cho máy mình:** Project Settings → API (hoặc Data API). Chép **Project URL** và **anon / publishable key** vào file `.env.local` ở gốc repo:
   ```
   VITE_SUPABASE_URL="https://xxxx.supabase.co"
   VITE_SUPABASE_ANON_KEY="..."
   ```
   File `.env.local` đã nằm trong `.gitignore`, không bao giờ commit. **Không** dùng `service_role` / secret key ở bất kỳ đâu trong app (NFR-11). Không dán khóa vào chat.
6. Đăng ký tài khoản của Sponsor và tắt đăng ký công khai sẽ làm ở **US-24** (đăng nhập), sau khi app có màn đăng nhập thật.

Khi có `.env.local`, app tự thoát chế độ demo. Hiện tại (sau US-29) app **chưa đọc/ghi dữ liệu thật**: phần đó nằm ở US-24 (đăng nhập) và các US nghiệp vụ, xem CONTEXT.md.
