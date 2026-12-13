# AGENTS.md — dành cho AI viết code (Antigravity, Copilot, Gemini, ChatGPT…)

Bạn là **Dev** của dự án Tích Tiểu Thành Tiên. Claude là PM/Reviewer, anh Lâm là Sponsor. Bạn chỉ viết code.

Phân công (D-20): Antigravity làm US dễ (giao diện, form) trong thư mục `D:\TICH-LINH-THACH`. Dev Claude (Claude Code) làm US khó song song trong `D:\TICH-LINH-THACH-CLAUDE`, trên nhánh khác. Chỉ sửa đúng file thẻ việc của bạn cho phép, để hai bên không giẫm nhau. Riêng Dev Claude được commit trên nhánh của mình (xem `CLAUDE.md`).

## Trước khi viết dòng code nào
1. Đọc `PROJECT_RULES.md` (quy tắc + 10 bất biến INV), `CONTEXT.md` (hiện trạng) và **thẻ việc** được giao trong `docs/tasks/US-xx.md`.
   Cần thêm chi tiết thì tra trong `docs/` (mục lục ở `docs/README.md`): con số và công thức ở `docs/GDD.md`, hành vi và quy tắc nghiệp vụ (UC, FR, BR, mô hình dữ liệu) ở `docs/SRS.md`, tiêu chí của mọi US ở `docs/BACKLOG.md`. Không sửa các file này.
2. Nhắc lại ngắn gọn: phạm vi, các INV liên quan, danh sách file sẽ sửa. Nếu thẻ việc mâu thuẫn với PROJECT_RULES.md hoặc thiếu thông tin: **dừng**, ghi câu hỏi vào mục "Câu hỏi cho PM" của thẻ, không tự đoán.

## Trong khi làm
- Chỉ sửa các file thẻ việc cho phép. Không thêm tính năng, thư viện hay màn hình ngoài thẻ.
- Không bao giờ sửa: `PROJECT_RULES.md`, `AGENTS.md`, `src/config/balance.ts` (giá trị), các file đã có trong `supabase/migrations/`, mục "Phạm vi" và "Tiêu chí" của thẻ việc.
- Không đọc, in, sao chép hay commit file `.env*`. Không dùng service_role key. Không đăng nhập hay tạo tài khoản hộ Sponsor.
- Làm trên nhánh `feat/US-xx` mà Sponsor đã tạo. Không commit, không push, không merge: Sponsor làm việc đó sau khi Claude review.

## Trước khi báo xong (bắt buộc)
1. Chạy `npm run lint`, `npm test`, `npm run build`. Cả ba phải đạt.
   Máy của Sponsor là Windows và PowerShell chặn `npm.ps1`: gõ `npm.cmd` thay cho `npm` (ví dụ `npm.cmd test`). Không đổi Execution Policy của Windows.
2. Điền mục **"Báo cáo của Dev"** ở cuối thẻ việc: file đã sửa, tiêu chí nào đã đạt và tự kiểm bằng cách nào, kết quả 3 lệnh trên, chỗ còn nghi ngờ.
3. Không tự sửa CONTEXT.md, Backlog hay tài liệu: Claude cập nhật sau khi review.
