> Bản xuất tab "SRS + Use case" từ bộ tài liệu LamDH_09-12-2026_Bo_tai_lieu_BA_Tich_Tieu_Thanh_Tien (https://claude.ai/artifact/ByKK8w8GqFuCoeEjfQZAEP#72476855-3542) ngày 28/12/2026, bộ tài liệu phiên bản 0.48. Không sửa tay — sửa bản gốc rồi xuất lại.

# SRS — Tích Tiểu Thành Tiên (MVP)

Đặc tả này áp dụng cho giai đoạn 1 (MVP cá nhân). Mã FR/BR/UC truy vết ngược về BRD và xuôi tới backlog.

## Giới thiệu, thuật ngữ và tác nhân

Hệ thống là một web app dạng PWA, chạy trên trình duyệt điện thoại, triển khai trên Vercel Hobby. Dữ liệu lưu trên Supabase (Auth + Postgres, gói Free) có RLS; riêng ảnh đối soát chỉ lưu trên máy (IndexedDB). Mọi tính toán tu vi chạy ở client bằng engine hàm thuần (D-12). Công thức và tham số lấy theo tab GDD.

| Thuật ngữ | Định nghĩa |
| --- | --- |
| Số dư (S) | Số tiền hiện có trong tài khoản tiết kiệm riêng, do người dùng nhập |
| Bản ghi số dư | Một lần cập nhật số dư, gồm thời điểm, giá trị, loại (nạp/rút/điều chỉnh/đối soát) |
| Tu vi (TV) | Điểm kinh nghiệm tích lũy, quyết định cảnh giới |
| Tuổi đạo | Số ngày kể từ khi tạo nhân vật |
| Chuỗi | Số ngày liên tục không bị phạt và không dùng lượt miễn phạt |
| Ngưỡng cảnh giới | Tu vi tích lũy cần để vào đại cảnh giới (bảng Cảnh giới trong GDD) |
| Lượt miễn phạt | Quyền rút tiền không bị trừ tu vi, 2 lượt mỗi quý |
| Nguồn thu | Một loại thu nhập định kỳ (Lương, Freelance…) có tên và ngày nhận trong tháng. Lương là nguồn chính, có sẵn khi tạo tài khoản |
| Khoản thu | Một lần nhận tiền thực tế: nguồn, ngày, số tiền thực nhận do người dùng nhập |
| Thu nhập trung bình (TN\_tb) | Tổng khoản thu trung bình của 3 kỳ gần nhất (ít hơn 3 kỳ thì tính trên số kỳ đã có) |
| Điểm cống hiến (CH) | Điểm thưởng của nhiệm vụ ngày, chỉ dùng ở Tàng Bảo Các. Không phải tiền, không đổi qua lại với linh thạch hay tu vi |
| Tàng Bảo Các | Cửa hàng đổi CH lấy khung và vật lưu niệm (chỉ để trang trí) |
| Viên mãn ngày | Hoàn thành đủ 5/5 nhiệm vụ ngày trong một ngày theo giờ Việt Nam |
| Linh thạch | Số dư tiết kiệm thật (1 linh thạch = 1.000đ), không bao giờ bị tiêu trong game (INV-10). Lưu ý: ngược nghĩa với SIU Chinese, nơi Linh Thạch là tiền thưởng nhiệm vụ (D-16) |

**Tác nhân:**

- Tu sĩ (người dùng): thực hiện mọi thao tác.
- Đồng hồ hệ thống: tính tu vi treo, mở/đóng cửa sổ đối soát, đặt lại lượt miễn phạt theo quý. MVP tính toán mỗi khi app được mở, không chạy nền.

## Danh sách use case

| Mã | Use case | Tác nhân | Ưu tiên | Truy vết |
| --- | --- | --- | --- | --- |
| UC-01 | Tạo nhân vật và trắc linh căn | Tu sĩ | Must | D-04 |
| UC-02 | Thiết lập tài chính (ngày lương, % mục tiêu, quỹ mục tiêu, số dư đầu; không hỏi số lương) | Tu sĩ | Must | BO-02, BO-03 |
| UC-03 | Cập nhật số dư tăng (nạp linh thạch) | Tu sĩ | Must | D-02 |
| UC-04 | Cập nhật số dư giảm (rút tiền) | Tu sĩ | Must | D-03 |
| UC-05 | Thu linh khí treo và điểm danh | Tu sĩ, Đồng hồ | Must | D-07 |
| UC-06 | Nhận và hoàn thành nhiệm vụ nhịn | Tu sĩ | Must | D-07 |
| UC-07 | Ghi nhanh chi tiêu | Tu sĩ | Should | D-07 |
| UC-08 | Xem tiến độ mục tiêu | Tu sĩ | Must | BO-01..03 |
| UC-09 | Đột phá cảnh giới và mở huân chương | Tu sĩ | Must | D-05 |
| UC-10 | Đối soát Thiên kiếp tháng | Tu sĩ, Đồng hồ | Should | D-02 |
| UC-11 | Tẩy tủy | Tu sĩ | Could (giai đoạn 2) | D-06 |
| UC-12 | Sao lưu và khôi phục dữ liệu | Tu sĩ | Must | R-04 |
| UC-13 | Ghi nhận thu nhập và quản lý nguồn thu | Tu sĩ, Đồng hồ | Must (nhắc nhập) / Should (nhiều nguồn) | D-11, BO-02 |
| UC-14 | Đăng ký, đăng nhập, đăng xuất bằng email và mật khẩu | Tu sĩ | Must | D-12, INV-08 |
| UC-15 | Làm nhiệm vụ ngày và nhận Điểm cống hiến | Tu sĩ, Đồng hồ | Must | D-14 |
| UC-16 | Đổi CH lấy khung, vật lưu niệm ở Tàng Bảo Các; trang bị khung | Tu sĩ | Should | D-14, INV-10 |

UC-11 là Could ở MVP vì đan đầu tiên sớm nhất cũng phải sau 3 tháng mới có. Tuy vậy, mô hình dữ liệu MVP vẫn phải ghi nhận số tháng đạt mục tiêu liên tiếp ngay từ đầu.

## Đặc tả chi tiết use case chính

Bốn use case dưới đây chứa phần lớn quy tắc nghiệp vụ và có rủi ro làm sai cao nhất. Các use case còn lại đủ rõ qua FR và tiêu chí chấp nhận trong backlog.

### UC-01 Tạo nhân vật và trắc linh căn

- **Tiền điều kiện:** trên máy chưa có nhân vật.
- **Luồng chính:**
  1. Tu sĩ nhập đạo hiệu (tên nhân vật, 2–20 ký tự).
  2. Tu sĩ bấm “Đặt tay lên Trắc linh thạch”.
  3. Hệ thống random bậc linh căn và hệ theo BR-05, **lưu kết quả trước**, rồi mới chạy hiệu ứng 3–5 giây.
  4. Hệ thống hiển thị bậc, hệ số, thiên phú, sau đó chuyển sang UC-02.
- **Luồng thay thế:** đóng app giữa bước 3 và 4 → mở lại thì hiển thị kết quả đã lưu, không random lại.
- **Hậu điều kiện:** nhân vật ở Luyện Khí Sơ kỳ, tuổi đạo = 0.

### UC-03 Cập nhật số dư tăng

- **Tiền điều kiện:** đã hoàn thành UC-02.
- **Luồng chính:**
  1. Tu sĩ bấm “Cập nhật số dư” và nhập số mới. Bàn phím số tự mở, số tự tách hàng nghìn.
  2. Hệ thống chốt tu vi treo theo số dư cũ đến thời điểm này (BR-01), rồi so sánh số mới với số cũ.
  3. Số mới > số cũ → lưu bản ghi loại Nạp, hiệu ứng linh thạch rơi, tốc độ mới áp dụng từ thời điểm lưu.
  4. Hệ thống cập nhật tiến độ % lương tháng và quỹ mục tiêu.
  5. Nếu đang trong 48 giờ sau khi ghi nhận một khoản thu và tiền gửi ròng từ lúc đó đạt số gợi ý → kích hoạt Linh khí triều dâng (BR-08), mỗi kỳ lương một lần.
- **Luồng thay thế:**
  - 3a. Mức tăng > 3 × TN\_tb → hộp Lời thề Tâm ma (BR-09). Tu sĩ huỷ thì không lưu gì.
  - 3b. Số mới < số cũ → chuyển sang UC-04.
  - 3c. Số mới = số cũ → báo “Số dư không đổi”, không lưu.
- **Hậu điều kiện:** có bản ghi mới; cho phép hoàn tác trong 10 phút.

### UC-04 Cập nhật số dư giảm (rút tiền)

- **Tiền điều kiện:** số mới < số cũ (từ UC-03 bước 3b).
- **Luồng chính:**
  1. Giảm ≤ 50.000đ → lưu bản ghi loại Điều chỉnh, kết thúc.
  2. Hệ thống yêu cầu chọn lý do. Không chọn thì không lưu được.
  3. Lý do “Chi quỹ mục tiêu” và đủ điều kiện BR-07 → Rút viên mãn: không phạt, hiện màn chúc mừng, quỹ chuyển Hoàn thành.
  4. Trường hợp còn lại: hiển thị mức phạt dự kiến P (BR-06) và số lượt miễn phạt còn lại trong quý.
  5. Tu sĩ chọn “Tịnh tâm 30 giây” → đếm ngược đủ 30 giây (rời màn hình thì tính lại từ đầu) → trừ 1 lượt, không trừ tu vi, chuỗi về 0.
  6. Lưu bản ghi loại Rút kèm lý do; tốc độ mới áp dụng ngay.
- **Luồng thay thế:** 5a. Hết lượt hoặc tu sĩ chọn “Chấp nhận” → trừ P tu vi, hiệu ứng tẩu hỏa nhập ma, chuỗi về 0, có thể rớt tiểu cảnh giới nhưng không rớt đại cảnh giới.
- **Hậu điều kiện:** nhật ký rút có bản ghi mới (phục vụ KPI LI-02).

### UC-09 Đột phá cảnh giới và mở huân chương

- **Tiền điều kiện:** tu vi ≥ ngưỡng cảnh giới kế tiếp.
- **Luồng chính:**
  1. Nút “Độ kiếp” sáng lên, bên dưới là checklist 3 điều kiện: tu vi, tuổi đạo, Thiên kiếp (BR-04).
  2. Thiếu điều kiện nào thì điều kiện đó hiện còn thiếu bao nhiêu (ví dụ “còn 12 ngày tuổi đạo”) và nút bị khóa.
  3. Đủ cả 3 → tu sĩ bấm Độ kiếp → lên đại cảnh giới mới (luôn thành công).
  4. Hệ thống random huân chương theo BR-10 và **lưu kết quả trước**, rồi mới chạy hiệu ứng mở hộp theo độ hiếm.
  5. Huân chương mới vào bộ sưu tập; trùng thì đổi thành tu vi; tốc độ cập nhật theo buff mới.
- **Hậu điều kiện:** bộ đếm bảo hiểm (pity) được cập nhật.

### UC-13 Ghi nhận thu nhập và quản lý nguồn thu

- **Tiền điều kiện:** đã có ít nhất nguồn thu Lương (tạo ở UC-02).
- **Luồng chính (nhắc nhập):**
  1. Tu sĩ mở app vào đúng ngày nhận của một nguồn thu, hoặc trong 3 ngày sau đó, mà tháng này nguồn đó chưa có khoản thu.
  2. Hệ thống hiện hộp “\[Tên nguồn\] về bao nhiêu?”, ô số tiền điền sẵn khoản thu kỳ trước của nguồn đó (nếu có).
  3. Tu sĩ xác nhận hoặc sửa số tiền → hệ thống lưu khoản thu, cộng vào thu nhập của kỳ, mục tiêu kỳ tăng thêm % × số tiền.
  4. Hệ thống hiện màn Phát Bổng với số gợi ý = % mục tiêu × số vừa nhập, và mở cửa sổ 48 giờ cho Linh khí triều dâng (BR-08).
- **Luồng thay thế:**
  - 2a. Tu sĩ bấm “Để sau” → không lưu gì, hỏi lại ở lần mở app kế tiếp, tối đa 3 ngày.
  - 2b. Tu sĩ bấm “Tháng này không có” → ghi khoản thu 0đ, không hỏi lại trong tháng.
  - 3a. Tu sĩ sửa khoản thu đã nhập trong kỳ hiện tại → mục tiêu kỳ tính lại; triều dâng đã nhận không bị thu hồi.
- **Luồng quản lý nguồn thu (Should):** trong Cài đặt, tu sĩ thêm nguồn (tên, ngày nhận), sửa ngày nhận hoặc ngừng một nguồn; tối đa 5 nguồn. Nguồn Lương không xóa được, chỉ sửa ngày.
- **Hậu điều kiện:** mục tiêu kỳ, TN\_tb và ngưỡng Tâm ma được cập nhật theo khoản thu mới.

## Yêu cầu chức năng

| Mã | Yêu cầu | UC | MoSCoW |
| --- | --- | --- | --- |
| FR-01 | Hệ thống phải random linh căn một lần duy nhất khi tạo nhân vật và lưu trước khi hiển thị hiệu ứng | UC-01 | Must |
| FR-02 | Người dùng phải thiết lập được ngày lương (1–31), % mục tiêu (5–80%, mặc định 20%), số dư ban đầu; màn thiết lập không hỏi số tiền lương | UC-02 | Must |
| FR-03 | Người dùng phải tạo được 1 quỹ mục tiêu đang hoạt động (tên, số tiền, hạn) | UC-02 | Must |
| FR-04 | Người dùng phải cập nhật được số dư bằng đúng một ô nhập số từ màn hình chính, tối đa 2 chạm | UC-03 | Must |
| FR-05 | Hệ thống phải chốt tu vi treo theo số dư cũ trước khi áp dụng số dư mới | UC-03, UC-04 | Must |
| FR-06 | Hệ thống phải cho hoàn tác lần cập nhật gần nhất trong 10 phút, không phạt | UC-03, UC-04 | Must |
| FR-07 | Hệ thống phải bắt buộc chọn lý do khi số dư giảm quá 50.000đ | UC-04 | Must |
| FR-08 | Hệ thống phải hiển thị mức phạt dự kiến và số lượt miễn phạt còn lại trước khi người dùng chọn | UC-04 | Must |
| FR-09 | Hệ thống phải cung cấp “Tịnh tâm 30 giây” làm cách miễn phạt, qua một interface có thể thay bằng quảng cáo thưởng về sau | UC-04 | Must |
| FR-10 | Hệ thống phải tính tu vi treo theo BR-01, tối đa 72 giờ, và cho thu bằng một nút | UC-05 | Must |
| FR-11 | Hệ thống phải ghi nhận điểm danh và chuỗi điểm danh theo ngày giờ Việt Nam | UC-05 | Must |
| FR-12 | Người dùng phải chọn được 1 tâm ma mỗi ngày từ danh sách có sẵn hoặc tự nhập, kèm số tiền | UC-06 | Must |
| FR-13 | Hệ thống phải cộng tiền nhịn vào Quỹ chờ nạp và nhắc người dùng chuyển số đó vào tài khoản tiết kiệm | UC-06 | Should |
| FR-14 | Người dùng phải ghi được chi tiêu trong tối đa 3 chạm (số tiền + nhóm) | UC-07 | Should |
| FR-15 | Hệ thống phải hiển thị: % thu nhập kỳ này đã để dành, % quỹ mục tiêu, số tháng liên tiếp có để dành | UC-08 | Must |
| FR-16 | Hệ thống phải hiển thị cảnh giới, thanh tu vi và checklist điều kiện độ kiếp còn thiếu | UC-09 | Must |
| FR-17 | Hệ thống phải random huân chương theo độ hiếm, sàn và bảo hiểm, lưu trước khi mở hộp | UC-09 | Must |
| FR-18 | Hệ thống phải hiển thị bộ sưu tập huân chương (đã có / còn ẩn) | UC-09 | Should |
| FR-19 | Hệ thống phải mở đối soát trong 7 ngày cuối tháng, nhận ảnh và lưu ảnh trên máy | UC-10 | Should |
| FR-20 | Hệ thống phải xuất toàn bộ dữ liệu ra file JSON và nhập lại được, có kiểm tra phiên bản | UC-12 | Must |
| FR-21 | Hệ thống phải hiển thị biểu ngữ Phát Bổng ngay sau khi ghi nhận một khoản thu, kèm số gợi ý = % mục tiêu × khoản thu đó | UC-03 | Must |
| FR-22 | Hệ thống phải cho tẩy tủy theo BR-11 | UC-11 | Could |
| FR-23 | Hệ thống phải có nút xóa toàn bộ dữ liệu, xác nhận hai bước | UC-12 | Must |
| FR-24 | Hệ thống phải hỏi số tiền thực nhận vào ngày nhận của mỗi nguồn thu (hỏi lại tối đa 3 ngày nếu bỏ qua) và lưu thành khoản thu | UC-13 | Must |
| FR-25 | Người dùng phải thêm được tối đa 5 nguồn thu (tên, ngày nhận) và sửa ngày nhận của bất kỳ nguồn nào, kể cả Lương | UC-13 | Must (sửa ngày lương) / Should (thêm nguồn) |
| FR-26 | Người dùng phải đăng ký và đăng nhập được bằng email + mật khẩu (Supabase Auth), giữ phiên trên máy, đăng xuất được; MVP chỉ cho tài khoản của Sponsor (tắt đăng ký công khai sau khi tạo) | UC-14 | Must |
| FR-27 | Khi Supabase không phản hồi (mất mạng hoặc dự án bị tạm dừng), hệ thống phải hiện thông báo rõ nguyên nhân, giữ nguyên số đang nhập và cho thử lại; không được hiện màn trắng | UC-03, UC-14 | Should |
| FR-28 | Hệ thống phải hiển thị bảng 5 nhiệm vụ ngày (Điểm danh, Nhịn Tâm ma, Tiểu mục tiêu tiết kiệm, Rèn thân, Tự vấn) kèm thanh tiến độ x/5 trên màn hình chính; mỗi nhiệm vụ tự xác nhận tối đa 2 chạm | UC-15 | Must |
| FR-29 | Hệ thống phải tự đánh dấu Tiểu mục tiêu hoàn thành khi tiền gửi ròng trong ngày đạt số đã đặt; người dùng không tự tick được | UC-15 | Must |
| FR-30 | Hệ thống phải cộng CH theo BR-16, ghi sổ CH cho mỗi lần cộng hoặc trừ, và hiển thị số dư CH | UC-15 | Must |
| FR-31 | Người dùng phải xem, mua và trang bị được đồ ở Tàng Bảo Các theo BR-17; danh mục đọc từ shop.catalog | UC-16 | Should |
| FR-32 | Hệ thống phải dẫn người dùng mới qua Lời dẫn nhập môn 7 nhịp (D-17): 2 nhịp giới thiệu không nhập liệu, nhịp đầu kết bằng slogan “Không có tiền tu cái gì tiên.” (D-19), rồi đạo hiệu → trắc linh căn → ngày lương và % mục tiêu → quỹ mục tiêu và số dư đầu → vào Động phủ. Có thanh tiến độ x/7, quay lại nhịp trước được; dữ liệu nhập tuân đúng quy tắc của UC-01 và UC-02 | UC-01, UC-02 | Should |

## Quy tắc nghiệp vụ

Đơn vị thời gian của mọi mục tiêu là **kỳ lương**, tính từ ngày lương đến trước ngày lương kế tiếp, không phải tháng dương lịch. Riêng đối soát và lượt miễn phạt theo lịch dương.

| Mã | Quy tắc |
| --- | --- |
| BR-01 | Tu vi treo = tích phân tốc độ R theo thời gian, tính từng đoạn giữa các lần đổi số dư hoặc đổi buff. Tối đa 72 giờ kể từ lần thu trước. Công thức R theo GDD. |
| BR-02 | Tiểu cảnh giới tự lên/xuống theo mốc 0% / 33% / 66% khoảng tu vi của đại cảnh giới hiện tại. |
| BR-03 | Chuỗi tăng 1 mỗi ngày không bị phạt, về 0 khi bị phạt hoặc khi dùng lượt miễn phạt. Ngày không mở app vẫn tính vào chuỗi. |
| BR-04 | Đột phá đại cảnh giới cần đủ cùng lúc: tu vi ≥ ngưỡng, tuổi đạo ≥ mức tối thiểu, điều kiện Thiên kiếp (bảng Cảnh giới trong GDD). Đủ điều kiện thì luôn thành công. |
| BR-05 | Linh căn random theo bảng tỷ lệ trong GDD bằng `crypto.getRandomValues`, không dùng `Math.random`. |
| BR-06 | Phạt P = min(1, S\_rút / S\_trước) × 30% × (tu vi − ngưỡng đại cảnh giới hiện tại), làm tròn xuống. Hệ Thổ giảm 10%. Tu vi sau phạt không thấp hơn ngưỡng đại cảnh giới hiện tại. |
| BR-07 | Rút viên mãn khi: lý do là “Chi quỹ mục tiêu”, quỹ đang hoạt động đã đạt 100%, số rút ≤ giá trị quỹ. Mỗi quỹ chỉ dùng được một lần. |
| BR-08 | Linh khí triều dâng: tiền gửi ròng trong 48 giờ kể từ lúc ghi nhận một khoản thu ≥ % mục tiêu × khoản thu đó → tốc độ ×2 trong 7 ngày. Tối đa 1 lần mỗi kỳ lương. |
| BR-09 | Một lần tăng > 3 × TN\_tb cần thề Tâm ma. Phần vượt ngưỡng bị treo, chưa tính vào S cho tới lần đối soát kế tiếp. |
| BR-10 | Huân chương random theo tỷ lệ gốc, nâng lên độ hiếm sàn của cảnh giới; đã 3 hộp liên tiếp dưới Huyền phẩm thì hộp kế tiếp tối thiểu Huyền phẩm; trùng thì đổi 5% ngưỡng cảnh giới; tổng buff tối đa 30%. |
| BR-11 | 3 kỳ lương liên tiếp đạt mục tiêu → 1 Tẩy Tủy Đan; random lại nhưng không bao giờ thấp hơn bậc cũ; Ngũ linh căn dùng lần đầu chắc chắn lên ít nhất Tứ linh căn. |
| BR-12 | Lượt miễn phạt đặt lại về 2 vào 00:00 ngày 01/01, 01/04, 01/07, 01/10; không cộng dồn. |
| BR-13 | Một kỳ lương “đạt mục tiêu” khi tiền gửi ròng của kỳ (nạp trừ rút thường, không trừ rút viên mãn) ≥ % mục tiêu × tổng các khoản thu ghi nhận trong kỳ. Kỳ chưa có khoản thu nào thì không tính đạt hay trượt. |
| BR-14 | Mọi mốc ngày theo múi Asia/Ho\_Chi\_Minh. Nếu đồng hồ máy lùi so với thời điểm lưu cuối, không cộng tu vi cho tới khi đồng hồ vượt lại mốc đó (chống chỉnh giờ). |
| BR-15 | Kỳ tiết kiệm tính theo ngày nhận của nguồn Lương. Mỗi khoản thu thuộc kỳ chứa ngày ghi nhận. Sửa ngày lương thì kỳ hiện tại kéo dài hoặc rút ngắn tới ngày mới, kỳ sau theo ngày mới. Ngày nhận lớn hơn số ngày của tháng (ví dụ 31 trong tháng 2) thì hỏi vào ngày cuối tháng. Mỗi nguồn được hỏi tối đa 1 lần mỗi tháng. |
| BR-16 | CH theo mission.rewards của GDD: mỗi nhiệm vụ cộng tối đa 1 lần mỗi ngày; đủ 5/5 cộng thêm thưởng viên mãn; 7 ngày viên mãn liên tiếp cộng thưởng chuỗi rồi đếm lại từ 0. Nhiệm vụ đặt lại lúc 00:00 giờ Việt Nam; bỏ lỡ không bị phạt. CH của Tiểu mục tiêu (và thưởng viên mãn nếu đó là việc thứ 5) chỉ được cộng khi hết 10 phút hoàn tác của lần cập nhật số dư (FR-06). Nhờ vậy không bao giờ phải thu hồi CH và số dư CH không bao giờ âm. |
| BR-17 | Chỉ mua được khi đủ CH và đủ điều kiện mở bán; mua là vĩnh viễn, không bán lại, không hoàn CH; trang bị 1 khung tại một thời điểm. Đồ trong Tàng Bảo Các không được thay đổi tu vi, buff, tỷ lệ hộp mù hay lượt miễn phạt (INV-10). |

## Yêu cầu phi chức năng

| Mã | Nhóm | Yêu cầu đo được |
| --- | --- | --- |
| NFR-01 | Giao diện | Ưu tiên mobile: hiển thị đúng từ chiều rộng 360px; vùng bấm tối thiểu 44px; thao tác chính nằm trong tầm ngón cái (nửa dưới màn hình) |
| NFR-02 | Hiệu năng | Màn hình chính dùng được trong ≤ 2 giây trên 4G; bản build JS ≤ 300KB sau nén |
| NFR-03 | Ngoại tuyến | Cài được lên màn hình chính (PWA); khi mất mạng vẫn mở và xem được dữ liệu tải gần nhất; mọi thao tác ghi cần có mạng (MVP không làm hàng đợi ngoại tuyến) |
| NFR-04 | Riêng tư | Dữ liệu tài chính chỉ lưu trên dự án Supabase của Sponsor; mọi bảng bật RLS theo user\_id = auth.uid() (INV-08); ảnh đối soát không tải lên máy chủ; không có trường nhập số tài khoản, mật khẩu, OTP; không dùng thư viện theo dõi hành vi ở MVP |
| NFR-05 | Toàn vẹn dữ liệu | Mọi thay đổi tu vi đều có bản ghi nhật ký; có thể tính lại tu vi từ nhật ký và cho ra cùng kết quả |
| NFR-06 | Sao lưu | File xuất có schemaVersion; nhập file phiên bản cũ hơn thì tự chuyển đổi, không mất dữ liệu |
| NFR-07 | Bảo trì | Mọi tham số cân bằng nằm trong 1 file config (bảng Tham số trong GDD); logic tính toán là hàm thuần và có unit test |
| NFR-08 | Ngôn ngữ & định dạng | Tiếng Việt; số tiền dạng 1.234.567đ; ngày dd/mm/yyyy |
| NFR-09 | Truy cập | Tương phản chữ ≥ 4,5:1; tôn trọng cài đặt giảm chuyển động (hiệu ứng hộp mù chuyển sang hiện trực tiếp) |
| NFR-10 | Chi phí | Vercel Hobby + Supabase Free + tên miền mặc định; 0đ/tháng (INV-09). Có thu thương mại thì chuyển hosting sang Cloudflare Pages (C-04) |
| NFR-11 | Bảo mật khóa | Client chỉ dùng anon key qua biến môi trường của Vercel; service\_role key không bao giờ nằm trong code client hay repo; file .env có trong .gitignore |
| NFR-12 | Sẵn sàng | Có endpoint giữ kết nối Supabase (một truy vấn nhẹ), được Vercel Cron gọi 1 lần mỗi ngày lúc 08:00 giờ Việt Nam trên production; không dùng service\_role key (R-08, D-16) |

## Mô hình dữ liệu

Dữ liệu lưu trên Supabase (Postgres) theo dạng **nhật ký sự kiện**. Trạng thái nhân vật luôn tính lại được từ nhật ký (NFR-05). Mọi bảng có cột user\_id và chính sách RLS; schema tạo bằng file migration SQL lưu trong repo. Riêng ảnh đối soát nằm trong IndexedDB trên máy.

| Thực thể | Trường chính | Ghi chú |
| --- | --- | --- |
| Character | id, daoName, createdAt, rootTier, rootElements\[\], realm, subRealm, cultivation, lastCollectAt, lastSeenAt (BR-14), streakDays, pityCounter, marrowPills, freeWaiversLeft | 1 bản ghi; các trường tính toán được cache để hiển thị nhanh |
| FinanceSettings | targetPercent, primarySourceId, updatedAt | Đổi % chỉ áp dụng từ kỳ sau |
| BalanceRecord | id, at, amount, prevAmount, type (deposit / withdraw / adjust / reconcile / undo), reason, waived, penalty, pendingOverCap, undoOf (bản ghi bị hoàn tác) | Nhật ký số dư, không xóa; hoàn tác ghi thêm bản ghi undo |
| Goal | id, name, amount, deadline, status (active / done / cancelled), completedAt, createdAt | MVP chỉ có 1 quỹ hoạt động tại một thời điểm |
| CultivationEvent | id, at, kind (idle / daily / quest / expense / reconcile / penalty / breakthrough / duplicate), delta, refId | Mọi thay đổi tu vi |
| DailyQuest | date, demon, amount, status (open / done / failed) | 1 bản ghi mỗi ngày |
| Expense | id, at, amount, category | Nhóm mặc định: Ăn uống, Đi lại, Mua sắm, Hóa đơn, Giải trí, Khác |
| Medal | medalId, rarity, obtainedAt, fromRealm | Bộ sưu tập |
| Reconcile | month, at, amount, imageBlobKey, expiresAt | Ảnh trong IndexedDB, xóa sau 90 ngày |
| Surge | startAt, endAt, multiplier, source (payday / marrow) | Linh khí triều dâng |
| IncomeSource | id, name, dayOfMonth, isPrimary, active, createdAt | Tối đa 5; nguồn chính (Lương) không xóa được |
| IncomeEvent | id, sourceId, period, at, amount, status (received / none / skipped) | Mỗi nguồn mỗi tháng một bản ghi; cơ sở cho mục tiêu kỳ và TN\_tb |
| DailyMission | date, missionKey, target (số tiền hoặc số cái), status (open / done), answer (cho Tự vấn), doneAt | Mỗi nhiệm vụ một bản ghi mỗi ngày |
| MeritLedger | id, at, delta, reason (mission / fullDay / streak / purchase / undo), refId | Sổ CH, không xóa; số dư CH = tổng delta, không bao giờ âm |
| Inventory | itemId, itemType (frame / souvenir), obtainedAt, equipped | Đồ đã mua; tối đa 1 khung đang trang bị |

File sao lưu = toàn bộ các bảng trên (trừ ảnh) + schemaVersion + exportedAt.

Trong Postgres, tên bảng và cột viết kiểu snake\_case (characters, balance\_records, merit\_ledger…). Schema nằm ở `supabase/migrations/20261213000000_init_schema.sql` (US-29). Ba bảng nhật ký balance\_records, cultivation\_events, merit\_ledger chỉ cho đọc và thêm, không cho sửa hay xóa (INV-06). Một trigger chặn mọi lần ghi làm số dư CH âm (INV-10).

## Bảng xếp hạng (D-31, 22/12/2026)

Tab Thành tựu có mục “Xếp Hạng” với ba bảng Phong Thần, Thiên Tài, Đạo Tâm (luật xếp ở GDD, mục Bảng xếp hạng).

| Mã | Yêu cầu |
| --- | --- |
| BXH-01 | Mở mục Xếp Hạng: hiện bảng Phong Thần mặc định, chuyển được sang Thiên Tài và Đạo Tâm; mỗi bảng hiện câu luật xếp và số đạo hữu đang có mặt. |
| BXH-02 | Mỗi dòng: hạng (1–3 có màu vàng, bạc, đồng), ảnh chibi theo giới tính, đạo hiệu, và cảnh giới / tư chất / chuỗi ngày gửi tùy bảng. Dòng của mình tô nổi, có nhãn “Bạn”. |
| BXH-03 | Mình ngoài top 50 thì dòng của mình hiện riêng ở cuối danh sách với hạng thật. |
| BXH-04 | Công tắc “Hiện đạo hiệu trên bảng” (mặc định bật). Tắt thì lưu ngay (characters.show\_on\_leaderboard = false), mình biến khỏi cả ba bảng, có thông báo. |
| BXH-05 | Không bao giờ trả về hay hiện số tiền, số tu vi, ảnh đại diện của người khác. Chỉ người đã đăng nhập xem được; người chưa đăng nhập ở chế độ demo thấy 12 đạo hữu mẫu. |
| BXH-06 | Kết quả giữ 5 phút; nút tải lại lấy mới ngay. Supabase chưa chạy migration D-31 thì hiện “Bảng xếp hạng chưa mở”, các màn khác vẫn chạy. |

### Bổ sung D-49, D-50 (27/12/2026)

- **Công pháp hệ thống (D-49):** cuốn nhận từ nhập môn, hộp Tàng Kinh Các hoặc ngộ đạo có sẵn tên, nguyên tố, thói quen và mức luyện theo cấp và phẩm. Khi lĩnh ngộ, người dùng chỉ đổi được danh tính, mốc “Sau khi…”, ngày luyện và giờ nhắc; hệ thống bỏ qua mọi tên hay thói quen gửi lên khác. Chỉ tàn thư cho tự đặt tên và tự viết thói quen.
- **Ngộ đạo (D-49):** thành công thì tạo cuốn cùng dòng ở cấp trên, quay phẩm mới, thói quen bắt đầu lại từ ngày hôm đó; cuốn cũ thôi luyện. Thần cấp báo “là đỉnh”. Chuyển tu chỉ sang cuốn cùng dòng.
- **Mua nhiều (D-49):** hành động mua nhận số lượng 1–10, kiểm tra đủ CH cho cả lượt, ghi một dòng trừ CH.
- **Bỏ đồ trong túi (D-50):** chọn món → bấm Bỏ đi → hộp xác nhận (Giữ lại / Bỏ đi) → xóa dòng trong kho, không hoàn CH. Từ chối nếu món đang dùng, trang bị đã khóa, Pháp bảo thành tựu, hoặc là công pháp. Đan dược bỏ được 1 viên hoặc cả nhóm.

### Bổ sung D-50 → D-57d (27–28/12/2026)

- **Chọn nhiều trong Túi đồ (D-50):** nhấn giữ một món để vào chế độ chọn; thanh dưới có Chọn hết, Hủy, nút theo bậc (Bỏ nhanh) và nút đỏ. Trang bị được chọn thì phân rã (nhận CH), món khác thì bỏ đi; một hộp xác nhận ghi số món và khoảng CH nhận.
- **Lãng quên công pháp (D-51):** ở Tàng Kinh, chọn các cuốn chưa luyện → xác nhận → xóa, không hoàn CH. Cuốn đang luyện phải Bỏ luyện trước. Dòng ẩn `cp-nhap-mon` chặn nhận lại quà nhập môn.
- **Ngoại Hình gộp (D-53):** Tàng Bảo Các và Túi đồ có một thẻ Ngoại Hình với thẻ con Ngoại Trang / Khung Ảnh / Nền. Tàng Bảo Các 3 món một hàng (D-54).
- **Menu dưới (D-55):** 5 tab dùng ảnh vẽ; tab đang mở ảnh to hơn, có quầng sáng và vạch sáng mép trên.
- **Hiệu ứng ngoại trang (D-56 → D-56e):** hiển thị theo `OUTFITS[].fx` ở Động phủ, Hồ sơ → Nhân vật, Tàng Bảo Các. Lớp hiệu ứng luôn nằm dưới hiệu ứng tư chất và Nguyên Thần; tắt chuyển động khi máy bật giảm chuyển động.
- **Tiên y không bán (D-57b):** Tàng Bảo Các vẫn hiện bộ không bán, thay giá bằng “Cơ duyên Bảo Hạp” hoặc “Thưởng thành tựu”, nút “Không Bán”; hệ thống từ chối mọi lệnh mua bộ đó (`planPurchase`).
- **Mở Bảo Hạp có cơ duyên (D-57, D-57d):** mỗi hộp gieo thêm một lần với tỉ lệ `tienYRate` (0,05%); trúng thì thêm 1 bộ tiên y chưa có vào kho cùng lượt lưu kết quả, rồi màn kết quả hiện khung “✦ Cơ duyên hiếm ✦”. Trang Bảo Hạp ghi rõ tỉ lệ.
- **Thưởng ngoại trang từ thành tựu (D-57):** nhận thưởng “Nhất Niên Tu Hành” / “Tích Tiểu Nhất Niên” thì thêm bộ Thanh Long / Long Hoàng vào kho; thành tựu đã nhận mà kho thiếu bộ thì cấp bù khi tải dữ liệu.
