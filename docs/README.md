# docs — Tài liệu dự án Tích Tiểu Thành Tiên

Mọi tài liệu thiết kế của dự án nằm trong thư mục này, để mọi AI viết code (Antigravity, Copilot…) đọc được ngay trong repo.

| File | Nội dung | Dùng khi |
|---|---|---|
| `BRD.md` | Phạm vi, mục tiêu, KPI, quyết định D-01..D-19, rủi ro, giả định, câu hỏi mở | Cần biết làm gì và vì sao |
| `GDD.md` | Kinh tế game: mọi con số, công thức, bảng tham số (khớp `src/config/balance.ts`) | Cần một con số hay công thức |
| `SRS.md` | Use case, FR, BR, NFR, mô hình dữ liệu | Cần biết hệ thống phải làm đúng thế nào |
| `BACKLOG.md` | 36 user story kèm tiêu chí chấp nhận, sprint, trạng thái | Cần tiêu chí của một US |
| `QUY_CHE_PM.md` | Quy chế làm việc: vai trò, cổng, DoR/DoD, quy trình nhiều AI (mục 14) | Cần biết quy trình |
| `NGUYEN_TAC_VA_THAY_DOI.md` | 10 nguyên tắc NT, 10 bất biến INV, nhật ký thay đổi | Kiểm tra có phá logic không |
| `tasks/` | Thẻ việc từng US cho AI viết code | Bắt đầu làm một US |

Thứ tự ưu tiên khi mâu thuẫn: INV → quyết định D- mới nhất → BRD/GDD/SRS → tiêu chí trong Backlog → code (xem `../PROJECT_RULES.md`).

## Bản gốc và bản xuất
- Bản gốc (sửa ở đây): bộ tài liệu https://claude.ai/artifact/ByKK8w8GqFuCoeEjfQZAEP và Sheet Backlog https://claude.ai/artifact/8V2SwZM1Yz5RKzemf2wwhh (tab Tổng quan là bảng theo dõi hằng ngày).
- Các file `.md` ở đây là bản xuất, KHÔNG sửa tay. Mỗi khi tài liệu gốc đổi, Claude xuất lại trong bước Đóng phiên và ghi phiên bản vào đầu file.
- Lần xuất gần nhất: 29/12/2026, phiên bản tài liệu 0.67 (D-71 bán nhanh, biểu tượng vẽ, phân rã 1.000+ món; 0.66: D-70c đọc quá 1.000 dòng; 0.65: D-70 túi đồ phẩm cao lên trên, +5/+10 cộng dồn; 0.64: D-69 huân chương, biểu tượng thành tựu; 0.63: D-68b số thành tựu không bị đè; 0.62: D-67b/D-68 sửa danh hiệu, hiệu ứng Thiên, soát giao diện; 0.61: D-67 danh hiệu tấm biển, bậc Thần; 0.60: D-66 tên công pháp lên trên, không cắt; 0.59: D-65 vẽ lại 3 bảo hộp trang bị; 0.58: D-64 lửa ở ảnh đại diện không số; 0.57: D-63 thẻ thói quen gọn, tự sắp xếp; 0.56: D-62 màn khai mở Thiên/Thần phẩm; 0.55: D-61c lửa ở góc dưới phải ảnh đại diện; 0.54: D-61b; 0.53: D-61 mở tiếp sau khi mở hộp; 0.52: D-60b lửa đạo tâm 5 màu; 0.51: D-60 Thống kê Công pháp, lửa chuỗi, 17 danh hiệu; 0.50: D-59 hiệu ứng Linh Thú, màn Linh Thú; 0.49: D-58 tốc độ tu luyện 0 có lý do, ảnh Linh Thú hết nền trắng; 0.48: D-57d cơ duyên tiên y 0,05%, GDD/SRS bổ sung ngoại hình và D-50 → D-57d; 0.47: D-57c đổi dáng 3 bộ nữ; 0.46: D-57b tiên y mỗi bộ một nguồn, cơ duyên 0,01%; 0.45: D-57 tiên y ×100, cơ duyên Bảo Hạp, thưởng thành tựu; 0.44: D-56e hào quang theo binh khí; 0.43: D-56d kiếm bay loạn, thương khí hiện ẩn, hỏa diễm, băng tinh; 0.42: D-56c kiếm ý, thương ý, Phật quang; 0.41: D-56b hiệu ứng ngoại trang theo phẩm cấp; 0.40: D-56 3 bộ ngoại trang ngầu, khí bay lượn; 0.39: D-55 thêm nền, ngoại trang, menu dưới icon vẽ; 0.38: D-54 soát Hồ sơ, shop 3 cột; 0.37: D-53 gộp Ngoại Hình; 0.36: D-52 bỏ vật lưu niệm; 0.35: D-51 lãng quên công pháp; 0.34: D-50 Túi đồ bỏ đồ có xác nhận; 0.33: mua nhiều công pháp, hào quang Pháp bảo Gemini; 0.32: D-49 bộ 50 công pháp hệ thống; 0.31: NGUYEN_TAC_VA_THAY_DOI.md cho D-48 Công pháp nguyên tố + ảnh + Nhiệm vụ gọn; 0.30 cho D-47 Công pháp — tu luyện thói quen; 0.29 cho D-46 hiệu ứng theo bậc + ảnh Linh Thú + rà UI/UX; 0.28 cho D-45 Nguyên Thần gộp Pháp Tướng + Pháp bảo; 0.27 cho D-44 sửa huân chương đột phá lại; 0.26 cho D-43 màn bắt đầu + đăng nhập/đăng ký; 0.25 cho D-42 Tích Tiểu mỗi ngày; 0.24 cho D-41 tư chất cao cày nhanh hơn; 0.23 cho D-40 lộ trình, khóa tư chất, Nguyên Thần; 0.22 cho D-39 Đỉnh Phong, Viên Mãn; 0.21 cho D-38 pháp tướng không bị cắt; 0.20 cho D-37 cấp bù pháp tướng + cài app; 0.19 GDD.md cho D-36 danh hiệu; 0.18 cho D-35 Hồ sơ bỏ lặp; 0.17 cho D-34 gọn giao diện; 0.16 GDD.md cho D-33 pháp tướng + icon app; trước đó 0.15 cho D-32 bộ ảnh mới; SRS.md bản 0.14 cho D-31; BRD, Quy chế vẫn bản cũ). Ý tưởng phát sinh: Y_TUONG_PHAT_SINH.md.
