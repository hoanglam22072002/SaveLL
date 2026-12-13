> Bản xuất từ tab "Nguyên tắc & thay đổi" của bộ tài liệu gốc LamDH_09-12-2026_Bo_tai_lieu_BA_Tich_Tieu_Thanh_Tien (https://claude.ai/artifact/ByKK8w8GqFuCoeEjfQZAEP#f59df0dd-67ad), ngày 13/12/2026, phiên bản 0.10.
> Không sửa tay file này: sửa ở bản gốc rồi Claude xuất lại khi đóng phiên (NT-06). Khi lệch nhau, bản gốc thắng.

# Nguyên tắc nhất quán và nhật ký thay đổi

Mọi người làm dự án (Sponsor, BA, AI viết code) đều tuân theo 10 nguyên tắc và 10 bất biến dưới đây. Tài liệu hoặc code nào lệch thì sửa cho đúng nguyên tắc. Không bao giờ sửa nguyên tắc cho hợp với chỗ sai. Muốn đổi chính nguyên tắc thì phải có quyết định D- do Sponsor duyệt.

## Nguồn sự thật duy nhất

Mỗi loại thông tin chỉ có một nơi gốc. Nơi khác chỉ trích bằng mã, không chép lại con số. Khi hai nơi lệch nhau, nơi gốc thắng.

| Loại thông tin | Nơi gốc | Mã |
| --- | --- | --- |
| Nhu cầu, KPI, phạm vi, quyết định, giả định, ràng buộc, rủi ro, câu hỏi mở | Tab BRD | BO-, LI-, D-, A-, C-, R-, Q- |
| Công thức, tham số, tỷ lệ, bảng cảnh giới / linh căn / huân chương | Tab GDD (bảng Tham số cấu hình) | Khóa tham số, ví dụ withdraw.penaltyRate |
| Hành vi hệ thống, quy tắc, dữ liệu, phi chức năng | Tab SRS | UC-, FR-, BR-, NFR- |
| Việc cần làm, ưu tiên, SP, sprint, trạng thái | Bảng tính Backlog | US- |
| Nguyên tắc, bất biến, nhật ký thay đổi | Tab này | NT-, INV- |

Riêng quy tắc BR trong SRS được viết lại công thức để kiểm thử được. Nếu con số trong BR lệch với GDD thì GDD đúng, và BR phải sửa ngay.

## 10 nguyên tắc làm việc

| Mã | Nguyên tắc |
| --- | --- |
| NT-01 | Nguồn sự thật duy nhất: theo bảng trên. |
| NT-02 | Truy vết hai chiều: mỗi US trỏ tới ít nhất một UC/FR/BR; mỗi FR trỏ ngược về một BO hoặc D. Mỗi commit ghi mã US. Không có code nào không có US. |
| NT-03 | Thuật ngữ dùng đúng bảng thuật ngữ trong SRS. Thuật ngữ mới phải thêm vào bảng trước khi dùng. |
| NT-04 | Không phá bất biến (mục dưới). Mọi thay đổi chạm vào bất biến phải có quyết định D- được Sponsor duyệt. |
| NT-05 | Mọi thay đổi đi theo đúng quy trình thay đổi (mục dưới). Không sửa thẳng vào code. |
| NT-06 | Cập nhật trọn gói: một thay đổi được sửa ở mọi tài liệu bị ảnh hưởng trong cùng một lần, rồi ghi nhật ký. Không để trạng thái sửa một nửa. |
| NT-07 | Tham số không viết cứng trong code; chỉ đọc từ file config, đúng khóa trong bảng Tham số của GDD. |
| NT-08 | Gặp mâu thuẫn hoặc thiếu thông tin thì dừng lại và ghi câu hỏi mở Q-. Không tự đoán rồi code. |
| NT-09 | Chỉ được lên production (Vercel) khi đã làm đủ: đọc tài liệu liên quan → code đúng tiêu chí chấp nhận → unit test engine pass → test tay trên điện thoại rộng 360px → sửa và ghi chú nếu có điều chỉnh. |
| NT-10 | Đặt tên: tài liệu bàn giao (doc, bảng tính, file gửi đi) theo mẫu LamDH\_\[dd-mm-yyyy\]\_Tên. File trong repo theo quy ước kỹ thuật (README.md, PROJECT\_RULES.md, CONTEXT.md, supabase/migrations/…); đây là bản rút gọn, khi lệch thì tài liệu gốc thắng. Mã đã cấp không dùng lại; mục bị bỏ thì đánh dấu “Hủy”, không xóa. |

## Bất biến logic

Bất biến là những điều luôn phải đúng, ở mọi phiên bản, mọi màn hình. Test của engine phải kiểm được từ INV-02 đến INV-07 và INV-10.

| Mã | Bất biến | Nguồn |
| --- | --- | --- |
| INV-01 | Tiền thật không bao giờ đi qua app. App không nhận số tài khoản, mật khẩu hay OTP ngân hàng. Ảnh số dư không rời khỏi máy. | C-02, D-02 |
| INV-02 | Tu vi chỉ sinh từ số dư được giữ theo thời gian và từ việc hằng ngày có trần. Không có hành động nào cho một lượng tu vi lớn ngay lập tức. | D-02 |
| INV-03 | Ngẫu nhiên chỉ có ở linh căn và huân chương. Đột phá luôn xác định. Không mua may mắn bằng tiền hay quảng cáo. | D-04, D-05, C-03 |
| INV-04 | Kết quả ngẫu nhiên được lưu trước khi hiển thị; tải lại trang không random lại được. | FR-01, FR-17 |
| INV-05 | Tiêu đúng kế hoạch (Rút viên mãn) không bao giờ bị phạt. Phạt không bao giờ làm rớt đại cảnh giới. | BR-06, BR-07 |
| INV-06 | Mọi thay đổi tu vi đều có bản ghi nhật ký; tính lại từ nhật ký phải ra cùng kết quả. | NFR-05 |
| INV-07 | Mục tiêu % tính trên thu nhập thực nhận trong kỳ, không tính trên con số khai báo trước. | D-11, BR-13 |
| INV-08 | Mỗi người chỉ đọc và ghi được dữ liệu của chính mình (RLS trên mọi bảng). | D-12, NFR-04 |
| INV-09 | Chi phí vận hành 0đ cho tới khi Sponsor duyệt khác. | C-01, D-12 |
| INV-10 | Điểm cống hiến tách hẳn khỏi linh thạch (tiền tiết kiệm) và tu vi, không đổi qua lại được. Chỉ mua đồ trang trí; không mua được tu vi, buff, hộp mù hay lượt miễn phạt; không bao giờ đổi được bằng tiền thật hay quảng cáo. Linh thạch không bao giờ bị tiêu trong game. | D-14, BR-17 |

## Quy trình thay đổi

Mọi yêu cầu mới hoặc góp ý đều đi qua 7 bước này (BABOK 5.4 – Đánh giá thay đổi yêu cầu):

1. Ghi lại yêu cầu: ai đưa ra, khi nào, nội dung nguyên văn.
2. Phân tích tác động: những tài liệu và mã nào bị ảnh hưởng, tăng hay giảm bao nhiêu SP, có chạm bất biến nào không.
3. Sponsor duyệt, ghi thành quyết định D- trong BRD.
4. Cập nhật trọn gói mọi tài liệu bị ảnh hưởng (NT-06).
5. Rà soát nhất quán theo danh sách kiểm tra bên dưới.
6. Ghi một dòng vào nhật ký thay đổi.
7. Sau đó mới được code.

**Danh sách rà soát nhất quán** (chạy lại sau mỗi lần cập nhật):

- Mỗi mã mới đều có mặt ở nơi gốc và ở mọi nơi trích nó.
- Tìm trong cả bộ tài liệu xem còn sót từ cũ không (ví dụ: sau D-11 không còn “lương tháng” làm cơ sở mục tiêu; sau D-12 không còn “không có máy chủ”).
- Tổng SP Must vẫn vừa sức các sprint.
- Không vi phạm bất biến nào.
- Tiêu chí chấp nhận của các US liên quan vẫn khớp với BR và tham số mới.

## Nhật ký thay đổi

| Phiên bản | Ngày | Thay đổi | Tài liệu đã cập nhật |
| --- | --- | --- | --- |
| 0.3 | 09/12/2026 | D-12: Supabase Free + Vercel Hobby, chuyển sang Cloudflare Pages khi có thu thương mại. D-13: bộ nguyên tắc và bất biến này. Đổi tên file sang mẫu LamDH\_. | BRD, GDD, SRS, Backlog, tab này |
| 0.2 | 09/12/2026 | D-11: hỏi thu nhập thực nhận vào ngày nhận, cho nhiều nguồn thu; mục tiêu % tính trên thu nhập thực nhận. | BRD, GDD, SRS, Backlog |
| 0.1 | 09/12/2026 | Bản đầu tiên, lập từ buổi khai thác yêu cầu 3 vòng với Sponsor. | BRD, GDD, SRS, Backlog |
| 0.4 | 09/12/2026 | Thêm tab Quy chế dự án (PM): thứ tự ưu tiên, vai trò, cổng G0–G4, DoR, DoD, nhịp sprint, chống quên, chống xung đột, điểm kích hoạt rủi ro. Sửa NT-10 cho khỏi mâu thuẫn với tên file trong repo. Chờ Sponsor ký G0. | Quy chế (mới), tab này, BRD |
| 0.5 | 09/12/2026 | D-14: bảng 5 nhiệm vụ ngày, Điểm cống hiến, Tàng Bảo Các; thêm INV-10. Trong lúc rà soát đã bắt và sửa 3 lỗi: đồ có thời hạn gây áp lực → đổi thành khung hiếm mở bằng thành tích; hoàn tác có thể làm CH âm → cộng CH tiểu mục tiêu sau 10 phút; linh thạch bị trùng nghĩa tiền tiết kiệm và tiền thưởng → tách thành Điểm cống hiến. | BRD, GDD, SRS, Quy chế, tab này, Backlog, PROJECT\_RULES.md |
| 0.6 | 09/12/2026 | D-15: Sponsor chốt tạm bản 0.5 để bắt đầu US-01 (ô ký G0 do Sponsor tự điền). Rà balance.ts với GDD thì phát hiện thiên phú hệ Lôi ghi “+5% tu vi tức thì”, trái INV-02, và dùng khái niệm “ngày lương” cũ từ trước D-11; đã sửa thành “+5% tốc độ trong thời gian Linh khí triều dâng”. | BRD, GDD, tab này, prompt US-01 |
| 0.7 | 09/12/2026 | D-16: bài học từ SIU Chinese. Stack React 19 + Tailwind v4 + Vitest; R-08 nâng lên Trung bình, thêm Vercel Cron giữ kết nối (US-35, NFR-12); A-05 kiểm suất Supabase; ghi chú Linh thạch khác nghĩa giữa hai app; AI không tạo tài khoản, không đăng nhập hay gõ mật khẩu hộ. | BRD, SRS, Quy chế, tab này, Backlog, PROJECT\_RULES.md, prompt US-01 |
| 0.8 | 13/12/2026 | D-17: giữ màn Lời dẫn nhập môn 7 nhịp do AI Studio sinh (FR-32, US-36). Rà bộ khung AI Studio: bỏ thư viện Gemini/Express không có trong tài liệu, sửa công thức phạt dự kiến cho đúng BR-06, thêm Vitest. US-29: schema 15 bảng + RLS, bổ sung 4 cột vào mô hình dữ liệu (lastSeenAt cho BR-14, undoOf, createdAt của Goal, itemType để chặn 2 khung cùng trang bị); nhật ký số dư, tu vi, CH chỉ thêm, không sửa/xóa. | BRD, SRS, Backlog, tab này, PROJECT\_RULES.md, CONTEXT.md |
| 0.9 | 13/12/2026 | D-18: quy trình làm việc nhiều AI. Claude giữ vai PM, BA, Reviewer; Antigravity làm Dev; ChatGPT, Gemini làm Trợ lý phụ. Mỗi US qua 4 bước Mở phiên → Làm → Review → Đóng; trạng thái mới Chờ review, Chờ Sponsor; theo dõi ở tab Tổng quan và Nhật ký phiên của Sheet Backlog. | BRD, Quy chế, tab này, Backlog, PROJECT\_RULES.md, AGENTS.md, docs/tasks/, CONTEXT.md |
| 0.10 | 13/12/2026 | D-19: tên sản phẩm Tích Tiểu Thành Tiên (đóng Q-06), slogan “Không có tiền tu cái gì tiên.” ở nhịp đầu Lời dẫn nhập môn. Linh thạch vẫn là đơn vị tiền tiết kiệm trong game. | BRD, SRS, GDD, tab này, tên bộ tài liệu, Sheet Backlog, PROJECT\_RULES.md, repo |
