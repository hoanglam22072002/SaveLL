> Bản xuất từ tab "BRD" của bộ tài liệu gốc LamDH_09-12-2026_Bo_tai_lieu_BA_Tich_Tieu_Thanh_Tien (https://claude.ai/artifact/ByKK8w8GqFuCoeEjfQZAEP#d41aec1f-2e03), ngày 13/12/2026, phiên bản 0.10.
> Không sửa tay file này: sửa ở bản gốc rồi Claude xuất lại khi đóng phiên (NT-06). Khi lệch nhau, bản gốc thắng.

# BRD — App Tích Tiểu Thành Tiên (tu tiên tiết kiệm)

Dec 9, 2026 · @KRinn

## Thông tin tài liệu & tóm tắt điều hành

Đề xuất làm một web app ưu tiên mobile tên **Tích Tiểu Thành Tiên**: người dùng tu tiên bằng chính số tiền tiết kiệm thật mà họ giữ được theo thời gian. MVP chỉ dùng cá nhân, chi phí 0đ, cần chạy được trước kỳ lương tới. Slogan: “Không có tiền tu cái gì tiên.”

| Mục | Nội dung |
| --- | --- |
| Phiên bản | 0.5 (bản nháp chờ Sponsor phê duyệt; lịch sử ở tab Nguyên tắc & thay đổi) |
| Sponsor | Anh Lâm (Giám đốc sản phẩm, đồng thời là người dùng đầu tiên) |
| Người lập | BA dự án |
| Phương pháp | BABOK v3: Khai thác yêu cầu → Phân tích chiến lược → Đặc tả & thiết kế → Quản lý vòng đời yêu cầu |
| Bộ tài liệu | Tab BRD (tài liệu này) · Tab GDD (kinh tế game) · Tab SRS + use case · Tab Quy chế dự án (PM) · Tab Nguyên tắc & thay đổi · Bảng tính Backlog |

**Ba điểm Sponsor cần nắm:**

1. App không giữ tiền. Tiền nằm trong một tài khoản tiết kiệm riêng của người dùng. App chỉ hỏi **một con số**: số dư hiện tại của tài khoản đó.
2. Tu vi tăng theo **số dư được giữ qua thời gian**. Mỗi cảnh giới lớn còn có **cổng thời gian tối thiểu**. Vì vậy khai khống không giúp lên cấp nhanh hơn, chỉ làm số liệu của chính người dùng sai đi.
3. Yếu tố ngẫu nhiên chỉ xuất hiện ở 2 chỗ: **linh căn** khi lập tài khoản và **huân chương hộp mù** khi đột phá. Không có chỗ nào mua được may mắn bằng tiền.

## Bối cảnh và vấn đề gốc

Vấn đề gốc không phải là thiếu một game tu tiên. Vấn đề là **người đi làm hưởng lương thiếu động lực để giữ lại một phần lương ngay khi nhận**. Thông thường người ta tiêu trước, còn thừa mới để dành, và cuối tháng thường không còn gì.

| Khái niệm BACCM | Áp dụng cho dự án |
| --- | --- |
| Need (nhu cầu) | Lương về là tiêu hết. Không có phần thưởng tức thì nào cho việc để dành, trong khi tiêu tiền thì mang lại cảm giác vui ngay. |
| Change (thay đổi) | Đổi thói quen từ “tiêu trước, để dành sau” sang “để dành trước khi tiêu”, và giữ thói quen đó hằng tháng. |
| Solution (giải pháp) | Web app ưu tiên mobile: thế giới tu tiên treo máy, trong đó số dư tiết kiệm được giữ chính là nguồn tu vi. |
| Stakeholder | Sponsor/người dùng đầu tiên, người phát triển, người dùng mở rộng ở giai đoạn sau. |
| Value (giá trị) | Đo bằng số tiền thật giữ được và độ đều đặn. Tu vi và huân chương chỉ là phương tiện. |
| Context (bối cảnh) | Việt Nam, lương trả theo tháng, dùng chủ yếu trên điện thoại, làm một mình ngoài giờ, ngân sách 0đ. |

**Nguyên tắc thiết kế rút ra:** phần thưởng trong game phải gắn với *hành vi giữ tiền*, không gắn với *hành vi mở app*. App mở hằng ngày là phương tiện, số dư tăng đều mới là đích.

## Mục tiêu kinh doanh và KPI

Sau 3 tháng dùng app, dự án được coi là thành công khi đạt cả 3 mục tiêu do Sponsor chốt. Chỉ số trong game chỉ dùng làm chỉ báo sớm.

| Mã | Mục tiêu | KPI đo lường | Ngưỡng đạt (3 tháng) | Nguồn dữ liệu |
| --- | --- | --- | --- | --- |
| BO-01 | Tháng nào cũng để dành | Số tháng có số dư cuối tháng cao hơn đầu tháng | 3/3 tháng | Lịch sử cập nhật số dư |
| BO-02 | Đạt tỷ lệ % thu nhập | Tiền gửi ròng trong kỳ ÷ tổng thu nhập ghi nhận trong kỳ | ≥ mức người dùng tự đặt (mặc định đề xuất 20%) ở ít nhất 2/3 tháng | Số dư + các khoản thu đã ghi nhận |
| BO-03 | Đủ một quỹ mục tiêu | Số dư ÷ giá trị quỹ mục tiêu | Đạt 100% đúng hạn người dùng đặt | Thiết lập mục tiêu |
| LI-01 | Chỉ báo sớm: thói quen | Số ngày mở app trong tuần | ≥ 5/7 ngày | Nhật ký điểm danh |
| LI-02 | Chỉ báo sớm: kỷ luật | Số lần rút không có lý do khẩn cấp | 0 lần mỗi tháng | Nhật ký rút |
| LI-03 | Chỉ báo sớm: trung thực | Số tháng có đối soát Thiên kiếp | ≥ 2/3 tháng | Nhật ký đối soát |

Lưu ý: mức 20% là đề xuất của BA dựa trên quy tắc phổ biến 50/30/20, Sponsor có thể đổi. Khi tạo tài khoản, người dùng chỉ đặt ngày lương. Số tiền thực nhận được hỏi vào đúng ngày nhận, và có thể thêm nhiều nguồn thu (D-11).

## Hiện trạng và trạng thái tương lai

Khoảng cách lớn nhất nằm ở **khoảnh khắc lương về**: hiện không có gì buộc người dùng chuyển tiền đi trước khi tiêu.

| Khía cạnh | Hiện trạng | Tương lai | Khoảng cách cần lấp |
| --- | --- | --- | --- |
| Khi lương về | Tiền nằm chung một tài khoản, tiêu dần | Chuyển ngay X% sang tài khoản tiết kiệm riêng (“Túi Càn Khôn”) | Lời nhắc đúng ngày lương + phần thưởng khi cập nhật số dư |
| Phần thưởng | Tiêu tiền vui ngay, tiết kiệm không có cảm giác gì | Tiền được giữ sinh tu vi mỗi giờ, đột phá mở hộp mù | Vòng lặp treo máy + cảnh giới + huân chương |
| Rút tiền tiết kiệm | Rút tùy ý, không ai biết | Phải ghi lý do; quá lượt miễn phạt thì bị trừ tu vi | Luồng rút có ma sát và hậu quả rõ ràng |
| Biết tiền đi đâu | Không ghi chép | Ghi nhanh chi tiêu ngày, nhiệm vụ “nhịn” | Form ghi ≤3 chạm, nhiệm vụ hằng ngày |
| Theo dõi mục tiêu | Không có mục tiêu cụ thể | % lương tháng và quỹ mục tiêu hiển thị mỗi ngày | Màn hình tiến độ |

## Phạm vi và lộ trình

MVP chỉ phục vụ một người dùng (Sponsor), chạy trên trình duyệt điện thoại, đăng nhập và lưu dữ liệu trên Supabase gói Free, chạy trên Vercel gói Hobby. Những gì tốn tiền hoặc cần mở cho người khác đều để sang giai đoạn sau.

**Trong phạm vi MVP (giai đoạn 1):**

- Tạo nhân vật, trắc linh căn ngẫu nhiên (hộp mù lần đầu).
- Thiết lập tài chính: ngày lương, % mục tiêu, quỹ mục tiêu, số dư ban đầu (không nhập số lương). Ghi nhận thu nhập: đến ngày nhận, app hỏi số tiền thực nhận. Có thể thêm nhiều nguồn thu và sửa ngày nhận bất kỳ lúc nào.
- Cập nhật số dư (một con số). Số dư tăng thì nạp linh thạch; số dư giảm thì vào luồng rút có lý do và phạt.
- Tu luyện treo máy: tu vi sinh theo giờ, thu khi mở app (kho tích tối đa 72 giờ).
- Việc hằng ngày: bảng 5 nhiệm vụ ngày (điểm danh, nhịn Tâm ma, tiểu mục tiêu tiết kiệm, rèn thân, tự vấn) thưởng Điểm cống hiến; ghi nhanh chi tiêu; xem tiến độ mục tiêu. Tàng Bảo Các đổi Điểm cống hiến lấy khung và vật lưu niệm (Should).
- Cảnh giới và đột phá; huân chương hộp mù khi đột phá đại cảnh giới.
- Miễn phạt khi rút: dùng màn hình “Tịnh tâm 30 giây” thay cho quảng cáo thật, có giới hạn lượt.
- Sao lưu / khôi phục dữ liệu bằng file JSON.

**Ngoài phạm vi MVP:**

- Kết nối ngân hàng, đọc tự động số dư hay sao kê.
- Đọc ảnh số dư bằng OCR (MVP chỉ lưu ảnh trên máy làm bằng chứng tự cam kết).
- Mở đăng ký cho người khác, bảng xếp hạng, bạn bè.
- Quảng cáo thật, thanh toán, bán vật phẩm bằng tiền thật. Hệ trang bị (cần quyết định D- riêng).
- Thông báo đẩy khi app đang đóng.

**Lộ trình đề xuất:**

1. **Giai đoạn 1 – MVP cá nhân** (2–3 tuần, xong trước kỳ lương tới). Cổng chuyển sang giai đoạn 2: Sponsor dùng hết 1 kỳ lương và đạt BO-01 của tháng đó.
2. **Giai đoạn 2 – Ổn định** (tháng thứ 2–3): cân bằng lại công thức từ dữ liệu thật, thêm thông báo (PWA), tẩy tủy, bộ sưu tập huân chương. Cổng chuyển: đạt cả 3 mục tiêu BO sau 3 tháng.
3. **Giai đoạn 3 – Mở rộng nhóm nhỏ**: mở đăng ký cho nhóm nhỏ, quảng cáo thưởng thật cho lượt miễn phạt (chuyển hosting sang Cloudflare Pages cùng lúc, C-04), bảng xếp hạng theo % lương (không xếp theo số tiền tuyệt đối).

## Stakeholder

| Stakeholder | Vai trò | Quan tâm chính | Mức tham gia |
| --- | --- | --- | --- |
| Sponsor (anh Lâm) | Ra quyết định, phê duyệt, người dùng đầu tiên | Giữ được tiền mà vẫn thấy vui | Duyệt từng tài liệu, dùng thử mỗi bản build |
| Người phát triển (có thể là chính Sponsor + AI) | Xây dựng app | Phạm vi gọn, công thức rõ | Nhận SRS và backlog |
| BA | Làm rõ yêu cầu, giữ tính truy vết | Yêu cầu đúng nhu cầu gốc | Duy trì bộ tài liệu |
| Người dùng mở rộng (giai đoạn 3) | Bạn bè, đồng nghiệp đi làm hưởng lương | Riêng tư tài chính, công bằng giữa người lương cao và lương thấp | Chưa tham gia ở MVP |

## Nhật ký quyết định

Các quyết định dưới đây được Sponsor chốt trong buổi khai thác yêu cầu ngày 09/12/2026 (phỏng vấn 3 vòng, 12 câu).

| Mã | Quyết định | Ghi chú của BA |
| --- | --- | --- |
| D-01 | Người dùng: trước mắt chỉ Sponsor, mở rộng dần về sau | Thiết kế dữ liệu sẵn cho nhiều người, nhưng MVP không làm tài khoản |
| D-02 | Xác thực tiền: theo đề xuất của BA. Một con số số dư của tài khoản tiết kiệm riêng; tu vi tính theo số dư giữ qua thời gian; đối soát ảnh cuối tháng là tùy chọn | Sponsor yêu cầu không tốn chi phí, khó khai khống, không nhiều bước |
| D-03 | Rút tiền: bắt buộc ghi lý do; có thể xem quảng cáo để miễn phạt, giới hạn số lượt; hết lượt hoặc không xem thì tẩu hỏa nhập ma (trừ tu vi) | BA đề xuất 2 lượt miễn phạt mỗi quý; MVP dùng “Tịnh tâm 30 giây” thay quảng cáo |
| D-04 | Linh căn ngẫu nhiên ngay khi lập tài khoản; linh căn càng cao, tu luyện càng nhanh | Đây là hộp mù đầu tiên |
| D-05 | Hộp mù là huân chương nhận được khi đột phá cảnh giới | Không bán, không đổi bằng quảng cáo |
| D-06 | Linh căn kém được tẩy tủy nếu tiết kiệm đều đặn | Giảm rủi ro người dùng nản và bỏ app |
| D-07 | Mở app hằng ngày vài phút: điểm danh thu linh khí, nhiệm vụ nhịn, ghi chi tiêu, xem tiến độ mục tiêu | Cả 4 việc đều nằm trong MVP |
| D-08 | Thành công sau 3 tháng = tháng nào cũng để dành + đạt % lương + đủ quỹ mục tiêu | Chuyển thành BO-01, BO-02, BO-03 |
| D-09 | MVP phải chạy được trên điện thoại trước kỳ lương tới | Phạm vi MVP chỉ gồm các story mức Must |
| D-10 | Hệ tư chất sẽ lấy theo SIU; Sponsor chuyển cuộc trao đổi này vào dự án SIU để đối chiếu | GDD hiện dùng bảng linh căn tạm, cần khớp lại với SIU |
| D-11 | Yêu cầu thay đổi (09/12/2026, 15:00): khi tạo tài khoản chỉ đặt ngày lương. Đến ngày lương, app nhắc nhập số tiền thực nhận để tính số tiền nên để dành. Sau đó người dùng có thể thêm nguồn thu khác hoặc sửa ngày lương, vì nhiều người có thu nhập vào nhiều ngày trong tháng. | Mục tiêu % giờ tính trên tổng thu nhập thực nhận trong kỳ, không còn tính trên lương khai báo cố định. Cập nhật BO-02, A-02, R-01, GDD, SRS (UC-13, FR-24, FR-25, BR-15) và backlog (US-27, US-28). Thêm khoảng 6 SP; nhắc nhập thu nhập là Must, đa nguồn thu là Should. |
| D-12 | Nền tảng 0đ cho lần thử đầu: Supabase gói Free (đăng nhập + dữ liệu) ngay từ MVP, triển khai trên Vercel gói Hobby. Khi có thu thương mại thì chuyển sang Cloudflare Pages. | Thay cho hướng chỉ lưu trên máy. Giải quyết R-04 nhưng sinh ra R-08, R-09. US-24 lên Must, thêm US-29 (RLS) và US-30. Must tăng từ 42 lên 49 SP. |
| D-13 | Dự án tuân theo bộ nguyên tắc nhất quán NT-01..10 và bất biến INV-01..10 (INV-10 thêm theo D-14); làm việc logic, không được phá logic. | Chi tiết ở tab Nguyên tắc & thay đổi. |
| D-14 | Yêu cầu thay đổi (09/12/2026, 15:36): thêm bảng 5 nhiệm vụ ngày (điểm danh, nhịn Tâm ma, tiểu mục tiêu tiết kiệm, rèn thân, tự vấn) thưởng Điểm cống hiến, đổi ở Tàng Bảo Các lấy khung và vật lưu niệm; hệ trang bị để sau. Sponsor chọn: tiền tệ riêng (không dùng linh thạch), nhiệm vụ Must, cửa hàng Should, nhiệm vụ nhanh và không gây khó chịu. | Linh thạch vẫn = tiền tiết kiệm, không bao giờ bị tiêu trong game. Thêm INV-10. +4 SP Must (US-31, US-32), +6 SP Should (US-33, US-34). Must lên 53 SP. |
| D-15 | Sponsor chốt tạm bộ tài liệu bản 0.5 (09/12/2026, 15:48) để bắt đầu dựng app; thay đổi sau đi qua quy trình CR. Ô ký duyệt G0 (tab Quy chế) và ô phê duyệt BRD do Sponsor tự điền. | Điều kiện: Q-01 (hạn MVP) và Q-02 (tư chất SIU) còn mở, tạm dùng bảng linh căn hiện có. Phiên code đầu tiên chỉ làm US-01 (khung app + giao diện mẫu), đúng nguyên tắc WIP = 1. |
| D-16 | Sponsor duyệt (09/12/2026, 15:56) các điều rút ra từ tài liệu tổng hợp SIU Chinese: (1) kiểm suất Supabase, tạm dừng hanzi-path nếu cần; (2) nâng R-08 lên Trung bình, thêm Vercel Cron giữ kết nối; (3) đồng bộ stack với SIU Chinese: React 19, Tailwind v4, Vitest; (4) ghi chú “Linh thạch” khác nghĩa giữa hai app; (5) AI không tạo tài khoản, không đăng nhập và không gõ mật khẩu hộ Sponsor. | Thêm US-35 (Must, 1 SP, S1) và NFR-12; cập nhật A-03, A-05, R-08, Quy chế mục 9 và 12, PROJECT\_RULES.md, prompt US-01. Q-02 (tư chất SIU) vẫn mở vì tài liệu tổng hợp không có đặc tả tư chất. |
| D-17 | Sponsor duyệt (13/12/2026) giữ màn “Lời dẫn nhập môn” mà Google AI Studio tự thêm vào bộ khung. Đây là luồng 7 nhịp dẫn người dùng mới vào app: 2 nhịp mở đầu không nhập liệu (nói rõ tiền thật vẫn nằm trong tài khoản), rồi Khai danh, Trắc linh căn, Chọn nhịp giữ mình (ngày lương, % mục tiêu), Bến đỗ đầu tiên (quỹ mục tiêu, số dư đầu), Bước vào Động phủ. Luồng này gói UC-01 và UC-02, không đổi quy tắc nào của hai UC đó: linh căn lưu trước hiệu ứng (INV-04), không hỏi số lương (D-11). | Thêm FR-32 (Should) vào SRS và US-36 (Should, 1 SP, S2) vào Backlog. Phần lưu dữ liệu thật của luồng này làm cùng US-03 và US-04. |
| D-18 | Sponsor yêu cầu (13/12/2026) một quy trình làm việc nhiều AI, 0đ, dễ theo dõi. Quy trình chốt: Claude làm PM, BA và Reviewer, là người duy nhất ghi tài liệu, Backlog, CONTEXT.md. Google Antigravity (gói miễn phí) làm Dev, dự phòng là GitHub Copilot Free. ChatGPT và Gemini bản miễn phí làm Trợ lý phụ, chỉ nhận nội dung được dán vào. Sponsor là người duy nhất commit, merge. Mỗi US đi 4 bước: Mở phiên, Làm, Review, Đóng. | Thêm Quy chế mục 14 và sửa mục 2, 6, 7. Backlog có thêm sheet Tổng quan và Nhật ký phiên, 4 cột theo dõi, 2 trạng thái mới (Chờ review, Chờ Sponsor). Repo có AGENTS.md, docs/tasks/ (mẫu thẻ việc, thẻ US-24). PROJECT\_RULES.md mục 6 được viết lại. |
| D-19 | Sponsor chốt (13/12/2026) tên sản phẩm Tích Tiểu Thành Tiên (chơi chữ từ “tích tiểu thành đại”), đóng Q-06. Slogan: “Không có tiền tu cái gì tiên.”, đặt ở nhịp đầu của Lời dẫn nhập môn, làm câu chốt trước nhịp “Mỗi đồng giữ lại là một viên Linh Thạch”. “Linh thạch” vẫn là đơn vị tiền tiết kiệm trong game. Tên ngắn trên màn hình điện thoại: “Thành Tiên”; tên kỹ thuật: tich-tieu-thanh-tien (không dùng “tieu-tien”, vì viết không dấu dễ đọc thành “tiểu tiện”). | Đổi tiêu đề BRD, SRS, GDD; đổi tên bộ tài liệu và Sheet Backlog; repo: tên trong index.html, manifest PWA, package.json, AGENTS.md, PROJECT\_RULES.md, CONTEXT.md, supabase/README.md. Repo GitHub SaveLL và thư mục D:\\TICH-LINH-THACH giữ nguyên. |

## Giả định, ràng buộc và rủi ro

Rủi ro lớn nhất là **tiến độ**: 2–3 tuần làm ngoài giờ chỉ đủ cho phần Must. Chỉ cần thêm một tính năng Should là có thể trễ kỳ lương.

**Giả định (cần Sponsor xác nhận):**

- A-01: Người dùng mở được một tài khoản hoặc ví tiết kiệm riêng, không dùng chung với tài khoản chi tiêu.
- A-02: Mỗi nguồn thu về mỗi tháng một lần, vào một ngày cố định trong tháng. Một người có thể có tối đa 5 nguồn thu. Kỳ tiết kiệm tính theo ngày nhận của nguồn chính (Lương).
- A-03: MVP dùng lại stack của SIU Chinese (Vite + React 19 + TypeScript + Tailwind v4 + Zustand + Supabase, test bằng Vitest), deploy trên Vercel Hobby; Supabase dùng gói Free (Auth + Postgres).
- A-04: Chỉ có tiếng Việt, đơn vị VNĐ, múi giờ Asia/Ho\_Chi\_Minh.
- A-05: Tài khoản Supabase của Sponsor còn suất dự án miễn phí (tối đa 2 dự án đang chạy). Dự án Supabase “SIU Chinese” đang chạy và chiếm 1 suất; nếu dự án hanzi-path cũ còn chạy thì đã hết suất. Khi đó Sponsor tạm dừng (không xóa) hanzi-path trước khi tạo dự án mới.

**Ràng buộc:**

- C-01: Chi phí vận hành 0đ: Vercel Hobby + Supabase Free + tên miền mặc định \*.vercel.app.
- C-02: Không bao giờ thu thập số tài khoản, mật khẩu hay OTP ngân hàng.
- C-03: Hộp mù không mua được bằng tiền hoặc quảng cáo.
- C-04: Vercel Hobby chỉ cho dùng cá nhân, phi thương mại. Trước khi gắn quảng cáo thật hoặc có bất kỳ nguồn thu nào, phải chuyển hosting sang Cloudflare Pages (miễn phí, cho phép thương mại).

**Rủi ro:**

| Mã | Rủi ro | Mức | Ứng phó |
| --- | --- | --- | --- |
| R-01 | Khai khống số dư để lên cấp nhanh | Cao | Tốc độ tu luyện theo căn bậc hai của số dư; cổng thời gian tối thiểu cho mỗi đại cảnh giới; cảnh báo “Tâm ma” khi một lần cập nhật làm số dư tăng vượt 3 lần thu nhập trung bình một kỳ. Không có cách miễn phí nào chặn 100%; mục tiêu là làm việc khai khống trở nên vô ích. |
| R-02 | Hộp mù kích thích tâm lý “quay thêm”, ngược với mục tiêu tiết kiệm | Cao | Chỉ nhận hộp khi đột phá; không bán, không đổi bằng quảng cáo; có bảo hiểm tỉ lệ rơi (pity) |
| R-03 | Trúng linh căn kém rồi nản, bỏ app | Trung bình | Chênh lệch hệ số tối đa 2 lần; tẩy tủy sau 3 tháng đạt mục tiêu; lần tẩy tủy đầu của Ngũ linh căn chắc chắn lên bậc |
| R-04 | Mất dữ liệu: Supabase gói Free không có sao lưu tự động | Cao | Giữ xuất file JSON ở mức Must; nhắc sao lưu mỗi lần đối soát tháng |
| R-05 | Trễ kỳ lương vì phạm vi phình to | Cao | Khóa phạm vi theo MoSCoW; mọi yêu cầu mới đi qua đánh giá thay đổi (BABOK 5.4) |
| R-06 | Phạt rút tiền quá nặng khi có việc khẩn cấp thật, khiến người dùng ngừng khai báo trung thực | Trung bình | Lượt miễn phạt; rút để chi quỹ mục tiêu đã đạt (“Rút viên mãn”) không bao giờ bị phạt |
| R-07 | Quảng cáo thưởng trên web và quy định game online tại Việt Nam khi mở rộng công khai | Trung bình | Chưa áp dụng ở MVP; cần rà soát nền tảng quảng cáo và pháp lý trước giai đoạn 3, đồng thời chuyển hosting (C-04) |
| R-08 | Dự án Supabase gói Free bị tạm dừng sau một tuần ít truy vấn, app không tải được dữ liệu | Trung bình | SIU Chinese đã bị tạm dừng 2 lần (09/11 và trước 05/12), nên không dựa vào việc mở app: thêm API giữ kết nối do Vercel Cron gọi lúc 08:00 hằng ngày (US-35, chỉ chạy trên production); nếu vẫn bị dừng thì vào dashboard bấm Resume; app hiện thông báo rõ thay vì màn trắng (FR-27) |
| R-09 | Dữ liệu tài chính cá nhân nằm trên máy chủ bên thứ ba; lộ nếu cấu hình sai | Cao | RLS trên mọi bảng (INV-08); chỉ dùng anon key ở client, service\_role key không bao giờ vào repo (NFR-11); ảnh số dư không tải lên (INV-01); có test truy cập chéo (US-29) |

## Câu hỏi mở và phê duyệt

Còn 7 câu hỏi mở cần Sponsor trả lời để khóa phạm vi MVP. Q-01 và Q-02 ảnh hưởng trực tiếp đến lịch, nên cần trả lời trước.

- [ ] Q-01: Ngày lương của kỳ tới là ngày nào? Đây là hạn chót của MVP.
- [ ] Q-02: Hệ tư chất của SIU có thay hay bổ sung bảng linh căn tạm trong GDD không?
- [ ] Q-03: Anh đã có tài khoản hoặc ví tiết kiệm riêng chưa, hay cần mở mới?
- [ ] Q-04: % mục tiêu và quỹ mục tiêu đầu tiên (tên, số tiền, hạn) là bao nhiêu?
- [ ] Q-05: Giới hạn 2 lượt miễn phạt mỗi quý có hợp lý không?
- [x] Q-06: Tên sản phẩm — đã chốt ở D-19: Tích Tiểu Thành Tiên.
- [ ] Q-07: Khoản thu không cố định ngày (thưởng, việc ngoài thất thường) có cần nút “Ghi khoản thu” bất kỳ lúc nào không? BA đề xuất có, xếp mức Should.

| Vai trò | Người | Quyết định | Ngày |
| --- | --- | --- | --- |
| Sponsor | Anh Lâm |  |  |
| BA | BA dự án | Đã lập, chờ duyệt | 09/12/2026 |
