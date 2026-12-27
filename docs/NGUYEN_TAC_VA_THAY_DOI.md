> Bản xuất tab "Nguyên tắc & thay đổi" từ bộ tài liệu LamDH_09-12-2026_Bo_tai_lieu_BA_Tich_Tieu_Thanh_Tien ngày 22/12/2026, bộ tài liệu phiên bản 0.15. Không sửa tay — sửa ở bản gốc rồi xuất lại.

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
| INV-03 | Ngẫu nhiên chỉ có ở linh căn, huân chương và hộp mù đồ ngoại hình (D-21; hộp mù chỉ mở bằng Điểm cống hiến, đồ trong hộp không tăng tu vi hay tốc độ tu luyện). Đột phá luôn xác định. Không mua may mắn bằng tiền hay quảng cáo. | D-04, D-05, C-03, D-21 |
| INV-04 | Kết quả ngẫu nhiên được lưu trước khi hiển thị; tải lại trang không random lại được. | FR-01, FR-17 |
| INV-05 | Tiêu đúng kế hoạch (Rút viên mãn) không bao giờ bị phạt. Phạt rút tiền không bao giờ làm rớt đại cảnh giới. Ngoại lệ duy nhất (D-30): độ kiếp thất bại ở mức nặng nhất (Đạo cơ tổn hại) có thể rớt tối đa 1 đại cảnh giới; tỉ lệ các mức thất bại phải hiện cho người chơi trước khi độ kiếp. | BR-06, BR-07 |
| INV-06 | Mọi thay đổi tu vi đều có bản ghi nhật ký; tính lại từ nhật ký phải ra cùng kết quả. | NFR-05 |
| INV-07 | Mục tiêu % tính trên thu nhập thực nhận trong kỳ, không tính trên con số khai báo trước. | D-11, BR-13 |
| INV-08 | Mỗi người chỉ đọc và ghi được dữ liệu của chính mình (RLS trên mọi bảng). | D-12, NFR-04 |
| INV-09 | Chi phí vận hành 0đ cho tới khi Sponsor duyệt khác. | C-01, D-12 |
| INV-10 | Điểm cống hiến tách hẳn khỏi linh thạch (tiền tiết kiệm) và tu vi, không đổi qua lại được. Chỉ mua đồ trang trí; không mua được tu vi, buff, hộp mù huân chương hay lượt miễn phạt (hộp mù đồ ngoại hình thì được, D-21); không bao giờ đổi được bằng tiền thật hay quảng cáo. Linh thạch không bao giờ bị tiêu trong game. | D-14, BR-17 |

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
| 0.11 | 13/12/2026 | D-20: Công ty Tích Tiểu Thành Tiên trong văn phòng ảo, 3 nhân viên Claude Code (Quản lý dự án, Dev Claude, Kiểm thử QA). Claude làm US khó, Antigravity làm US dễ, WIP = 2. | BRD, Quy chế, tab này, Sheet Backlog, PROJECT\_RULES.md, repo (CLAUDE.md, AGENTS.md, CONTEXT.md) |
| 0.12 | 13/12/2026 | D-21: hệ ngoại hình và sưu tập (ngoại trang, trang bị lấy từ SIU, khung avatar, thú cưng), Động phủ kiểu SIU có avatar, tư chất, cảnh giới; nhận đồ bằng CH, hộp mù CH, mở khóa khi đột phá. Sửa INV-03 cho phép hộp mù đồ ngoại hình. Chỉ số và chiến đấu để sau. | BRD, GDD, tab này, Sheet Backlog, PROJECT\_RULES.md |
| 0.13 | 15/12/2026 | D-30 (Sponsor chốt 15/12/2026, ý tưởng YT-03): sửa INV-05 — độ kiếp thất bại chia 3 mức: Kinh mạch chấn động 70% (mất 5% tu vi vượt ngưỡng), Lôi kiếp phản phệ 25% (mất 30%), Đạo cơ tổn hại 5% (mất 70% tổng tu vi, có thể rớt tối đa 1 đại cảnh giới). Phạt rút tiền vẫn không bao giờ rớt cảnh giới. Các quyết định D-22 đến D-29 ghi chi tiết ở PROJECT\_RULES.md mục 6c–6j. | tab này, GDD, PROJECT\_RULES.md, CONTEXT.md, docs/Y\_TUONG\_PHAT\_SINH.md, repo |
| 0.14 | 22/12/2026 | D-31 (Sponsor chốt 22/12/2026, ý tưởng YT-07): thêm Bảng xếp hạng gồm Phong Thần Bảng (cảnh giới, tu vi), Thiên Tài Bảng (tư chất) và Đạo Tâm Bảng (chuỗi ngày gửi linh thạch liên tục, không xét số tiền). Bảng chỉ hiện đạo hiệu, giới tính, cảnh giới, tư chất, số ngày gửi; người chơi tự ẩn được. Đọc chéo người dùng chỉ qua hàm SQL bang_xep_hang (security definer); không thêm bảng nên INV-08 giữ nguyên. Chi tiết ở PROJECT_RULES.md mục 6l. | tab này, GDD, SRS, PROJECT_RULES.md, CONTEXT.md, docs/Y_TUONG_PHAT_SINH.md, repo (migration 20261222120000_bang_xep_hang.sql) |
| 0.15 | 22/12/2026 | D-32 (Sponsor duyệt 22/12/2026): đưa bộ ảnh Gemini mới vào game — 17 khung avatar có ảnh riêng (thêm 11 khung: 3 cảnh giới, 4 cao cấp, 4 hiếm, giá 1.200–6.000 CH), hiệu ứng tu luyện bằng ảnh khí tràng + pháp ấn theo Phẩm Cấp, màn độ kiếp bằng ảnh (sét vàng từ Hóa Thần), 6 pháp tướng vẽ lại. Chi tiết ở PROJECT_RULES.md mục 6m. | tab này, GDD, PROJECT_RULES.md, CONTEXT.md, repo |
| 0.16 | 22/12/2026 | D-33 (Sponsor yêu cầu 22/12/2026): thêm 8 pháp tướng bán (4.000–20.000 CH, món đắt mở bán theo cảnh giới), shop Pháp Tướng hiện cả 3 pháp tướng thưởng thành tựu (không bán), sửa mô tả cho khớp ảnh; icon app vẽ lại và tên trên màn hình chính đủ "Tích Tiểu Thành Tiên". Chi tiết ở PROJECT_RULES.md mục 6n. | tab này, GDD, PROJECT_RULES.md, CONTEXT.md, repo |
| 0.17 | 22/12/2026 | D-34 (Sponsor chốt 22/12/2026): gọn giao diện — thanh dưới còn 4 tab (Cảnh giới thành màn phụ mở từ Động phủ, Thành tựu thành tab con của Hồ sơ), menu ảnh đại diện chỉ còn tài khoản, Động phủ đưa số dư lên đầu, Tàng Bảo Các lưới 2 cột + bảng chi tiết, Thành tựu dạng dòng, Hồ sơ 5 tab con, Nhiệm vụ một khối tóm tắt. Không đổi dữ liệu hay tham số. Chi tiết ở PROJECT_RULES.md mục 6o. | tab này, PROJECT_RULES.md, CONTEXT.md, repo |
| 0.18 | 23/12/2026 | D-35 (Sponsor yêu cầu 22/12/2026): menu ảnh đại diện có Nhân vật, Túi đồ, Thành tựu, Xếp hạng; Hồ sơ còn 4 tab con khớp menu, bỏ tab Ngoại hình (trùng Túi đồ), Danh hiệu vào Thành tựu, gộp thẻ Danh tính + Thiên Phú, bỏ thẻ Chỉ Số trùng; Động phủ có lại thẻ nhân vật gọn (ảnh đại diện, cảnh giới, tư chất, thanh tu vi, nút Đột phá). Chi tiết ở PROJECT_RULES.md mục 6p. | tab này, PROJECT_RULES.md, CONTEXT.md, repo |
| 0.19 | 23/12/2026 | D-36 (Sponsor yêu cầu 23/12/2026): danh hiệu tự chọn — người chơi chọn 1 danh hiệu đã khai phá để hiện ở Động phủ, Hồ sơ, menu ảnh đại diện; 5 độ hiếm theo CH thưởng của thành tựu (Phàm ≤ 100, Linh ≤ 250, Huyền ≤ 500, Địa ≤ 1.000, Thiên > 1.000), mỗi độ hiếm một kiểu riêng. Chỉ là hình thức, không buff; không cần migration. Chi tiết ở PROJECT_RULES.md mục 6q. | tab này, GDD, PROJECT_RULES.md, CONTEXT.md, repo |
| 0.20 | 23/12/2026 | D-37 (Sponsor báo 23/12/2026): sửa lỗi thiếu pháp tướng thưởng của thành tựu đã nhận trước D-27 — app tự cấp bù khi tải dữ liệu (không thêm CH, đan, huân chương); menu ảnh đại diện có "Cài app vào điện thoại". Chi tiết ở PROJECT_RULES.md mục 6r. | tab này, PROJECT_RULES.md, CONTEXT.md, repo |
| 0.21 | 23/12/2026 | D-38 (Sponsor báo 23/12/2026): sửa pháp tướng bị cắt ở Động phủ khi cảnh giới cao — khung 340px, pháp tướng cao tối đa 246px, vẫn tăng dần theo cảnh giới và kỳ. Chi tiết ở PROJECT_RULES.md mục 6s. | tab này, PROJECT_RULES.md, CONTEXT.md, repo |
| 0.22 | 23/12/2026 | D-39 (Sponsor yêu cầu 23/12/2026): tiểu cảnh giới 4 bậc tới Đỉnh Phong mới đột phá; tới Đỉnh Phong cảm ngộ Viên Mãn theo tư chất, người chơi tự chọn tu tới Viên Mãn (tỉ lệ +10%, chỉ số +5% vĩnh viễn) hoặc đột phá ngay; tỉ lệ độ kiếp nhân hệ số tư chất (Thần khó hơn Hoàng 98%, tối thiểu 0,5%), bù lại tư chất cao tiến cấp chỉ số mạnh hơn; lôi kiếp 35–50 giây nhiều đạo sét từ nhiều phía; bảng Chỉ Số như SIU ở Hồ sơ. Sửa INV-03 (thêm cảm ngộ Viên Mãn). Không cần migration. Chi tiết ở PROJECT_RULES.md mục 6t. | tab này, GDD, PROJECT_RULES.md, CONTEXT.md, repo |
| 0.23 | 23/12/2026 | D-40 (Sponsor yêu cầu 23/12/2026): nâng ngưỡng tu vi để cày lâu hơn (Nguyên Anh ~3 tháng, Hóa Thần ~1 năm với số dư ~50 triệu), không khóa tuổi đạo; từ Nguyên Anh khóa chặt tư chất; Nguyên Thần 5 bậc (Thường, Hiếm, Sử Thi, Thần Thoại, Độc Nhất) — quay miễn phí 1 lần khi lên Nguyên Anh, còn lại mua bằng CH hoặc thành tựu; chỉ số ngẫu nhiên theo bậc, kỹ năng có tác dụng nhỏ lúc độ kiếp. Sửa INV-03, INV-10. Không cần migration. Chi tiết ở PROJECT_RULES.md mục 6u. | tab này, GDD, PROJECT_RULES.md, CONTEXT.md, repo |
| 0.24 | 23/12/2026 | D-41 (Sponsor yêu cầu 23/12/2026): tư chất cao cày nhanh hơn nhiều — hệ số tốc độ tu luyện Hoàng ×1 · Huyền ×1,4 · Địa ×2 · Thiên ×2,8 · Thần ×3,6, Phẩm Chất Hạ ×0,95 · Trung ×1 · Thượng ×1,1 · Cực ×1,2 (tối đa 4,32, trước là 1,87). Lộ trình D-40 là mốc cho Hoàng; Thần lên Nguyên Anh ~25 ngày, Hóa Thần ~3,5 tháng nếu độ kiếp không bại. Chi tiết ở PROJECT_RULES.md mục 6v. | tab này, GDD, PROJECT_RULES.md, CONTEXT.md, repo |
| 0.25 | 25/12/2026 | D-42 (Sponsor chốt 24/12/2026, YT-11): Tích Tiểu mỗi ngày — tùy chọn bật/tắt, tự nhập tối thiểu 5.000đ/ngày, cộng vào số dư; thưởng theo chuỗi ngày: +1% tốc độ tu luyện mỗi 7 ngày (tối đa +10%, chung trần 30%), +10 CH nhiệm vụ, 4 thành tựu + huân chương ở mốc 7/30/100/365 ngày; Bùa Giữ Chuỗi kiểu Duolingo (tối đa 2, tặng 2 lần đầu, 300 CH/bùa). Không tính vào Đạo Tâm Bảng và Thiên kiếp. Sửa INV-10. Migration chỉ thay hàm bang_xep_hang. Chi tiết ở PROJECT_RULES.md mục 6w. | tab này, GDD, PROJECT_RULES.md, CONTEXT.md, repo |
| 0.26 | 25/12/2026 | D-43 (Sponsor yêu cầu 25/12/2026): làm lại phần bắt đầu — màn lời dẫn hiện chữ từng dòng trước (D-43b), rồi logo công ty SIU, châm ngôn tiết kiệm/tu tiên đổi mỗi 7 giây, 3 cam kết; Đăng nhập/Đăng ký chung một màn 2 tab (nhớ email cuối, hiện/ẩn mật khẩu, nhập lại mật khẩu khi đăng ký), màn Kiểm tra hộp thư có gửi lại email, Quên mật khẩu và Đặt mật khẩu mới. Chi tiết ở PROJECT_RULES.md mục 6x. | tab này, GDD, PROJECT_RULES.md, CONTEXT.md, repo |
| 0.27 | 27/12/2026 | D-44 (sửa lỗi đã biết ở mục 6k): mỗi đại cảnh giới chỉ cho huân chương đột phá một lần; rớt cảnh giới (D-30) rồi đột phá lại thì không nhận thêm huân chương. Không đổi tham số, không cần migration. | tab này, PROJECT_RULES.md, CONTEXT.md, repo |
| 0.28 | 27/12/2026 | D-45 (Sponsor chốt 27/12/2026, YT-12): Pháp Tướng gộp vào Nguyên Thần (14 món thành Nguyên Thần có bậc, chỉ số, kỹ năng; bán Thường 6.000 / Hiếm 15.000 / Sử Thi 30.000 / Thần Thoại 60.000 CH từ Nguyên Anh; 3 món thành tựu); thêm Pháp bảo 5 bậc có chỉ số, Bảo Hạp Pháp Bảo 1.500 CH (60/28/9/2,7/0,3%), 2 pháp bảo thành tựu Tích Tiểu; Nguyên Thần đứng sau nhân vật, Pháp bảo bên trái ở Động phủ; Hồ sơ: Nguyên Thần → Pháp bảo → Linh Thú. Sửa INV-03, INV-10. Chi tiết ở PROJECT_RULES.md mục 6y. | tab này, GDD, PROJECT_RULES.md, CONTEXT.md, repo |
| 0.29 | 27/12/2026 | D-46 (Sponsor yêu cầu 27/12/2026): hiệu ứng 5 tầng theo bậc cho Nguyên Thần và Pháp bảo (viền, vệt sáng, viền xoay, tia sáng, hạt linh quang, bùng sáng khi mở hộp); tách lại 12 ảnh Linh Thú bị mất hình; rà UI/UX theo checklist ui-ux-pro-max, impeccable, unslop (bỏ emoji làm icon, bỏ nhấp nháy, bỏ nhãn in hoa giãn chữ, phản hồi chạm). Chi tiết PROJECT_RULES.md mục 6z. | tab này, PROJECT_RULES.md, CONTEXT.md, repo |
| 0.30 | 27/12/2026 | D-47 (Sponsor chốt 27/12/2026, YT-13): tab Nhiệm vụ thành Công pháp — tu luyện thói quen theo Atomic Habits, Tích Tiểu là một Công pháp; nhập môn tặng 3 cuốn quay ngẫu nhiên (tối đa Huyền); tàn thư 100 CH (luôn Hoàng, tự đặt tên); hộp Tàng Kinh Các 3.000 CH; luyện bản 2 phút / đầy đủ, thưởng CH + tu vi nhân hệ số cuốn, trần 130 tu vi/ngày; chặng Nhập Môn → Viên Mãn (66 ngày + tự chấm); ngộ đạo khi Viên Mãn (2% × tư chất); chuyển tu giữ chuỗi; thống kê, Hỏa hầu, lịch nhiệt, tự soi tuần, xuất lịch nhắc .ics. Sửa INV-02, INV-03, INV-10. Chi tiết PROJECT_RULES.md mục 6aa. | tab này, tab Lộ trình Thói quen, PROJECT_RULES.md, CONTEXT.md, repo |
| 0.31 | 27/12/2026 | D-48 (Sponsor yêu cầu 27/12/2026): mở tự do tới 5 Công pháp; Nhiệm vụ thành tab riêng còn 3 nhiệm vụ không trùng Công pháp (5 tab); thư viện 20 thói quen theo độ khó (cuốn cao mở nhiều thói quen khó); mỗi cuốn có nguyên tố (8 hệ), linh căn hợp thưởng ×1,15, trần tu vi Công pháp 150/ngày; 41 ảnh công pháp (màu theo nguyên tố, kiểu theo cấp); tên công pháp đổi màu theo cấp; mô tả mỗi cuốn; sửa Nguyên Thần Hồ sơ lộ khung chữ nhật. Chi tiết PROJECT_RULES.md mục 6ab. | tab này, GDD, PROJECT_RULES.md, CONTEXT.md, repo |
| 0.32 | 27/12/2026 | D-49 (Sponsor chốt 27/12/2026): bộ 50 công pháp hệ thống = 10 dòng thói quen × 5 cấp, có sẵn tên, nguyên tố, thói quen và mức luyện (cấp cao khó hơn, phẩm cao mức cao); lĩnh ngộ chỉ chỉnh mốc, ngày, giờ; chỉ tàn thư tự đặt tên và thói quen; ngộ đạo lên cuốn cùng dòng cấp trên, luyện lại 66 ngày, không tự đặt tên; chuyển tu chỉ trong cùng dòng; reset Công pháp tài khoản Sponsor. Chi tiết PROJECT_RULES.md mục 6ac. | tab này, GDD, PROJECT_RULES.md, CONTEXT.md, repo |
| 0.33 | 27/12/2026 | Bổ sung D-49 (Sponsor yêu cầu 27/12/2026): shop Công pháp mua nhiều một lượt (tàn thư Mua 5, hộp Tàng Kinh Mở 10, tối đa 10); hiệu ứng Pháp bảo vẽ lại bằng Gemini — 5 ảnh hào quang theo bậc thay hiệu ứng CSS. Chi tiết PROJECT_RULES.md mục 6ac. | tab này, PROJECT_RULES.md, CONTEXT.md, repo |
| 0.34 | 27/12/2026 | D-50 (Sponsor yêu cầu 27/12/2026): Pháp bảo trong Túi đồ thành ô icon như các món khác (bấm xem chi tiết, bấm đúp đeo / gỡ); mọi món trong túi bỏ đi được qua bước xác nhận, không hoàn CH; nhấn giữ một món để chọn nhiều rồi bỏ / phân rã hàng loạt; bỏ nhanh theo bậc; không bỏ món đang dùng, trang bị khóa, Pháp bảo thành tựu; màn Công pháp chia 3 mục Hôm nay / Tàng Kinh / Thống kê. Chi tiết PROJECT_RULES.md mục 6ac, 6ad. | PROJECT_RULES.md, CONTEXT.md, repo |
| 0.35 | 27/12/2026 | D-51 (Sponsor yêu cầu 27/12/2026): Công pháp có "Lãng quên" — chọn nhiều (nhấn giữ hoặc nút), chọn theo cấp, một hộp xác nhận, chỉ cuốn chưa luyện, không hoàn CH; dấu cp-nhap-mon chống nhận lại nhập môn. Chi tiết PROJECT_RULES.md mục 6ae. | PROJECT_RULES.md, CONTEXT.md, repo |
| 0.36 | 27/12/2026 | D-52 (Sponsor yêu cầu 27/12/2026): bỏ hẳn vật phẩm lưu niệm — 3 món khỏi Tàng Bảo Các, bỏ mục Vật Lưu Niệm ở shop và Túi đồ, món cũ ẩn; loại souvenir trong CSDL giữ cho các dòng ẩn. Chi tiết PROJECT_RULES.md mục 6af. | GDD, PROJECT_RULES.md, CONTEXT.md, repo |
| 0.37 | 27/12/2026 | D-53 (Sponsor yêu cầu 27/12/2026): Ngoại Trang, Khung Ảnh, Nền Động Phủ gộp vào thẻ "Ngoại Hình" có thẻ con ở Tàng Bảo Các và Túi đồ. Chi tiết PROJECT_RULES.md mục 6ag. | PROJECT_RULES.md, CONTEXT.md, repo |
| 0.38 | 27/12/2026 | D-54 (Sponsor yêu cầu 27/12/2026): soát Hồ sơ — bỏ chữ trùng / thừa, ẩn nút khôi phục và xóa dữ liệu với tài khoản thật (chưa làm US-21/22), Chỉ Số thu gọn phần nguồn; Tàng Bảo Các 3 món một hàng. Chi tiết PROJECT_RULES.md mục 6ah. | PROJECT_RULES.md, CONTEXT.md, repo |
| 0.39 | 27/12/2026 | D-55 (Sponsor yêu cầu 27/12/2026): thêm 4 nền Động phủ và 2 bộ ngoại trang (cả nam và nữ) vẽ bằng Gemini; menu dưới cùng dùng ảnh vẽ tay thay icon nét. Chi tiết PROJECT_RULES.md mục 6ai. | PROJECT_RULES.md, CONTEXT.md, docs/art/BO_CAU_LENH_VE.md, repo |
| 0.40 | 27/12/2026 | D-56 (Sponsor yêu cầu 27/12/2026): thêm 3 bộ ngoại trang ngầu cả nam và nữ, mỗi bộ dáng đứng riêng (Thanh Long Kiếm Đế, Lôi Đình Chiến Thần, Huyết Sát Ma Tôn); khí bay lượn quanh nhân vật cho các bộ cao cấp. Chi tiết PROJECT_RULES.md mục 6aj. | PROJECT_RULES.md, CONTEXT.md, docs/art/BO_CAU_LENH_VE.md, repo |
| 0.41 | 28/12/2026 | D-56b (Sponsor yêu cầu 28/12/2026): hiệu ứng ngoại trang nhẹ lại và theo phẩm cấp bộ đồ (Phàm không có, Linh → Thiên nhiều dần), mỗi bộ một kiểu (quầng sáng, hạt, dải khí, khí xoắn; Phật Tử là Phật quang), không che hiệu ứng tư chất và Nguyên Thần. Chi tiết PROJECT_RULES.md mục 6aj. | PROJECT_RULES.md, CONTEXT.md, repo |
| 0.42 | 28/12/2026 | D-56c (Sponsor yêu cầu 28/12/2026): hiệu ứng ngoại trang theo binh khí — kiếm ý (kiếm khí bay vòng quanh), thương ý (thương khí phóng lên), lông hạc, Phật quang; ảnh mới vẽ bằng Gemini. Chi tiết PROJECT_RULES.md mục 6aj. | PROJECT_RULES.md, CONTEXT.md, docs/art/BO_CAU_LENH_VE.md, repo |
| 0.43 | 28/12/2026 | D-56d (Sponsor yêu cầu 28/12/2026): kiếm ý lơ lửng bay loạn nhẹ thay cho quay vòng; thương ý hiện to nhỏ rồi tan thay cho phun lên; thêm hỏa diễm (Xích Diễm) và băng tinh (Băng Ngọc) vẽ bằng Gemini. Chi tiết PROJECT_RULES.md mục 6aj. | PROJECT_RULES.md, CONTEXT.md, docs/art/BO_CAU_LENH_VE.md, repo |
| 0.44 | 28/12/2026 | D-56e (Sponsor yêu cầu 28/12/2026): làm lại hiệu ứng kiếm, thương, lửa, băng thành hào quang sau lưng — kiếm trận, thương ý tỏa tia, vòng lửa phượng hoàng, vòng băng tinh (ảnh Gemini); lớp hiệu ứng nằm dưới Nguyên Thần và tư chất. Chi tiết PROJECT_RULES.md mục 6aj. | PROJECT_RULES.md, CONTEXT.md, docs/art/BO_CAU_LENH_VE.md, repo |
| 0.45 | 28/12/2026 | D-57 (Sponsor yêu cầu 28/12/2026): ngoại trang có hiệu ứng (tiên y) giá ×100; Bảo Hạp Pháp Bảo có cơ duyên 0,2%/hộp cho thêm 1 bộ chưa có; 2 bộ là thưởng thành tựu khó (Nhất Niên Tu Hành, Tích Tiểu Nhất Niên); vẽ lại dáng các bộ trùng nhau. Chi tiết PROJECT_RULES.md mục 6ak. | PROJECT_RULES.md, CONTEXT.md, repo |
| 0.46 | 28/12/2026 | D-57b (Sponsor chốt 28/12/2026): tiên y mỗi bộ một nguồn — Lôi Đình, Huyết Sát chỉ quay ra từ Bảo Hạp (cơ duyên giảm còn 0,01%/hộp); Thanh Long, Long Hoàng chỉ thưởng thành tựu; 4 bộ này không bán; 5 bộ còn lại bán ×100. Chi tiết PROJECT_RULES.md mục 6ak. | PROJECT_RULES.md, CONTEXT.md, repo |
| 0.47 | 28/12/2026 | D-57c: vẽ lại dáng Băng Ngọc nữ, Huyết Sát nữ (bỏ quạt), Lôi Đình nữ (kích sấm vàng, dáng thiền mới); Lôi Đình nữ đổi sang thương ý như bản nam. Hết việc treo của D-57. Chi tiết PROJECT_RULES.md mục 6ak. | PROJECT_RULES.md, CONTEXT.md, repo |
