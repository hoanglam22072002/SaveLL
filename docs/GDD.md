> Bản xuất tab "GDD – Kinh tế game" từ bộ tài liệu LamDH_09-12-2026_Bo_tai_lieu_BA_Tich_Tieu_Thanh_Tien (https://claude.ai/artifact/ByKK8w8GqFuCoeEjfQZAEP#47fc97b0-0be9) ngày 28/12/2026, bộ tài liệu phiên bản 0.48. Không sửa tay — sửa bản gốc rồi xuất lại.

# GDD — Kinh tế game Tích Tiểu Thành Tiên

Mọi con số dưới đây là tham số cấu hình, mô phỏng sơ bộ, sẽ cân bằng lại sau tháng dùng thật đầu tiên. Bảng linh căn là bản tạm, chờ đối chiếu với hệ tư chất của SIU (D-10).

## Vòng lặp lõi

*Diagram: Tiền giữ càng lâu, tu vi càng nhiều, mỗi tháng lặp lại một vòng (vòng lặp lõi · 7 bước, lặp mỗi kỳ lương)*

Ngày Phát Bổng · nhập số tiền thực nhận\
Nạp vào Túi Càn Khôn · chuyển khoản ở ngân hàng\
Cập nhật số dư · chỉ nhập 1 con số\
Tụ Linh Trận · số dư sinh tu vi mỗi giờ\
Đủ điều kiện độ kiếp · tu vi, tuổi đạo, kỷ luật\
Đột phá cảnh giới · mở huân chương hộp mù\
Việc hằng ngày · 5 nhiệm vụ, dưới 2 phút\
tháng sau\
tối đa 60 tu vi/ngày

Nguồn tu vi chính là số dư được giữ trong Túi Càn Khôn. Việc hằng ngày chỉ góp phần nhỏ và giữ thói quen mở app. Khi số dư giảm, app chuyển sang luồng rút tiền (mục Rút tiền).

## Quy đổi thế giới tu tiên ↔ tài chính thật

Mỗi khái niệm trong game đều ứng với một hành vi tài chính thật. Khái niệm nào không có hành vi thật tương ứng thì không đưa vào MVP.

| Trong game | Ngoài đời thật | Cách app ghi nhận |
| --- | --- | --- |
| Túi Càn Khôn | Tài khoản hoặc ví tiết kiệm riêng | Người dùng khai báo một lần khi thiết lập |
| Linh thạch | Số dư trong tài khoản đó (1 linh thạch = 1.000đ) | Con số số dư mới nhất |
| Nạp linh thạch | Chuyển tiền vào tài khoản tiết kiệm | Số dư mới > số dư cũ |
| Linh khí / tu vi | Thời gian giữ tiền không rút | Tính theo giờ từ số dư đang giữ |
| Đột phá cảnh giới | Một cột mốc kỷ luật (đủ tu vi + đủ thời gian + đạt mục tiêu tháng) | Người dùng bấm Đột phá khi đủ điều kiện |
| Tẩu hỏa nhập ma | Rút tiền tiết kiệm không được miễn phạt | Số dư mới < số dư cũ |
| Tâm ma | Món hay tiêu vặt (trà sữa, đồ ăn vặt, mua online…) | Nhiệm vụ “nhịn” hằng ngày |
| Thiên kiếp đối soát | Tự chụp số dư cuối tháng | Ảnh lưu trên máy, không tải lên đâu |
| Ngày Phát Bổng | Ngày nhận lương hoặc một khoản thu khác | Ngày nhận của từng nguồn thu; đến ngày đó app hỏi số tiền thực nhận |
| Điểm cống hiến (CH) | Thói quen tốt mỗi ngày (nhiệm vụ ngày); không phải tiền | Sổ CH riêng, không liên quan số dư |
| Tàng Bảo Các | Phần thưởng tự chọn cho sự đều đặn; chỉ đồ trang trí | Mua bằng CH, không bao giờ bằng linh thạch hay tiền thật |

## Công thức tu vi

Tu vi sinh ra mỗi giờ theo **căn bậc hai của số dư**. Tiết kiệm nhiều vẫn nhanh hơn, nhưng không nhanh gấp bội. Nhờ vậy người gửi 1 triệu/tháng vẫn thấy mình tiến bộ, còn người khai khống 1 tỷ không vượt xa.

```latex
R = 10 \times \sqrt{\frac{\min(S,\ 24 \times TN_{tb})}{100\,000}} \times H_{lc} \times (1 + B)
```

- R: tu vi mỗi giờ.
- S: số dư hiện tại (đồng). Tính tối đa bằng 24 lần thu nhập trung bình một kỳ (TN\_tb, trung bình 3 kỳ gần nhất) để chặn khai khống. Trước khi có khoản thu đầu tiên thì chưa áp trần; cổng thời gian vẫn giữ tốc độ lên cấp.
- H\_lc: hệ số linh căn (0,8 → 1,6).
- B: tổng buff từ huân chương, trần +30%.
- Tu vi treo tích trong “Tụ Linh Trận” tối đa 72 giờ, cần mở app để thu. Giới hạn 72 giờ (thay vì 24) để người dùng bận 1–2 ngày không bị phạt. Giá trị thật vẫn là giữ tiền, không phải mở app.
- Việc hằng ngày cộng thêm tối đa khoảng 60 tu vi mỗi ngày (chi tiết ở mục Việc hằng ngày).

**Mô phỏng sơ bộ** (gửi đều vào ngày lương, không rút, đủ việc hằng ngày, chưa tính cổng thời gian). Đơn vị: số tháng để đạt ngưỡng tu vi.

| Kịch bản | Trúc Cơ | Kết Đan | Nguyên Anh | Hóa Thần |
| --- | --- | --- | --- | --- |
| Gửi 1 triệu/tháng, Tam linh căn (×1,0) | 0,8 | 3,0 | 8,2 | 17,6 |
| Gửi 2 triệu/tháng, Ngũ linh căn (×0,8) | 0,7 | 2,7 | 7,5 | 16,2 |
| Gửi 2 triệu/tháng, Tam linh căn (×1,0) | 0,6 | 2,3 | 6,4 | 14,0 |
| Gửi 2 triệu/tháng, Thiên linh căn (×1,6) | 0,4 | 1,6 | 4,6 | 10,1 |
| Gửi 5 triệu/tháng, Tam linh căn (×1,0) | 0,4 | 1,6 | 4,7 | 10,2 |

Cách đọc: với mức gửi phổ biến 2 triệu/tháng, người dùng lên Trúc Cơ trong tháng đầu và Kết Đan quanh tháng thứ 3. Tháng thứ 3 cũng là mốc đánh giá BO. Gửi gấp 2,5 lần chỉ nhanh hơn khoảng 1,4 lần.

## Cảnh giới và cổng thời gian

Tiến lên một đại cảnh giới cần đủ **ba thứ cùng lúc**: đủ tu vi, đủ tuổi đạo (số ngày kể từ khi lập tài khoản) và đạt điều kiện Thiên kiếp. Cổng tuổi đạo được đặt sát tốc độ của người gửi thật 2 triệu/tháng, nên người khai khống không vượt được người trung thực.

Mỗi đại cảnh giới chia 3 tiểu cảnh giới (Sơ kỳ / Trung kỳ / Hậu kỳ) ở mốc 0% / 33% / 66% khoảng tu vi. Tiểu cảnh giới tự lên, không có hộp mù.

| Đại cảnh giới | Tu vi tích lũy | Tuổi đạo tối thiểu | Điều kiện Thiên kiếp | Phần thưởng |
| --- | --- | --- | --- | --- |
| Luyện Khí | 0 | 0 ngày | — | Trắc linh căn (hộp mù đầu tiên) |
| Trúc Cơ | 20.000 | 14 ngày | Có ít nhất 1 lần nạp linh thạch | 1 huân chương |
| Kết Đan | 100.000 | 60 ngày | Chuỗi không bị phạt ≥ 30 ngày + đạt % mục tiêu ít nhất 1 tháng | 1 huân chương, tối thiểu Linh phẩm |
| Nguyên Anh | 400.000 | 150 ngày | Chuỗi ≥ 60 ngày + đối soát ≥ 2 lần | 1 huân chương, tối thiểu Linh phẩm |
| Hóa Thần | 1.200.000 | 330 ngày | Chuỗi ≥ 90 ngày + đối soát ≥ 4 lần | 1 huân chương, tối thiểu Huyền phẩm |
| Luyện Hư | 3.000.000 | 540 ngày | Chuỗi ≥ 120 ngày + đối soát ≥ 6 lần | 1 huân chương, tối thiểu Huyền phẩm |
| Hợp Thể | 7.000.000 | 720 ngày | Chuỗi ≥ 150 ngày + đối soát ≥ 9 lần | 1 huân chương, tối thiểu Địa phẩm |
| Đại Thừa | 15.000.000 | 1.000 ngày | Chuỗi ≥ 180 ngày + đối soát ≥ 12 lần | 1 huân chương, tối thiểu Địa phẩm |
| Độ Kiếp | 30.000.000 | 1.460 ngày | Quỹ mục tiêu đạt ≥ 3 lần | Danh hiệu Phi Thăng + 1 huân chương Thiên phẩm |

Đột phá cần thêm 1 viên đan đúng cảnh giới và có tỉ lệ thành công, từ 80% (Trúc Cơ) giảm dần tới 30% (Độ Kiếp); Hộ Mạch Đan cộng 15%, tối đa 95% (D-24, tham số `breakthrough.*`). Thất bại luôn mất đan và rơi vào 1 trong 3 mức (D-30, sửa INV-05):

| Mức thất bại | Tỉ lệ | Mất tu vi | Rớt cảnh giới |
| --- | --- | --- | --- |
| Kinh mạch chấn động | 70% | 5% phần tu vi vượt ngưỡng cảnh giới hiện tại | Không |
| Lôi kiếp phản phệ | 25% | 30% phần tu vi vượt ngưỡng | Không |
| Đạo cơ tổn hại | 5% | 70% tổng tu vi | Có, nếu tu vi rơi dưới ngưỡng cảnh giới hiện tại; tối đa 1 đại cảnh giới, tu vi không xuống dưới ngưỡng cảnh giới liền dưới |

Luyện Khí không có cảnh giới để rớt. Tỉ lệ các mức phải hiện cho người chơi trước khi độ kiếp. Đột phá lại một cảnh giới đã từng đạt vẫn nhận huân chương mới như lần đầu.

## Linh căn (tư chất) ngẫu nhiên

Linh căn được random một lần khi lập tài khoản (màn “Trắc linh thạch”). Người có linh căn tốt nhất chỉ tu luyện nhanh gấp 2 lần người kém nhất, đủ để tạo cảm xúc hộp mù mà không khiến ai bỏ cuộc. **Đây là bảng tạm. Khi có hệ tư chất SIU sẽ khớp lại tên bậc và tỷ lệ (Q-02).**

| Bậc linh căn | Tỷ lệ ra | Hệ số tu luyện | Thuộc tính |
| --- | --- | --- | --- |
| Thiên linh căn | 2% | ×1,6 | 1 hệ thuần (Kim/Mộc/Thủy/Hỏa/Thổ) |
| Biến dị linh căn | 6% | ×1,4 | 1 hệ biến dị (Lôi/Băng/Phong) |
| Song linh căn | 17% | ×1,2 | 2 hệ |
| Tam linh căn | 35% | ×1,0 | 3 hệ |
| Tứ linh căn | 28% | ×0,9 | 4 hệ |
| Ngũ linh căn (tạp linh căn) | 12% | ×0,8 | 5 hệ |

**Thiên phú theo hệ chủ đạo** (hệ đầu tiên khi random). Thiên phú chỉ cộng nhỏ (+5% hoặc tương đương), mục đích là gắn mỗi hệ với một thói quen tài chính:

| Hệ | Thiên phú | Thói quen được khuyến khích |
| --- | --- | --- |
| Kim | +5% thưởng đối soát Thiên kiếp | Kiểm tra số dư hằng tháng |
| Mộc | +5% tu vi từ điểm danh | Mở app đều |
| Thủy | +5% tốc độ khi chuỗi không rút ≥ 30 ngày | Giữ tiền lâu |
| Hỏa | +5% thưởng nhiệm vụ nhịn | Cắt tiêu vặt |
| Thổ | Giảm 10% mức phạt tẩu hỏa | Vững vàng khi gặp biến cố |
| Lôi | +5% tốc độ tu luyện trong thời gian Linh khí triều dâng | Trả cho mình trước |
| Băng | +5% tốc độ khi tháng trước không rút lần nào | Đóng băng tiền tiết kiệm |
| Phong | +5% thưởng ghi chi tiêu | Biết tiền đi đâu |

## Huân chương hộp mù

Mỗi lần đột phá đại cảnh giới mở được 1 hộp mù chứa 1 huân chương ngẫu nhiên. Ngoài đột phá ra không có cách nào khác để có hộp: không mua, không xem quảng cáo, không đổi (C-03).

| Độ hiếm | Tỷ lệ gốc | Hiệu ứng mỗi huân chương | Hiệu ứng mở hộp |
| --- | --- | --- | --- |
| Phàm phẩm | 50% | +1% tốc độ tu luyện | Khói xám |
| Linh phẩm | 30% | +2% | Ánh xanh |
| Huyền phẩm | 14% | +4% | Ánh tím, rung nhẹ |
| Địa phẩm | 5% | +6% | Ánh vàng, chữ chạy |
| Thiên phẩm | 1% | +10% | Sấm sét toàn màn hình |

**Luật rơi:**

- Sàn theo cảnh giới: cảnh giới càng cao, độ hiếm tối thiểu càng cao (xem bảng Cảnh giới). Phần tỷ lệ dưới sàn được dồn vào bậc sàn.
- Bảo hiểm (pity): 3 hộp liên tiếp không ra từ Huyền phẩm trở lên thì hộp thứ 4 chắc chắn ra Huyền phẩm trở lên.
- Trùng huân chương đã có thì đổi thành tu vi bằng 5% ngưỡng cảnh giới hiện tại.
- Tổng buff từ huân chương tối đa +30%.
- Kết quả random được chốt và lưu ngay khi bấm mở hộp, trước khi chạy hiệu ứng. Tải lại trang không random lại được.

**Bộ huân chương MVP (14 cái):**

| Độ hiếm | Huân chương |
| --- | --- |
| Phàm phẩm | Đồng Tiền Lẻ · Ống Heo Đất · Bát Cơm Nhà · Áo Cũ Vẫn Ấm |
| Linh phẩm | Tâm Không Trà Sữa · Ví Khóa Chặt · Lương Về Không Loạn |
| Huyền phẩm | Thủ Tài Như Thủ Đạo · Bất Động Như Sơn · Kim Cang Ví |
| Địa phẩm | Tụ Bảo Bồn · Vạn Lý Tích Thạch |
| Thiên phẩm | Thiên Đạo Thù Cần · Phú Quý Bất Năng Dâm |

## Việc hằng ngày và Ngày Phát Bổng

Một lần mở app hằng ngày mất dưới 2 phút và mang lại tối đa 60 tu vi. Mức này nhỏ hơn nhiều so với tu vi sinh từ số dư, nên mở app chăm không thể thay cho tiết kiệm thật.

| Việc | Cách làm | Thưởng | Giới hạn |
| --- | --- | --- | --- |
| Điểm danh, thu linh khí | Mở app, bấm Thu ở Tụ Linh Trận | 10 tu vi + 2 mỗi ngày chuỗi, tối đa 20 | 1 lần/ngày |
| Nhiệm vụ nhịn (trảm Tâm ma) | Sáng chọn 1 tâm ma + số tiền thường tiêu; tối xác nhận đã nhịn | 20 tu vi; số tiền nhịn được cộng vào “Quỹ chờ nạp” | 1 nhiệm vụ/ngày; không phạt khi thất bại |
| Ghi nhanh chi tiêu | Nhập số tiền + chọn nhóm, tối đa 3 chạm | 5 tu vi mỗi lần | Tính thưởng 3 lần/ngày, ghi thêm vẫn được |
| Xem tiến độ mục tiêu | Mở thẻ Tiến độ | 5 tu vi | 1 lần/ngày |

**Quỹ chờ nạp:** tiền nhịn được chưa phải tiết kiệm thật. App nhắc chuyển số này vào Túi Càn Khôn rồi cập nhật số dư. Nhờ vậy nhiệm vụ nhịn biến thành tiền thật.

**Ngày Phát Bổng (ngày nhận thu nhập):**

1. Đúng ngày nhận của một nguồn thu, app hỏi “Lương về bao nhiêu?” (hoặc tên nguồn thu đó). Người dùng nhập số tiền thực nhận, rồi app hiện biểu ngữ “Tông môn phát bổng” kèm số tiền gợi ý = % mục tiêu × số vừa nhập. Nếu bỏ qua, app hỏi lại ở lần mở sau, tối đa 3 ngày.
2. Người dùng chuyển tiền trong app ngân hàng, sau đó cập nhật số dư mới.
3. Nếu tiền gửi ròng đạt ≥ số gợi ý trong vòng 48 giờ kể từ lúc ghi nhận khoản thu: nhận **Linh khí triều dâng**, tốc độ tu luyện ×2 trong 7 ngày. Phần thưởng tính theo thời gian, không trả tu vi ngay (D-02). Mỗi kỳ tối đa 1 lần, dù có nhiều nguồn thu.

## Nhiệm vụ ngày và Điểm cống hiến (D-14)

Bảng nhiệm vụ ngày có 5 việc, làm hết dưới 2 phút. Thưởng là **Điểm cống hiến** (CH), một đơn vị tách hẳn khỏi linh thạch. Linh thạch vẫn là tiền tiết kiệm thật và không bao giờ bị tiêu trong game. CH chỉ dùng để đổi đồ trang trí ở Tàng Bảo Các (INV-10).

Ba nguyên tắc để không gây khó chịu: mỗi việc tối đa 2 chạm (trừ tiểu mục tiêu, vì cần chuyển tiền thật); bỏ việc nào cũng không bị phạt; app không gửi thông báo nhắc nhiệm vụ.

| Nhiệm vụ | Cách hoàn thành | Xác nhận | Thưởng CH |
| --- | --- | --- | --- |
| Điểm danh | Bấm Thu ở Tụ Linh Trận | Tự động | 5 |
| Nhịn Tâm ma | Nhiệm vụ nhịn hiện có (UC-06), tối xác nhận Đã nhịn | Tự xác nhận | 10 |
| Tiểu mục tiêu tiết kiệm | Sáng đặt số nhỏ (mặc định 20.000đ, từ 10.000đ đến 500.000đ). Xong khi tiền gửi ròng trong ngày đạt số đó | Kiểm chứng bằng số dư | 20 |
| Rèn thân | Hít đất đủ số cái đã đặt (mặc định 10, từ 5 đến 100), bấm Xong | Tự xác nhận | 5 |
| Tự vấn cuối ngày | Trả lời “Hôm nay có tiêu gì ngoài kế hoạch không?” Có/Không. Chọn Có thì nhập số tiền nếu muốn (không bắt buộc) | Tự xác nhận | 5 |
| Viên mãn ngày | Xong cả 5 việc trên | Tự động | +15 |
| Chuỗi viên mãn | 7 ngày liên tiếp đều viên mãn | Tự động | +100 |

- Tối đa 60 CH mỗi ngày, cộng 100 CH khi đủ chuỗi 7 ngày, tức khoảng 2.200 CH mỗi tháng nếu làm đều.
- Việc có kiểm chứng được thưởng cao nhất; việc tự xác nhận thưởng thấp, nên khai gian không được lợi đáng kể.
- Tiểu mục tiêu tính tiền gửi ròng trong ngày (nạp trừ rút thường). Rút ra rồi nạp lại không tính, còn lần rút vẫn xử lý phạt như bình thường. Tiền nhịn được trong Quỹ chờ nạp là cách tự nhiên để hoàn thành tiểu mục tiêu. CH của tiểu mục tiêu được cộng sau khi hết 10 phút hoàn tác (BR-16).
- Nhiệm vụ đặt lại lúc 00:00 giờ Việt Nam. CH không hết hạn.
- Thưởng tu vi của việc hằng ngày (bảng ở mục trên, tối đa 60 tu vi mỗi ngày) giữ nguyên. CH là lớp thưởng thứ hai, không thay thế và không đổi qua lại được với tu vi (INV-02).
- Cảm giác đạt được: thanh tiến độ 0/5 trên màn hình chính, hiệu ứng ngắn khi tick từng việc, dấu ấn “Viên mãn” khi đủ 5/5, và lịch 7 ô hiện chuỗi.

## Tàng Bảo Các (cửa hàng Điểm cống hiến)

Tàng Bảo Các chỉ bán đồ trang trí. Không món nào làm tăng tu vi, buff, tỷ lệ hộp mù hay lượt miễn phạt (INV-10).

| Loại | Ví dụ | Giá CH | Điều kiện mở bán | Hiển thị |
| --- | --- | --- | --- | --- |
| Khung thường | Khung Trúc Lâm, Khung Mây Chiều | 300 | Không | Viền quanh thẻ nhân vật |
| Khung cảnh giới | Khung Trúc Cơ, Khung Kết Đan… | 600 | Đã đạt cảnh giới tương ứng | Viền quanh thẻ nhân vật |
| Khung hiếm | Khung Lôi Vân, Khung Thanh Liên | 900 | Đã có ít nhất 1 chuỗi viên mãn 7 ngày | Viền quanh thẻ nhân vật |
| Vật lưu niệm | Bình linh trà, Lư hương, Tranh sơn thủy | 150–600 | Không | Kệ trưng bày trong Động phủ |

- Mua là có vĩnh viễn, không bán lại, không hoàn CH. Chỉ trang bị được 1 khung tại một thời điểm.
- Danh mục đồ nằm trong file config (shop.catalog), thêm đồ mới không phải sửa code.
- Giá đặt sao cho khung thường mất khoảng 5 ngày, còn khung hiếm mất khoảng 2 tuần làm viên mãn. Không bán đồ có thời hạn, để không tạo áp lực sợ lỡ.
- **Hệ trang bị (D-21).** Theo D-21: trang bị hiện dạng ô như SIU, không đổi hình nhân vật; ngoại trang (ảnh toàn thân), khung avatar, thú cưng là đồ ngắm, nhận bằng CH, hộp mù CH hoặc mở khóa khi đột phá. Chỉ số sức mạnh và chiến đấu làm sau với D- riêng. Trang bị không được phá INV-02 và INV-10. Nếu trang bị có chỉ số thì phần buff phải nằm chung trong trần 30% của medal.buffCap.

## Rút tiền, miễn phạt và tẩu hỏa nhập ma

Mọi lần số dư giảm đều phải ghi lý do. Sau đó app xử lý theo 1 trong 4 trường hợp dưới đây, xét theo thứ tự từ trên xuống. Phạt đủ đau để người dùng phải nghĩ lại, nhưng không bao giờ rớt đại cảnh giới, để họ không chuyển sang khai báo gian.

1. **Nhập nhầm**: sửa lần cập nhật vừa nhập trong vòng 10 phút thì hoàn tác, không phạt.
2. **Điều chỉnh nhỏ**: giảm ≤ 50.000đ (phí, làm tròn), không phạt, không tính lượt.
3. **Rút viên mãn**: lý do là “Chi quỹ mục tiêu”, quỹ đã đạt 100% và số rút ≤ giá trị quỹ. Không phạt, có màn chúc mừng, quỹ chuyển sang trạng thái Hoàn thành. Tiêu tiền đúng kế hoạch là mục đích của tiết kiệm, nên không bao giờ bị phạt.
4. **Rút thường**: chọn lý do (Khẩn cấp sức khỏe / Gia đình / Công việc / Tiêu không kế hoạch / Khác + ghi chú), rồi:
   - Còn lượt miễn phạt (2 lượt mỗi quý, không cộng dồn): hoàn thành “Tịnh tâm 30 giây” (MVP) hoặc xem quảng cáo thưởng (giai đoạn 3) thì không bị trừ tu vi, chỉ mất chuỗi.
   - Hết lượt hoặc từ chối: **tẩu hỏa nhập ma**, bị trừ tu vi theo công thức dưới đây và mất chuỗi.

```latex
P = \min\left(1,\ \frac{S_{rut}}{S_{truoc}}\right) \times 30\% \times (TV - TV_{nguong})
```

- S\_rut / S\_truoc: tỷ lệ rút so với số dư trước khi rút.
- TV − TV\_nguong: phần tu vi đã tích trong đại cảnh giới hiện tại. Vì chỉ trừ phần này nên có thể rớt tiểu cảnh giới, nhưng không rớt đại cảnh giới.
- Ví dụ: đang có 10 triệu, rút 2 triệu (20%), đã tích 50.000 tu vi trong cảnh giới → bị trừ 0,2 × 0,3 × 50.000 = 3.000 tu vi.
- Thiên phú hệ Thổ giảm P đi 10%.
- Sau khi rút, tốc độ tu luyện tự giảm theo số dư mới. Đây là hậu quả tự nhiên, có cả khi được miễn phạt.

## Đối soát Thiên kiếp, Tâm ma và tẩy tủy

Ba cơ chế này giữ cho số liệu trung thực và cho người có linh căn kém một con đường đi lên. Cả ba đều không tốn tiền (INV-09).

**Đối soát Thiên kiếp (tùy chọn, mỗi tháng 1 lần):**

- Mở trong 7 ngày cuối mỗi tháng dương lịch.
- Người dùng nhập số dư và đính kèm ảnh chụp màn hình số dư. Ảnh được nén và chỉ lưu trên máy, tự xóa sau 90 ngày, không bao giờ tải lên đâu (C-02).
- Thưởng: +15% số tu vi đã tích trong tháng (Kim +5%), và cộng 1 lần đối soát vào điều kiện đột phá.
- Kết thúc luồng bằng lời nhắc sao lưu dữ liệu (R-04).
- MVP không đọc nội dung ảnh. Ảnh là một nghi thức tự cam kết; giai đoạn sau mới cân nhắc OCR.

**Lời thề Tâm ma (chống khai khống):**

- Nếu một lần cập nhật làm số dư tăng quá 3 lần thu nhập trung bình một kỳ, app hiện hộp xác nhận “Ngươi thề với Tâm ma rằng số linh thạch này là thật?”.
- Phần tăng vượt ngưỡng đó chỉ được tính vào tốc độ tu luyện sau lần đối soát kế tiếp.
- Trường hợp hợp lệ (thưởng Tết, chuyển tiền tiết kiệm cũ vào) vẫn được tính đủ, chỉ chậm hơn tối đa một tháng.

**Tẩy tủy (D-06):**

- Cứ 3 tháng liên tiếp đạt % mục tiêu (BO-02) thì nhận 1 Tẩy Tủy Đan.
- Dùng đan: random lại linh căn theo bảng tỷ lệ, nhưng kết quả không bao giờ thấp hơn bậc hiện tại. Random ra thấp hơn thì giữ bậc cũ.
- Ngũ linh căn dùng đan lần đầu chắc chắn lên ít nhất Tứ linh căn.
- Thiên linh căn nhận đan thì đan tự đổi thành 7 ngày Linh khí triều dâng.
- Đan được giữ lại, không hết hạn. Trạng thái đan phải nằm trong file sao lưu.

## Bảng tham số cấu hình

Tất cả tham số nằm trong một file cấu hình (config) duy nhất, không viết cứng trong code. Nhờ vậy có thể cân bằng lại ở giai đoạn 2 mà không phải sửa logic.

| Khóa | Giá trị MVP | Ý nghĩa |
| --- | --- | --- |
| rate.base | 10 | Hệ số gốc tu vi/giờ |
| rate.unit | 100.000đ | Đơn vị số dư trong căn bậc hai |
| rate.balanceCapIncomes | 24 | Số dư tối đa tính tốc độ, theo số lần thu nhập trung bình một kỳ |
| idle.maxHours | 72 | Kho tu vi treo tối đa |
| medal.buffCap | 30% | Trần tổng buff huân chương |
| medal.pity | 4 | Hộp thứ N chắc chắn ra từ Huyền phẩm |
| withdraw.freeWaiversPerQuarter | 2 | Lượt miễn phạt mỗi quý |
| withdraw.penaltyRate | 30% | Hệ số phạt tẩu hỏa |
| withdraw.minorAdjust | 50.000đ | Ngưỡng điều chỉnh nhỏ không phạt |
| withdraw.undoMinutes | 10 | Thời gian hoàn tác nhập nhầm |
| reconcile.bonus | 15% | Thưởng đối soát |
| reconcile.windowDays | 7 | Số ngày cuối tháng được đối soát |
| heartDemon.incomeMultiple | 3 | Ngưỡng tăng số dư một lần cần thề Tâm ma |
| payday.surgeMultiplier / days | ×2 / 7 ngày | Linh khí triều dâng |
| payday.windowHours | 48 | Hạn nạp sau khi ghi nhận khoản thu để nhận triều dâng |
| goal.defaultPercent | 20% | % thu nhập mục tiêu mặc định |
| marrow.monthsRequired | 3 | Số tháng liên tiếp đạt mục tiêu để nhận Tẩy Tủy Đan |
| income.maxSources | 5 | Số nguồn thu tối đa |
| income.promptDays | 3 | Số ngày app còn hỏi lại nếu chưa nhập khoản thu |
| income.averagePeriods | 3 | Số kỳ dùng để tính thu nhập trung bình (TN\_tb) |
| mission.rewards | 5 / 10 / 20 / 5 / 5, viên mãn +15, chuỗi 7 ngày +100 | CH cho Điểm danh / Nhịn / Tiểu mục tiêu / Rèn thân / Tự vấn |
| mission.miniGoal | mặc định 20.000đ; 10.000đ–500.000đ | Tiểu mục tiêu tiết kiệm mỗi ngày |
| mission.pushUps | mặc định 10; 5–100 | Số cái hít đất của nhiệm vụ Rèn thân |
| shop.catalog | Danh sách đồ: mã, tên, loại, giá CH, điều kiện | Giá khung thường 300, khung cảnh giới 600, khung hiếm 900, vật lưu niệm 150–600 |

## Bảng xếp hạng (D-31, 22/12/2026)

Ba bảng xếp hạng toàn bộ người chơi đang bật hiện, mỗi bảng top 50 kèm hạng của chính mình. Bảng không cho tu vi, CH hay vật phẩm; chỉ để so tài (INV-02, INV-10).

| Bảng | Xếp theo | Hòa thì xét | Hiện trên dòng |
| --- | --- | --- | --- |
| Phong Thần Bảng (封神榜) | Đại cảnh giới | Tu vi nhiều hơn | Đạo hiệu, cảnh giới |
| Thiên Tài Bảng (天才榜) | Phẩm Cấp tư chất, rồi Phẩm Chất | Tu vi nhiều hơn | Đạo hiệu, tư chất |
| Đạo Tâm Bảng (道心榜) | Chuỗi ngày gửi linh thạch liên tục hiện tại | Tổng số ngày có gửi | Đạo hiệu, chuỗi ngày, tổng số ngày |

- Chuỗi ngày gửi: đếm lùi từng ngày (giờ Việt Nam) có ít nhất một lần gửi (balance\_records type deposit), bắt đầu từ hôm nay; hôm nay chưa gửi thì bắt đầu từ hôm qua. Số tiền mỗi lần gửi không ảnh hưởng.
- Không bao giờ hiện số tiền, số tu vi hay ảnh đại diện. Người chơi tắt “hiện trên bảng” thì biến mất khỏi cả ba bảng.
- Tham số: `BXH_LIMIT` = 50 dòng (`src/data/bangXepHang.ts`), ứng dụng giữ kết quả 5 phút; hàm SQL nhận tối đa 100 dòng.

## Khung avatar (D-32, 22/12/2026)

Mọi khung bán ở Tàng Bảo Các có ảnh riêng. Khung chỉ để ngắm, mua bằng CH (INV-10).

| Khung | Giá (CH) | Mở bán |
| --- | --- | --- |
| Trúc Lâm, Mây Chiều | 300 | Ngay |
| Trúc Cơ, Kết Đan | 600 | Đạt cảnh giới đó |
| Lôi Vân, Thanh Liên | 900 | Viên mãn chuỗi 7 ngày 1 lần |
| Nguyên Anh | 1.200 | Đạt Nguyên Anh |
| Hóa Thần | 1.800 | Đạt Hóa Thần |
| Luyện Hư | 2.500 | Đạt Luyện Hư |
| Hoa Đào, Băng Tuyết | 1.500 | Ngay |
| Kim Liên, Huyết Nguyệt | 2.500 | Ngay |
| Vạn Kiếm | 3.000 | Đạt Kết Đan |
| Âm Dương | 3.500 | Đạt Nguyên Anh |
| Long Phượng | 4.000 | Ngay |
| Hỗn Độn Tinh Không | 6.000 | Ngay |

Lôi kiếp: từ Hóa Thần trở lên màn độ kiếp đổi sang sét vàng có rồng (chỉ là hình ảnh, không đổi tỉ lệ).

## Pháp tướng (D-27, D-33, 22/12/2026)

Pháp tướng hiện sau lưng nhân vật ở Động phủ, chỉ để ngắm (INV-10). Mua bằng CH ở Tàng Bảo Các hoặc nhận từ thành tựu.

| Pháp tướng | Giá (CH) | Mở bán / cách nhận |
| --- | --- | --- |
| Thanh Liên Kiếm Tiên | 3.000 | Ngay |
| Bạch Hổ Khiếu Nguyệt | 4.000 | Đạt Trúc Cơ |
| Kỳ Lân Tường Thụy | 5.000 | Đạt Kết Đan |
| Kim Ô Liệt Nhật | 6.000 | Ngay |
| Huyền Vũ Trấn Hải | 7.000 | Đạt Kết Đan |
| Thần Thụ Kiến Mộc | 8.000 | Đạt Nguyên Anh |
| Băng Phượng Hàn Nguyệt | 10.000 | Ngay |
| Côn Bằng Cửu Thiên | 12.000 | Đạt Nguyên Anh |
| Lôi Đế Chấn Thiên, Tu La Huyết Ma | 15.000 | Đạt Hóa Thần |
| Thái Cực Đạo Tổ | 20.000 | Đạt Luyện Hư |
| Thanh Long Ngự Thiên | Không bán | Thành tựu Hóa Thần Vấn Đạo |
| Cửu Vĩ Huyễn Hồ | Không bán | Thành tựu Nhất Niên Tu Hành |
| Hỗn Độn Thiên Đế | Không bán | Thành tựu Viên Mãn Đạo Quả |

## Danh hiệu (D-36, 23/12/2026)

Mỗi thành tựu đã nhận cho một danh hiệu; người chơi chọn một danh hiệu đang dùng. Danh hiệu chỉ để thể hiện, không buff.

| Độ hiếm | CH thưởng của thành tựu | Số danh hiệu |
| --- | --- | --- |
| Phàm | ≤ 100 | 7 |
| Linh | 101–250 | 5 |
| Huyền | 251–500 | 8 |
| Địa | 501–1.000 | 2 |
| Thiên | > 1.000 | 2 |

Tham số: `balance.title.rarityByMerit`.

## D-39 — Đỉnh Phong, Viên Mãn, độ kiếp theo tư chất (23/12/2026)

Tiểu cảnh giới 4 bậc: Sơ kỳ 0% · Trung kỳ 33% · Hậu kỳ 66% · Đỉnh Phong 100% tu vi tới ngưỡng kế. Chỉ Đỉnh Phong mới đột phá được.

| Tư chất | Hệ số tỉ lệ độ kiếp | Cơ duyên Viên Mãn | Tiến cấp chỉ số mỗi đại cảnh giới |
| --- | --- | --- | --- |
| Hoàng | ×1 | 5% | +0% |
| Huyền | ×0,7 | 12% | +3% |
| Địa | ×0,4 | 25% | +6% |
| Thiên | ×0,12 | 45% | +10% |
| Thần | ×0,02 (khó hơn Hoàng 98%) | 75% | +18% |

- Phẩm chất: tỉ lệ độ kiếp Hạ ×1,05 · Trung ×1 · Thượng ×0,95 · Cực ×0,9; cơ duyên Viên Mãn Hạ +0 · Trung +2 · Thượng +5 · Cực +10 điểm %.
- Tỉ lệ tối thiểu 0,5% khi không có Hộ Mạch Đan (kể cả bước Độ Kiếp cuối); Hộ Mạch Đan +15%, trần 95%.
- Viên Mãn (người chơi tự chọn): cần thêm 25% khoảng tu vi cảnh giới; tỉ lệ +10 điểm %, lôi kiếp thêm 3 đạo, chỉ số gốc vĩnh viễn +5% mỗi lần.
- Lôi kiếp 35–50 giây: 55% theo cảnh giới đích, 45% theo tư chất; \~3,2 giây một đạo, đánh từ trên, chéo, ngang và hội tụ. Kết quả lưu ngay khi bấm (INV-04).
- Bảng Chỉ Số (Hồ sơ): Khí Huyết, Lực Lượng (cân), Phòng Thủ (−% = p/(p+k)), Tốc Độ (×1 + t/(t+k)), Chí Mạng (% = c/(c+k)), Hấp Thu; k = 4 × chỉ số gốc theo mốc. Số liệu: `balance.breakthrough` và `balance.stats.realmBonus`.

## D-40 — Lộ trình cày, khóa tư chất, Nguyên Thần (23/12/2026)

Không khóa tuổi đạo: đủ tu vi + đan + vật phẩm là được độ kiếp. Ngưỡng tu vi mới (mốc tham chiếu số dư \~50 triệu, tư chất Hoàng ≈ 5.400 tu vi/ngày):

| Cảnh giới | Ngưỡng cũ | Ngưỡng mới | ≈ thời gian cày |
| --- | --- | --- | --- |
| Trúc Cơ | 20.000 | 25.000 | \~5 ngày |
| Kết Đan | 100.000 | 135.000 | \~25 ngày |
| Nguyên Anh | 400.000 | 480.000 | \~3 tháng |
| Hóa Thần | 1.200.000 | 2.000.000 | \~1 năm |
| Luyện Hư | 3.000.000 | 4.500.000 | \~2,3 năm |
| Hợp Thể | 7.000.000 | 8.000.000 | \~4 năm |
| Đại Thừa | 15.000.000 | 15.000.000 | \~7,5 năm |
| Độ Kiếp | 30.000.000 | 30.000.000 | \~15 năm |

Từ Nguyên Anh tư chất khóa chặt, không đan nào đổi được.

Nguyên Thần — quay miễn phí 1 lần khi lên Nguyên Anh; còn lại chỉ mua (CH) hoặc thành tựu:

| Bậc | Tỉ lệ quay | Chỉ số ngẫu nhiên | Nguyên Thần |
| --- | --- | --- | --- |
| Thường | 78% | 2 chỉ số +3–6% | Thanh Mộc, Huyền Thủy, Xích Hỏa |
| Hiếm | 18% | 3 chỉ số +5–10% | Lôi Đình Kiếm Hồn, Băng Phách Tiên Hồn |
| Sử Thi | 3,5% | 4 chỉ số +8–15% | Kim Bằng Chiến Hồn; Huyết Ma Chiến Hồn (mua 30.000 CH từ Nguyên Anh) |
| Thần Thoại | 0,5% | 5 chỉ số +12–22% | Thái Ất Kim Tiên; Tử Vi Đế Tinh (mua 80.000 CH từ Hóa Thần) |
| Độc Nhất | không quay ra | 5 chỉ số +20–30% | Thái Sơ Đạo Thai (thành tựu Hóa Thần Vấn Đạo), Hỗn Độn Bàn Cổ (Viên Mãn Đạo Quả) |

- Kỹ năng (chỉ Nguyên Thần đang dùng): + tỉ lệ độ kiếp 1–12 điểm %, + cơ duyên Viên Mãn 2–15 điểm %, giảm tu vi mất khi bại 10–50%, bớt 2–3 đạo lôi kiếp, 2 Độc Nhất: Đạo cơ tổn hại không rớt cảnh giới. Không tăng tốc tu luyện. Mỗi kỹ năng có sẵn tác dụng chiến đấu (bật khi có chiến đấu).
- Số liệu: `balance.nguyenThan`, `balance.realms`.

## D-41 — Tư chất cao cày nhanh hơn nhiều (23/12/2026)

Lộ trình D-40 là mốc cho tư chất Hoàng. H\_lc = Phẩm Cấp × Phẩm Chất (từ 0,95 tới 4,32; trước là 0,95–1,87). Ước tính với số dư \~50 triệu, Trung phẩm, độ kiếp không bại:

| Phẩm Cấp | Hệ số | Lên Nguyên Anh | Lên Hóa Thần |
| --- | --- | --- | --- |
| Hoàng | ×1 | \~90 ngày | \~12 tháng |
| Huyền | ×1,4 | \~64 ngày | \~9 tháng |
| Địa | ×2 | \~45 ngày | \~6 tháng |
| Thiên | ×2,8 | \~32 ngày | \~4,5 tháng |
| Thần | ×3,6 | \~25 ngày | \~3,5 tháng |

Phẩm Chất: Hạ ×0,95 · Trung ×1 · Thượng ×1,1 · Cực ×1,2. Bù lại tư chất cao độ kiếp khó hơn (D-39), bại thì mất đan và 5–70% tu vi. Số liệu: `balance.spiritRoot`.

## D-42 — Tích Tiểu mỗi ngày (25/12/2026)

Tùy chọn bật/tắt (mặc định tắt). Mỗi ngày tự nhập một khoản, tối thiểu 5.000đ, cộng vào số dư như tiết kiệm thường. Thưởng theo số ngày kiên trì, không theo số tiền.

| Tham số | Giá trị |
| --- | --- |
| Tiền tối thiểu mỗi ngày | 5.000đ |
| CH nhiệm vụ mỗi ngày | +10 CH (thưởng thêm, không bắt buộc để Viên mãn ngày) |
| Tăng tốc tu luyện | +1% mỗi 7 ngày liên tục, tối đa +10%, chung trần 30% với huân chương |
| Bùa Giữ Chuỗi | giữ tối đa 2, tặng 2 lần đầu bật, 300 CH/bùa; lỡ ngày tự dùng 1 bùa/ngày, thiếu bùa thì đứt chuỗi |
| Mốc thành tựu | 7 ngày — Tích Tiểu Lệnh (Phàm) · 30 — Tích Tiểu Ấn (Linh) · 100 — Tích Tiểu Châu (Huyền) · 365 — Tích Tiểu Bảo Giám (Địa) |

- Ngày dùng bùa nối chuỗi nhưng không cộng độ dài. Tắt tính năng thì mất chuỗi hiện tại.
- Không tính vào Đạo Tâm Bảng, điều kiện Thiên kiếp “nạp N lần” và thành tựu đếm lần gửi.
- Số liệu: `balance.tichTieu`.

## Màn bắt đầu và Đăng nhập/Đăng ký (D-43, 25/12/2026)

Thứ tự: màn lời dẫn (7 dòng chữ hiện lần lượt mỗi 1,7 giây trên nền tối, dòng cuối là slogan tô vàng; chạm để hiện hết, chạm lần nữa để sang tiếp, có nút Bỏ qua) → màn logo SIU + châm ngôn → Đăng nhập/Đăng ký.

- Màn bắt đầu: logo công ty SIU (Senior Intern Universe) có quầng sáng, tên app, dòng "積小成仙 · Tu tiên bằng tiết kiệm", châm ngôn đổi mỗi 7 giây (câu Hán Việt cổ + nghĩa, câu cuối là slogan “Không có tiền tu cái gì tiên.”), 3 cam kết: không liên kết ngân hàng, tiền vẫn ở tài khoản của bạn, giữ tiền càng lâu tu vi càng cao. Nút “Bước Vào Tiên Môn”.
- Đăng nhập / Đăng ký chung một màn, 2 tab; máy đã từng đăng nhập mở sẵn tab Đăng nhập và điền email; mật khẩu hiện/ẩn; đăng ký nhập lại mật khẩu, tối thiểu 6 ký tự.
- Sau đăng ký: màn Kiểm tra hộp thư, gửi lại email sau 60 giây, nút “Đã xác nhận — Đăng nhập”.
- Quên mật khẩu → email có link → màn Đặt mật khẩu mới.
- Logo SIU cũng hiện ở màn chờ tải và nghi thức Khai Linh.

## Nguyên Thần gộp Pháp Tướng, Pháp bảo (D-45, 27/12/2026)

Pháp Tướng và Nguyên Thần là một: 14 pháp tướng cũ thành Nguyên Thần có bậc, chỉ số ngẫu nhiên và kỹ năng; Nguyên Thần đang dùng đứng sau lưng nhân vật ở Động phủ và Hồ sơ.

| Nhóm | Món | Giá / cách nhận |
| --- | --- | --- |
| Nguyên Thần Thường | Thanh Liên Kiếm Tiên, Bạch Hổ Khiếu Nguyệt, Kỳ Lân Tường Thụy | 6.000 CH, từ Nguyên Anh |
| Nguyên Thần Hiếm | Kim Ô Liệt Nhật, Huyền Vũ Trấn Hải, Thần Thụ Kiến Mộc, Băng Phượng Hàn Nguyệt | 15.000 CH, từ Nguyên Anh |
| Nguyên Thần Sử Thi | Côn Bằng Cửu Thiên; Lôi Đế Chấn Thiên, Tu La Huyết Ma (từ Hóa Thần) | 30.000 CH |
| Nguyên Thần Thần Thoại | Thái Cực Đạo Tổ | 60.000 CH, từ Luyện Hư |
| Nguyên Thần thành tựu | Thanh Long Ngự Thiên, Cửu Vĩ Huyễn Hồ, Hỗn Độn Thiên Đế | Hóa Thần Vấn Đạo, Nhất Niên Tu Hành, Viên Mãn Đạo Quả |

Pháp bảo: đeo 1 món, lơ lửng bên trái nhân vật ở Động phủ; 5 bậc Phàm / Linh / Huyền / Địa / Thiên, chỉ số % random lúc nhận (chỉ hiển thị, chiến đấu sau).

| Nguồn | Chi tiết |
| --- | --- |
| Bảo Hạp Pháp Bảo | 1.500 CH/hộp, mở 1 hoặc 10; tỉ lệ 60% / 28% / 9% / 2,7% / 0,3%; 10 món (2 mỗi bậc) |
| Thành tựu | Càn Khôn Đại (Huyền, Tích Tiểu Bách Nhật), Tụ Bảo Bồn (Thiên, Tích Tiểu Nhất Niên) |

Hồ sơ → Nhân vật: hàng ô Nguyên Thần → Pháp bảo → Linh Thú.

## Công pháp — kinh tế thói quen (D-47, 27/12/2026)

Mỗi thói quen gắn vào một cuốn công pháp; hệ số thưởng của cuốn = hệ số cấp × hệ số phẩm (giống tư chất: Hoàng ×1,0, Huyền ×1,4, Địa ×2,0, Thiên ×2,8, Thần ×3,6; Hạ ×0,95, Trung ×1,0, Thượng ×1,1, Cực ×1,2).

| Hạng mục | Số liệu |
| --- | --- |
| Nhập môn | 3 cuốn, mỗi cuốn Hoàng 98,5% / Huyền 1,5% |
| Phẩm trong cấp (Hạ/Trung/Thượng/Cực) | Hoàng 40/35/20/5%; Huyền 50/30/17/3%; Địa 55/28/14/3%; Thiên 60/26/12/2%; Thần 65/24/10/1% |
| Tàn thư | 100 CH, luôn Hoàng cấp, tự đặt tên |
| Hộp Tàng Kinh Các | 3.000 CH; Hoàng 70%, Huyền 24%, Địa 5,5%, Thiên 0,5% |
| Luyện bản 2 phút | 2 CH, 3 tu vi × hệ số cuốn |
| Luyện bản đầy đủ | 4 CH, 6 tu vi × hệ số cuốn |
| Trần | Mỗi cuốn 1 lần/ngày; tổng tu vi từ Công pháp tối đa 130/ngày; tối đa 5 cuốn luyện cùng lúc |
| Mốc ngày luyện | 7 / 21 / 44 / 66 ngày: +20 / 50 / 100 / 300 CH (1 lần mỗi thói quen) |
| Chặng | Nhập Môn 0–7, Sơ Thành 8–21, Tiểu Thành 22–44, Đại Thành 45–65, Viên Mãn từ 66 + tự chấm ≥ 4/5 |
| Ngộ đạo khi Viên Mãn | 2% × hệ số cấp tư chất × hệ số phẩm tư chất; thành công ra cuốn cao hơn 1 cấp, tự đặt tên |
| Hỏa hầu | Bản đủ +4,5% phần còn lại, bản 2 phút +3%, lỡ 1 ngày theo lịch ×0,97 |

### Bổ sung D-48 (27/12/2026)

| Hạng mục | Số liệu |
| --- | --- |
| Nguyên tố cuốn | 8 hệ như linh căn, random đều lúc nhận; ngộ đạo giữ hệ cũ |
| Hợp linh căn | Thưởng luyện ×1,15 (CH và tu vi) |
| Trần tu vi Công pháp | 150/ngày (trước 130) |
| Mở Công pháp | Tự do tới 5 cuốn đang luyện |
| Nhiệm vụ ngày | 3 nhiệm vụ: Điểm danh +5, Nhịn Tâm ma +10, Tự vấn cuối ngày +5 CH; đủ 3 +15 CH; mốc 7 ngày +100 CH |
| Thư viện thói quen | 20 mẫu: Hoàng 5, Huyền 4, Địa 4, Thiên 4, Thần 3; cuốn cấp X mở mẫu từ Hoàng tới X |

### Bổ sung D-49, D-50 (27/12/2026)

Bộ 50 công pháp hệ thống = 10 dòng × 5 cấp. Mức bản đầy đủ mỗi ngày theo phẩm Hạ / Trung / Thượng / Cực; bản 2 phút ≈ 1/5.

| Dòng (nguyên tố) | Hoàng | Huyền | Địa | Thiên | Thần |
| --- | --- | --- | --- | --- | --- |
| Hít đất, cái (Kim) | 10/20/35/50 | 100/130/160/200 | 250/300/350/400 | 500/570/630/700 | 800/900/1.000/1.200 |
| Squat, cái (Hỏa) | 15/30/45/60 | 100/130/160/200 | 250/300/350/400 | 500/600/700/800 | 1.000/1.100/1.200/1.500 |
| Plank, giây (Thổ) | 30/45/60/90 | 120/150/180/240 | 300/360/420/480 | 600/720/840/900 | 1.200/1.500/1.800/2.400 |
| Chạy bộ, km (Phong) | 1/1,5/2/3 | 3/4/5/6 | 7/8/10/12 | 13/15/18/21 | 25/30/35/42 |
| Đi bộ, bước (Mộc) | 3.000–6.000 | 8.000–12.000 | 14.000–20.000 | 22.000–30.000 | 35.000–50.000 |
| Nhảy dây, cái (Lôi) | 100/200/300/500 | 700/1.000/1.200/1.500 | 2.000–3.500 | 4.000–7.000 | 8.000–12.000 |
| Thiền, phút (Băng) | 3/5/7/10 | 12/15/20/25 | 30/35/40/45 | 50/60/75/90 | 100/120/150/180 |
| Đọc sách, trang (Thủy) | 3/5/8/10 | 15/20/25/30 | 35/40/50/60 | 70/80/90/100 | 120/150/180/200 |
| Ngoại ngữ, từ (Mộc) | 3/5/7/10 | 12/15/20/25 | 30/35/40/50 | 60/70/80/100 | 120/150/180/200 |
| Học tập trung, phút (Hỏa) | 15/20/25/30 | 40/45/50/60 | 75/90/100/120 | 150/180/200/240 | 300/360/420/480 |

| Hạng mục | Số liệu |
| --- | --- |
| Mua nhiều một lượt | Tàn thư Mua 1 / Mua 5; hộp Tàng Kinh Mở 1 / Mở 10 (maxMua 10), trừ CH một lần |
| Ngộ đạo | Lên cuốn cùng dòng cấp trên, phẩm quay lại, luyện lại 66 ngày; Thần là đỉnh |
| Bỏ đồ trong túi | Mất vĩnh viễn, không hoàn CH; trang bị dùng Phân rã (có CH) |

## Ngoại hình: nền Động phủ, ngoại trang, tiên y (D-52 → D-57d)

Đồ ngoại hình chỉ để ngắm, không đổi tu vi hay tốc độ tu luyện (INV-02, INV-10). D-52 bỏ vật phẩm lưu niệm khỏi Tàng Bảo Các. Giá ở `balance.shop.catalog`.

**Nền Động phủ** (D-55 thêm 4 nền cuối): Trúc Lâm Đình 300 CH · Vân Hải Phong 600 · Thiên Cung Vân Điện 900 · Đào Hoa Cốc 1.200 · Băng Tuyết Cung 1.800 · Liệt Hỏa Phượng Sơn 2.500 · Tinh Hà Đài 4.000.

**Ngoại trang.** Bộ có hiệu ứng gọi là tiên y. Hiệu ứng theo phẩm, nằm dưới hiệu ứng tư chất và Nguyên Thần (D-56b → D-56e). Giá tiên y ×100 (D-57). Mỗi bộ tiên y chỉ một nguồn (D-57b).

| Bộ | Phẩm | Hiệu ứng | Nguồn |
| --- | --- | --- | --- |
| Thanh Sam (mặc định), Kim Lân Tiên Bào 800 CH, Tử Vân Tiên Y 2.000 CH | Phàm | Không | Bán |
| Thanh Minh Kiếm Tiên (chỉ nam) | Linh | Kiếm trận băng | Bán 350.000 CH |
| Băng Ngọc Hàn Y | Linh | Vòng băng tinh, hạt tuyết | Bán 400.000 CH |
| Bạch Hạc Ngân Sương | Huyền | Quầng sáng, lông hạc bay | Bán 500.000 CH |
| Xích Diễm Phượng Y | Huyền | Vòng lửa phượng hoàng, tàn lửa | Bán 650.000 CH |
| Bồ Đề Phật Tử (chỉ nam) | Huyền | Phật quang | Bán 800.000 CH |
| Thanh Long Kiếm Đế | Địa | Kiếm trận ngọc, hạt | Thành tựu “Nhất Niên Tu Hành” (không bán) |
| Cửu Thiên Long Hoàng | Thiên | Long khí vàng xoắn | Thành tựu “Tích Tiểu Nhất Niên” (không bán) |
| Lôi Đình Chiến Thần | Địa | Thương ý tím (cả nam và nữ, D-57c) | Cơ duyên Bảo Hạp (không bán) |
| Huyết Sát Ma Tôn | Thiên | Sát khí đỏ xoắn | Cơ duyên Bảo Hạp (không bán) |

**Cơ duyên Bảo Hạp Pháp Bảo** (D-57d, Sponsor chốt 28/12/2026): mỗi hộp có `balance.phapBao.tienYRate` = 0,05% (trước 0,01%) cho thêm một bộ trong `tienYPool` (Lôi Đình, Huyết Sát) chưa có, mặc được với giới tính nhân vật; trọng số `tienYWeights` Linh 50 / Huyền 30 / Địa 15 / Thiên 5; tối đa 1 bộ mỗi lần mở. Trung bình khoảng 2.000 hộp (≈ 3 triệu CH) cho một bộ. Random crypto, lưu trước khi hiện (INV-03/04). Thanh Long và Long Hoàng cấp khi nhận thưởng thành tựu, thiếu thì cấp bù khi tải dữ liệu.
