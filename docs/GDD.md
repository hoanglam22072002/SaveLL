> Bản xuất tab "GDD – Kinh tế game" từ bộ tài liệu LamDH_09-12-2026_Bo_tai_lieu_BA_Tich_Tieu_Thanh_Tien ngày 22/12/2026, bộ tài liệu phiên bản 0.15. Không sửa tay — sửa ở bản gốc rồi xuất lại.

# GDD — Kinh tế game Tích Tiểu Thành Tiên

Mọi con số dưới đây là tham số cấu hình, mô phỏng sơ bộ, sẽ cân bằng lại sau tháng dùng thật đầu tiên. Bảng linh căn là bản tạm, chờ đối chiếu với hệ tư chất của SIU (D-10).

## Vòng lặp lõi

*Diagram: Tiền giữ càng lâu, tu vi càng nhiều, mỗi tháng lặp lại một vòng (vòng lặp lõi · 7 bước, lặp mỗi kỳ lương)*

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

- Chuỗi ngày gửi: đếm lùi từng ngày (giờ Việt Nam) có ít nhất một lần gửi (balance_records type deposit), bắt đầu từ hôm nay; hôm nay chưa gửi thì bắt đầu từ hôm qua. Số tiền mỗi lần gửi không ảnh hưởng.
- Không bao giờ hiện số tiền, số tu vi hay ảnh đại diện. Người chơi tắt "hiện trên bảng" thì biến mất khỏi cả ba bảng.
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
