# Đặc tả giao diện Động phủ và ngoại hình (D-21)

Viết bởi: Claude (PM/BA) · 13/12/2026 · Dùng cho US-37, US-38, US-39, US-40, US-41. Tài liệu gốc thắng khi lệch: BRD D-21, GDD mục Hệ trang bị, PROJECT_RULES 6b.

## 1. Mục tiêu
Người dùng mở app là thấy **nhân vật chibi của chính mình** đứng trong Động phủ: muốn quay lại mỗi ngày để thấy nhân vật lớn lên (cảnh giới, ngoại trang, Linh Thú, khung). Mọi đồ ngoại hình chỉ để ngắm, không đổi tu vi (INV-02, INV-10).

## 2. Phong cách
- Chibi dễ thương, tu tiên, kiểu sticker game mobile (Sponsor chốt 13/12). Bảng màu app giữ nguyên: nền mực đêm `#14161F`, ngọc bích `#3FA38A`, vàng kim `#D9A441` (chỉ cho phần thưởng, đột phá), giấy dó `#F3EEE3`.
- Ảnh nằm ở `public/assets/ngoai-hinh/`, danh mục `manifest.json` (xem `docs/art/ASSETS.md`). Không dùng ảnh ngoài danh mục.

## 3. Bố cục Động phủ (từ trên xuống, màn 360px)
1. **Khung cảnh Động phủ** (cao ~320px, bo góc 24px, tham khảo hero Động phủ SIU):
   - Nền = ảnh `nen/<cảnh giới>`: Luyện Khí → `luyen-khi`, Trúc Cơ → `truc-co`, Kết Đan → `ket-dan`, từ Nguyên Anh trở lên → `nguyen-anh`. `object-fit: cover`, lớp phủ tối dần ở dưới để chữ đọc được.
   - Nhân vật toàn thân ở giữa, đứng trên mép dưới khung (ngoại trang đang mặc, đúng giới tính). Thở nhẹ (scale 1 → 1,02, 3 giây) — tắt khi `prefers-reduced-motion`.
   - Linh Thú đang mang: góc dưới phải, cao ~35% nhân vật. Linh Thú bậc Phàm/Thần (ảnh có nền) hiển thị trong ô vuông bo góc có viền mảnh; bậc Linh/Huyền đứng tự do.
   - Góc trên trái: tên cảnh giới cỡ lớn (font tiêu đề) + tiểu cảnh giới nhỏ; dưới đó chip **Tư chất**: tên linh căn + các hệ.
2. **Thẻ đạo hữu** (ngay dưới khung cảnh): avatar tròn 56px (cắt phần đầu ảnh ngoại trang, `object-position: top`) lồng trong **khung** đang trang bị (mặc định khung Ngũ hành theo hệ chính: Kim, Mộc, Thủy, Hỏa, Thổ, Lôi; Băng và Phong dùng khung Thủy và Mộc), đạo hiệu, tuổi đạo, thanh tu vi.
3. Các thẻ hiện có giữ nguyên thứ tự: Nhiệm vụ ngày, Tiến độ kỳ này, Tụ Linh Trận, Túi Càn Khôn. Icon linh thạch và điểm cống hiến dùng ảnh `vat-pham/linh-thach` và `vat-pham/diem-cong-hien` (24px).
4. Ô **Trang bị** (US-41, làm sau): hàng 4 ô vuông dưới thẻ đạo hữu, ảnh lấy từ SIU.

## 4. Dữ liệu
- Ngoại trang: `thanh-sam` (có sẵn khi tạo nhân vật), `kim-lan` (mở khi đột phá Trúc Cơ hoặc từ hộp mù). Mỗi bộ có ảnh `nam` và `nu`.
- Giới tính nhân vật: chọn ở màn tạo nhân vật (US-38 thêm cột `characters.gender`). Trước khi có cột: mặc định `nam`.
- Linh Thú: 39 con từ SIU (bậc Phàm 8, Linh 8, Huyền 8, Thần 15 ảnh kể cả biến thể `-sub`). Trứng `linh-thu/trung/*` làm hình hộp mù Linh Thú.
- Khung: 6 khung Ngũ hành từ SIU.
- Hộp mù ngoại hình (US-39): ảnh `vat-pham/hop-mu-dong` → hiệu ứng mở → `hop-mu-mo`; kết quả lưu trước hiệu ứng (INV-04).

## 5. Không làm ở đợt này
Chỉ số sức mạnh, chiến đấu, cân bằng trang bị (D- riêng sau). Ghép lớp nhân vật (không dùng: mỗi bộ ngoại trang là một ảnh toàn thân).
