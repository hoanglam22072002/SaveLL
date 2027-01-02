# PROJECT_RULES — Tích Tiểu Thành Tiên

> Bản rút gọn của tab "Quy chế dự án (PM)" và tab "Nguyên tắc & thay đổi" trong bộ tài liệu
> LamDH_09-12-2026_Bo_tai_lieu_BA_Tich_Tieu_Thanh_Tien (https://claude.ai/artifact/ByKK8w8GqFuCoeEjfQZAEP).
> Khi file này lệch với tài liệu gốc thì tài liệu gốc thắng. Sửa tài liệu gốc thì phải sửa file này trong cùng một lần (NT-06).
> Phiên bản: 0.77 — 02/01/2027

## 0. Đọc trước khi làm bất cứ việc gì
1. Đọc file này, CONTEXT.md và tiêu chí chấp nhận của US đang làm. Toàn bộ tài liệu thiết kế (BRD, GDD, SRS, Backlog, Quy chế, Nguyên tắc) có bản xuất trong `docs/` (mục lục `docs/README.md`); bản gốc trên claude.ai thắng khi lệch.
2. Chỉ làm đúng US đó. Không tự thêm tính năng, không tự đổi phạm vi.
3. Thấy mâu thuẫn hoặc thiếu thông tin thì DỪNG và hỏi, không tự đoán (NT-08).
4. AI không tạo tài khoản, không đăng nhập và không gõ mật khẩu hộ Sponsor (Supabase, Vercel, GitHub…). Cần bước đó thì dừng lại và nhờ Sponsor tự làm.

## 1. Thứ tự ưu tiên khi xung đột (nguồn trên thắng)
1. Bất biến INV-01..10 (mục 2)
2. Quyết định D- mới nhất của Sponsor (BRD)
3. Tài liệu gốc: BRD về phạm vi · GDD về con số và tham số · SRS về hành vi
4. Tiêu chí chấp nhận của US trong Backlog
5. Code đang có. Code không bao giờ thắng tài liệu.

## 2. Bất biến — không được phá
- INV-01 Tiền thật không bao giờ đi qua app. Không có trường nhập số tài khoản, mật khẩu hay OTP ngân hàng. Ảnh số dư chỉ lưu trên máy (IndexedDB), không tải lên server.
- INV-02 Tu vi chỉ sinh từ số dư được giữ theo thời gian và từ việc hằng ngày có trần (D-47: luyện Công pháp mỗi cuốn tối đa 1 lần/ngày, tổng tối đa 150 tu vi/ngày — D-48). Không có hành động nào cho một lượng tu vi lớn ngay lập tức.
- INV-03 Ngẫu nhiên chỉ có ở linh căn (Khai Linh, đan tư chất), huân chương, hộp mù đồ ngoại hình (D-21), tỉ lệ thành công đột phá (D-24), cảm ngộ Viên Mãn khi tới Đỉnh Phong (D-39) Nguyên Thần (D-40: vòng quay 1 lần, chỉ số lúc nhận) và hộp mù Pháp bảo (D-45, chỉ số lúc nhận), quay công pháp (D-47: nhập môn, phẩm tàn thư, hộp Tàng Kinh Các) và ngộ đạo khi Viên Mãn (D-47). Không mua may mắn bằng tiền thật hay quảng cáo.
- INV-04 Kết quả random được lưu TRƯỚC khi chạy hiệu ứng; tải lại trang không random lại được. Random dùng crypto.getRandomValues.
- INV-05 Rút viên mãn không bị phạt. Phạt rút tiền không bao giờ làm rớt đại cảnh giới. Ngoại lệ duy nhất (D-30): độ kiếp thất bại ở mức nặng nhất (Đạo cơ tổn hại) có thể rớt tối đa 1 đại cảnh giới; tỉ lệ các mức thất bại phải hiện cho người chơi trước khi độ kiếp.
- INV-06 Mọi thay đổi tu vi đều có bản ghi nhật ký; tính lại từ nhật ký phải ra cùng kết quả.
- INV-07 Mục tiêu % tính trên thu nhập thực nhận trong kỳ.
- INV-08 Mọi bảng Supabase có cột user_id và bật RLS theo user_id = auth.uid().
- INV-09 Chi phí 0đ. Không nhập thẻ thanh toán vào Vercel hay Supabase.
- INV-10 Điểm cống hiến (CH) tách hẳn khỏi linh thạch (= tiền tiết kiệm) và tu vi, không đổi qua lại được. Ngoại lệ Sponsor chốt (D-47): tàn thư và hộp công pháp mua bằng CH; cuốn phẩm cao nhân thưởng tu vi khi luyện thói quen, vẫn trong trần INV-02 và chỉ khi người chơi tự làm thói quen. CH mua đồ trang trí (khung, vật lưu niệm, ngoại trang, thú cưng, hộp mù đồ ngoại hình — D-21) và đan dược (D-24: đan đột phá, Hộ Mạch, Tiến Phẩm, Tẩy Tủy), Nguyên Thần bán ở bộ sưu tập (D-40; D-45 gộp cả pháp tướng; không có kỹ năng giảm phạt), hộp mù Pháp bảo (D-45; chỉ số chỉ hiển thị, không đổi tu vi), Bùa Giữ Chuỗi Tích Tiểu (D-42, chỉ giữ chuỗi Tích Tiểu, không phải lượt miễn phạt rút tiền); không mua được tu vi trực tiếp, buff tốc độ, hộp mù huân chương hay lượt miễn phạt; không bao giờ đổi được bằng tiền thật hay quảng cáo. Linh thạch không bao giờ bị tiêu trong game.

## 3. Quy tắc kỹ thuật
- Stack (đồng bộ với SIU Chinese): Vite + React 19 + TypeScript + Tailwind v4 + Zustand + Supabase (Auth + Postgres); test bằng Vitest. Deploy trên Vercel Hobby.
- Mọi tham số cân bằng nằm trong `src/config/balance.ts`, dùng đúng khóa trong bảng Tham số của GDD. Không viết cứng (NT-07).
- Engine tính toán là hàm thuần trong `src/engine/`, có unit test, kể cả test cho INV-02..07 và INV-10.
- Schema chỉ đổi qua `supabase/migrations/*.sql`; không sửa tay trên dashboard. Ở giai đoạn MVP migration chỉ thêm, không xóa hay đổi tên cột.
- Key chỉ nằm trong biến môi trường (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`). File `.env` có trong `.gitignore`. service_role key không bao giờ nằm trong repo.
- Múi giờ Asia/Ho_Chi_Minh; tiền dạng 1.234.567đ; ngày dd/mm/yyyy.
- Giữ Supabase không bị tạm dừng: endpoint giữ kết nối + Vercel Cron 08:00 giờ VN mỗi ngày (US-35). Cron chỉ chạy trên production (main).
- "Linh thạch" ở app này = tiền tiết kiệm thật, ngược nghĩa với SIU Chinese (ở đó Linh Thạch là tiền thưởng). Không chép logic Linh Thạch từ SIU Chinese sang.

## 4. Git và phát hành
- main luôn chạy được. Mỗi US một nhánh `feat/US-xx`; WIP = 2 từ D-20 (tối đa một nhánh của Antigravity và một nhánh của Dev Claude).
- Commit bắt đầu bằng mã US: `US-05: cập nhật số dư tăng`.
- Chỉ gộp vào main khi đạt Definition of Done:
  - đạt hết tiêu chí chấp nhận, đã test trên điện thoại rộng 360px;
  - unit test pass;
  - không có key, không có tham số viết cứng;
  - đã cập nhật CONTEXT.md.
- Trước khi chạy migration trên production: xuất file sao lưu JSON.
- Production lỗi thì quay về bản deploy trước trên Vercel trước, rồi mới tìm nguyên nhân.

## 5. Mức độ lỗi
- S1 (sai hoặc mất số dư, tu vi lệch nhật ký, lộ dữ liệu, vi phạm INV): dừng mọi việc, sửa ngay.
- S2 (sai công thức, nhắc sai ngày): sửa trong sprint hiện tại.
- S3 (giao diện): đưa vào Backlog.

## 6. Quy trình phiên làm việc nhiều AI (D-18)
Vai:
- **Sponsor (anh Lâm):** giao việc, test trên điện thoại, commit/merge. Là người duy nhất push và merge; commit cho Antigravity. Riêng Dev Claude tự commit trên nhánh của mình (D-20, mục 6a).
- **Claude (PM + BA + Reviewer):** viết thẻ việc, review, và là người duy nhất cập nhật tài liệu, Backlog và CONTEXT.md.
- **Dev:** Google Antigravity (chính, gói miễn phí). Dự phòng khi hết hạn mức: GitHub Copilot Free trong VS Code. Đọc `AGENTS.md`.
- **Trợ lý phụ:** ChatGPT / Gemini bản miễn phí, cho câu chữ giao diện, dữ liệu thử, giải thích lỗi. Chỉ dán nội dung, không cho đọc repo, không cho sửa code trực tiếp.

Trạng thái US trong Backlog: Chưa làm → Đang làm → Chờ review → Chờ Sponsor → Xong.

| Bước | Sponsor gõ / làm | Ai xử lý | Ghi kết quả vào |
|---|---|---|---|
| 1. Mở phiên | Gõ cho Claude: `Mở phiên` | Claude chọn US, viết `docs/tasks/US-xx.md`, đưa lệnh tạo nhánh + câu giao việc | Backlog: Đang làm |
| 2. Làm | Dán vào Antigravity: `Đọc AGENTS.md rồi làm thẻ docs/tasks/US-xx.md. Xong thì điền mục Báo cáo của Dev trong thẻ.` | Dev code, chạy lint/test/build | Thẻ việc: Báo cáo của Dev |
| 3. Review | Gõ cho Claude: `Review US-xx` | Claude đọc diff + báo cáo, chạy lại test, đối chiếu tài liệu và INV | Thẻ việc: Kết quả review; Backlog: Chờ Sponsor (đạt) hoặc Đang làm (chưa đạt) |
| 3a. Sửa | Dán vào Antigravity: `Làm tiếp mục Yêu cầu sửa trong thẻ docs/tasks/US-xx.md` | Dev | Quay lại bước 3 |
| 4. Đóng | Test trên điện thoại 360px, commit/merge theo lệnh Claude đưa, rồi gõ `Đóng US-xx` | Claude | Backlog: Xong; sheet Nhật ký phiên; CONTEXT.md; changelog nếu tài liệu đổi |

Hỏi nhanh bất cứ lúc nào: `Tình hình dự án?` (Claude đọc sheet Tổng quan). Mở Sheet Backlog → tab "Tổng quan" để tự xem.

Quy tắc khi dùng nhiều AI:
- WIP = 2 từ D-20 (xem 6a): tối đa một US của Antigravity và một US của Dev Claude cùng lúc, mỗi US một nhánh `feat/US-xx`, không chung file.
- Mọi AI nhận cùng một bộ: `AGENTS.md` (riêng Dev), `PROJECT_RULES.md`, `CONTEXT.md`, thẻ việc. Việc dở ghi vào thẻ việc hoặc CONTEXT.md, không để trong chat.
- AI bản miễn phí có thể dùng dữ liệu để huấn luyện: không bao giờ dán khóa, `.env`, mật khẩu hay số tiền thật của Sponsor.
- Kết quả từ Trợ lý phụ chỉ là bản nháp: đưa vào thẻ việc để Dev dùng, qua review như mọi code khác.
- Code của Dev chỉ vào main sau khi Claude review đạt và Sponsor test trên điện thoại.

### 6a. Nhân viên Claude Code và làm song song (D-20)
- Lập "Công ty Tích Tiểu Thành Tiên" trong văn phòng ảo (http://localhost:7790, mở bằng `MO-CONG-TY-TICH-TIEU-THANH-TIEN.bat`), 3 nhân viên Claude Code: **Quản lý dự án** (chọn US, viết thẻ việc, không code), **Dev Claude** (US khó), **Kiểm thử QA** (review mọi US). Sổ của đội ở `so-doi/` (không đưa lên git); hướng dẫn cho nhân viên ở `CLAUDE.md`.
- Chia việc: **Claude làm US khó** (engine, Supabase, API, bảo mật), **Antigravity làm US dễ** (giao diện, form).
- WIP = 2 (thay WIP = 1 của D-18): Antigravity trong `D:\TICH-LINH-THACH`, Dev Claude trong `D:\TICH-LINH-THACH-CLAUDE` (git worktree). Mỗi bên một nhánh `feat/US-xx`, hai thẻ đang chạy không có file chung.
- Dev Claude được commit trên nhánh của mình, không push, không merge. Push, merge, Supabase thật, Vercel vẫn chỉ Sponsor làm.
- Kiểm thử QA làm bước 3 (Review) cho cả hai Dev. Claude ở claude.ai vẫn giữ tài liệu, Sheet Backlog, CONTEXT.md và làm bước 4 (Đóng) khi Sponsor gõ `Đóng US-xx`.
- Nhân viên Claude Code dùng hạn mức Claude của Sponsor: hết việc thì chờ tin, không mở thêm phiên.

### 6b. Ngoại hình và hình ảnh (D-21)
- Đồ ngoại hình: ngoại trang (ảnh toàn thân, nam/nữ), khung avatar, thú cưng, trang bị (ảnh lấy từ SIU Chinese, hiện dạng ô). Tất cả chỉ để ngắm, không đổi tu vi hay tốc độ tu luyện. Chỉ số sức mạnh và chiến đấu làm sau với D- riêng.
- Nhận đồ: mua bằng CH, hộp mù mở bằng CH, mở khóa khi đột phá cảnh giới. Không bán bằng tiền thật hay quảng cáo (INV-10).
- Ảnh vẽ bằng Gemini miễn phí theo `docs/art/BO_CAU_LENH_VE.md`; ảnh gốc để ở `anh-goc/` (không lên git), Claude tách nền + nén WebP trước khi đưa vào app.

### 6c. Linh căn theo SIU, màn Hồ sơ theo SIU, dữ liệu thật trên Supabase (D-22)
- Linh căn = tư chất của SIU Chinese: 5 Phẩm Cấp (Hoàng 67,9% / Huyền 22% / Địa 9% / Thiên 1% / Thần 0,1%) × 4 Phẩm Chất (Hạ / Trung / Thượng / Cực, phân bố lệch về thấp theo Phẩm Cấp) = 20 tổ hợp, câu đánh giá và màu chữ chép nguyên SIU. Bỏ bậc cũ Thiên/Biến dị/Song/Tam/Tứ/Ngũ linh căn.
- Số liệu chỉ ở `balance.spiritRoot`; H_lc = hệ số Phẩm Cấp × hệ số Phẩm Chất (từ D-41: 1 / 1,4 / 2 / 2,8 / 3,6 × 0,95 / 1 / 1,1 / 1,2, từ 0,95 tới 4,32 — xem mục 6v), không dùng hệ số Linh Khí của SIU. Khóa lưu ở `characters.root_tier` dạng `hoang_trung` (không cần migration mới).
- Giữ 1 hệ Ngũ hành bản mệnh (random 1 trong `balance.elements`) cho khung avatar mặc định và ưu đãi hệ; không còn số hệ theo bậc linh căn.
- Khai Linh lần đầu như nghi thức của SIU: random bằng crypto, lưu nhân vật lên Supabase TRƯỚC khi hiện kết quả (INV-04).
- Màn Hồ sơ dựng theo màn Nhân Vật của SIU: tab Thông Tin Nhân Vật (Danh tính, Thiên Phú, nhân vật + 10 ô trang bị, Pháp Bảo, Linh Thú, Chỉ Số), Túi Đồ, Danh Hiệu, Khung Avatar, thêm tab Tài khoản giữ chức năng cũ.
- Đã đăng nhập thì mọi thao tác lưu thật trên Supabase (US-42). Bản máy anh, bản thử (Vercel Preview) và bản chính (Production) dùng chung một dự án Supabase `tich-tieu-thanh-tien`.

### 6d. Động phủ ngồi thiền, nền đổi được, Tàng Bảo Các kiểu SIU (D-23)
- Nhân vật ở Động phủ ở tư thế ngồi thiền (4 ảnh: 2 ngoại trang × nam/nữ, `ngoai-trang/thien-*.webp`).
- Nền Động phủ: mặc định theo cảnh giới; mua thêm nền ở Tàng Bảo Các, đổi ở Hồ sơ → tab Nền Động Phủ. Ngoại trang, Linh Thú đổi cùng chỗ.
- Tàng Bảo Các dựng theo Trân Bảo Các của SIU: ảnh đầu trang, Tài Sản Hiện Có (CH), danh mục Trang Bị / Trứng Linh Thú / Khung / Nền / Ngoại Trang / Vật Lưu Niệm, thẻ có ảnh + tên Hán + mô tả + khóa mở bán, cửa sổ xem tỉ lệ hộp mù, cửa sổ kết quả khai mở.
- Bảo hộp trang bị (ảnh 200 món của SIU, 5 cấp × 4 phẩm × 10 ô) và trứng Linh Thú là hộp mù đồ ngoại hình: random bằng crypto, lưu trước khi hiện (INV-03/04), tỷ lệ chép SIU trong `balance.blindBox`; trứng không nở trùng con đã có.
- KHÔNG bán đan dược của SIU (Tẩy Tủy Đan, Đại Đột Phá Đan, Đan Tiến Cấp) vì đổi tư chất/tu vi bằng CH là phạm INV-10.
- Migration `20261213200000_inventory_cosmetics.sql`: nới `inventory.item_type` (thêm background, outfit, pet, gear), thêm cột `meta jsonb`, chỉ mục 1 món đang dùng mỗi loại / mỗi ô. Sponsor bấm Run trên Supabase.

### 6e. Đan dược, đột phá có tỉ lệ, đan tư chất, chỉ số SIU, luồng chơi hoàn chỉnh (D-24, Sponsor chốt 14/12/2026)
- Đột phá đại cảnh giới (tab Cảnh giới): đủ tu vi + tuổi đạo + Thiên kiếp + 1 viên đan đúng cảnh giới (Trúc Cơ Đan … Độ Kiếp Đan). Tỉ lệ thành công 80% → 30% (`balance.breakthrough`), Hộ Mạch Đan +15% (tối đa 95%). Thất bại: mất đan và mất tu vi theo 3 mức của D-30 (mục 6k). Thành công: lên cảnh giới, nhận 1 huân chương ≥ medalFloor (tăng tốc tu luyện theo GDD).
- Đan tư chất (Hồ sơ → Túi Đồ → Dùng): Tiến Phẩm Đan 1.500 CH, 15% lên 1 bậc Phẩm Chất; Tẩy Tủy Đan 3.000 CH, 20% random lại cả tư chất. Thất bại vẫn mất đan. Khóa từ Nguyên Anh. Trước khi đổi tư chất tự thu tu vi treo.
- Chỉ số Khí Huyết/Lực Lượng/Phòng Thủ/Tốc Độ/Chí Mạng và chỉ số trang bị theo công thức SIU (`balance.stats`, `src/config/chiSo.ts`), chỉ hiển thị, chiến đấu làm sau.
- Nhiệm vụ ngày: CH thưởng; Điểm danh nối chuỗi và cộng tu vi (10 + 2×chuỗi, tối đa 20), Nhịn Tâm ma +20 tu vi; đủ 5 nhiệm vụ +15 CH Viên mãn ngày; chuỗi chia hết 7 +100 CH. Bỏ đánh dấu thì đảo ngược.
- Linh Thú khởi đầu: nhân vật chưa có Linh Thú được tặng 1 con bậc Phàm (đang đồng hành). Động phủ: luồng linh khí quanh nhân vật (màu theo Phẩm Cấp), Linh Thú bay lơ lửng lấp lánh.
- Migration `20261214000000_dan_duoc.sql` (thêm loại đồ pill). Sponsor bấm Run cùng migration D-23.

### 6f. Thành tựu tách riêng, nhận thưởng (D-25, Sponsor yêu cầu 14/12/2026)
- Tab dưới thứ 6 "Thành tựu" (biểu tượng cúp, chấm đỏ đếm phần thưởng chờ) + lối tắt trong menu ảnh đại diện. Theo AchievementsView của SIU: thành tựu là mốc một lần, tách khỏi Nhiệm vụ ngày.
- 23 thành tựu, 5 nhóm (Tu Hành, Tích Lũy, Cảnh Giới, Bảo Các, Đạo Tâm). Điều kiện và thưởng nằm ở `balance.achievements`; chữ và biểu tượng ở `src/config/thanhTuu.ts`; logic ở `src/data/thanhTuu.ts`.
- Thưởng: Điểm cống hiến (30 → 2.000 CH), một số có đan (Hộ Mạch, Tiến Phẩm, Tẩy Tủy), 6 thành tựu có huân chương thành tựu riêng (buff theo độ hiếm, tổng tối đa +14%, cả hệ huân chương vẫn kẹp `medal.buffCap` 30%), mọi thành tựu cho 1 Danh hiệu (Hồ sơ → Danh Hiệu).
- Lưu thật không cần SQL mới: dấu "đã nhận" là dòng ẩn inventory `thanh-tuu-<id>` (khóa chính chặn nhận 2 lần), CH ghi merit_ledger ref `thanh-tuu:<id>`, huân chương ghi bảng medals (from_realm `thanh-tuu`). Migration tùy chọn `20261214180000_thanh_tuu.sql` thêm lý do 'achievement'.
- Giới hạn: "Tam Thập Nhật Kiên Trì" xét chuỗi điểm danh đang giữ — đứt chuỗi trước khi bấm nhận thì phải giữ lại đủ 30 ngày.

### 6g. Chế độ Admin — Thiên Đạo Lệnh (D-26, Sponsor yêu cầu 14/12/2026)
- Tài khoản của Sponsor là admin để thử mọi trường hợp. Quyền admin chỉ cấp bằng SQL (bảng `app_admins`, migration `20261214220000_admin.sql`); RLS chỉ cho người dùng đọc dòng của mình, không tự cấp được.
- Admin thấy tab Hồ sơ → Admin và mục "Thiên Đạo Lệnh (Admin)" trong menu ảnh đại diện: Tàng Bảo Các miễn phí (bỏ khóa mở bán), bỏ qua điều kiện đột phá (vẫn cần đan) và khóa đan tư chất, ép kết quả đột phá / đan tư chất (thật / luôn thành / luôn bại), cấp CH, cấp mỗi loại đan ×5, nạp tu vi đủ ngưỡng kế, đặt cảnh giới, đặt tư chất, tăng tuổi đạo, đặt chuỗi điểm danh, đặt lại thành tựu.
- Đây là công cụ thử nghiệm, chỉ có tác dụng với tài khoản trong `app_admins`; người dùng thường vẫn theo đủ INV-02, INV-03, INV-10. Thao tác admin ghi thật vào dữ liệu của tài khoản admin (tu vi ghi nhật ký kind 'admin', CH ghi reason 'admin' — INV-06).
- Công tắc admin lưu trên từng máy (localStorage). Bản demo bật thử bằng localStorage `tlt-demo-admin` = 1.

### 6h. Túi Đồ kiểu SIU, mua nhiều, hiệu ứng theo tư chất (D-27, Sponsor yêu cầu 15/12/2026)
- Túi Đồ (Hồ sơ) làm theo CharacterView SIU: chia mục Đan Dược / Trang Bị / Nền / Ngoại Trang / Khung / Vật Phẩm, lưới ô ảnh có số lượng; bấm 1 lần xem chi tiết, bấm đúp dùng ngay. Trang bị chưa mặc: lọc theo ô và Phẩm Cấp, mũi tên mạnh/yếu so với món đang mặc, so sánh chỉ số, khóa, phân rã (cả hàng loạt) ra CH theo bảng SIU (`balance.gearDecompose`, 10–60 CH/món). Linh Thú chỉ ở tab Linh Thú.
- Tàng Bảo Các: đan, bảo hộp trang bị, trứng mua được nhiều cái một lần (tối đa `balance.shopMaxQty` = 99), hiện tổng giá; mở nhiều hộp mù hiện một cửa sổ liệt kê.
- Bộ sưu tập huân chương chuyển từ tab Cảnh giới sang tab Thành tựu (nút Huân Chương).
- Ảnh đại diện ở thẻ nhân vật Động phủ dùng chung ảnh đại diện/khung với góc trên phải; khung ảnh đại diện có vầng sáng nhịp thở theo hệ bản mệnh (như SIU).
- Linh Thú ở Hồ sơ dùng ảnh gốc có nền + hiệu ứng theo bậc như LinhThuIcon SIU; Động phủ giữ ảnh tách nền.
- Hiệu ứng tu luyện ở Động phủ theo Phẩm Cấp: Hoàng quầng khí; Huyền + vòng linh quang; Địa + trận pháp dưới đất + vòng xoay ngược; Thiên + vòng phù văn bát quái + cột sáng; Thần + hào quang thất sắc, tia sáng, sao, hạt bảy màu. Phẩm Chất làm đậm dần.
- Migration tùy chọn `20261215140000_tui_do.sql` (lý do 'decompose' cho sổ CH). Chưa chạy thì ghi 'undo' kèm ref 'phan-ra:'.
- Biểu tượng tiêu đề 6 tab là ảnh chibi vẽ bằng Gemini (`public/assets/ngoai-hinh/tab/`), thay biểu tượng nét.
- Pháp tướng (chỉ để ngắm, không tăng tu vi — INV-10): 3 món bán ở Tàng Bảo Các (Thanh Liên Kiếm Tiên 3.000 CH, Kim Ô Liệt Nhật 6.000 CH, Băng Phượng Hàn Nguyệt 10.000 CH) và 3 món thưởng thành tựu, không bán (Thanh Long Ngự Thiên — "Hóa Thần Vấn Đạo"; Cửu Vĩ Huyễn Hồ — "Nhất Niên Tu Hành"; Hỗn Độn Thiên Đế — thành tựu đặc biệt mới "Viên Mãn Đạo Quả": nhận đủ 23 thành tựu khác). Đổi pháp tướng ở Túi Đồ; ô Pháp Tướng ở Hồ sơ thay ô Pháp Bảo. Chưa có pháp tướng nào thì vẫn hiện pháp tướng mặc định theo cảnh giới (D-24). Ảnh vẽ bằng Gemini trên nền đen, hiển thị hòa trộn "screen".
- Migration tùy chọn `20261215140000_tui_do.sql` cũng thêm loại đồ 'phap-tuong'; chưa chạy thì lưu dạng 'souvenir' kèm meta.phapTuongId.

### 6i. Thêm 3 bộ ngoại trang (D-28, Sponsor yêu cầu 15/12/2026)
- 3 bộ ngoại trang mới, vẽ bằng Gemini từ chính nhân vật chibi hiện có (đủ nam/nữ, đứng và ngồi thiền), bán ở Tàng Bảo Các, giá tăng theo độ đẹp: Tử Vân Tiên Y 2.000 CH (đẹp), Bạch Hạc Ngân Sương 5.000 CH (rất đẹp), Cửu Thiên Long Hoàng 12.000 CH (cực đẹp; bản nữ là Phượng Long Hoàng hậu). Chỉ để ngắm, không đổi tu vi (INV-02, INV-10). Chưa đặt điều kiện cảnh giới.
- Ảnh: `public/assets/ngoai-hinh/ngoai-trang/<id>-<nam|nu>.webp` (cao 900px) và `thien-<id>-<nam|nu>.webp` (cao 720px); ảnh gốc ở `anh-goc/d27/`. Mã bộ đồ thêm vào `ngoaiHinh.OUTFITS`, `baoCac.OUTFIT_OF_ITEM`, `ITEM_META`, `balance.shop.catalog`.

### 6j. Ngoại trang Kiếm/Phật cho nam, mỗi bộ một dáng đứng (D-29, Sponsor yêu cầu 15/12/2026)
- Thêm 2 bộ CHỈ DÀNH CHO NAM: Thanh Minh Kiếm Tiên 3.500 CH (cầm kiếm ngọc lam, tay kết kiếm chỉ; ngồi thiền có kiếm lơ lửng sau lưng) và Bồ Đề Phật Tử 8.000 CH (chắp tay niệm Phật, vầng Phật quang; ngồi thiền trên đài sen vàng). Chỉ để ngắm (INV-02, INV-10).
- Bộ chỉ một giới khai báo `onlyGender` trong `ngoaiHinh.OUTFITS`; Tàng Bảo Các ẩn bộ đó với nhân vật giới kia; nếu lỡ mang thì `outfitImage`/`meditateImage` hiện bộ mặc định (`outfitAvailable`).
- Mỗi bộ ngoại trang có dáng đứng riêng: Tử Vân cầm quạt giấy (nam) / ôm cành tử đằng (nữ); Bạch Hạc dang tay như cánh hạc, cầm lông hạc (nam) / thổi sáo ngọc (nữ); Long Hoàng chắp tay sau lưng, áo choàng tung bay (nam) / cầm quạt vàng (nữ); Kim Lân khoanh tay (nam) / che ô giấy dầu (nữ); Kiếm Tiên cầm kiếm; Phật Tử chắp tay; Thanh Sam giữ dáng vẫy tay gốc. Dáng ngồi thiền giữ nguyên.
- Ý tưởng phát sinh của Sponsor ghi chung ở `docs/Y_TUONG_PHAT_SINH.md` (và Project doc cùng tên): mã YT-xx, trạng thái, ghi chú vướng bất biến. Làm ý nào thì thành D- mới.

### 6k. Độ kiếp thất bại có thể rớt cảnh giới — sửa INV-05 (D-30, Sponsor chốt 15/12/2026, ý tưởng YT-03)
- Thất bại luôn mất đan và random 1 trong 3 mức (`balance.breakthrough.failOutcomes`): Kinh mạch chấn động 70% (mất 5% tu vi vượt ngưỡng), Lôi kiếp phản phệ 25% (mất 30% tu vi vượt ngưỡng), Đạo cơ tổn hại 5% (mất 70% tổng tu vi).
- Chỉ Đạo cơ tổn hại có thể rớt, và chỉ khi tu vi còn lại thấp hơn ngưỡng cảnh giới hiện tại; rớt tối đa 1 đại cảnh giới (tu vi không xuống dưới ngưỡng cảnh giới liền dưới). Luyện Khí không rớt. Với ngưỡng hiện tại, thực tế chỉ rớt được từ Nguyên Anh trở lên.
- Màn Chuẩn bị độ kiếp liệt kê đủ 3 mức và tỉ lệ; màn kết quả ghi tên mức thất bại và cảnh giới bị rớt về. Mất tu vi ghi nhật ký `penalty` (INV-06).
- Phạt rút tiền (US-07) giữ nguyên: không bao giờ rớt đại cảnh giới.
- Admin có thêm lựa chọn "Bại nặng (rớt cảnh)" để thử.
- Đã sửa (D-44, 27/12/2026): mỗi đại cảnh giới chỉ cho huân chương một lần. Rớt cảnh giới rồi đột phá lại thì không nhận thêm huân chương. App xét theo cột `medals.from_realm` (không cần migration).

### 6l. Bảng xếp hạng: Phong Thần, Thiên Tài, Đạo Tâm (D-31, Sponsor chốt 22/12/2026, ý tưởng YT-07)
- Ba bảng trong tab Thành tựu, mục "Xếp Hạng"; tính trên mọi người chơi đang bật hiện, top 50 + hạng của chính mình:
  - Phong Thần Bảng (封神榜): đại cảnh giới cao hơn đứng trên; cùng cảnh giới thì tu vi nhiều hơn đứng trên.
  - Thiên Tài Bảng (天才榜): Phẩm Cấp tư chất, rồi Phẩm Chất; bằng nhau thì tu vi nhiều hơn đứng trên.
  - Đạo Tâm Bảng (道心榜): chuỗi ngày gửi linh thạch liên tục hiện tại (ngày giờ Việt Nam; hôm nay chưa gửi thì tính tới hôm qua); bằng nhau thì tổng số ngày có gửi. KHÔNG xét số tiền.
- Riêng tư: bảng chỉ hiện đạo hiệu, giới tính, cảnh giới, tư chất, số ngày gửi. Không bao giờ hiện số tiền, số tu vi hay ảnh đại diện. Người chơi tự tắt "hiện trên bảng" (cột `characters.show_on_leaderboard`, mặc định bật); tắt thì không có mặt và không được xếp hạng.
- Kỹ thuật: hàm SQL `public.bang_xep_hang(p_kind, p_limit)` (security definer, chỉ trả các cột trên, chỉ `authenticated` gọi được; anon bị chặn). Đây là đường đọc chéo người dùng DUY NHẤT; không thêm bảng mới nên INV-08 giữ nguyên. Luật xếp hạng viết song song ở `src/data/bangXepHang.ts` (bản demo, có test) và trong SQL (test PGlite `supabase/tests/bang_xep_hang.test.ts`).
- Chi phí 0đ (INV-09): tính khi mở bảng, tối đa 100 dòng, ứng dụng giữ kết quả 5 phút. Tu vi trên Phong Thần Bảng lấy từ bộ nhớ đệm `characters.cultivation` (cập nhật khi người đó mở app).
- Sponsor phải chạy migration `20261222120000_bang_xep_hang.sql` trên Supabase; chưa chạy thì bảng báo "chưa mở", app vẫn chạy bình thường.
- Chưa làm (YT-08, YT-09, YT-10): giới thiệu có thưởng, kết bạn và nhắn riêng, kênh chat tổng.

### 6m. Bộ ảnh mới: khung avatar, hiệu ứng tu luyện, lôi kiếp, pháp tướng (D-32, Sponsor duyệt 22/12/2026)
- Ảnh vẽ bằng Gemini ngày 22/12 (27 ảnh gốc ở `Downloads\tlt-2212` máy Sponsor), xóa sao watermark, nền đen đổi thành trong suốt (alpha theo độ sáng), khung tách nền xám.
- Khung avatar: mọi khung bán ở Tàng Bảo Các có ảnh riêng `public/assets/ngoai-hinh/khung/<id>.webp` (khai báo ở `ITEM_META[id].image`); ảnh đại diện vẽ khung ảnh đè lên, Tàng Bảo Các xem trước khung trên chính nhân vật. Lôi Vân dùng khung lôi điện huyền kim; Thanh Liên là khung sen Nguyên Anh đổi màu lam ngọc.
- Thêm 11 khung (chỉ để ngắm, INV-10): cảnh giới Nguyên Anh 1.200 CH, Hóa Thần 1.800, Luyện Hư 2.500 (mở bán khi đạt cảnh giới); cao cấp Hoa Đào 1.500, Băng Tuyết 1.500, Long Phượng 4.000, Hỗn Độn Tinh Không 6.000; hiếm Kim Liên 2.500, Huyết Nguyệt 2.500, Vạn Kiếm 3.000 (từ Kết Đan), Âm Dương 3.500 (từ Nguyên Anh). Số liệu ở `balance.shop.catalog`.
- Hiệu ứng tu luyện ở Động phủ (`TuLuyenAura`): mỗi Phẩm Cấp một ảnh khí tràng sau lưng + một pháp ấn xoay dưới chân (`/tu-chat/`), thay các lớp vẽ bằng CSS của D-27; giữ hạt linh khí, sao bậc Thần, Phẩm Chất làm đậm dần.
- Độ kiếp (`DoKiepOverlay`): nền đỉnh núi xoáy mây kiếp, sét tím (từ Hóa Thần trở lên đổi sét vàng có rồng), trận lôi văn xoay và vòng nổ dưới chân; màn kết quả có cột sáng vàng (thành công) hoặc linh khí vỡ (thất bại). Sửa lỗi chữ "Lôi kiếp …" nhảy sang cảnh giới kế khi kết quả lưu xong trước hiệu ứng.
- 6 pháp tướng vẽ lại chi tiết hơn (kiểu tranh, không còn chibi), cùng tên file nên không đổi code.
- Chỉnh 22/12 (Sponsor yêu cầu): có pháp tướng thì pháp tướng lùi lên cao làm nền, khí tràng thu gọn quanh người (không đè nhau). Mỗi bậc nhỏ khác nhau một chút, tăng dần: tư chất theo Phẩm Chất Hạ → Cực (cỡ, độ sáng, tốc độ xoay pháp ấn; Thượng thêm vòng ấn thứ hai, Cực thêm quầng sáng); pháp tướng theo đại cảnh giới và Sơ/Trung/Hậu kỳ (cao hơn, sáng hơn). Linh Thú bậc Linh/Huyền/Thần có hào quang vẽ bằng Gemini kèm đài mây dưới chân (`linh-thu-fx/`), bậc Phàm không hiệu ứng.

### 6n. Thêm 8 pháp tướng, làm lại shop pháp tướng, icon app mới (D-33, Sponsor yêu cầu 22/12/2026)
- Vẽ bằng Gemini 22/12 (ảnh gốc `Downloads\tlt-2212\pt-*.png`, `app-icon.png`), xóa sao watermark, giữ nền đen như các pháp tướng cũ, 512x768 webp.
- 8 pháp tướng bán mới (chỉ để ngắm, INV-10), xếp theo giá trong `balance.shop.catalog`: Bạch Hổ Khiếu Nguyệt 4.000 CH (Trúc Cơ), Kỳ Lân Tường Thụy 5.000 (Kết Đan), Huyền Vũ Trấn Hải 7.000 (Kết Đan), Thần Thụ Kiến Mộc 8.000 (Nguyên Anh), Côn Bằng Cửu Thiên 12.000 (Nguyên Anh), Lôi Đế Chấn Thiên 15.000 (Hóa Thần), Tu La Huyết Ma 15.000 (Hóa Thần), Thái Cực Đạo Tổ 20.000 (Luyện Hư). Ba món cũ giữ giá, mở bán ngay. Tổng 11 món bán + 3 món thưởng thành tựu.
- Tàng Bảo Các, mục Pháp Tướng: hiện thêm 3 pháp tướng thành tựu (Thanh Long, Cửu Vĩ, Hỗn Độn) dạng thẻ "Không bán", ghi thành tựu cần đạt và "Đã Sở Hữu" nếu đã nhận. Sửa mô tả Kim Ô và Hỗn Độn cho khớp ảnh mới.
- Icon app vẽ lại (linh thạch ngọc trên đống tiền đồng, sen vàng): `pwa-192x192.png`, `pwa-512x512.png`, `pwa-maskable-512x512.png` (thu 88% trong vùng an toàn), `apple-touch-icon.png`, `favicon.png` (thay `icon.svg`).
- Tên app trên màn hình chính: `short_name` và `apple-mobile-web-app-title` đổi thành "Tích Tiểu Thành Tiên" (trước là "Thành Tiên" / "Linh Thạch"). Máy đã cài app: Android tự cập nhật tên và icon sau vài giờ đến 1 ngày; iPhone phải xóa và thêm lại vào màn hình chính. Màn hình hẹp có thể cắt tên thành "Tích Tiểu Thà…".

### 6o. Gọn giao diện: 4 tab, menu avatar rút gọn, danh sách gọn (D-34, Sponsor chốt 22/12/2026)
- Thanh tab dưới còn 4 mục: Động phủ · Nhiệm vụ · Bảo các · Hồ sơ. Cảnh giới thành màn phụ "Đột phá", mở bằng nút ở dải cảnh giới trên Động phủ (nút sáng nhấp nháy khi đủ điều kiện), có nút "Về Động phủ". Thành tựu (cùng Huân Chương, Xếp Hạng) thành tab con của Hồ sơ; chấm đỏ phần thưởng chuyển sang tab Hồ sơ. Lối gọi cũ `setActiveTab('thanh-tuu')` tự chuyển sang Hồ sơ → Thành tựu.
- Menu ảnh đại diện chỉ còn tên, cảnh giới, tư chất + Thiên Đạo Lệnh (admin) + Tài khoản & sao lưu + Đăng xuất; bỏ các lối tắt và số liệu trùng với thanh dưới và Động phủ.
- Động phủ: bỏ thẻ nhân vật trùng; dải cảnh giới (cảnh giới, thanh tu vi, tuổi đạo, nút Đột phá) đè lên đáy ảnh động phủ. Túi Càn Khôn ngay dưới ảnh: số dư, Cập nhật số dư, Thu linh khí, Lương vừa về?, Rút linh thạch; thẻ Tụ Linh Trận riêng gộp vào đây.
- Nhiệm vụ: 3 khối tóm tắt (công đức hôm nay, chuỗi 7 ngày, viên mãn ngày) gộp thành 1.
- Tàng Bảo Các: đầu trang gọn; lưới 2 cột (ảnh, tên, giá, nhãn khóa/đã có); bấm một món mở bảng chi tiết trượt từ đáy (mô tả, số lượng, nút đổi, tỉ lệ hộp mù). Pháp tướng thành tựu hiện cùng lưới, nhãn "Thành tựu", "Không bán".
- Thành tựu: mỗi thành tựu một dòng (biểu tượng, tên, thanh tiến độ, nút Nhận); bấm dòng để xem mô tả và phần thưởng.
- Hồ sơ: 5 tab con cố định (Nhân vật · Túi đồ · Ngoại hình · Thành tựu · Tài khoản). Ngoại hình có hàng chọn phụ Ngoại trang · Khung · Nền · Linh Thú · Danh hiệu; Admin nằm trong Tài khoản. Bỏ hai bảng "Chỉ số chiến đấu" và "Tổng chỉ số trang bị" (chưa dùng); chỉ số từng món vẫn xem ở ô trang bị.
- Không đổi dữ liệu, tham số hay bất biến; chỉ đổi cách trình bày.

### 6p. Hồ sơ bỏ lặp, menu ảnh đại diện có 4 lối vào, thẻ nhân vật gọn ở Động phủ (D-35, Sponsor yêu cầu 22/12/2026)
- Menu ảnh đại diện: Nhân vật · Túi đồ · Thành tựu (chấm đỏ phần thưởng) · Xếp hạng, rồi Thiên Đạo Lệnh (admin), Tài khoản & sao lưu, Đăng xuất.
- Hồ sơ còn 4 tab con khớp menu: Nhân vật · Túi đồ · Thành tựu · Xếp hạng. Bỏ tab Ngoại hình vì lặp Túi đồ (Túi đồ đã đổi được ngoại trang, khung, nền, pháp tướng, vật lưu niệm; "Gỡ ra" về mặc định). Danh hiệu chuyển vào Thành tựu (Thành Tựu · Huân Chương · Danh Hiệu). Xếp hạng thành tab con riêng. Linh Thú đổi bằng cách bấm ô Linh Thú ở Nhân vật; Tài khoản mở từ menu, có nút "Về Nhân vật". Mã tab cũ (outfits, frames, backgrounds, titles) tự chuyển sang tab mới.
- Tab Nhân vật: gộp thẻ Danh tính và Thiên Phú thành một thẻ (tên, cảnh giới, tuổi đạo, danh hiệu, tư chất, bản mệnh, tốc độ tu luyện, hấp thu); bỏ thẻ Chỉ Số vì tu vi, linh thạch, CH, chuỗi ngày đã có ở Động phủ, Bảo các, Nhiệm vụ.
- Động phủ: thay dải chữ đè đáy ảnh của D-34 bằng thẻ nhân vật gọn ngay dưới ảnh (`CharacterCard`): ảnh đại diện + khung, cảnh giới, tư chất, tuổi đạo, thanh tu vi + % tới cảnh giới kế, nút Đột phá (nhấp nháy khi đủ điều kiện).
- Chỉ đổi cách trình bày, không đổi dữ liệu hay tham số.

### 6q. Danh hiệu tự chọn, mỗi độ hiếm một kiểu (D-36, Sponsor yêu cầu 23/12/2026)
- Mỗi thành tựu đã nhận cho 1 danh hiệu; người chơi tự chọn 1 danh hiệu đang dùng ở Hồ sơ → Thành tựu → Danh Hiệu (bấm để dùng, có nút Bỏ). Danh hiệu chưa khai phá hiện mờ để biết còn gì.
- Độ hiếm theo CH thưởng của thành tựu (`balance.title.rarityByMerit`): Phàm ≤ 100 CH, Linh ≤ 250, Huyền ≤ 500, Địa ≤ 1.000, Thiên > 1.000 (hiện có: 7 Phàm, 5 Linh, 8 Huyền, 2 Địa, 2 Thiên). Chỉ là hình thức, không buff (INV-02, INV-10).
- Kiểu dáng (`DanhHieuBadge`, CSS `.dh-*`): Phàm viền xám; Linh lục phát sáng nhẹ; Huyền lam tím có hào quang ✧; Địa tím hồng chữ chuyển màu, nhịp sáng ✦; Thiên vàng kim chữ ánh kim chạy, vệt sáng quét ngang ❖.
- Hiện ở: thẻ nhân vật Động phủ, thẻ danh tính Hồ sơ (bấm để đổi; chưa chọn thì có "+ Chọn danh hiệu"), menu ảnh đại diện. Thay dòng "Danh hiệu: <huân chương mạnh nhất>" cũ.
- Lưu: dòng ẩn `thanh-tuu-<id>` trong inventory có `equipped = true` (chỉ một dòng; chọn cái mới thì gỡ cái cũ). Không cần migration. Đặt lại thành tựu (admin) thì danh hiệu đang dùng cũng mất.

### 6r. Cấp bù pháp tướng thành tựu, nút cài app trong menu (D-37, Sponsor báo 23/12/2026)
- Lỗi: thành tựu nhận TRƯỚC khi D-27 thêm thưởng pháp tướng (Hóa Thần Vấn Đạo → Thanh Long, Nhất Niên Tu Hành → Cửu Vĩ, Viên Mãn Đạo Quả → Hỗn Độn) thì không có pháp tướng, vì nút "Nhận" không bấm lại được.
- Sửa: `missingPhapTuongRewards` (src/data/thanhTuu.ts) tìm pháp tướng của thành tựu đã nhận mà túi chưa có; bản thật tự cấp bù khi tải dữ liệu (một lần mỗi phiên, trùng thì bỏ qua). Không cấp thêm CH, đan hay huân chương. Không cần SQL.
- Menu ảnh đại diện có "Cài app vào điện thoại": Android/Chrome mở hộp cài đặt của trình duyệt; iPhone hoặc trình duyệt chưa hỗ trợ thì hiện hướng dẫn (Safari: Chia sẻ → Thêm vào MH chính). Đã cài thì hiện "App đã cài trên màn hình chính".

### 6s. Pháp tướng không bị cắt ở Động phủ (D-38, Sponsor báo 23/12/2026)
- Lỗi: D-35 hạ khung Động phủ xuống 300px trong khi pháp tướng cao dần theo cảnh giới (tới ~265px, đáy 92px) → cảnh giới cao (vd Hợp Thể Hậu kỳ) bị cắt mất đầu.
- Sửa: khung Động phủ 340px; pháp tướng đáy 70px, cao `min(246, 200 + 5 × bậc cảnh giới + 3 × kỳ)` px, quầng sáng đáy 112px; pháp tướng mặc định theo cảnh giới tối đa 300px. Luôn nằm trong khung, vẫn tăng dần theo cảnh giới và Sơ/Trung/Hậu kỳ.

### 6t. Đỉnh Phong, Viên Mãn tự chọn, độ kiếp khó theo tư chất, lôi kiếp 35–50 giây, bảng Chỉ Số (D-39, Sponsor yêu cầu 23/12/2026)
- Tiểu cảnh giới thành 4 bậc: Sơ kỳ (0%) → Trung kỳ (33%) → Hậu kỳ (66%) → Đỉnh Phong (đủ 100% tu vi tới ngưỡng kế). Phải tới Đỉnh Phong mới đột phá đại cảnh giới. CSDL vẫn giới hạn `sub_realm` 0..2 nên code ghi tối đa 2; Đỉnh Phong luôn suy ra từ tu vi (không cần migration).
- Viên Mãn: vừa tới Đỉnh Phong thì cảm ngộ 1 lần mỗi đại cảnh giới (random crypto, lưu trước khi hiện — INV-03/04). Tỉ lệ gặp theo tư chất `balance.breakthrough.vienMan.chance` (Hoàng 5%, Huyền 12%, Địa 25%, Thiên 45%, Thần 75%) + phẩm chất (Hạ 0, Trung +2, Thượng +5, Cực +10 điểm %).
- Gặp Viên Mãn thì người chơi TỰ CHỌN: "Tu tới Viên Mãn" (cần thêm 25% khoảng tu vi của cảnh giới) hoặc "Đột phá ngay"; đổi ý được trước khi độ kiếp. Đột phá từ Viên Mãn: tỉ lệ +10 điểm %, lôi kiếp thêm 3 đạo, chỉ số gốc vĩnh viễn +5% mỗi lần.
- Tỉ lệ độ kiếp = gốc cảnh giới × hệ số tư chất (`tuChatSuccessMult`: Hoàng 1; Huyền 0,7; Địa 0,4; Thiên 0,12; Thần 0,02 — Thần khó hơn Hoàng 98%) × phẩm chất (Hạ 1,05; Trung 1; Thượng 0,95; Cực 0,9), tối thiểu 0,5% khi không có Hộ Mạch Đan (kể cả bước Độ Kiếp cuối). Hộ Mạch Đan vẫn +15%, trần 95%. Thất bại theo D-30.
- Bù lại, tư chất cao tiến cấp mạnh hơn: chỉ số gốc nhân (1 + `stats.realmBonus`)^(số đại cảnh giới đã vượt) — Hoàng 0, Huyền 3%, Địa 6%, Thiên 10%, Thần 18% mỗi cảnh giới.
- Lôi kiếp 35–50 giây (`tribulationPlan`): 55% theo cảnh giới đích, 45% theo tư chất; mỗi ~3,2 giây một đạo, đánh lần lượt từ trên, chéo trái/phải, ngang trái/phải và 3 đạo hội tụ (ảnh Gemini 23/12 trong `public/assets/ngoai-hinh/loi-kiep/`: cheo-tim, cheo-vang, ngang-tim, ngang-vang, hoi-tu-tim, no-set). Kết quả vẫn lưu ngay khi bấm (INV-04), lôi kiếp chỉ là trình diễn; admin có nút tua nhanh.
- Hồ sơ → Nhân vật có bảng Chỉ Số như SIU: Khí Huyết, Lực Lượng (cân), Phòng Thủ (−% sát thương), Tốc Độ (× hành động), Chí Mạng (% bạo kích), Hấp Thu, hệ số tư chất, hệ số tiến cấp, số lần Viên Mãn và % chỉ số tăng khi đột phá cảnh giới kế. Chỉ để hiển thị (chiến đấu làm sau).
- Lưu Viên Mãn: dòng ẩn `vien-man-<realmKey>` trong inventory, `meta.vienMan = {hit, chosen (null/true/false), done}`. Không cần migration.

### 6u. Lộ trình cày lâu hơn, khóa chặt tư chất từ Nguyên Anh, Nguyên Thần (D-40, Sponsor yêu cầu 23/12/2026)
- Lộ trình: KHÔNG bật khóa tuổi đạo (`requireAgeAndTribulation` vẫn tắt) — đủ tu vi + đan + vật phẩm là được độ kiếp. Thời gian cày dài ra nhờ nâng ngưỡng tu vi: Trúc Cơ 25.000 · Kết Đan 135.000 · Nguyên Anh 480.000 · Hóa Thần 2.000.000 · Luyện Hư 4.500.000 · Hợp Thể 8.000.000 · Đại Thừa 15 triệu · Độ Kiếp 30 triệu (2 mốc cuối giữ nguyên). Mốc tham chiếu: số dư ~50 triệu, tư chất Hoàng ≈ 5.400 tu vi/ngày → Trúc Cơ ~5 ngày, Kết Đan ~25 ngày, Nguyên Anh ~3 tháng, Hóa Thần ~1 năm, Luyện Hư ~2,3 năm, Hợp Thể ~4 năm. Số dư lớn hơn nhanh hơn theo căn bậc hai; tư chất Thần nhanh ~1,9 lần.
- Từ Nguyên Anh tư chất khóa chặt: không đan dược nào đổi được, kể cả khi admin bỏ qua điều kiện. Thưởng thành tựu "Nguyên Anh Xuất Khiếu" và "Hóa Thần Vấn Đạo" đổi Tiến Phẩm / Tẩy Tủy Đan thành Hộ Mạch Đan.
- Nguyên Thần: lên Nguyên Anh thì mở, mỗi người được quay MIỄN PHÍ đúng 1 lần (random crypto, lưu trước khi vòng quay chạy — INV-03/04). Đột phá không cho thêm Nguyên Thần miễn phí nào khác; Nguyên Thần khác chỉ có bằng cách mua (CH) hoặc nhận từ thành tựu.
- 5 bậc (`balance.nguyenThan.tiers`): Thường (78%, 2 chỉ số +3–6%), Hiếm (18%, 3 chỉ số +5–10%), Sử Thi (3,5%, 4 chỉ số +8–15%), Thần Thoại (0,5%, 5 chỉ số +12–22%), Độc Nhất (không quay ra, 5 chỉ số +20–30%). Chỉ số random lúc nhận, cộng % vào chỉ số gốc.
- 11 Nguyên Thần (ảnh Gemini `public/assets/ngoai-hinh/nguyen-than/`): vòng quay — Thanh Mộc, Huyền Thủy, Xích Hỏa (Thường), Lôi Đình Kiếm Hồn, Băng Phách Tiên Hồn (Hiếm), Kim Bằng Chiến Hồn (Sử Thi), Thái Ất Kim Tiên (Thần Thoại); mua — Huyết Ma Chiến Hồn 30.000 CH (từ Nguyên Anh), Tử Vi Đế Tinh 80.000 CH (từ Hóa Thần); thành tựu — Thái Sơ Đạo Thai (Hóa Thần Vấn Đạo), Hỗn Độn Bàn Cổ (Viên Mãn Đạo Quả). Thành tựu đã nhận trước D-40 được cấp bù khi tải dữ liệu.
- Kỹ năng có tác dụng thật nhưng nhỏ, chỉ của Nguyên Thần đang dùng: + tỉ lệ độ kiếp (điểm %, vẫn trần 95%), + cơ duyên Viên Mãn, giảm % tu vi mất khi bại, bớt đạo lôi kiếp, "Đạo cơ tổn hại không rớt cảnh giới" (chỉ 2 Độc Nhất). KHÔNG tăng tốc tu luyện (INV-02). Mỗi kỹ năng có ghi sẵn tác dụng chiến đấu, bật khi làm chiến đấu.
- Nguyên Thần bán bằng CH không có kỹ năng giảm phạt (INV-10). Giao diện: thẻ mời quay ở Động phủ và màn Đột phá, Hồ sơ → ô Nguyên Thần → bộ sưu tập theo bậc (bấm để dùng, mua, xem cách nhận), Chỉ Số cộng % Nguyên Thần. Mỗi bậc một kiểu thẻ: Thường viền bạc, Hiếm lam, Sử Thi tím nhịp sáng, Thần Thoại vàng kim tia sáng xoay, Độc Nhất viền cầu vồng xoay.
- Lưu: dòng `nguyen-than-<id>` trong inventory (item_type 'souvenir', ẩn khỏi Túi đồ), `meta.nguyenThan = {id, source, rolls}`, `equipped` = đang dùng. Không cần migration. Admin có nút xóa Nguyên Thần để quay lại.

### 6v. Tư chất cao cày nhanh hơn nhiều (D-41, Sponsor yêu cầu 23/12/2026)
- Lộ trình D-40 (Nguyên Anh ~3 tháng, Hóa Thần ~1 năm) là mốc cho tư chất Hoàng. Hệ số tốc độ tu luyện theo tư chất giãn mạnh: Phẩm Cấp Hoàng ×1 · Huyền ×1,4 · Địa ×2 · Thiên ×2,8 · Thần ×3,6; Phẩm Chất Hạ ×0,95 · Trung ×1 · Thượng ×1,1 · Cực ×1,2 (H_lc từ 0,95 tới 4,32, thay bảng 0,95–1,87 của D-22).
- Ước tính số dư ~50 triệu, Trung phẩm, độ kiếp không bại: Nguyên Anh — Hoàng ~90 ngày, Huyền ~64, Địa ~45, Thiên ~32, Thần ~25; Hóa Thần — Hoàng ~12 tháng, Huyền ~9, Địa ~6, Thiên ~4,5, Thần ~3,5 tháng.
- Bù lại vẫn giữ D-39: tư chất cao độ kiếp khó hơn nhiều (Thần ≈ 2% tỉ lệ của Hoàng, tối thiểu 0,5%), bại thì mất đan và 5–70% tu vi — nhanh thật chỉ khi có Hộ Mạch Đan, Nguyên Thần hoặc Viên Mãn. Không đổi INV-02 (tu vi vẫn chỉ sinh theo số dư giữ theo thời gian).

### 6w. Tích Tiểu mỗi ngày (D-42, Sponsor chốt 24/12/2026, ý tưởng YT-11)
- Tùy chọn bật/tắt (mặc định tắt), thẻ ở Động phủ và tab Nhiệm vụ. Mỗi ngày (giờ VN) người chơi tự nhập một khoản, tối thiểu 5.000đ, bấm "Tích Tiểu" → cộng vào số dư như tiết kiệm thường (dòng `balance_records` type 'deposit', reason 'tich-tieu'), +10 CH nhiệm vụ thưởng thêm (không bắt buộc để Viên mãn ngày). Tiết kiệm thông thường giữ nguyên.
- Thưởng theo CHUỖI NGÀY, không theo số tiền: tốc độ tu luyện +1% mỗi 7 ngày liên tục, tối đa +10%, cộng chung buff huân chương và vẫn kẹp trần 30% (INV-02); 4 thành tựu Đạo Tâm ở mốc 7 / 30 / 100 / 365 ngày (xét chuỗi dài nhất từng đạt) với huân chương Tích Tiểu Lệnh (Phàm), Tích Tiểu Ấn (Linh), Tích Tiểu Châu (Huyền), Tích Tiểu Bảo Giám (Địa) và danh hiệu. "Viên Mãn Đạo Quả" giữ mốc 23 thành tựu bất kỳ.
- Bùa Giữ Chuỗi (kiểu Duolingo): giữ tối đa 2, bật lần đầu được tặng 2. Lỡ ngày thì app tự dùng 1 bùa cho mỗi ngày lỡ (ngày dùng bùa nối chuỗi nhưng không cộng độ dài); không đủ bùa thì đứt chuỗi, bùa giữ nguyên. Hết bùa mua thêm 300 CH/bùa ở thẻ Tích Tiểu. Tắt tính năng = mất chuỗi hiện tại (bật lại tính từ đầu).
- Tách riêng: Tích Tiểu KHÔNG tính vào Đạo Tâm Bảng, điều kiện Thiên kiếp "nạp N lần" và thành tựu đếm "lần gửi".
- Lưu: cấu hình ở dòng ẩn inventory `tich-tieu-cfg` (meta.tichTieu: enabled, amount, freezes, covered, resetAt, giftGiven); CH nhiệm vụ ghi merit_ledger reason 'mission' ref `<ngày>:tichTieu`. Migration `20261225090000_tich_tieu.sql` chỉ thay hàm `bang_xep_hang` để loại Tích Tiểu khỏi Đạo Tâm Bảng — Sponsor chạy SAU migration D-31; chưa chạy thì Tích Tiểu vẫn dùng được, chỉ Đạo Tâm Bảng còn tính cả ngày Tích Tiểu.
- Số liệu ở `balance.tichTieu`; logic ở `src/data/tichTieu.ts` (có test).

### 6x. Màn bắt đầu + Đăng nhập/Đăng ký (D-43, Sponsor yêu cầu 25/12/2026)
- Màn bắt đầu: logo công ty SIU (Senior Intern Universe, `public/assets/brand/siu-logo.webp`) có quầng sáng, tên app "TÍCH TIỂU THÀNH TIÊN", dòng "積小成仙 · TU TIÊN BẰNG TIẾT KIỆM", châm ngôn đổi mỗi 7 giây (9 câu ở `src/config/chamNgon.ts`: câu Hán Việt cổ + nghĩa; câu cuối là slogan), 3 cam kết ngắn (không liên kết ngân hàng; tiền vẫn ở tài khoản của bạn; giữ tiền càng lâu tu vi càng cao), nút "Bước Vào Tiên Môn". Logo SIU cũng hiện ở màn chờ tải phiên và nghi thức Khai Linh.
- Đăng nhập / Đăng ký chung một màn, 2 tab. Mặc định: máy đã từng đăng nhập (nhớ email cuối ở localStorage `tlt-last-email`, không lưu mật khẩu) → tab Đăng nhập, điền sẵn email; máy mới → tab Đăng ký. Mật khẩu có nút hiện/ẩn. Đăng ký bắt nhập lại mật khẩu, tối thiểu 6 ký tự, báo còn thiếu mấy ký tự.
- Sau đăng ký cần xác nhận email: màn "Kiểm tra hộp thư" (nhắc xem Thư rác), nút "Đã xác nhận — Đăng nhập" (chuyển tab Đăng nhập, giữ email), "Gửi lại email" có chờ 60 giây. Link trong email quay về đúng địa chỉ app đang mở (emailRedirectTo = origin).
- Quên mật khẩu: nhập email → Supabase gửi link đặt lại (redirectTo = origin) → mở link thì app hiện màn "Đặt mật khẩu mới" (sự kiện PASSWORD_RECOVERY) → lưu xong vào app. Điều kiện: URL app phải nằm trong Redirect URLs của Supabase Auth (Site URL vercel.app đã đặt; Sponsor tự kiểm, AI không đổi cài đặt Supabase).
- Màn lời dẫn (D-43b, Sponsor yêu cầu 25/12/2026 07:18): mở app chưa đăng nhập thì hiện chữ trước — 7 dòng lời dẫn (`LOI_DAN` trong `src/config/chamNgon.ts`) hiện lần lượt mỗi 1,7 giây trên nền tối, dòng cuối là slogan tô vàng; hết thì chờ 2,6 giây rồi tự sang màn logo. Chạm màn hình để hiện hết, chạm lần nữa để sang tiếp; có nút "Bỏ qua ›". Thứ tự: Lời dẫn → Logo SIU + châm ngôn → Đăng nhập/Đăng ký.
- Rà soát giao diện bằng skill unslop / ui-ux-pro-max / impeccable (25/12/2026): chữ phụ tối thiểu 12px và đủ sáng (≥ 70–80% độ trắng), nút chữ (Quên mật khẩu, Đăng ký ngay, Gửi lại email, Quay lại, Bỏ qua) cao tối thiểu 44px, tên app ngắt dòng cân ("TÍCH TIỂU / THÀNH TIÊN"). Giữ nguyên chủ ý phong cách tu tiên (chữ in hoa giãn, quầng sáng logo, nút vàng chuyển màu).
- Không có Supabase (bản dùng thử): nút đổi thành "Vào bản dùng thử", vào thẳng dữ liệu mẫu.
- Code: `components/BrandHeader.tsx`, `screens/auth/StartScreen.tsx`, `screens/auth/NewPasswordScreen.tsx`; `screens/demo/LoginScreen.tsx` chỉ còn chuyển sang StartScreen; `lib/auth.ts` thêm `requestPasswordReset`, `resendSignupEmail`, `updatePassword`.

### 6y. Pháp Tướng gộp vào Nguyên Thần, thêm Pháp bảo (D-45, Sponsor chốt 27/12/2026, ý tưởng YT-12)
- Pháp Tướng và Nguyên Thần là một. 14 pháp tướng cũ (D-27, D-33) thành Nguyên Thần, mã `nt-<tên>` (ảnh chép sang `nguyen-than/`), có bậc, chỉ số ngẫu nhiên lúc nhận và kỹ năng như Nguyên Thần D-40. Bỏ mục Pháp Tướng ở Tàng Bảo Các và Túi Đồ; Nguyên Thần mua ở bộ sưu tập Nguyên Thần (Hồ sơ). Thay phần pháp tướng ở 6h, 6m, 6n, 6s.
  - Bán (không có kỹ năng giảm phạt — INV-10), mở bán từ Nguyên Anh: Thường 6.000 CH (Thanh Liên Kiếm Tiên, Bạch Hổ Khiếu Nguyệt, Kỳ Lân Tường Thụy); Hiếm 15.000 CH (Kim Ô Liệt Nhật, Huyền Vũ Trấn Hải, Thần Thụ Kiến Mộc, Băng Phượng Hàn Nguyệt); Sử Thi 30.000 CH (Côn Bằng Cửu Thiên; Lôi Đế Chấn Thiên và Tu La Huyết Ma từ Hóa Thần); Thần Thoại 60.000 CH (Thái Cực Đạo Tổ, từ Luyện Hư).
  - Thành tựu: Thanh Long Ngự Thiên (Thần Thoại, "Hóa Thần Vấn Đạo"), Cửu Vĩ Huyễn Hồ (Sử Thi, "Nhất Niên Tu Hành"), Hỗn Độn Thiên Đế (Độc Nhất, "Viên Mãn Đạo Quả").
  - Pháp tướng người chơi đã có tự chuyển thành Nguyên Thần cùng tên khi tải dữ liệu (chỉ số random lúc chuyển, lưu trước khi hiện). Hiện chỉ Sponsor có pháp tướng.
- Hiển thị: Nguyên Thần đang dùng đứng sau lưng nhân vật ở Động phủ (thay pháp tướng) và ở Hồ sơ → Nhân vật. Chưa có Nguyên Thần thì Động phủ vẫn hiện pháp tướng mặc định theo cảnh giới (D-24). Hàng ô dưới nhân vật ở Hồ sơ: Nguyên Thần → Pháp bảo → Linh Thú.
- Pháp bảo (法宝): món đồ có chỉ số, đeo 1 món, hiện lơ lửng bên trái nhân vật ở Động phủ. 5 bậc: Phàm, Linh, Huyền, Địa, Thiên; chỉ số random lúc nhận, cộng % vào chỉ số gốc (Phàm 1 chỉ số +2–4%, Linh 2 × +3–6%, Huyền 2 × +5–9%, Địa 3 × +8–12%, Thiên 4 × +10–16%). Chỉ để hiển thị và chiến đấu sau: không đổi tốc độ tu luyện (INV-02).
  - Nhận chủ yếu bằng Bảo Hạp Pháp Bảo ở Tàng Bảo Các: 1.500 CH/hộp, mở 1 hoặc 10; tỉ lệ Phàm 60%, Linh 28%, Huyền 9%, Địa 2,7%, Thiên 0,3%; random crypto, lưu trước hiệu ứng (INV-03/04). Trùng món vẫn nhận (chỉ số khác nhau).
  - 10 pháp bảo trong hộp (2 mỗi bậc) và 2 pháp bảo chỉ có ở thành tựu: Càn Khôn Đại (Huyền, "Tích Tiểu Bách Nhật") và Tụ Bảo Bồn (Thiên, "Tích Tiểu Nhất Niên").
  - Lưu: dòng inventory `phap-bao-<mã>-<8 ký tự>` (item_type 'souvenir', meta.phapBao = {id, rolls}), `equipped` = đang đeo. Không cần migration.
- Số liệu ở `balance.nguyenThan.roster` và `balance.phapBao`; ảnh pháp bảo và hộp mù vẽ bằng Gemini.
- Rà giao diện toàn app bằng skill unslop / ui-ux-pro-max / impeccable (27/12/2026, đo tự động ở 360px): không màn nào tràn ngang; chữ nhỏ nhất nâng 1 bậc (8–9px → 10px, 10px → 11px, 10,5px → 11,5px), chữ mờ /45–/50 → /60 cho đủ tương phản; tab, nút lọc và nút Nhận cao tối thiểu 36–40px; nút biểu tượng (sửa hồ sơ, tải lại bảng xếp hạng) 40×40; thanh tu vi và số CH không còn ngắt chữ giữa chừng. Giữ phong cách tu tiên (chữ in hoa giãn, quầng sáng, nút vàng).

### 6z. Hiệu ứng theo bậc, sửa ảnh Linh Thú, rà UI/UX bằng skill (D-46, Sponsor yêu cầu 27/12/2026)
- Một hệ hiệu ứng 5 tầng dùng chung cho Nguyên Thần và Pháp bảo (`components/BacFx.tsx`, CSS `.bac-*` trong `index.css`): tầng 1 Thường/Phàm viền tĩnh; tầng 2 Hiếm/Linh viền sáng + vệt sáng quét; tầng 3 Sử Thi/Huyền viền xoay; tầng 4 Thần Thoại/Địa thêm tia sáng xoay sau vật phẩm, hạt linh quang bay lên, nhịp sáng; tầng 5 Độc Nhất/Thiên viền vàng trắng (Độc Nhất cầu vồng) xoay nhanh, tia sáng hai lớp, nhiều hạt hơn.
  - Có ở: thẻ Nguyên Thần, ô Pháp bảo (danh sách, cửa hàng, Hồ sơ), ô Nguyên Thần ở Hồ sơ, Động phủ (Pháp bảo tầng 3 có vòng pháp ấn, tầng 4+ tia sáng và hạt; Nguyên Thần tầng 3+ quầng lớn dần, tầng 4+ phát sáng viền).
  - Màn mở Bảo Hạp: tầng 3 vòng nổ, tầng 4+ chớp màu toàn màn hình, tầng 5 thêm tia sáng lớn sau vật phẩm. Tắt hết chuyển động khi máy bật "giảm chuyển động".
- Ảnh Linh Thú bị mất hình do xóa nền theo màu tối: tách lại 12 ảnh từ ảnh gốc 512px của SIU bằng mô hình tách nền (isnet) — Lưu Quang Điệp, Hắc Thủy Miêu, Bạch Kiếp Thần Hổ (2), Chu Tước Niết Bàn (2), Huyền Vũ Trấn Giới (6). Riêng Thần Thú có nền tinh vân thì giữ trọn thân ở giữa, hào quang mờ dần ra mép tròn.
- Rà UI/UX theo đủ checklist của ui-ux-pro-max (pre-delivery), impeccable (craft floor, polish, animate) và unslop (signs): thay emoji làm icon (thẻ danh mục Tàng Bảo Các dùng icon nét, 🪙 thay bằng icon CH thật, ☯️ thay bằng Thái Cực SVG, ✓ thay bằng icon); nút Đột phá bỏ nhấp nháy và dải cam-hồng-tím, dùng vàng kim + vệt sáng quét (một khoảnh khắc có chủ đích); ô Túi đồ bỏ phóng to khi rê, thêm phản hồi khi chạm; công tắc trượt bằng transform; bỏ nhãn in hoa giãn chữ ở Tàng Bảo Các và Bảo Hạp; bỏ dấu "!" ở nút và băng rôn; dòng chỉ số không còn ngắt giữa chữ. Giữ phong cách tu tiên ở đầu trang và huy hiệu (chủ đích của sản phẩm).

### 6aa. Công pháp — tu luyện thói quen, tiết kiệm là một phần (D-47, Sponsor chốt 27/12/2026, YT-13)
- Tab "Nhiệm vụ" đổi thành **Công pháp**. Khung phương pháp: Atomic Habits (4 quy luật), kế hoạch "Sau khi… ta sẽ…" (implementation intention), bản 2 phút, "không lỡ hai lần", lộ trình 66 ngày (Lally 2010). Lộ trình đầy đủ ở tab "Lộ trình Thói quen" của bộ tài liệu BA.
- Mỗi thói quen gắn vào một **cuốn công pháp**. Cuốn có cấp và phẩm như tư chất (Hoàng / Huyền / Địa / Thiên / Thần × Hạ / Trung / Thượng / Cực). Tối đa 5 cuốn luyện cùng lúc. Tích Tiểu là một Công pháp (ghi nhận được sau khi đã Tích Tiểu hôm nay).
  - Nhập môn: tặng 3 cuốn, mỗi cuốn Hoàng 98,5% / Huyền 1,5%, tên ghép ngẫu nhiên kiểu tu tiên. Nhận 1 lần.
  - Tàn thư ở Tàng Bảo Các → Công Pháp: 100 CH, luôn Hoàng cấp (phẩm quay), người chơi tự đặt tên công pháp và tự ghi thói quen khi ngộ.
  - Hộp công pháp Tàng Kinh Các: 3.000 CH; Hoàng 70%, Huyền 24%, Địa 5,5%, Thiên 0,5%; Thần không bán.
  - (D-48 bỏ) Luật chỉ mở thêm thói quen khi các thói quen đang luyện tới Tiểu Thành.
- Luyện 1 chạm mỗi ngày theo lịch: bản 2 phút (CH 2, tu vi 3) hoặc bản đầy đủ (CH 4, tu vi 6), nhân hệ số cấp × phẩm của cuốn (giống tư chất); mỗi cuốn tối đa 1 lần/ngày, tổng tu vi từ Công pháp tối đa 130/ngày (INV-02; D-48 nâng 150). Nâng từ bản 2 phút lên đầy đủ chỉ cộng phần chênh; hủy trong ngày trả lại đúng số đã thưởng. Mốc 7 / 21 / 44 / 66 ngày luyện: +20 / 50 / 100 / 300 CH (1 lần).
- Chặng theo số ngày đã luyện: Nhập Môn (0–7), Sơ Thành (8–21), Tiểu Thành (22–44), Đại Thành (45–65), Viên Mãn (từ 66 VÀ tự chấm "đã tự nhiên" từ 4/5, hỏi từ ngày 45).
- Viên Mãn → 1 lượt **ngộ đạo**: tỉ lệ 2% × hệ số cấp tư chất × hệ số phẩm tư chất. Thành công: cuốn mới cao hơn 1 cấp (Thần chỉ có từ ngộ đạo), người chơi tự đặt tên, thói quen tự chuyển tu sang. Trượt: không quay lại.
- Chuyển tu: chuyển thói quen sang cuốn khác chưa luyện, giữ nguyên chuỗi ngày, Hỏa hầu, nhật ký. Bỏ thói quen: xóa nhật ký, cuốn về Tàng Kinh.
- Thống kê: chuỗi ngày theo luật "không lỡ hai lần" (lỡ 1 ngày theo lịch giữ chuỗi, tính 1 lần cứu chuỗi; lỡ 2 ngày liền đứt), dài nhất, tỉ lệ 7 / 30 / 90 ngày, Hỏa hầu 0–100 (tăng nhanh lúc đầu rồi bão hòa quanh 66 ngày, lỡ ngày giảm nhẹ), lịch nhiệt 12 tuần; tổng thể: hoàn thành 7 ngày, tổng ngày luyện, vững nhất / cần chú ý, biểu đồ số dư linh thạch.
- Tự soi tuần (3 câu) lưu theo thứ Hai đầu tuần. Nhắc nhở: xuất lịch .ics (lặp theo ngày luyện, có báo thức) để nhập vào lịch điện thoại — 0đ, không cần máy chủ. Web Push chưa làm (cần máy chủ gửi).
- Lưu không cần migration: cuốn = dòng inventory `cong-phap-<8 ký tự>` (item_type 'souvenir', meta.congPhap gồm thói quen và nhật ký), tự soi ở dòng ẩn `cp-tu-soi`; CH ghi merit_ledger (reason 'mission' / 'undo' / 'purchase', ref `cp:<mã cuốn>:<ngày>`), tu vi ghi cultivation_events kind 'daily' (INV-06). Random crypto, lưu trước khi hiện (INV-04).
- 5 nhiệm vụ cố định cũ thành thư viện mẫu (cùng Đọc sách, Học từ vựng, Vận động); dữ liệu bảng daily_missions giữ nguyên, không xóa. Thưởng nhiệm vụ ngày / chuỗi 7 ngày cũ không còn phát (thay bằng thưởng Công pháp và mốc).
- Chưa làm: Đồng tu (giai đoạn 5, chờ YT-09 kết bạn), bỏ thói quen xấu (Sponsor để sau), danh hiệu và khung khi Viên Mãn (đang thưởng CH mốc 66 ngày).
- Số liệu ở `balance.congPhap`; tên và thư viện mẫu ở `config/congPhap.ts`; logic `data/congPhap.ts` (+13 test).

### 6ab. Công pháp: nguyên tố, ảnh theo cấp, tên màu, mô tả; Nhiệm vụ gọn lại; sửa Nguyên Thần Hồ sơ (D-48, Sponsor yêu cầu 27/12/2026)
- Bỏ luật "chỉ mở thêm thói quen khi cái trước tới Tiểu Thành": mở tự do tới 5 Công pháp.
- Nhiệm vụ quay lại thành tab riêng (5 tab: Động phủ, Nhiệm vụ, Công pháp, Bảo các, Hồ sơ), còn 3 nhiệm vụ không trùng Công pháp: Điểm danh, Nhịn Tâm ma, Tự vấn cuối ngày. Hít đất và Tiểu mục tiêu tiết kiệm bỏ khỏi nhiệm vụ (đã có thói quen Hít đất và Tích Tiểu); thưởng đủ nhiệm vụ ngày và chuỗi 7 ngày chạy lại. Dữ liệu daily_missions cũ giữ nguyên.
- Thư viện thói quen theo độ khó: 20 mẫu chia Hoàng (dễ) → Thần (rất khó); cuốn cấp X mở mọi mẫu từ Hoàng tới X ("cuốn càng cao càng nhiều thói quen khó"). Bỏ mẫu trùng nhiệm vụ.
- Mỗi cuốn có **nguyên tố** (8 hệ như linh căn: Kim, Mộc, Thủy, Hỏa, Thổ, Lôi, Băng, Phong), random lúc nhận; cuốn cũ chưa có thì suy cố định từ mã cuốn. Ngộ đạo giữ nguyên tố của cuốn cũ. Tên ngẫu nhiên ghép theo nguyên tố và cấp.
- **Linh căn hợp nguyên tố** của cuốn: thưởng luyện ×1,15 (CH và tu vi). Trần tu vi Công pháp nâng 130 → 150/ngày cho vừa 5 cuốn Thần Cực phẩm hợp linh căn.
- **Ảnh công pháp** (Gemini, 41 ảnh `public/assets/ngoai-hinh/cong-phap/<cấp>-<hệ>.webp` + `tan-thu.webp`): màu theo nguyên tố, kiểu theo cấp — Hoàng sách vải cũ; Huyền bìa cứng có đá quý, phù văn; Địa ngọc khắc, nhân nguyên tố, hào quang; Thiên sách mở có cánh, vòng sáng, tia sáng; Thần pháp trận nhiều vòng, tinh hà. Icon đầu trang tab Công pháp `tab/cong-phap.webp`.
- **Tên công pháp có màu đẹp dần theo cấp** (CSS `.cp-ten-*`): Hoàng vàng đất; Huyền lam có quầng; Địa tím chuyển hồng; Thiên vàng kim lấp lánh chạy; Thần ngũ sắc chạy. Tắt chuyển động khi máy bật giảm chuyển động.
- **Mô tả** vài dòng mỗi cuốn: 1 câu theo nguyên tố (chọn cố định theo mã cuốn) + 1 câu theo cấp; tàn thư có mô tả riêng. Hiện ở Tàng Kinh, form lĩnh ngộ, thống kê cuốn, kết quả mở hộp, ngộ đạo.
- Sửa Nguyên Thần sau lưng nhân vật ở Hồ sơ hiện thành khung chữ nhật phát sáng (do drop-shadow trên ảnh chữ nhật nền đen): bỏ drop-shadow, mép ảnh mờ dần (mask hình elip) — cũng bỏ drop-shadow ở Động phủ (D-46). Sửa thanh điều hướng 5 tab, bỏ tiêu đề Tích Tiểu sót ở Nhiệm vụ (Tích Tiểu nằm ở Công pháp).
- Rà tiếp màn phụ (Túi đồ, Thành tựu, Xếp hạng, Nhân vật, Đột phá, menu tài khoản): đổi tab thì về đầu trang (trước giữ vị trí cuộn của tab cũ); menu tài khoản giờ đóng được khi bấm ra ngoài, phím Esc hoặc đổi tab (lớp phủ cũ nằm trong header có blur nên không phủ được nội dung); danh sách Cửu Đại Cảnh Giới không còn vỡ dòng "Hiện tại"; dòng mô tả Chỉ số (Nguyên Thần, Pháp bảo, Đột phá) bỏ phông chữ máy; nút Demo chỉ còn biểu tượng trên máy hẹp cho tên và cảnh giới đỡ bị cắt.

### 6ac. Bộ 50 công pháp hệ thống có sẵn thói quen; chỉ tàn thư tự đặt (D-49, Sponsor chốt 27/12/2026)
- Cuốn hệ thống (nhập môn, hộp Tàng Kinh Các, ngộ đạo) lấy từ **bộ 50 cuốn cố định = 10 dòng thói quen × 5 cấp** (`CP_DONG`, `CP_SACH` trong `config/congPhap.ts`, mã `<dòng>-<cấp>`). Mỗi cuốn có sẵn tên, nguyên tố (theo dòng), thói quen và mức luyện. Bỏ tên ghép ngẫu nhiên cho cuốn hệ thống.
- 10 dòng (nguyên tố): Hít đất (Kim), Squat (Hỏa), Plank (Thổ), Chạy bộ (Phong), Đi bộ (Mộc), Nhảy dây (Lôi), Thiền định (Băng), Đọc sách (Thủy), Học ngoại ngữ (Mộc), Học tập trung (Hỏa).
- **Cấp càng cao càng khó; trong một cấp, phẩm cao thì mức cao** (4 mức Hạ → Cực). Ví dụ Hít đất: Hoàng 10/20/35/50, Huyền 100/130/160/200, Địa 250–400, Thiên 500–700, Thần 800–1.200 cái/ngày. Bản 2 phút ≈ 1/5 bản đầy đủ (làm tròn theo đơn vị). Bảng đủ 10 dòng ở `CP_DONG`.
- Lĩnh ngộ cuốn hệ thống: thói quen và mức khóa theo cuốn; đạo hữu chỉ chỉnh "Ta là người…", mốc "Sau khi…", ngày luyện, giờ nhắc. Không gắn Tích Tiểu vào cuốn hệ thống.
- **Chỉ tàn thư** (100 CH, luôn Hoàng) mới tự đặt tên công pháp và tự viết thói quen (có gợi ý mẫu và Tích Tiểu). Muốn Tích Tiểu thành Công pháp thì dùng tàn thư.
- Nhập môn: 3 cuốn khác dòng nhau. Hộp Tàng Kinh: ưu tiên dòng chưa có ở cấp đó.
- **Ngộ đạo** (Viên Mãn, tỉ lệ theo tư chất như cũ): thành công lên **đúng cuốn cùng dòng ở cấp trên** (ví dụ Hít đất Hoàng → Hít đất Huyền), phẩm quay lại, thói quen khó hơn, **luyện lại hành trình 66 ngày** (giữ mốc, ngày luyện, giờ nhắc) nên ngộ đạo tiếp được tới Thần. Không còn tự đặt tên khi ngộ đạo. Thần cấp là đỉnh. Tàn thư ngộ đạo: lên cấp, giữ tên và thói quen tự đặt.
- Chuyển tu: cuốn hệ thống chỉ chuyển sang cuốn cùng dòng (mức theo cuốn đích); thói quen tự đặt chỉ chuyển sang tàn thư đã đặt tên.
- Cuốn tạo trước D-49 (không có mã) vẫn chạy như thói quen tự đặt. Tài khoản Sponsor được reset Công pháp để nhận lại nhập môn theo bộ mới (sao lưu JSON trước).
- (Bổ sung cùng ngày, Sponsor yêu cầu) Shop Công pháp mua nhiều một lượt: tàn thư Mua 1 / Mua 5, hộp Tàng Kinh Mở 1 / Mở 10 (`balance.congPhap.maxMua = 10`), trừ CH một lần, màn kết quả cuộn được.
- (Bổ sung cùng ngày, Sponsor yêu cầu) Hiệu ứng Pháp bảo vẽ lại bằng Gemini: 5 ảnh hào quang theo bậc (`public/assets/ngoai-hinh/phap-bao/fx/hao-quang-<bậc>.webp`, nền tách trong suốt) — Phàm sương bạc; Linh vòng ngọc lục, lá linh khí; Huyền phù trận lam, nước xoáy; Địa hai vòng phù trận tím, tia sáng, sét; Thiên ba vòng phù trận vàng kim có bát quái, mây lành, tia sáng hai lớp. Xoay chậm sau vật phẩm, bậc cao to và nhanh hơn (`.pb-hq-r1…r5`), thay quầng / vòng / tia sáng CSS ở Pháp bảo bay cạnh nhân vật (Động phủ) và ô Pháp bảo (Hồ sơ, shop, kết quả Bảo Hạp).
- (Bổ sung cùng ngày, Sponsor yêu cầu) Màn Công pháp gọn lại: thẻ tóm tắt có vòng tiến độ hôm nay; 3 mục con dính dưới thanh trên — **Hôm nay** (nhập môn, thẻ luyện, Tích Tiểu), **Tàng Kinh** (lưới 2 cột, lọc theo cấp và tàn thư, cấp cao lên trước, chạm thẻ để lĩnh ngộ), **Thống kê** (số liệu, biểu đồ tiết kiệm, lịch nhắc, tự soi tuần, lời giải thích phương pháp). Reset Công pháp tài khoản Sponsor ngày 27/12: xóa 6 cuốn kiểu cũ, giữ 1 cuốn bộ mới, sao lưu ở `sao_luu.cong_phap_truoc_reset_20261227`.

### 6ad. Túi đồ: Pháp bảo dạng ô icon, bỏ đi món nào cũng có xác nhận (D-50, Sponsor yêu cầu 27/12/2026)
- Pháp bảo trong Túi đồ hiện thành lưới ô icon như các món khác (ô có hào quang theo bậc, dấu tích = đang đeo). Bấm 1 lần xem chi tiết (tên, chữ Hán, bậc, lời dẫn, chỉ số, Đeo / Gỡ), bấm đúp đeo / gỡ.
- Mọi món trong túi bỏ đi được qua **bước xác nhận** ("Bỏ đi …? Món này sẽ mất vĩnh viễn và không hoàn lại Điểm cống hiến" — Giữ lại / Bỏ đi): đan dược (Bỏ 1 / Bỏ hết), Pháp bảo, nền, ngoại trang, khung, vật phẩm. Trang bị vẫn dùng Phân rã (bỏ đi có nhận CH).
- Không bỏ được: món đang dùng / đang đeo (gỡ trước), trang bị đã khóa, Pháp bảo thành tựu (được cấp bù tự động). Công pháp bỏ ở tab Công pháp (chưa có).
- **Chọn nhiều bằng nhấn giữ:** nhấn giữ một món (khoảng nửa giây) là vào chế độ tích chọn, chạm thêm món khác để chọn / bỏ chọn; thanh dưới có "Chọn hết" (theo mục đang xem), "Hủy" và nút đỏ. Trang bị được chọn thì phân rã (nhận CH), món khác thì bỏ đi; một hộp xác nhận ghi rõ số trang bị phân rã, khoảng CH nhận và số món bỏ. Món đang dùng, trang bị khóa, Pháp bảo thành tựu không chọn được (báo lý do). Nút "Phân Rã Hàng Loạt" cũ đổi thành "Chọn nhiều".
- **Bỏ nhanh theo bậc:** nút "Bỏ nhanh" vào thẳng chế độ chọn; thanh dưới có nút theo bậc — Trang bị Hoàng → Thần, Pháp bảo Phàm → Thiên (kèm số món) — chạm là chọn / bỏ chọn hết món bậc đó trong mục đang xem (bỏ qua món đang dùng, khóa, Pháp bảo thành tựu). Sponsor không cần hoàn 9.000 CH sau reset.
- Code: `planDiscard` (`data/shopLogic.ts`), `discardItemsMock` ở cả hai repository, `discardItems` trong store, `TuiDoPanel.tsx`.

### 6ae. Công pháp: Lãng quên (bỏ nhanh cuốn chưa luyện) (D-51, Sponsor yêu cầu 27/12/2026)
- Ở mục Tàng Kinh: nút **"Lãng quên"** hoặc nhấn giữ một cuốn để vào chế độ chọn; chạm thẻ để chọn / bỏ chọn; thanh dưới có "Chọn hết", "Hủy", nút **theo cấp** (Thần → Hoàng, Tàn thư, kèm số cuốn) và nút đỏ "Lãng quên (n)". Một hộp xác nhận: "Công pháp đã lãng quên sẽ tan biến khỏi Tàng Kinh, không lấy lại được và không hoàn Điểm cống hiến".
- Chỉ lãng quên cuốn **chưa luyện**; cuốn đang luyện phải "Bỏ luyện" trước.
- Chống nhận lại nhập môn: lần nhập môn (và lần đầu lãng quên cuốn nhập môn của tài khoản cũ) ghi dòng ẩn `cp-nhap-mon`; có dòng này thì không hiện / không nhận nhập môn nữa.
- Code: hành động `lang-quen` trong `planCp` (`deletes`, `nhapMonMark`), `CP_NHAP_MON_ID`, `snapshot.cpNhapMon`, hai repository, `CongPhapScreen.tsx`.

### 6af. Bỏ hẳn vật phẩm lưu niệm (D-52, Sponsor yêu cầu 27/12/2026)
- Bỏ 3 món lưu niệm (Bình linh trà, Lư hương, Tranh sơn thủy) khỏi `shop.catalog`, bỏ mục "Vật Lưu Niệm" ở Tàng Bảo Các và mục "Vật Phẩm" ở Túi đồ. Món lưu niệm cũ còn trong kho không hiện nữa (dữ liệu giữ nguyên, không ảnh hưởng gì).
- Loại `souvenir` trong CSDL vẫn giữ vì là kiểu lưu của các dòng ẩn (Công pháp, Pháp bảo, Nguyên Thần, Tích Tiểu…), không đổi schema.

### 6ag. Gộp mục "Ngoại Hình" (D-53, Sponsor yêu cầu 27/12/2026)
- Tàng Bảo Các: Ngoại Trang, Khung Ảnh, Nền Động Phủ gộp vào một thẻ **"Ngoại Hình"**; bấm vào hiện hàng thẻ con Ngoại Trang / Khung Ảnh / Nền Động Phủ (mặc định Ngoại Trang).
- Túi đồ: thẻ **"Ngoại Hình"** thay cho 3 thẻ Nền / Ngoại Trang / Khung; thẻ con Tất Cả / Ngoại Trang / Khung Ảnh / Nền.

### 6ah. Soát giao diện Hồ sơ, Tàng Bảo Các 3 cột (D-54, Sponsor yêu cầu 27/12/2026)
- Thẻ danh tính: bỏ ô "Hấp thu (tư chất)" (trùng bảng Chỉ Số), gộp thành một dòng "Tốc độ tu luyện 94 / giờ ×1,54 nhờ tư chất".
- Bảng Chỉ Số: bỏ chữ "Chiến đấu làm sau"; phần hệ số / Nguyên Thần / Pháp bảo / Viên Mãn / Đột phá thu vào nút "Chỉ số đến từ đâu" (chạm mới mở), viết đủ tên chỉ số thay cho KH, LL, PT, TĐ, CM; bỏ phông chữ máy.
- Tài khoản: "Ứng dụng & Khởi hành" → "Ứng dụng"; bỏ "(Intro)", "(PWA)" → "Cài app vào điện thoại"; "Sao lưu & Dữ liệu" → "Sao lưu dữ liệu", "Tải sao lưu"; tài khoản thật **ẩn** "Khôi phục" và "Xóa dữ liệu & đặt lại mẫu" (bấm chỉ báo lỗi vì chưa làm US-21/22), chỉ còn ở chế độ demo; bỏ khung hiện mã JSON sau khi tải.
- Xếp hạng: "của bạn" → "của đạo hữu". Túi đồ: lời hướng dẫn gọn "Chạm: xem · chạm đúp: dùng · giữ: chọn nhiều".
- Tàng Bảo Các: lưới **3 món một hàng** (trước 2), ô, chữ, nhãn nhỏ lại cho vừa.

### 6ai. Thêm nền Động phủ, ngoại trang; menu dưới dùng icon vẽ (D-55, Sponsor yêu cầu 27/12/2026)
- **4 nền Động phủ mới** (vẽ bằng Gemini, cùng nét chibi và bố cục bệ đá tròn ở giữa như 4 nền cũ): Đào Hoa Cốc 1.200 CH, Băng Tuyết Cung 1.800, Liệt Hỏa Phượng Sơn 2.500, Tinh Hà Đài 4.000. Ảnh `public/assets/ngoai-hinh/nen/{dao-hoa-coc,bang-tuyet-cung,liet-hoa-son,tinh-ha-dai}.webp` (1344×756, đã xóa dấu sao Gemini ở góc phải dưới).
- **2 bộ ngoại trang mới, có cả nam và nữ**, mỗi bộ có dáng đứng và dáng ngồi thiền: Băng Ngọc Hàn Y 4.000 CH, Xích Diễm Phượng Y 6.500 CH. Ảnh `ngoai-trang/{bang-ngoc,xich-diem}-{nam,nu}.webp` và `thien-…` (tách nền bằng rembg isnet-anime, cao 900 / 720 như bộ cũ).
- Đồ ngoại hình chỉ để ngắm, không đổi tu vi (INV-02, INV-10). Giá nằm ở `balance.shop.catalog`; tên, chữ Hán, mô tả ở `ITEM_META` (`config/baoCac.ts`); mã bộ đồ ở `OUTFITS` (`config/ngoaiHinh.ts`).
- **Menu dưới cùng:** bỏ icon nét lucide, dùng 5 ảnh vẽ tay đang làm ảnh tiêu đề tab (`public/assets/ngoai-hinh/tab/<tab>.webp`) cho đồng bộ với TopBar. Tab đang mở: ảnh to hơn chút, quầng sáng ngọc dưới ảnh, vạch vàng-ngọc ở mép trên, chữ đậm màu ngọc; tab khác: ảnh mờ, bớt màu. Chấm đỏ phần thưởng ở Hồ sơ giữ nguyên.
- Câu lệnh vẽ đã dùng: `docs/art/BO_CAU_LENH_VE.md` mục 6.

### 6aj. Thêm 3 bộ ngoại trang ngầu, khí bay lượn quanh nhân vật (D-56, Sponsor yêu cầu 27/12/2026)
- **3 bộ mới, cả nam và nữ, mỗi bộ một dáng đứng riêng** (vẽ bằng Gemini, cùng mặt chibi; có dáng ngồi thiền cho Động phủ):
  - Thanh Long Kiếm Đế 8.500 CH — bạch bào thêu rồng xanh, dải lụa ngọc; nam rút kiếm sau vai, nữ múa kiếm.
  - Lôi Đình Chiến Thần 10.000 CH — chiến giáp tím vàng; nam cầm kích sấm, nữ giơ kiếm sấm.
  - Huyết Sát Ma Tôn 15.000 CH — hắc bào lót đỏ, giáp vai có sừng, áo choàng đỏ; nam đưa tay tụ lực, nữ cầm quạt đen.
- **Khí bay lượn** (`components/KhiBayLuon.tsx`, CSS `.khi-bl*`): 2 ảnh khí vẽ bằng Gemini (cột khí xoắn và dải khí ôm quanh người, nền tách trong suốt) nhuộm 6 màu ở `public/assets/ngoai-hinh/khi/<màu>-xoay|vong.webp`. Lớp sau lưng: cột khí xoắn hai bản lật đổi nhau (như đang xoáy), dải khí lắc nhẹ, hạt linh quang bay lên; lớp trước: nửa dưới dải khí vòng ra trước người. Tắt chuyển động khi máy bật giảm chuyển động.
- Bộ có khí (`OUTFITS[].khi`, màu `KHI_MAU`): Thanh Long (ngọc), Lôi Đình (tím), Huyết Sát (đỏ), Xích Diễm (hỏa), Băng Ngọc / Bạch Hạc / Kiếm Tiên (băng), Long Hoàng / Phật Tử (kim). Thanh Sam, Kim Lân, Tử Vân không có khí (bộ rẻ).
- Hiện ở: Động phủ (nhân vật ngồi thiền), Hồ sơ → Nhân vật (đứng; ô trang bị nằm trên lớp khí), Tàng Bảo Các (ô và bảng chi tiết). Chỉ để ngắm, không đổi tu vi (INV-02, INV-10).
- **Chỉnh D-56b (Sponsor yêu cầu 28/12/2026): hiệu ứng nhẹ, theo phẩm cấp bộ đồ, không che tư chất và Nguyên Thần.** Thay cho hai mục khí ở trên. Mỗi bộ có `fx = {pham, mau, lop}` trong `OUTFITS`:
  - Phàm (Thanh Sam, Kim Lân, Tử Vân): không có hiệu ứng.
  - Linh: một lớp mờ — Kiếm Tiên quầng sáng băng, Băng Ngọc hạt tuyết bay lên.
  - Huyền: Bạch Hạc (quầng sáng + hạt băng), Xích Diễm (quầng sáng + tàn lửa), Phật Tử **Phật quang** — vầng sáng vàng tỏa sau đầu, tia sáng xoay rất chậm, không có khí.
  - Địa: Thanh Long (dải khí ngọc + hạt), Lôi Đình (dải khí tím + hạt).
  - Thiên: Long Hoàng (khí vàng), Huyết Sát (khí đỏ) — cột khí xoắn + dải khí + hạt; chỉ bậc này có nửa dải khí vòng ra trước người.
  - Độ đậm giảm còn khoảng 0,3–0,45; lớp khí đặt dưới hiệu ứng tư chất ở Động phủ và dưới ảnh nhân vật ở Hồ sơ, nên khí tràng / pháp ấn tư chất và Nguyên Thần vẫn nổi rõ.
- **Chỉnh D-56c (Sponsor yêu cầu 28/12/2026): hiệu ứng theo binh khí / phong cách bộ đồ** — "Phật thì Phật quang, kiếm thì kiếm ý bao quanh, thương thì thương ý tuôn trào". Ảnh mới vẽ bằng Gemini (nền tách trong suốt, nhuộm màu): `khi/kiem-<màu>.webp` (kiếm khí), `khi/thuong-<màu>.webp` (thương khí), `khi/long-hac.webp` (lông hạc).
  - **Kiếm ý** (lớp `kiem`): các thanh kiếm khí bay vòng elip quanh người — nửa vòng trước đè lên nhân vật, nửa vòng sau khuất sau lưng (ảnh nhân vật z-index 2, kiếm 1 hoặc 3). Kiếm Tiên 3 kiếm băng; Thanh Long 5 kiếm ngọc; Lôi Đình bản nữ 5 kiếm tím.
  - **Thương ý** (lớp `thuong`): luồng thương khí tím phóng vút lên quanh người rồi tan — Lôi Đình bản nam (cầm kích).
  - **Lông hạc** (lớp `long`): lông hạc trắng bay lả tả — Bạch Hạc (kèm quầng sáng băng).
  - Phật Tử giữ Phật quang; Xích Diễm tàn lửa; Băng Ngọc hạt tuyết; Long Hoàng và Huyết Sát giữ khí xoắn (long khí vàng / sát khí đỏ).
  - Bộ có bản nam / nữ khác binh khí khai báo `fx.nu` (Lôi Đình); `fxOf(id, gender)`.
- **Chỉnh D-56d (Sponsor yêu cầu 28/12/2026):** kiếm ý không quay vòng nữa mà là các thanh kiếm khí **lơ lửng rải quanh người, bay loạn nhẹ** (mỗi thanh nghiêng một kiểu, chao lên xuống lệch nhịp nhau); thương ý không phun lên nữa mà **hiện ra to nhỏ khác nhau rồi tan** tại chỗ. Thêm **hỏa diễm** (ngọn lửa bập bùng dưới chân, ảnh `khi/lua.webp`) cho Xích Diễm và **băng tinh** (tinh thể băng lơ lửng, ảnh `khi/bang-tinh.webp`) cho Băng Ngọc — vẽ bằng Gemini. Kiếm, băng tinh, thương khí, lửa dùng chung lớp "rải quanh người" (`.rai`, vị trí khai báo trong `KhiBayLuon.tsx`; bên trái tránh khoảng giữa thân vì Pháp bảo bay ở đó).
- **Chỉnh D-56e (Sponsor yêu cầu 28/12/2026 — "kiếm, thương, lửa, băng xấu quá, làm lại hiệu ứng khác"):** bỏ kiểu vật rời rạc rải quanh người của D-56c/d, thay bằng **hào quang sau lưng** (cùng kiểu Phật quang Sponsor đã ưng), ảnh vẽ bằng Gemini `khi/hq-*.webp`:
  - Kiếm (Kiếm Tiên băng, Thanh Long ngọc, Lôi Đình nữ tím): **kiếm trận** — vòng 12 kiếm khí xòe như nan quạt, có vòng phù văn, xoay rất chậm.
  - Thương (Lôi Đình nam): **thương ý** — tia thương khí tỏa ra, hiện to nhỏ theo nhịp.
  - Lửa (Xích Diễm): **vòng lửa phượng hoàng**, bập bùng; giữ tàn lửa bay lên.
  - Băng (Băng Ngọc): **vòng băng tinh như hoa tuyết**, xoay ngược chậm; giữ hạt tuyết.
  - Hào quang và mọi lớp khí nằm **dưới Nguyên Thần** (Nguyên Thần hòa trộn sáng nên vẫn hiện rõ) và dưới hiệu ứng tư chất. Ảnh `kiem-*`, `thuong-*`, `lua.webp`, `bang-tinh.webp` của D-56c/d không còn dùng (để lại trong repo, xóa sau cũng được).

### 6ak. Tiên y: ngoại trang có hiệu ứng bán ×100, cơ duyên Bảo Hạp, thưởng thành tựu khó; dáng đứng khác nhau (D-57, Sponsor yêu cầu 28/12/2026)
- **Giá ×100** cho 9 bộ có hiệu ứng ("tiên y"): Kiếm Tiên 350.000, Băng Ngọc 400.000, Bạch Hạc 500.000, Xích Diễm 650.000, Phật Tử 800.000, Thanh Long 850.000, Lôi Đình 1.000.000, Long Hoàng 1.200.000, Huyết Sát 1.500.000 CH. Thanh Sam, Kim Lân, Tử Vân giữ giá.
- **Cơ duyên Bảo Hạp Pháp Bảo:** mỗi hộp có `balance.phapBao.tienYRate` = 0,2% cho thêm một bộ tiên y CHƯA có, mặc được với giới tính nhân vật; trọng số theo phẩm Linh 50 / Huyền 30 / Địa 15 / Thiên 5 (`tienYWeights`). Mỗi lần mở tối đa 1 bộ. Random crypto, lưu trước khi hiện (INV-03/04). Màn kết quả có khung "✦ Cơ duyên hiếm ✦" kèm ảnh bộ đồ và hiệu ứng; trang Bảo Hạp ghi rõ tỉ lệ.
- **Thưởng thành tựu khó:** "Nhất Niên Tu Hành" (365 ngày tuổi đạo) tặng Thanh Long Kiếm Đế; "Tích Tiểu Nhất Niên" (chuỗi Tích Tiểu 365 ngày) tặng Cửu Thiên Long Hoàng. Cấp khi nhận thưởng và cấp bù khi tải dữ liệu (`missingAchievementOutfits`); danh sách thành tựu hiện chip "Ngoại trang …". Tàng Bảo Các ghi dưới mô tả bộ tiên y: phẩm, cơ duyên Bảo Hạp và thành tựu tặng (nếu có).
- Chỉ để ngắm, không đổi tu vi (INV-02, INV-10). Code: `data/tienY.ts` (+4 test), `balance.phapBao.tienYRate/tienYWeights`, `achievements[].outfit`, hai repository (`openPhapBaoBoxMock` trả thêm `tienY`), `PhapBao.tsx`, `ThanhTuuScreen.tsx`, `TangBaoCacScreen.tsx`.
- **Dáng đứng khác nhau:** vẽ lại (Gemini, tiếp trong cuộc trò chuyện cũ để giữ bộ đồ) Xích Diễm nam (chống hông, tay chỉ trời), Băng Ngọc nam (ôm quyền thi lễ), Xích Diễm nữ (xoay múa); D-57c (28/12/2026): Băng Ngọc nữ (ôm viên ngọc hoa tuyết, nghiêng đầu), Huyết Sát nữ (khoanh tay, roi lụa đỏ cuộn ở eo — bỏ quạt), Lôi Đình nữ (cầm kích sấm vàng chống đất, dáng thiền có kích nằm phía sau). Lôi Đình bỏ hiệu ứng riêng cho nữ: cả nam và nữ dùng thương ý tím.
- **Chỉnh D-57b (Sponsor chốt 28/12/2026): mỗi bộ tiên y chỉ một nguồn.** Bộ quay ra được và bộ thưởng thành tựu thì **không bán**:
  - Chỉ quay ra từ Bảo Hạp Pháp Bảo (`balance.phapBao.tienYPool`): Lôi Đình Chiến Thần, Huyết Sát Ma Tôn. Cơ duyên giảm còn **0,01% mỗi hộp** (`tienYRate` 0.0001).
  - Chỉ thưởng thành tựu: Thanh Long Kiếm Đế ("Nhất Niên Tu Hành"), Cửu Thiên Long Hoàng ("Tích Tiểu Nhất Niên").
  - Bán ×100, không quay ra: Kiếm Tiên, Băng Ngọc, Bạch Hạc, Xích Diễm, Phật Tử.
  - Tàng Bảo Các vẫn hiện 4 bộ không bán (để biết mà săn): ô ghi "Cơ duyên Bảo Hạp" / "Thưởng thành tựu" thay giá, nút "Không Bán"; `planPurchase` từ chối (`khongBan`). Code: `tienY.ts` (`nguonTienY`, `khongBan`), `shopLogic.ts`.
- **Chỉnh D-57d (Sponsor chốt 28/12/2026):** cơ duyên tiên y nâng lên **0,05% mỗi hộp** (`tienYRate` 0.0005; trung bình khoảng 2.000 hộp ≈ 3 triệu CH cho một bộ). Xóa ảnh hiệu ứng không dùng của D-56c/d (`khi/kiem-*`, `khi/thuong-*`, `khi/lua.webp`, `khi/bang-tinh.webp`). GDD có mục "Ngoại hình: nền Động phủ, ngoại trang, tiên y" và SRS có "Bổ sung D-50 → D-57d".

### 6al. Dòng tốc độ tu luyện có ích, ảnh Linh Thú hết nền trắng (D-58, Sponsor yêu cầu 28/12/2026)
- Hồ sơ → thẻ danh tính: tốc độ dưới 0,05 tu vi/giờ (số dư 0, hoặc trần số dư theo thu nhập quá thấp) thì không hiện "0 / giờ ×… nhờ tư chất" nữa mà hiện lý do và nút "Động phủ ›": Túi Càn Khôn trống → cập nhật số dư; có số dư nhưng bị chặn → ghi lại khoản lương gần nhất. Tốc độ > 0 giữ dòng cũ (chữ "Tốc độ tu luyện" không xuống dòng).
- 16 ảnh Linh Thú bậc Linh và Huyền ở Hồ sơ (`linh-thu-nen/`) bỏ nền trắng của SIU: dựng lại từ ảnh đã tách nền trên nền tối theo bậc (Linh lục, Huyền lam), có quầng sáng và bóng dưới chân, khử viền trắng ở mép.
- Thanh Thiên Tổ Long (ảnh tách nền ở Động phủ bị cắt mất đầu và thân): làm lại từ ảnh gốc 512px của SIU, giữ trọn thân, mép tròn mờ dần như các Thần Thú khác.

### 6am. Hiệu ứng Linh Thú vẽ lại, cắt lại ảnh lỗi, màn Linh Thú (D-59, Sponsor yêu cầu 28/12/2026)
- **Hào quang Linh Thú** bậc Phàm (mới), Linh, Huyền vẽ lại bằng Gemini (`linh-thu-fx/hao-quang-<bậc>.webp`, nền tách trong suốt): Phàm bụi vàng đất, cỏ đá; Linh dải gió ngọc, lá bay, đài mây sen; Huyền trận pháp dưới chân, vầng trăng sao, tinh thể. Thần giữ nguyên. Động phủ giờ có hào quang cho cả bậc Phàm.
- **Ô Linh Thú ở Hồ sơ** (Linh, Huyền): vẽ sẵn hào quang mới sau con thú trên nền tối theo bậc; bỏ vòng nét đứt của bậc Huyền.
- **Cắt lại ảnh lỗi** từ ảnh gốc SIU 512px bằng rembg `isnet-general-use`: 15 con Linh/Huyền (rùa Huyền Giáp Quy mất góc đầu, hồ Băng Tinh Hồ mất tai, hạc Thanh Vân Hạc mất đỉnh đầu, sư tử, bướm…). Giữ bản cũ của Tử Điện Điêu và 8 con Phàm (bản mới kém hơn). Thanh Thiên Tổ Long đã sửa ở D-58.
- **Màn Linh Thú** (`screens/hoSo/LinhThuPanel.tsx`, tab Hồ sơ `pets`): mở từ menu ảnh đại diện (nút "Linh Thú" mới) và ô Linh Thú ở Hồ sơ. Gồm: thú đồng hành hiện lớn kèm hào quang; khu **Nuôi Dưỡng — Sắp mở** (Cho ăn, Thân thiết, Huấn luyện, Tiến hóa: chỉ là lối vào, chưa có tác dụng); **Bộ Sưu Tập** x/39, lọc theo bậc, con đã có lên trước (chạm để chọn đồng hành), con chưa có hiện bóng mờ "???". Ý tưởng nuôi Linh Thú ghi YT-14.
- Chỉ để ngắm, không đổi tu vi (INV-02, INV-10). Câu lệnh vẽ: `docs/art/BO_CAU_LENH_VE.md` mục 9.

### 6an. Thống kê Công pháp làm lại, lửa chuỗi tu hành, thêm 17 danh hiệu (D-60, Sponsor yêu cầu 29/12/2026, YT-15/16/17)
- **Chuỗi tu hành** = số ngày liên tục có luyện ít nhất 1 cuốn công pháp (hôm nay chưa luyện thì tính tới hôm qua, chưa đứt). **Ngày viên mãn** = số ngày liên tục luyện đủ mọi cuốn có lịch hôm đó (ngày không cuốn nào có lịch thì bỏ qua). Tính từ nhật ký luyện (`tuHanhStats` trong `data/congPhap.ts`), không cần migration. Chỉ hiển thị, không đổi thưởng hay tu vi (INV-02, INV-10).
- **Tab Thống kê** (`components/CpThongKe.tsx`), từ trên xuống: Đạo tâm hôm nay (chuỗi tu hành + kỷ lục và số ngày còn lại để phá kỷ lục, ngày viên mãn, 7 ô cho 7 ngày) → **Bảng chuỗi** mỗi thói quen một hàng, 14 ngày hoặc 4 tuần (ô đặc đầy đủ, ô nhạt 2 phút, viền vàng cứu chuỗi, viền đỏ lỡ, ô mờ không có lịch), cuối hàng là lửa + chuỗi hiện tại, chạm hàng xem chi tiết cuốn (kỷ lục, cứu chuỗi, Hỏa hầu, tỉ lệ 7/30/90 ngày, lịch nhiệt 12 tuần) → **Cần giữ chuỗi** (cuốn lỡ hôm qua, nút Luyện ngay về mục Hôm nay) → **Hành trình 66 ngày** (thanh tiến độ có mốc 7/21/44/66, chặng hiện tại, số ngày tới mốc kế và CH thưởng) → **Lịch đạo tâm** 12 tuần gộp mọi thói quen (đậm theo % làm được) → **Kỷ lục & nhịp tuần** (chuỗi dài nhất, ngày có luyện, lượt luyện, lần cứu chuỗi, cột theo thứ trong tuần, nhắc ngày hay lỡ) → **Công cụ** thu gọn (biểu đồ tiết kiệm, lịch nhắc .ics, tự soi tuần).
- **Lửa chuỗi tu hành** (`components/LuaChuoi.tsx`): ảnh động Claude tự vẽ bằng code (cairo, không dùng Gemini), màu xanh ngọc theo yêu cầu Sponsor, `public/assets/ngoai-hinh/khi/lua-chuoi.webp` (128px, 20 khung) và khung đứng yên `lua-chuoi-tinh.webp` (dùng khi máy bật giảm chuyển động). Hiện ở góc dưới trái ảnh đại diện (thanh trên) kèm số ngày, ở đầu menu ảnh đại diện ("Chuỗi tu hành N ngày · Xem ›") và trong Thống kê. Chuỗi 0: lửa xám đứng yên; 7+: quầng xanh; 30+: thêm quầng vàng; 100+: viền ánh kim. Bấm lửa mở Công pháp → Thống kê (mục Công pháp đang mở giờ lưu ở store `cpTab`).
- **17 danh hiệu mới** (`EXTRA_TITLES` trong `config/danhHieu.ts`, logic `data/danhHieu.ts`), tự khai phá khi đạt, tự cấp cho người đã đạt từ trước:
  - Theo đại cảnh giới (mặc định; Sponsor chưa chốt có làm cho cả tiểu cảnh giới hay không): Dẫn Khí Nhập Thể (Luyện Khí, Phàm), Trúc Cơ Đạo Đồ (Phàm), Kim Đan Chân Nhân (Kết Đan, Linh), Nguyên Anh Lão Tổ (Linh), Hóa Thần Tôn Giả (Huyền), Luyện Hư Đại Năng (Huyền), Hợp Thể Thánh Tôn (Địa), Đại Thừa Tiên Tôn (Địa), Độ Kiếp Thiên Quân (Thiên).
  - Theo chuỗi tu hành dài nhất: Tâm Hỏa Sơ Nhiên 7 ngày (Phàm), Đạo Tâm Kiên Định 21 (Linh), Thói Quen Thành Đạo 66 (Huyền), Bách Nhật Bất Đoạn 100 (Địa), Nhất Niên Như Nhất 365 (Thiên).
  - Theo Công pháp: Công Pháp Viên Mãn (một cuốn tới Viên Mãn, Huyền), Ngộ Đạo Giả (ngộ đạo thành công, Địa), Thần Cấp Truyền Nhân (có cuốn Thần cấp, Thiên).
  - Danh hiệu theo cảnh giới tính theo cảnh giới hiện tại. Tab Danh Hiệu: 3 nhóm mới lên đầu, có điều kiện và tiến độ dưới danh hiệu chưa đạt; danh hiệu thành tựu ở dưới.
  - Lưu danh hiệu đang dùng: dòng ẩn inventory `danh-hieu-<mã>` (equipped, item_type 'souvenir'); khi chọn, server tính lại điều kiện rồi mới cho dùng. Danh hiệu thành tựu vẫn lưu ở `thanh-tuu-<id>` như D-36; chỉ một danh hiệu đang dùng ở cả hai loại.
- **Chỉnh D-60b (Sponsor chốt 29/12/2026): lửa đạo tâm đổi màu theo số ngày chuỗi tu hành**, càng lâu càng đẹp — 1–10 ngày **trắng** (lửa đơn); 11–50 **xanh lam** (thêm 2 ngọn phụ); 51–100 **vàng** (thêm vầng hào quang); 101–200 **đỏ** (4 ngọn phụ, nhiều tàn lửa, quầng mạnh); từ 201 **xanh lục** (thêm vòng sáng xoay và sao lấp lánh). 0 ngày: lửa xám đứng yên. Ảnh `public/assets/ngoai-hinh/lua/lua-<trang|lam|vang|do|xanh>.webp` (động, 24 khung) và `-tinh.webp` (đứng yên), Claude tự vẽ bằng code; số ngày cạnh lửa cùng màu. Bỏ huy hiệu số nền vàng chữ đen (bậc cảnh giới) ở góc ảnh đại diện. Chỉnh D-61c (Sponsor yêu cầu 29/12/2026, thay D-61b đặt bên trái): lửa 28px nằm ở góc dưới phải ảnh đại diện (phần trống ngoài khung tròn), không nền, không viền; số ngày màu trắng viền đen nằm trong chân ngọn lửa. Xóa ảnh lửa cũ `khi/lua-chuoi*.webp`. Chỉnh D-61c (29/12/2026): lửa về góc dưới phải ảnh đại diện, không nền. Chỉnh D-64 (Sponsor yêu cầu 29/12/2026): lửa ở ảnh đại diện **không hiện số ngày** (số vẫn có ở menu ảnh đại diện và Thống kê); màu lửa vẫn đổi theo mốc chuỗi, dùng chung `luaBac` nên luôn cùng màu với các chỗ khác.

### 6ao. Mở tiếp ngay sau khi mở hộp (D-61, Sponsor yêu cầu 29/12/2026)
- Màn kết quả sau khi mở hộp có 2 nút **Đóng** và **Mở tiếp N** (đúng loại và số lượng vừa mở, ghi giá CH; thiếu CH thì nút mờ). Bấm Mở tiếp là mở luôn, kết quả mới thay vào cùng màn. Áp dụng cho: Bảo Hạp Pháp Bảo (Mở 1 / Mở 10), Tàng Kinh Các (tàn thư Mua 1 / Mua 5 → "Mua tiếp", hộp công pháp Mở 1 / Mở 10; thêm nút nhỏ "Tới Công pháp để lĩnh ngộ"), bảo hộp trang bị và trứng Linh Thú ở Tàng Bảo Các ("Mở tiếp" / "Ấp tiếp" theo số lượng đã chọn). Thay các nút cũ "Nhận Pháp bảo", "Nhận Bảo Vật", "Mua tiếp" (chỉ đóng). Mỗi lần mở vẫn random crypto và lưu trước khi hiện (INV-03/04).

### 6ap. Màn khai mở đồ Thiên, Thần; thẻ thói quen gọn, tự sắp xếp (D-62, D-63, Sponsor yêu cầu 29/12/2026)
- D-62: mở ra đồ bậc cao thì hiện màn khai mở riêng đè lên màn kết quả (chạm để tiếp tục sau 1,5 giây, tự đóng sau 6,5 giây; máy bật "giảm chuyển động" thì chỉ hiện khung tĩnh). Ảnh hiệu ứng vẽ bằng Gemini, ở `public/assets/ngoai-hinh/than-pham/` (câu lệnh vẽ: docs/art/BO_CAU_LENH_VE.md mục 10).
  - Thiên phẩm ("✦ THIÊN PHẨM HIỆN THẾ ✦", tông vàng): cột sáng vàng giáng xuống, chớp trắng, pháp trận vàng xoay, tia sáng vàng. Áp dụng: trang bị Thiên Cấp, công pháp Thiên Cấp (mua, nhập môn, ngộ đạo), Pháp bảo bậc Thiên.
  - Thần phẩm ("✦ THẦN PHẨM GIÁNG THẾ ✦", cầu vồng thất sắc): màn rung, cột sáng đổi bảy màu, chớp cầu vồng, 2 vòng sóng xung kích, tinh vân Hỗn Độn xoay cùng song long cầu vồng xoay ngược, bụi sao bảy màu. Áp dụng: trang bị Thần Cấp, công pháp Thần Cấp, Linh Thú Thần (nở trứng), Nguyên Thần Thần Thoại / Độc Nhất (vòng quay).
  - Mở nhiều món một lượt thì hiện món bậc cao nhất, ghi "và N món … phẩm khác". Mỗi lượt mở chỉ hiện một lần.
- D-63: thẻ thói quen ở tab Hôm nay gọn lại. Hàng đầu: sách 48px, tên thói quen + chuỗi lửa, tên công pháp, cảnh giới luyện + thanh tiến độ + "x/y ngày". Đã luyện thì bên phải có nút tròn ✓ "+CH" (bấm để xem phần thưởng, Lên bản đủ, Hủy); chưa luyện thì thêm một hàng 2 nút Bản 2 phút / Đầy đủ; ngày nghỉ theo lịch hiện chip "Nghỉ". Chạm vào thẻ để mở mốc "Sau khi…", số ngày tới cảnh giới sau, Hỏa hầu, heatmap, thống kê, Sửa / Chuyển tu / Bỏ. Nền thẻ ánh màu theo cấp công pháp.
- D-63: nút "Sắp xếp" trên danh sách (khi có từ 2 thói quen): bấm mũi tên lên/xuống để đổi chỗ, "Xong" để lưu. Thứ tự lưu trong thói quen (trường `thuTu`, hành động `sap-xep`), đồng bộ giữa các máy; thói quen mới lĩnh ngộ đứng cuối. Thẻ Tích Tiểu vẫn ở cuối tab.
- Chỉnh D-66 (Sponsor yêu cầu 29/12/2026): trên thẻ thói quen, **tên công pháp lên dòng trên** (chữ to hơn, có màu theo cấp), **tên thói quen xuống dưới, chữ nhỏ hơn**. Tên dài thì xuống dòng, không bị cắt (cũng áp dụng cho hàng Sắp xếp, ô Tàng Kinh và màn nhận nhiều cuốn).

### 6aq. Vẽ lại 3 bảo hộp trang bị cho đồng bộ (D-65, Sponsor yêu cầu 29/12/2026)
- 3 hộp ở Tàng Bảo Các → Trang Bị vẽ lại bằng Gemini trong cùng một cuộc trò chuyện: cùng nét vẽ, góc nhìn, cỡ hộp, bệ đá tròn có vòng phù văn, nền xanh đen. Hộp càng cao càng đẹp:
  - Sơ cấp: hộp gỗ đàn hương, góc đồng, khóa đồng hạt ngọc, tua đỏ, khí lục nhạt, phù văn bệ sáng mờ.
  - Trung cấp: hộp bạch ngọc vân lam, góc bạc chạm mây, khóa bạc ngọc lam, phù văn lam phát sáng, khí lam sáng hơn.
  - Cao cấp: hộp hoàng kim sơn tím đen, rồng vàng cuộn quanh, đá quý ở góc, nắp hé ánh vàng tỏa lên, khí vàng tím, bệ viền vàng rực.
- Ảnh `public/assets/ngoai-hinh/bao-cac/bao-hop-<so|trung|cao>-cap.webp` (384px). Hộp trung cấp trước dùng tạm ảnh rương gỗ `vat-pham/hop-mu-dong.webp`. Câu lệnh vẽ: docs/art/BO_CAU_LENH_VE.md mục 11.

### 6ar. Danh hiệu vẽ lại thành tấm biển theo bậc, thêm bậc Thần (D-67, Sponsor yêu cầu 29/12/2026)
- Danh hiệu không còn là viên thuốc viền CSS mà là **tấm biển vẽ bằng Gemini** (cùng một cuộc trò chuyện để đồng bộ kiểu), mỗi bậc một chất liệu, càng cao càng khác biệt:
  - Phàm: biển gỗ nâu đinh sắt, chữ kem.
  - Linh: biển ngọc bích lục, lá và dây leo ở hai đầu, chữ xanh đậm.
  - Huyền: biển sơn mài lam tím ánh sao, mây bạc như ý, ngọc lam, chữ trắng ánh lam.
  - Địa: biển tím hồng viền vàng hồng, lông phượng hai đầu, ngọc hồng, chữ hồng nhũ, nhịp sáng.
  - Thiên: biển vàng lòng đỏ, **hai đầu rồng vàng** mắt hồng ngọc, chữ ánh kim chạy, vệt sáng quét, cao hơn 25%.
  - **Thần (mới)**: lòng biển là tinh vân bảy màu, viền bạch kim, **đôi cánh thiên thần và mặt trời** hai đầu, chữ cầu vồng chạy, hào quang đổi màu, vệt sáng quét, cao hơn 30%.
- Kỹ thuật: ảnh `public/assets/ngoai-hinh/danh-hieu/dh-<bậc>.webp` (cao 120px, nền tách trong suốt); CSS `border-image` 9 lát — hai đầu giữ nguyên, thân giữa giãn theo độ dài chữ (`.dh-*` trong index.css, biến `--slice`, `--cap`, `--k`). Bỏ ký hiệu ✧ ✦ ❖ hai bên. Danh hiệu chưa khai phá: xám, mờ.
- **Bậc Thần**: `balance.title.rarityByMerit` thêm `than` (thành tựu thưởng trên 2.000 CH → Thần; Thiên còn tới 2.000 CH). Hiện có 3 danh hiệu Thần: Viên Mãn Đạo Quả (thành tựu, 3.000 CH), **Thiên Thu Bất Diệt** (chuỗi tu hành 1.000 ngày), **Thần Công Đại Thành** (luyện một cuốn công pháp Thần cấp tới Viên Mãn). Chỉ để thể hiện, không buff (INV-02, INV-10).
- Câu lệnh vẽ: docs/art/BO_CAU_LENH_VE.md mục 12. Tiếp theo (Sponsor yêu cầu cùng lúc): vẽ lại huân chương, biểu tượng thành tựu.
- Chỉnh D-67b (Sponsor báo 29/12/2026): tấm biển bị cắt mất đầu rồng và có viền tối hình chữ nhật trong menu ảnh đại diện. Sửa: tách nền lại cả 6 ảnh (bỏ phần nền gần đen còn sót); danh hiệu trong menu đứng riêng một hàng đủ rộng; biển không bao giờ rộng quá chỗ chứa (`max-width: 100%`), chữ quá dài thì thành "…" chứ không cắt mất đầu biển.

### 6as. Soát hiệu ứng tu luyện theo tư chất, làm lại hiệu ứng Thiên, soát giao diện (D-68, Sponsor yêu cầu 29/12/2026)
- **Thiên cấp vẽ lại** (Gemini): bỏ cột sáng bị cắt ngang ở mép trên ảnh; thay bằng vòng 8 thẻ ngọc bát quái lơ lửng thành vòng cung, mây trời lam trắng, tia sét bạc, lông vũ, đài mây dưới chân — nằm gọn trong khung. Ảnh `tu-chat/khi-trang-thien.webp`.
- **Bị che**: bóng pháp tướng mặc định theo cảnh giới (hư ảnh trắng của nhân vật) phủ trắng khí tràng tư chất. Sửa: bóng này mờ hơn (tối đa 0,42) và mờ dần ở nửa dưới; khí tràng chỉ thu gọn khi có Nguyên Thần (trước thu gọn từ Trúc Cơ trở lên nên gần như không thấy); khi thu gọn vẫn to và rõ hơn trước (245 / 275px, độ đậm 0,95).
- Hoàng, Huyền, Địa, Thần soát lại: ảnh không lỗi, nay hiện rõ hơn nhờ sửa bóng pháp tướng.
- **Soát giao diện** (đo tự động ở 360px: chữ bị cắt, tràn ngang, chữ dưới 10,5px; xem ảnh từng màn):
  - Thanh trên: tên, cảnh giới, tư chất không còn bị cắt ("Hóa Thần · …", "HUYỀN C…"); tư chất bỏ in hoa giãn chữ; màn hẹp dưới 390px ẩn chữ tiêu đề trang (giữ biểu tượng, thanh dưới đã ghi tên tab).
  - Công pháp: dòng "Tuần …% · x/5 cuốn đang luyện" xuống dòng thay vì cắt; Thống kê → Bảng chuỗi: tên thói quen hiện 2 dòng.
  - Thành tựu: tên thành tựu dài xuống dòng (trước cắt "Nguyên Anh Xuất Khi…").
  - Menu ảnh đại diện (D-68b, Sponsor báo 29/12/2026): số phần thưởng chờ ở nút Thành tựu chuyển lên góc trên phải nút, có viền tách nền (trước nằm trong hàng, máy để chữ to thì tràn sang và bị nút Xếp hạng đè).
  - Chữ nhỏ 10px nâng lên 11px: nhãn "Đã có", khóa mở bán ở Tàng Bảo Các, chữ Hán dưới tên bảng xếp hạng, nhãn "Bạn".

### 6at. Huân chương và biểu tượng thành tựu vẽ lại (D-69, Sponsor yêu cầu 29/12/2026)
- **Huân chương** (Gemini, một ảnh 5 chiếc để cùng kiểu, tách nền): Phàm đồng tiền đồng dây đỏ; Linh đĩa ngọc bích chạm lá, tua lục; Huyền sao bạc tám cánh, ngọc lam giữa, dải lam tím; Địa huy chương vàng hồng hình phượng tím; Thiên mặt trời vàng có rồng cuộn quanh hồng ngọc, dải đỏ vàng. Ảnh `huan-chuong/hc-<bậc>.webp` (256px). Mọi huân chương cùng bậc dùng chung ảnh, phân biệt bằng tên.
- Bộ sưu tập huân chương: lưới 3 cột, mỗi ô ảnh huân chương, tên, bậc (màu theo bậc), buff; ô đã có có nền và viền ánh màu theo bậc (Thiên nhịp sáng vàng); chưa có thì hiện bóng xám của huân chương bậc đó và "Chưa khai mở".
- **Biểu tượng 28 thành tựu** (Gemini, 3 lưới 3×3 + 1 ảnh riêng, cùng khung huy hiệu tròn nền xanh đen viền vàng, mỗi cái một hình đúng nội dung: dấu chân tới sơn môn, thẻ tre đánh dấu, mặt trời mọc, ngọn đèn sen, rương linh thạch, túi tiền lương, cung tên trúng hồng tâm, Kim Đan, Nguyên Anh trên sen, Bảo Các, Kỳ Lân đội vương miện, giáp trụ, đồng hồ cát bốn mùa, thỏi vàng bạc, hồ lô đổ vàng…; Viên Mãn Đạo Quả có viền vàng ánh bảy màu đính ngọc). Ảnh `thanh-tuu/<mã thành tựu>.webp` (160px), thay biểu tượng nét lucide trong danh sách: chưa đạt xám mờ, đạt chờ nhận phát sáng và nhịp nhẹ, đã nhận có dấu tích xanh.
- Chỉ đổi hình ảnh, không đổi điều kiện, thưởng hay buff (INV-02, INV-10). Câu lệnh vẽ: docs/art/BO_CAU_LENH_VE.md mục 14.

### 6au. Túi đồ xếp phẩm cao lên trên; nút +5 / +10 ở Tàng Bảo Các cộng dồn (D-70, Sponsor yêu cầu 29/12/2026)
- Túi đồ: **Pháp bảo** xếp theo bậc Thiên → Phàm, cùng bậc thì tổng chỉ số cao trước (trước chỉ đưa món đang đeo lên đầu); **đan dược** xếp theo giá cao → thấp; **ngoại trang, khung, nền** món đang dùng trước rồi giá cao → thấp (món không bán, vd thưởng thành tựu, xếp đầu). Trang bị chưa mặc vẫn xếp Thần → Hoàng, Cực → Hạ như trước.
- Tàng Bảo Các, chọn số lượng: nút "×5 / ×10" đổi thành **"+5 / +10"**, mỗi lần bấm cộng thêm (đang 1 thì thành 5 / 10, bấm tiếp 20, 30…; tối đa `shopMaxQty` = 99, đủ rồi thì nút mờ). Trước bấm lần hai vẫn giữ nguyên 10.
- **Sửa lỗi D-70c (Sponsor báo 29/12/2026: mở 99 hộp chỉ hiện 5 món):** Supabase trả tối đa 1.000 dòng mỗi lần đọc. Túi đồ của tài khoản đã quá 1.000 dòng nên món mới nhất không được tải (vẫn nằm trong CSDL, không mất), màn kết quả chỉ thấy vài món. Sửa: đọc lần lượt từng trang 1.000 dòng cho tới hết (`allRows` trong `supabaseRepository.ts`) cho túi đồ, sổ CH, huân chương, lịch sử số dư, khoản lương; bản sao lưu JSON cũng đọc đủ mọi dòng. Sổ CH quá 1.000 dòng trước đây có thể làm số CH hiện thiếu — nay tính đủ.

### 6av. Bán nhanh khi mở bảo hộp trang bị; biểu tượng vẽ thay icon nét; sửa phân rã từ 1.000 món; nơi để ảnh (D-71, Sponsor yêu cầu 29/12/2026)
- **Bán nhanh** (bảng chi tiết bảo hộp trang bị ở Tàng Bảo Các): tích chọn phẩm cấp Hoàng / Huyền / Địa / Thiên / Thần. Mở hộp ra trang bị thuộc phẩm đã chọn thì **tự phân rã ra CH ngay** (theo `balance.gearDecompose`, như Phân rã ở Túi đồ). Kết quả mở vẫn random crypto và lưu trước (INV-03/04), rồi mới phân rã. Màn kết quả ghi "Bán nhanh N trang bị · +X CH" và chỉ hiện các món giữ lại. Lựa chọn lưu trên máy (localStorage `tlt-ban-nhanh`); chọn cả Thiên / Thần thì có dòng cảnh báo. Trang bị đã khóa không bị bán.
- **Biểu tượng vẽ** (Gemini, 2 lưới 3×3, cùng nét vẽ, nền tách trong suốt; component `VeIcon`, ảnh `ngoai-hinh/icon/<tên>.webp`) thay icon nét lucide ở chỗ trang trí: cúp ở đầu Thành tựu và hộp nhận thưởng, cả menu ảnh đại diện (Nhân vật, Túi đồ, Thành tựu, Xếp hạng, Linh Thú, Thiên Đạo Lệnh, Tài khoản, Đăng xuất), thẻ danh mục Tàng Bảo Các (Công pháp, Đan dược, Trang bị, Trứng, Ngoại hình, Khung, Nền, Pháp bảo), thẻ Nguyên Thần xuất khiếu và vòng quay, thẻ Nhập môn Công pháp, thẻ Tích Tiểu. Icon nhỏ chức năng trong nút (đóng, mũi tên, khóa, tích…) giữ dạng nét cho rõ.
- **Sửa phân rã / bỏ từ 1.000 món trở lên bị lỗi**: danh sách mã món nằm trên địa chỉ yêu cầu, quá dài thì Supabase từ chối. Nay xóa theo từng đợt 150 món (`deleteInventory`), dùng cho Phân rã, Bỏ đồ, Lãng quên công pháp.
- **Nơi để ảnh**: mọi ảnh app dùng nằm chung ở `public/assets/ngoai-hinh/<loại>/` (logo ở `public/assets/brand/`; icon cài app PWA bắt buộc ở gốc `public/`). Ảnh gốc Gemini chưa xử lý để chung ở `anh-goc/<ngày>/` trên máy Sponsor (không lên git), có README liệt kê; câu lệnh vẽ ở `docs/art/BO_CAU_LENH_VE.md`.
- Chỉnh D-72 (Sponsor yêu cầu 29/12/2026): vẽ thêm 9 biểu tượng thao tác với đồ (Gemini, cùng kiểu): **bỏ đồ** (vò gốm vỡ), **phân rã** (lò luyện chảy kiếm ra vàng), **khóa / mở khóa** (khóa vàng khảm ngọc), **lãng quên** (trang sách bay theo gió), **cảnh báo** (bùa đỏ), chọn nhiều, **sắp xếp** (bàn tính), **bán nhanh** (đồng vàng tia sét). Thay ở Túi đồ (nút Bỏ nhanh, thanh chọn nhiều, hộp xác nhận bỏ / phân rã, khóa trang bị), Công pháp (Bỏ, Lãng quên, Sắp xếp) và ô Bán nhanh ở Tàng Bảo Các.

### 6aw. Đan dược và ảnh Tàng Bảo Các vẽ lại kiểu tu tiên mềm mại (D-73, Sponsor yêu cầu 29/12/2026)
- Bỏ kiểu quả cầu phát sáng neon giống nhau. 11 viên đan vẽ lại bằng Gemini theo lối **màu nước, thủy mặc, gam phấn nhẹ**, mỗi viên một cách bày khác nhau trên nền giấy màu riêng: Trúc Cơ (viên ngọc lục trên lá trúc có giọt sương), Kết Kim (viên vàng trên đĩa sứ trắng bốc khói), Nguyên Anh (nụ sen hồng trên mặt nước), Hóa Thần (viên lam trong lọ thủy tinh có sương xoáy), Luyện Hư (viên bạc tan vào mây), Hợp Thể (hai viên trắng đen như âm dương trên đá), Đại Thừa (viên hổ phách trong hồ lô gỗ), Độ Kiếp (viên tím trong đám mây có sét mảnh), Hộ Mạch (viên đỏ gói lụa chỉ vàng), Tiến Phẩm (viên tím trên bệ ngọc ba bậc), Tẩy Tủy (giọt nước trong suốt chứa ngọc trai trên suối). Ảnh `dan-duoc/<mã>.webp` (256px).
- Ảnh đầu trang Tàng Bảo Các (`bao-cac/tang-bao-cac.webp`) vẽ lại cùng kiểu: lầu gỗ hai tầng, đèn lồng đỏ, kệ bình và quyển trục, hoa mai, sương nhẹ.
- Ảnh gốc: `anh-goc/2026-12-29/d73-dan-duoc-tang-bao-cac/` (có thêm một bản đầu trang khác: rương báu trước cổng lầu). Câu lệnh vẽ: docs/art/BO_CAU_LENH_VE.md mục 16.

### 6ax. Túi đồ bỏ mục "Tất Cả" (D-74, Sponsor yêu cầu 29/12/2026)
- Bỏ mục "Tất Cả" ở Túi đồ (dồn mọi loại vào một trang rất loạn) và mục con "Tất Cả" trong Ngoại Hình. Thứ tự mục: **Trang Bị** (mở mặc định) · Pháp Bảo · Đan Dược · Ngoại Hình (mặc định Ngoại Trang). Mục chưa có món nào thì báo rõ và chỉ đường tới Tàng Bảo Các.

### 6ay. Trang bị: viền + hiệu ứng theo bậc, tên bộ, vẽ lại ảnh (D-75, Sponsor yêu cầu 29/12/2026)
- **Viền theo bậc** (lớp `.gf gf-<cấp> gf-g<phẩm>` trong index.css, hàm `gearFrameClass`): màu giữ theo Phẩm Cấp (Hoàng lam · Huyền lục · Địa tím · Thiên cam · Thần đỏ), càng cao càng cầu kỳ — Hoàng viền trơn; Huyền viền kép + sáng trong; Địa viền chuyển sắc + quầng thở; Thiên viền xoay + tia sáng sau món đồ; Thần viền xoay nhanh đỏ-vàng + tia sáng + tàn lửa bay. Phẩm Chất tăng độ rực; Cực Phẩm thêm vệt sáng quét. Áp ở Túi đồ, ô trang bị Hồ sơ, danh sách đổi trang bị, kết quả mở hộp. Tắt chuyển động khi máy bật "giảm chuyển động".
- **Tên trang bị chép nguyên SIU Chinese** (Sponsor nhắc 29/12): danh hiệu 20 cấp (`GEAR_SETS`) — Hoàng: Tàn Đồng, Xích Thiết, Kim Diễm, Hoàng Tuyệt · Huyền: Huyền Thiết, Nguyệt Băng, U Minh, Huyền Sát · Địa: Địa Mạch, Liệt Hỏa, Cổ Sát, Long Uyên · Thiên: Thiên Cang, Lôi Khuyết, Tinh Vẫn, Đạo Cực · Thần: Thần Văn, Thái Sơ, Hỗn Nguyên, Vĩnh Hằng; + danh từ ô (Kiếm, Tiên Bào, Diệp Khôi, Chiến Thủ, Khinh Hài, Hộ Uyển, Trụy Liên, Linh Bội, Yêu Đái, Nhẫn). Vd "Vĩnh Hằng Kiếm". Chi tiết món ghi thêm "Bộ <tên> <chữ Hán>".
- **Ảnh trang bị**: vẽ lại đủ 200 ảnh (Gemini, 20 tấm × 10 món) theo nghĩa danh hiệu, phong cách tu tiên mềm mại (đạo bào lụa, phát quan, giày vải thêu, dải lụa bay; không giáp sắt phương Tây; bao tay không vẽ tay người), màu theo Phẩm Cấp, càng cao càng rực. Tách nền isnet, 160px webp; ảnh gốc ở `anh-goc/2026-12-29/trang-bi-dan-duoc/`.
- **Đan dược**: giữ tên, vẽ lại 11 ảnh khớp nghĩa tên (Trúc Cơ = viên trên bệ đá "xây nền" 筑基, Kết Kim = xoáy kim khí, Nguyên Anh = anh nhi trong ngọc, Hợp Thể = âm dương, Đại Thừa = đài sen, Độ Kiếp = mây sét, Hộ Mạch = kinh mạch bao bọc, Tiến Phẩm = bậc thang ánh sáng, Tẩy Tủy = dòng suối gột tạp chất…), nền trong suốt 256px. Ô đan dược ở Tàng Bảo Các / Túi đồ dùng nền tối chung `.dan-nen` (quầng sáng mềm + bệ mờ) cho đồng bộ với các ô khác (bỏ nền giấy màu nhạt cũ).

### 6az. 5 loại vũ khí + bấm trang bị xem chi tiết (D-76, Sponsor yêu cầu 29/12/2026)
- Ô Vũ Khí có 5 loại: **Kiếm, Đao, Thương, Cung, Trượng** (`WEAPON_TYPES`, `meta.weaponType`). Chỉ đổi tên + ảnh, không đổi chỉ số. Mở hộp random đều 1 trong 5 (bộ chưa có ảnh vũ khí mới thì chỉ ra Kiếm — `WEAPON_ART_READY`). Đồ cũ không có trường này = Kiếm. Tên vd "Tàn Đồng Cung". Ảnh `trang-bi/<cấp>/<phẩm>/vu-khi-<loại>.webp` (Kiếm giữ `vu-khi.webp`).
- Ảnh đã có (02/01/2027): Hoàng, Huyền, Địa (12 bộ). Thiên/Thần vẽ chung đợt làm lại bộ Thiên/Thần (Chủ nhật 03/01/2027, đã hẹn lịch).
- Bấm vào trang bị (Túi đồ, danh sách đổi đồ ở ô trang bị Hồ sơ, kết quả mở hộp) hiện thẻ chi tiết `GearDetail`: ảnh có viền bậc, tên, bộ + chữ Hán, loại ô, **Phẩm chất** (Cấp · Phẩm, màu theo cấp), **Thông số** (so với món đang mặc), **Mô tả** (nét riêng của bộ + khí chất theo cấp chép SIU).

### 6ba. Mỗi bậc trang bị một ngôn ngữ hình ảnh + khung/hiệu ứng làm lại (D-77, Sponsor yêu cầu 02/01/2027)
- Sponsor: Huyền, Địa, Thiên, Thần đang "đại trà, giống Hoàng". Vẽ lại để mỗi BẬC khác hẳn, không còn kiểu lụa + ruy băng chung:
  - Hoàng: vải mộc + đồng (giữ D-75).
  - Huyền: ngọc bích chạm + sơn mài/huyền thiết đen, nút mây ngọc, bùa giấy, sương linh khí xanh.
  - Địa: cổ vật đồng/bạc cũ mọc thạch anh tím, phù văn phát sáng, mảnh pha lê bay, địa khí tím.
  - Thiên: hổ phách cam + vàng ròng, vầng hào quang + tia sáng trời, đồ lơ lửng (Bắc Đẩu, lôi cung, sao băng, bát quái).
  - Thần: pha lê đỏ thần hỏa + vàng thiêng, hào quang rực, tàn lửa (thần văn, bình minh, hỗn độn, lửa vĩnh hằng).
  - Bao tay vẽ thành ống hộ tay rỗng, không có bàn tay.
- (D-77b, Sponsor 02/01 19:35: bỏ vạch phẩm, đồ họa mượt hơn, tự vẽ) Khung thay bằng hình vector Claude tự vẽ: `public/assets/ngoai-hinh/khung-trang-bi/<cấp>-<0..3>.svg` (khung + hoạ tiết + hạt động SMIL) và `halo-<cấp>.svg` (hào quang sau món đồ, xoay bằng CSS). Hoàng thép mộc (Thượng/Cực thêm đinh đồng, góc vàng); Huyền viền ngọc + mây ngọc 4 góc, hạt ngọc, Cực có bài ngọc đỉnh, sương linh khí trôi; Địa khung pha lê vát góc + tinh thể góc, Cực vương miện tinh thể, vòng phù văn xoay; Thiên vàng ròng + hoa văn cuộn + ngọc hổ phách, Cực mặt trời đỉnh, sao lấp lánh, tia thái dương xoay; Thần đỏ thần hỏa + lửa góc + hồng ngọc, Cực vương miện lửa, tàn lửa bay, hào quang xoay + nhịp. Không còn vạch phẩm. Bản CSS cũ dưới đây đã thay:
- (cũ) Khung + hiệu ứng (`.gf gf-<cấp> gf-g<phẩm>`, index.css) làm lại, khác hẳn giữa 5 bậc: Hoàng khung trơn tĩnh (Thượng/Cực thêm viền trong, đinh đồng 4 góc); Huyền viền ngọc kép chuyển sắc + nút mây 4 góc + sương trôi (Cực nhịp sáng); Địa viền pha lê nhiều mặt + vòng phù văn xoay (Cực vòng đôi) + địa khí + mảnh thạch anh bay; Thiên viền vàng-cam xoay + tia thái dương (phẩm càng cao tia càng dày) + sao lấp lánh + viền ngoài; Thần viền đỏ-vàng xoay nhanh + viền ngoài + thần hỏa bốc từ đáy + tàn lửa. Mỗi phẩm khác nhẹ: độ rực tăng dần và 1–4 vạch phẩm dưới đáy ô.
- Tiến độ 02/01: đã vẽ Huyền ×4, Địa ×4, Thiên Hạ/Trung. Còn Thiên Thượng/Cực, Thần ×4 và vũ khí Đao/Thương/Cung/Trượng kiểu mới cho Huyền/Địa/Thiên/Thần (Gemini hết lượt, vẽ tiếp khi hồi). Trong lúc chờ, các bộ đó chỉ ra Kiếm (`WEAPON_ART_READY` chỉ còn Hoàng).
- (D-77c, Sponsor 02/01 19:47: Thiên và Thần giống nhau) Nền động sau món đồ mỗi bậc một kiểu: Huyền sương ngọc trôi; Địa sét tím chớp (D-77d 02/01 19:52: vẽ lại tia sét phân nhánh tự nhiên, 3 lớp quầng–lõi trắng, chớp 2 nhịp kèm loé sáng nền, tia điện nhỏ chạy quanh vòng) + vòng phù văn xoay; Thiên mây vàng trôi + mặt trời ấm; Thần hỗn độn vũ trụ (tinh vân đỏ-tím-lam, thiên hà xoắn quay chậm, sao lấp lánh) trên nền tím đen (D-77e 02/01 20:00, Sponsor: Thần phải nổi bật hơn, nền huyền ảo hơn: tinh vân hai lớp đổi sắc chậm, 2 dải cực quang uốn lượn, thiên hà xoắn 4 nhánh sáng, vòng thần văn vàng quay ngược, lõi sáng thở, sao 4 cánh + sao băng; viền ô phát sáng đỏ–cam–tím thở 3 giây, tắt khi máy bật giảm chuyển động). Ảnh: `halo-<cấp>.svg`.
- Hồ sơ → Nhân vật: bấm ô trang bị đang mặc → hiện thẻ thông tin (thông số, mô tả, phẩm chất) với nút Gỡ Ra / Đổi Đồ; ô trống → danh sách đồ để mặc (D-77b).
