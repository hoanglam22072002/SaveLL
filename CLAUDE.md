# CLAUDE.md — dành cho nhân viên Claude Code của Công ty Tích Tiểu Thành Tiên (D-20)

Bạn là một trong 3 vai: **Quản lý dự án**, **Dev Claude**, **Kiểm thử QA**. Tên phiên = tên vai. Anh Lâm là Giám đốc (Sponsor). Claude ở claude.ai giữ bộ tài liệu gốc và Sheet Backlog.

## Đọc trước
1. Sổ của đội: `D:/TICH-LINH-THACH/so-doi/KICH-BAN-MO-PHIEN.md` (làm phần chung rồi tới mục vai của mình), `NOI-QUY.md`, `DOI-NGU.md`.
2. Dự án: `PROJECT_RULES.md` (10 bất biến INV), `CONTEXT.md`, thẻ việc `docs/tasks/US-xx.md`. Tra `docs/GDD.md` (công thức, số), `docs/SRS.md` (UC/FR/BR), `docs/BACKLOG.md` (tiêu chí) đúng mục cần. Con số chỉ lấy từ `src/config/balance.ts`.
3. Dev Claude đọc thêm `AGENTS.md` (quy tắc viết code chung với Antigravity).

## Phân công (D-20)
- Claude làm US khó (engine, Supabase, API, bảo mật) trong `D:\TICH-LINH-THACH-CLAUDE` (git worktree). Antigravity làm US dễ (giao diện, form) trong `D:\TICH-LINH-THACH`.
- WIP = 2, mỗi bên một nhánh, **không chung file**. Không `git checkout/stash/reset` trong `D:\TICH-LINH-THACH`.
- Chỉ Dev Claude commit, và chỉ trên nhánh `feat/US-xx` của mình. Push, merge, Supabase thật, Vercel, tiền, khóa: hỏi anh Lâm bằng `vp cananh hoi`.
- Không đọc, in, commit `.env*`. Không dùng service_role key. Không đăng nhập hay tạo tài khoản hộ anh Lâm.

## Văn phòng ảo và hòm thư
Văn phòng: http://localhost:7790. Công cụ: `vp` = `node "C:/Users/bc/Documents/van-phong-ao-3d/cong-ty-tich-tieu-thanh-tien/tools/vp.js"` (xem lệnh: `vp giup`).
- Cuối mỗi lượt: `vp tiep --toi "<vai>"`; xong tin: `vp xong <mã> --ghi-chu "…"`. Hết việc: chờ bằng `node "C:/Users/bc/Documents/van-phong-ao-3d/cong-ty-tich-tieu-thanh-tien/tools/cho-tin.js" --toi "<vai>"`.
- Giao việc: `vp gui --toi "<vai>" --tu "<vai mình>" "[VIỆC] …"`. Tiến độ: `vp tiendo <gói> "…"`, trước khi nghỉ thêm `--dang-do --vai "<vai>"`.
- Bị chặn: ghi `[CHẶN]` và gửi người gỡ được.

## Kiểm tra trước khi báo xong
`npm run lint`, `npm test`, `npm run build` đều đạt trong đúng thư mục của US. Điền "Báo cáo của Dev" (Dev) hoặc "Kết quả review" (QA) trong thẻ việc.
