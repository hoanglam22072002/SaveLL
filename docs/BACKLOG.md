# BACKLOG — Tích Tiểu Thành Tiên

> Bản xuất từ Sheet gốc "LamDH_09-12-2026_Backlog_Tich_Tieu_Thanh_Tien" (https://claude.ai/artifact/8V2SwZM1Yz5RKzemf2wwhh), ngày 27/12/2026 (tài liệu 0.34).
> Không sửa tay file này: sửa ở Sheet gốc, Claude xuất lại khi đóng phiên. Trạng thái mới nhất luôn ở Sheet (tab Tổng quan).
> Tổng: Must 62 điểm (đã xong 23), Should 41 điểm. Trạng thái: Chưa làm → Đang làm → Chờ review → Chờ Sponsor → Xong.

| ID | Epic | MoSCoW | SP | Sprint | Trạng thái | AI | Cập nhật |
|---|---|---|---|---|---|---|---|
| US-01 | Nền tảng | Must | 3 | S1 | Xong | Claude, AI Studio | 27/12/2026 |
| US-02 | Nền tảng | Must | 5 | S1 | Xong | Claude | 27/12/2026 |
| US-03 | Khởi tạo | Must | 3 | S2 | Chưa làm |  |  |
| US-04 | Khởi tạo | Must | 2 | S1 | Chưa làm | Antigravity |  |
| US-05 | Số dư | Must | 3 | S2 | Chưa làm |  |  |
| US-06 | Số dư | Must | 1 | S2 | Chưa làm |  |  |
| US-07 | Số dư | Must | 5 | S2 | Chưa làm |  |  |
| US-08 | Số dư | Should | 2 | S3 | Chưa làm |  |  |
| US-09 | Số dư | Should | 2 | S3 | Chưa làm |  |  |
| US-10 | Tu luyện | Must | 3 | S2 | Chưa làm |  |  |
| US-11 | Hằng ngày | Must | 2 | S2 | Chưa làm |  |  |
| US-12 | Hằng ngày | Should | 1 | S3 | Chưa làm |  |  |
| US-13 | Hằng ngày | Should | 2 | S3 | Chưa làm |  |  |
| US-14 | Hằng ngày | Must | 2 | S3 | Chưa làm |  |  |
| US-15 | Hằng ngày | Must | 2 | S3 | Chưa làm |  |  |
| US-16 | Cảnh giới | Must | 2 | S3 | Chưa làm |  |  |
| US-17 | Cảnh giới | Must | 3 | S3 | Chưa làm |  |  |
| US-18 | Cảnh giới | Should | 2 | S3 | Chưa làm |  |  |
| US-19 | Đối soát | Should | 3 | S3 | Chưa làm |  |  |
| US-20 | Đối soát | Could | 2 | GĐ2 | Chưa làm |  |  |
| US-21 | Dữ liệu | Must | 2 | S3 | Chưa làm |  |  |
| US-22 | Dữ liệu | Must | 1 | S3 | Chưa làm |  |  |
| US-27 | Thu nhập | Must | 3 | S2 | Chưa làm |  |  |
| US-28 | Thu nhập | Should | 3 | S3 | Chưa làm |  |  |
| US-29 | Nền tảng | Must | 2 | S1 | Xong | Claude | 13/12/2026 |
| US-30 | Nền tảng | Should | 1 | S3 | Chưa làm |  |  |
| US-35 | Nền tảng | Must | 1 | S1 | Chưa làm | Claude |  |
| US-31 | Nhiệm vụ ngày | Must | 3 | S3 | Chưa làm |  | 27/12/2026 |
| US-32 | Nhiệm vụ ngày | Must | 1 | S3 | Chưa làm |  | 27/12/2026 |
| US-33 | Tàng Bảo Các | Should | 5 | S3 | Chưa làm |  |  |
| US-34 | Tàng Bảo Các | Should | 1 | S3 | Chưa làm |  |  |
| US-36 | Khởi tạo | Should | 1 | S2 | Chưa làm |  |  |
| US-23 | Mở rộng | Could | 3 | GĐ2 | Chưa làm |  |  |
| US-24 | Nền tảng | Must | 5 | S1 | Xong | Antigravity | 27/12/2026 |
| US-25 | Mở rộng | Won't (MVP) | 5 | GĐ3 | Chưa làm |  |  |
| US-26 | Mở rộng | Won't (MVP) | 5 | GĐ3 | Xong |  | 27/12/2026 |
| US-37 | Ngoại hình | Should | 3 | S2 | Xong | Claude | 27/12/2026 |
| US-38 | Ngoại hình | Should | 3 | S2 | Chưa làm | Claude | 13/12/2026 |
| US-39 | Ngoại hình | Should | 3 | S3 | Chưa làm | Claude | 13/12/2026 |
| US-40 | Ngoại hình | Should | 1 | S3 | Chưa làm | Claude | 13/12/2026 |
| US-41 | Ngoại hình | Could | 2 | S3 | Chưa làm | Antigravity | 13/12/2026 |
| US-42 | Nền tảng | Must | 8 | S1 | Xong | Claude | 27/12/2026 |
| US-43 | Công pháp | Should | 8 | GĐ2 | Xong | Claude | 27/12/2026 |

## US-01 — Nền tảng

Là người phát triển, tôi muốn có khung PWA (Vite + React + TS + Tailwind + Zustand) kết nối Supabase qua biến môi trường, deploy tự động lên Vercel, có một file config tham số, để mọi màn hình dùng chung

- MoSCoW: Must · SP: 3 · Sprint: S1 · Trạng thái: Xong
- Truy vết: NFR-03, NFR-07, NFR-10, NFR-11
- Nhánh: main
- Ghi chú: App đang chạy thật trên Vercel từ 13/12, dùng hằng ngày; PWA cài được (D-37).

```
Given app đã cài lên màn hình chính
When mở app lúc không có mạng
Then vào được màn hình chính trong ≤ 2 giây và xem được dữ liệu tải gần nhất
Và repo không chứa key nào; mọi tham số cân bằng đọc từ config
```

## US-02 — Nền tảng

Là người phát triển, tôi muốn một engine tính toán gồm các hàm thuần (tốc độ R, tu vi treo theo đoạn, phạt, cảnh giới) có unit test, để công thức đúng và tính lại được từ nhật ký

- MoSCoW: Must · SP: 5 · Sprint: S1 · Trạng thái: Xong
- Truy vết: BR-01, BR-02, BR-06, BR-14, NFR-05
- Nhánh: feat/US-02
- Ghi chú: Đã gộp main (13–14/12). Engine dùng cho toàn bộ app; D-41 đổi hệ số tư chất.

```
Given số dư 5.000.000đ, Tam linh căn, không buff
When treo 1 giờ
Then tu vi tăng 70,7 (±0,1)
Và khi đồng hồ máy lùi thì không cộng tu vi; tính lại từ nhật ký ra cùng kết quả
```

## US-03 — Khởi tạo

Là tu sĩ, tôi muốn tạo nhân vật và trắc linh căn ngẫu nhiên có hiệu ứng, để có cảm giác hồi hộp như mở hộp mù

- MoSCoW: Must · SP: 3 · Sprint: S2 · Trạng thái: Chưa làm
- Truy vết: UC-01, FR-01, BR-05

```
Given chưa có nhân vật
When bấm “Đặt tay lên Trắc linh thạch”
Then kết quả được lưu trước khi chạy hiệu ứng; tải lại trang không random lại; random 10.000 lần thử thì mỗi bậc lệch ≤ 1% so với bảng tỷ lệ
```

## US-04 — Khởi tạo

Là tu sĩ, khi tạo tài khoản tôi chỉ cần đặt ngày lương, % mục tiêu, quỹ mục tiêu và số dư ban đầu (không phải nhập số lương), để bắt đầu nhanh

- MoSCoW: Must · SP: 2 · Sprint: S1 · Trạng thái: Chưa làm
- Truy vết: UC-02, FR-02, FR-03, D-11
- Ghi chú: D-20: US dễ (form) → Antigravity, giao sau US-24.

```
Given đang thiết lập
When nhập ngày lương ngoài 1–31 hoặc % ngoài 5–80%
Then báo lỗi ngay tại ô đó
Và màn thiết lập không có ô số tiền lương
```

## US-05 — Số dư

Là tu sĩ, tôi muốn cập nhật số dư bằng một con số trong tối đa 2 chạm, để ghi nhận tiền vừa nạp mà không phiền

- MoSCoW: Must · SP: 3 · Sprint: S2 · Trạng thái: Chưa làm
- Truy vết: UC-03, FR-04, FR-05

```
Given số dư cũ 3.000.000đ
When nhập 5.000.000đ
Then tu vi treo được chốt theo số dư cũ, lưu bản ghi Nạp 2.000.000đ, tốc độ mới áp dụng từ lúc lưu, tiến độ mục tiêu cập nhật
```

## US-06 — Số dư

Là tu sĩ, tôi muốn hoàn tác lần cập nhật vừa nhập nhầm, để không bị phạt oan

- MoSCoW: Must · SP: 1 · Sprint: S2 · Trạng thái: Chưa làm
- Truy vết: FR-06

```
Given vừa cập nhật số dư cách đây ≤ 10 phút
When bấm Hoàn tác
Then số dư, tu vi và chuỗi về như trước, nhật ký ghi thêm bản ghi undo; quá 10 phút thì nút ẩn
```

## US-07 — Số dư

Là tu sĩ, khi rút tiền tôi muốn phải ghi lý do, thấy trước mức phạt và chọn Tịnh tâm 30 giây hoặc chấp nhận tẩu hỏa, để nghĩ lại trước khi tiêu

- MoSCoW: Must · SP: 5 · Sprint: S2 · Trạng thái: Chưa làm
- Truy vết: UC-04, FR-07, FR-08, FR-09, BR-06, BR-12

```
Given số dư 10.000.000đ, đã tích 50.000 tu vi trong cảnh giới, còn 0 lượt miễn phạt
When nhập 8.000.000đ và chọn lý do
Then bị trừ 3.000 tu vi, chuỗi về 0, không rớt đại cảnh giới
Và nếu còn lượt + Tịnh tâm đủ 30 giây thì không bị trừ tu vi; giảm ≤ 50.000đ thì không hỏi lý do
```

## US-08 — Số dư

Là tu sĩ, khi rút để chi đúng quỹ mục tiêu đã đạt, tôi muốn được chúc mừng chứ không bị phạt

- MoSCoW: Should · SP: 2 · Sprint: S3 · Trạng thái: Chưa làm
- Truy vết: BR-07, R-06

```
Given quỹ Laptop 15.000.000đ đã đạt 100%
When rút 14.000.000đ với lý do Chi quỹ mục tiêu
Then không phạt, chuỗi giữ nguyên, quỹ chuyển Hoàn thành, hiện màn Rút viên mãn
```

## US-09 — Số dư

Là tu sĩ, khi số dư tăng bất thường tôi phải thề Tâm ma, để số liệu của chính tôi trung thực

- MoSCoW: Should · SP: 2 · Sprint: S3 · Trạng thái: Chưa làm
- Truy vết: BR-09, R-01

```
Given thu nhập trung bình 3 kỳ gần nhất 10.000.000đ, số dư 5.000.000đ
When nhập 45.000.000đ
Then hiện hộp Lời thề Tâm ma; nếu xác nhận thì 10.000.000đ vượt ngưỡng bị treo tới lần đối soát kế tiếp
Và khi chưa có khoản thu nào thì chưa áp dụng
```

## US-10 — Tu luyện

Là tu sĩ, tôi muốn mở app là thu được linh khí treo và điểm danh giữ chuỗi, để thấy tiền đang “làm việc” cho mình

- MoSCoW: Must · SP: 3 · Sprint: S2 · Trạng thái: Chưa làm
- Truy vết: UC-05, FR-10, FR-11, BR-01, BR-03

```
Given lần thu trước cách đây 100 giờ
When mở app và bấm Thu
Then chỉ nhận tu vi của 72 giờ; điểm danh +10 và +2 mỗi ngày chuỗi (tối đa 20); ngày tính theo giờ Việt Nam
```

## US-11 — Hằng ngày

Là tu sĩ, tôi muốn mỗi sáng chọn một Tâm ma để nhịn và tối xác nhận, để cắt dần tiêu vặt

- MoSCoW: Must · SP: 2 · Sprint: S2 · Trạng thái: Chưa làm
- Truy vết: UC-06, UC-15, FR-12

```
Given hôm nay đã chọn Tâm ma Trà sữa 45.000đ
When tối bấm Đã nhịn
Then +20 tu vi và 45.000đ vào Quỹ chờ nạp; bấm Thất bại thì không phạt; mỗi ngày một nhiệm vụ
```

## US-12 — Hằng ngày

Là tu sĩ, tôi muốn được nhắc chuyển tiền trong Quỹ chờ nạp vào tài khoản tiết kiệm, để tiền nhịn được thành tiền thật

- MoSCoW: Should · SP: 1 · Sprint: S3 · Trạng thái: Chưa làm
- Truy vết: FR-13

```
Given Quỹ chờ nạp ≥ 100.000đ
When mở màn hình chính
Then thấy nhắc chuyển khoản; cập nhật số dư tăng thì quỹ giảm tương ứng
```

## US-13 — Hằng ngày

Là tu sĩ, tôi muốn ghi nhanh một khoản chi trong ≤ 3 chạm, để biết tiền đi đâu

- MoSCoW: Should · SP: 2 · Sprint: S3 · Trạng thái: Chưa làm
- Truy vết: UC-07, FR-14

```
Given đang ở màn hình chính
When bấm Ghi chi, nhập số tiền, chọn nhóm
Then khoản chi được lưu; 3 lần đầu trong ngày +5 tu vi mỗi lần
```

## US-14 — Hằng ngày

Là tu sĩ, tôi muốn xem % thu nhập kỳ này đã để dành, % quỹ mục tiêu và số kỳ liên tiếp có để dành, để biết mình còn cách đích bao xa

- MoSCoW: Must · SP: 2 · Sprint: S3 · Trạng thái: Chưa làm
- Truy vết: UC-08, FR-15, BR-13, BO-01..03

```
Given kỳ này đã ghi nhận thu 10.000.000đ, mục tiêu 20%, đã gửi ròng 1.500.000đ
When mở thẻ Tiến độ
Then thấy 75% mục tiêu kỳ (còn 500.000đ); ghi thêm nguồn thu thì mục tiêu tăng tương ứng; rút viên mãn không bị trừ vào tiền gửi ròng
```

## US-15 — Hằng ngày

Là tu sĩ, khi vừa nhập khoản thu tôi muốn thấy số tiền gợi ý nên để dành và được thưởng nếu nạp sớm, để tự trả cho mình trước

- MoSCoW: Must · SP: 2 · Sprint: S3 · Trạng thái: Chưa làm
- Truy vết: FR-21, BR-08, D-11

```
Given vừa ghi nhận khoản thu 10.000.000đ, mục tiêu 20%
When màn Phát Bổng hiện ra
Then gợi ý để dành 2.000.000đ
Và nếu gửi ròng ≥ gợi ý trong 48 giờ thì Linh khí triều dâng ×2 trong 7 ngày, mỗi kỳ tối đa 1 lần
```

## US-16 — Cảnh giới

Là tu sĩ, tôi muốn thấy cảnh giới, thanh tu vi và checklist điều kiện độ kiếp còn thiếu, để biết cần làm gì tiếp

- MoSCoW: Must · SP: 2 · Sprint: S3 · Trạng thái: Chưa làm
- Truy vết: FR-16, BR-02, BR-04

```
Given đủ tu vi lên Kết Đan nhưng tuổi đạo mới 48 ngày
When mở màn Cảnh giới
Then nút Độ kiếp bị khóa và hiện “còn 12 ngày tuổi đạo”
```

## US-17 — Cảnh giới

Là tu sĩ, khi đột phá tôi muốn mở một hộp mù huân chương có hiệu ứng theo độ hiếm, để mỗi cột mốc kỷ luật đều có phần thưởng bất ngờ

- MoSCoW: Must · SP: 3 · Sprint: S3 · Trạng thái: Chưa làm
- Truy vết: UC-09, FR-17, BR-10

```
Given đã 3 hộp liên tiếp dưới Huyền phẩm
When đột phá và mở hộp
Then ra tối thiểu Huyền phẩm; kết quả lưu trước hiệu ứng; trùng thì đổi 5% ngưỡng thành tu vi; tổng buff không quá 30%
```

## US-18 — Cảnh giới

Là tu sĩ, tôi muốn xem bộ sưu tập huân chương đã có và còn ẩn, để có mục tiêu sưu tầm

- MoSCoW: Should · SP: 2 · Sprint: S3 · Trạng thái: Chưa làm
- Truy vết: FR-18

```
Given đã có 3/14 huân chương
When mở Bộ sưu tập
Then thấy 3 cái có tên và hiệu ứng, 11 cái còn lại hiện dấu ? kèm độ hiếm
```

## US-19 — Đối soát

Là tu sĩ, cuối tháng tôi muốn đối soát số dư kèm ảnh chụp, để nhận thưởng và đủ điều kiện độ kiếp

- MoSCoW: Should · SP: 3 · Sprint: S3 · Trạng thái: Chưa làm
- Truy vết: UC-10, FR-19, LI-03

```
Given đang trong 7 ngày cuối tháng và tháng này chưa đối soát
When nhập số dư và chọn ảnh
Then +15% tu vi đã tích trong tháng, ảnh chỉ lưu trên máy (tự xóa sau 90 ngày), sau đó nhắc sao lưu
```

## US-20 — Đối soát

Là tu sĩ có linh căn kém, tôi muốn dùng Tẩy Tủy Đan nhận được nhờ tiết kiệm đều, để có cơ hội nâng tư chất

- MoSCoW: Could · SP: 2 · Sprint: GĐ2 · Trạng thái: Chưa làm
- Truy vết: UC-11, FR-22, BR-11, D-06

```
Given Ngũ linh căn, 3 kỳ liên tiếp đạt mục tiêu
When dùng đan lần đầu
Then lên ít nhất Tứ linh căn; các lần sau không bao giờ thấp hơn bậc cũ
```

## US-21 — Dữ liệu

Là tu sĩ, tôi muốn xuất và nhập lại file sao lưu JSON, để không mất tiến độ khi đổi máy hoặc xóa trình duyệt

- MoSCoW: Must · SP: 2 · Sprint: S3 · Trạng thái: Chưa làm
- Truy vết: UC-12, FR-20, NFR-06, R-04

```
Given có file sao lưu schemaVersion cũ
When nhập trên máy mới
Then toàn bộ nhân vật, nhật ký, huân chương khôi phục đủ và tu vi tính lại khớp
```

## US-22 — Dữ liệu

Là tu sĩ, tôi muốn xóa toàn bộ dữ liệu với xác nhận hai bước, để làm lại từ đầu khi cần

- MoSCoW: Must · SP: 1 · Sprint: S3 · Trạng thái: Chưa làm
- Truy vết: FR-23

```
Given đang ở Cài đặt
When bấm Xóa dữ liệu và gõ đúng chữ XÓA
Then mọi bảng và ảnh bị xóa, app về màn tạo nhân vật
```

## US-27 — Thu nhập

Là tu sĩ, đến ngày lương tôi muốn app hỏi “Lương về bao nhiêu?” và ghi nhận số tiền thực nhận, để mục tiêu để dành tính đúng theo tiền thật về tay

- MoSCoW: Must · SP: 3 · Sprint: S2 · Trạng thái: Chưa làm
- Truy vết: UC-13, FR-24, BR-15, D-11

```
Given nguồn thu Lương có ngày 10, hôm nay là ngày 10
When mở app
Then hiện hộp hỏi số tiền thực nhận (bỏ qua được, hỏi lại khi mở app lần sau, tối đa 3 ngày)
Và nhập 9.800.000đ thì ghi một khoản thu và mở màn Phát Bổng
```

## US-28 — Thu nhập

Là tu sĩ, tôi muốn thêm nguồn thu khác (tên, ngày nhận trong tháng) và sửa ngày lương bất kỳ lúc nào, vì tôi có thu nhập vào nhiều ngày trong tháng

- MoSCoW: Should · SP: 3 · Sprint: S3 · Trạng thái: Chưa làm
- Truy vết: UC-13, FR-25, D-11

```
Given đã có nguồn Lương ngày 10
When thêm nguồn Freelance ngày 25 và sửa ngày lương sang ngày 5
Then ngày 5 và ngày 25 đều hỏi số tiền thực nhận
Và các khoản thu đã ghi trước đó giữ nguyên; tối đa 5 nguồn thu
```

## US-29 — Nền tảng

Là Sponsor, tôi muốn mọi bảng có RLS theo user_id và schema được tạo bằng file migration SQL lưu trong repo, để không ai đọc được dữ liệu tài chính của người khác

- MoSCoW: Must · SP: 2 · Sprint: S1 · Trạng thái: Xong
- Truy vết: INV-08, NFR-04, NFR-11, R-09
- Nhánh: main (đã gộp)
- Ghi chú: Đã chạy trên Supabase thật (dự án tich-tieu-thanh-tien, Seoul): rls_check.sql ra “US-29: RLS đạt”; 15 bảng, 15 bật RLS, 54 policy, anon 0 quyền. .env.local đã có URL + publishable key.

```
Given 2 tài khoản thử A và B
When A dùng anon key đọc bảng balance_records của B
Then nhận 0 dòng; ghi vào dữ liệu của B bị từ chối
Và chạy lại file migration trên dự án trống ra đúng schema
```

## US-30 — Nền tảng

Là tu sĩ, khi Supabase không phản hồi tôi muốn thấy thông báo rõ và không mất số đang nhập, để không tưởng app hỏng

- MoSCoW: Should · SP: 1 · Sprint: S3 · Trạng thái: Chưa làm
- Truy vết: FR-27, R-08

```
Given dự án Supabase đang bị tạm dừng
When mở app hoặc bấm Lưu số dư
Then thấy thông báo “Máy chủ đang tạm dừng” kèm nút Thử lại; số vừa nhập vẫn còn trong ô
```

## US-35 — Nền tảng

Là Sponsor, tôi muốn một API giữ kết nối Supabase được Vercel Cron gọi 08:00 mỗi ngày, để dự án miễn phí không bị tạm dừng như SIU Chinese

- MoSCoW: Must · SP: 1 · Sprint: S1 · Trạng thái: Chưa làm
- Truy vết: NFR-12, R-08, D-16
- Ghi chú: D-20: US khó → Dev Claude, làm sau US-02. Quản lý dự án viết thẻ.

```
Given app đã lên production (nhánh main)
When đến 08:00 giờ Việt Nam
Then Vercel Cron gọi endpoint giữ kết nối, Supabase nhận 1 truy vấn nhẹ, log Vercel ghi thành công
Và endpoint không dùng service_role key, không trả về dữ liệu người dùng
```

## US-31 — Nhiệm vụ ngày

Là tu sĩ, tôi muốn một bảng 5 nhiệm vụ ngày (Điểm danh, Nhịn Tâm ma, Tiểu mục tiêu tiết kiệm, Rèn thân, Tự vấn) làm xong dưới 2 phút và nhận Điểm cống hiến, để mỗi ngày đều thấy mình đạt được gì đó

- MoSCoW: Must · SP: 3 · Sprint: S3 · Trạng thái: Chưa làm
- Truy vết: UC-15, FR-28, FR-29, FR-30, BR-16, D-14
- Ghi chú: D-48: nhiệm vụ ngày còn 3 (Điểm danh, Nhịn Tâm ma, Tự vấn). Rèn thân và Tiểu mục tiêu chuyển sang Công pháp (thói quen Hít đất, Tích Tiểu). Viết lại tiêu chí khi Rà Backlog.

```
Given hôm nay đặt tiểu mục tiêu 20.000đ và Rèn thân 10 cái
When cập nhật số dư tăng 50.000đ
Then tiểu mục tiêu tự chuyển Xong, +20 CH được cộng sau 10 phút
Và bấm Xong ở Rèn thân thì +5 CH ngay; không tick tay được tiểu mục tiêu; qua 00:00 thì bảng đặt lại, không phạt
```

## US-32 — Nhiệm vụ ngày

Là tu sĩ, khi xong đủ 5/5 tôi muốn được thưởng viên mãn và thấy chuỗi 7 ngày, để muốn giữ nhịp mỗi ngày

- MoSCoW: Must · SP: 1 · Sprint: S3 · Trạng thái: Chưa làm
- Truy vết: FR-28, BR-16
- Ghi chú: D-48: viên mãn khi xong đủ 3/3 (+15 CH), mốc 7 ngày +100 CH.

```
Given đã viên mãn 6 ngày liên tiếp
When hôm nay xong việc thứ 5
Then +15 CH viên mãn và +100 CH chuỗi, lịch 7 ô đầy rồi đếm lại từ 0
```

## US-33 — Tàng Bảo Các

Là tu sĩ, tôi muốn dùng Điểm cống hiến mua khung và vật lưu niệm, trang bị khung lên thẻ nhân vật và bày vật lưu niệm trong Động phủ, để có thứ để khoe sự đều đặn

- MoSCoW: Should · SP: 5 · Sprint: S3 · Trạng thái: Chưa làm
- Truy vết: UC-16, FR-31, BR-17, INV-10

```
Given có 320 CH, chưa đạt Kết Đan
When mua Khung Trúc Lâm (300 CH)
Then còn 20 CH, khung vào kho và trang bị được
Và Khung Kết Đan hiện khóa kèm điều kiện; không có nút bán lại
```

## US-34 — Tàng Bảo Các

Là người phát triển, tôi muốn danh mục đồ nằm trong config (shop.catalog), để thêm đồ mới mà không sửa code

- MoSCoW: Should · SP: 1 · Sprint: S3 · Trạng thái: Chưa làm
- Truy vết: NT-07, FR-31

```
Given thêm 1 mục mới vào shop.catalog
When deploy lại
Then món đó hiện trong Tàng Bảo Các đúng giá và điều kiện, không sửa file component nào
```

## US-36 — Khởi tạo

Là tu sĩ mới, tôi muốn được dẫn từng nhịp qua Lời dẫn nhập môn (khai danh, trắc linh căn, chọn nhịp giữ mình, bến đỗ đầu tiên), để bắt đầu nhẹ nhàng, không thấy như đang điền biểu mẫu

- MoSCoW: Should · SP: 1 · Sprint: S2 · Trạng thái: Chưa làm
- Truy vết: FR-32, UC-01, UC-02, D-17

```
Given chưa có nhân vật
When đi qua 7 nhịp và bấm Bước vào Động phủ
Then nhân vật, linh căn, ngày lương, % mục tiêu, quỹ mục tiêu và số dư đầu được lưu đúng quy tắc UC-01, UC-02
Và linh căn lưu trước hiệu ứng; không có ô số tiền lương; quay lại nhịp trước không random lại linh căn
```

## US-23 — Mở rộng

Là tu sĩ, tôi muốn nhận thông báo đẩy vào ngày lương, để không quên nạp ngay cả khi không mở app

- MoSCoW: Could · SP: 3 · Sprint: GĐ2 · Trạng thái: Chưa làm
- Truy vết: Ngoài phạm vi MVP

```
Given đã cài PWA và cho phép thông báo
When tới 8:00 ngày lương
Then nhận đúng 1 thông báo Phát Bổng
```

## US-24 — Nền tảng

Là tu sĩ, tôi muốn đăng ký, đăng nhập bằng email và mật khẩu, để dữ liệu nằm an toàn trên Supabase và mở được trên máy khác

- MoSCoW: Must · SP: 5 · Sprint: S1 · Trạng thái: Xong
- Truy vết: UC-14, FR-26, D-12
- Nhánh: feat/US-24
- Ghi chú: Đã lên production. D-43 (25/12) làm lại màn bắt đầu: đăng nhập/đăng ký 2 tab, quên mật khẩu, gửi lại email. Đăng ký công khai đang MỞ theo chủ ý (app cho nhiều người, có Bảng xếp hạng).

```
Given chưa đăng nhập
When nhập đúng email và mật khẩu
Then vào được app và thấy đúng dữ liệu của mình trên cả điện thoại lẫn máy tính
Và sau khi tạo tài khoản Sponsor, đăng ký công khai bị tắt
```

## US-25 — Mở rộng

Là tu sĩ, tôi muốn xem quảng cáo thưởng thật thay cho Tịnh tâm để miễn phạt, để sản phẩm có nguồn thu

- MoSCoW: Won't (MVP) · SP: 5 · Sprint: GĐ3 · Trạng thái: Chưa làm
- Truy vết: D-03, R-07, C-04

```
Sẽ viết sau khi rà soát nền tảng quảng cáo và pháp lý
```

## US-26 — Mở rộng

Là tu sĩ, tôi muốn xem bảng xếp hạng theo % thu nhập tiết kiệm, để thi đua công bằng với bạn bè

- MoSCoW: Won't (MVP) · SP: 5 · Sprint: GĐ3 · Trạng thái: Xong
- Truy vết: Giai đoạn 3
- Ghi chú: Thay bằng D-31: 3 bảng Phong Thần / Thiên Tài / Đạo Tâm, không xếp theo số tiền; migration đã chạy 27/12.

```
Không xếp theo số tiền tuyệt đối
```

## US-37 — Ngoại hình

Là tu sĩ, tôi muốn Động phủ như một bức tranh tu tiên: nền theo cảnh giới, nhân vật toàn thân mặc ngoại trang đang chọn, khung avatar, thú cưng bên cạnh, hiện tư chất (linh căn) và cảnh giới, để thấy nhân vật của mình lớn lên mỗi ngày

- MoSCoW: Should · SP: 3 · Sprint: S2 · Trạng thái: Xong
- Truy vết: D-21, FR-16, UC-05
- Nhánh: feat/US-37
- Ghi chú: Đã gộp main và lên Vercel; Động phủ làm lại tiếp ở D-23, D-34, D-35.

```
Given nhân vật nữ, Trúc Cơ, mặc Thanh Sam, khung Trúc Lâm, thú Kim Thiềm
When mở Động phủ trên điện thoại 360px
Then thấy nền Trúc Cơ, ảnh toàn thân nữ Thanh Sam, khung và thú đúng món đang trang bị, tên cảnh giới + tiểu cảnh giới và linh căn
Và các thẻ số dư, Tụ Linh Trận, nhiệm vụ vẫn bấm được, không cuộn ngang
```

## US-38 — Ngoại hình

Là người phát triển, tôi muốn danh mục đồ ngoại hình (ngoại trang nam/nữ, khung, thú cưng, trang bị) nằm trong config và kho đồ lưu trên Supabase, nhân vật có giới tính, để thêm đồ mới không phải sửa code

- MoSCoW: Should · SP: 3 · Sprint: S2 · Trạng thái: Chưa làm
- Truy vết: D-21, NT-07, INV-08, INV-10
- Ghi chú: Mở rộng inventory.item_type (outfit, frame, pet, equipment) bằng migration mới; thêm characters.gender. Mở rộng US-33 (Tàng Bảo Các) cho ngoại trang và thú cưng.

```
Given thêm 1 ngoại trang mới vào config
When deploy lại
Then món đó hiện trong kho và Tàng Bảo Các đúng giá, đúng điều kiện mở khóa, có ảnh nam/nữ
Và món đồ không làm đổi tốc độ tu luyện; kho đồ có RLS theo user_id
```

## US-39 — Ngoại hình

Là tu sĩ, tôi muốn mở Hộp mù ngoại hình bằng Điểm cống hiến có hiệu ứng theo độ hiếm, để mỗi lần tích đủ CH đều có cảm giác hồi hộp

- MoSCoW: Should · SP: 3 · Sprint: S3 · Trạng thái: Chưa làm
- Truy vết: D-21, INV-03, INV-04, INV-10
- Ghi chú: Bảng tỷ lệ và giá hộp: Claude đề xuất trong GDD, Sponsor duyệt trước khi code. Trùng đồ: đổi lại một phần CH.

```
Given có đủ CH cho 1 hộp
When bấm Mở hộp
Then trừ CH, kết quả random bằng crypto.getRandomValues được lưu trước hiệu ứng; tải lại trang không random lại
Và random 10.000 lần thì mỗi độ hiếm lệch ≤ 1% so với bảng tỷ lệ trong config; không mở được bằng tiền thật hay quảng cáo
```

## US-40 — Ngoại hình

Là tu sĩ, khi đột phá đại cảnh giới tôi muốn nhận ngay ngoại trang của cảnh giới đó, để đột phá có phần thưởng nhìn thấy được

- MoSCoW: Should · SP: 1 · Sprint: S3 · Trạng thái: Chưa làm
- Truy vết: D-21, UC-09
- Ghi chú: Làm cùng hoặc sau US-17.

```
Given vừa đột phá Trúc Cơ
When màn đột phá đóng lại
Then Kim Lân Tiên Bào (đúng giới tính) vào kho, có nút Mặc ngay; đột phá lại không nhận trùng
```

## US-41 — Ngoại hình

Là tu sĩ, tôi muốn có các ô trang bị (vũ khí, giáp, pháp bảo…) hiển thị như Động phủ SIU, để chuẩn bị cho hệ chỉ số và chiến đấu sau này

- MoSCoW: Could · SP: 2 · Sprint: S3 · Trạng thái: Chưa làm
- Truy vết: D-21
- Ghi chú: Ảnh lấy từ D:\SIU-CHINESE-2.2\src\assets\images (Claude chọn, đổi tên, nén). Chỉ số và chiến đấu: D- riêng sau.

```
Given đã có món trang bị trong kho
When mở Động phủ
Then ô trang bị hiện ảnh và tên món đang mang; chưa có chỉ số nào và không ảnh hưởng tu vi
```

## US-42 — Nền tảng

Là tu sĩ, tôi muốn mọi thao tác trên app (thiết lập, số dư, thu linh khí, nhiệm vụ, mua và trang bị đồ) được lưu thật trên Supabase khi đã đăng nhập, để tải lại hay đổi máy không mất gì

- MoSCoW: Must · SP: 8 · Sprint: S1 · Trạng thái: Xong
- Truy vết: D-12, NFR-05, INV-04, INV-06, INV-08
- Nhánh: feat/US-42
- Ghi chú: Đã gộp main + deploy, mọi thao tác lưu Supabase. Site URL đã đổi sang vercel.app. 27/12: 3 biến NEXT_PUBLIC_SUPABASE_* đã bật cho cả Preview (Sponsor xác minh email).

```
Given đã đăng nhập và hoàn tất Thiết lập
When cập nhật số dư, thu linh khí, làm nhiệm vụ, mua và trang bị 1 món
Then mỗi thao tác ghi đúng bảng Supabase; tải lại trang hoặc đăng nhập máy khác ra đúng trạng thái
Và tu vi trong characters bằng tổng cultivation_events; nhãn Chế độ demo biến mất
```

## US-43 — Công pháp

Là tu sĩ, tôi muốn luyện thói quen tốt qua các cuốn Công pháp có sẵn thói quen (bộ 50 cuốn: 10 dòng × 5 cấp, cấp càng cao càng khó), nhận khi nhập môn hoặc mua ở Tàng Kinh Các, luyện 1 chạm mỗi ngày và xem thống kê; tàn thư thì tự đặt tên và thói quen, để tiết kiệm chỉ là một phần của việc tu luyện bản thân

- MoSCoW: Should · SP: 8 · Sprint: GĐ2 · Trạng thái: Xong
- Truy vết: YT-13, D-47, D-48, D-49, PROJECT_RULES 6aa–6ac
- Nhánh: main
- Ghi chú: D-47 (47904fd), D-48 (0a8d104, 24706c3), D-49 (0ffa1fc, 1a0224a, dc2dd49) đã lên main. 168/168 test, ảnh 360px. Tài khoản Sponsor đã reset Công pháp 27/12 (sao lưu sao_luu.cong_phap_truoc_reset_20261227).

```
Given vừa nhập môn
When mở tab Công pháp
Then nhận 3 cuốn khác dòng (tối đa Huyền cấp), mỗi cuốn có sẵn thói quen và mức theo cấp/phẩm (ví dụ Hít đất Hoàng 10–50 cái), chỉ chỉnh mốc, ngày, giờ
Và luyện 1 chạm được CH + tu vi (trần 150/ngày), hợp linh căn ×1,15; ngộ đạo lên cuốn cùng dòng cấp trên; tàn thư tự đặt tên và thói quen; mua tối đa 10 cuốn một lượt
```
