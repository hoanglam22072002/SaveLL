> Bản xuất từ tab "Quy chế dự án (PM)" của bộ tài liệu gốc LamDH_09-12-2026_Bo_tai_lieu_BA_Tich_Tieu_Thanh_Tien (https://claude.ai/artifact/ByKK8w8GqFuCoeEjfQZAEP#64021bfd-dc4b), ngày 13/12/2026, phiên bản 0.10.
> Không sửa tay file này: sửa ở bản gốc rồi Claude xuất lại khi đóng phiên (NT-06). Khi lệch nhau, bản gốc thắng.

# Quy chế dự án (PM)

Chưa viết dòng code nào trước khi Sponsor ký duyệt quy chế này (Cổng G0). Quy chế quy định *cách làm việc*; tab Nguyên tắc & thay đổi quy định *logic sản phẩm*. Hai tab không được mâu thuẫn nhau. Nếu mâu thuẫn thì áp dụng thứ tự ưu tiên ngay dưới đây.

## 1. Thứ tự ưu tiên khi xung đột

Hai nguồn nói khác nhau thì nguồn đứng trên thắng. Code không bao giờ thắng tài liệu: nếu code lệch thì sửa code, hoặc mở yêu cầu thay đổi (CR).

1. Bất biến INV-01..10.
2. Quyết định D- mới nhất của Sponsor (BRD).
3. Tài liệu gốc theo NT-01: BRD về phạm vi, GDD về con số, SRS về hành vi.
4. Tiêu chí chấp nhận của US trong Backlog.
5. Code đang có.

Một ý kiến nói trong chat mà chưa ghi thành D- thì chưa có hiệu lực.

## 2. Vai trò

Anh Lâm giữ nhiều vai, nên quy tắc là: **mỗi phiên làm việc chỉ đội một mũ**, và ghi mũ đó ở câu đầu của phiên.

| Vai | Ai đảm nhận | Được làm | Không được làm |
| --- | --- | --- | --- |
| Sponsor / PO | Anh Lâm | Duyệt phạm vi, ra quyết định D-, duyệt phát hành, sắp ưu tiên backlog | Yêu cầu sửa thẳng vào code mà bỏ qua CR |
| PM | Claude (vai PM) + anh Lâm | Giữ quy chế, lập kế hoạch sprint, theo dõi rủi ro, chốt cổng | Đổi phạm vi |
| BA | Claude (vai BA) | Viết và giữ tài liệu, phân tích CR, giữ truy vết | Viết code |
| Dev | Google Antigravity (chính, miễn phí); dự phòng GitHub Copilot Free | Code đúng thẻ việc của US đang làm; chạy lint, test, build; điền Báo cáo của Dev trong thẻ | Tự thêm tính năng; sửa tài liệu gốc, Backlog hay CONTEXT.md; đổi schema ngoài migration; commit, push, merge |
| Reviewer | Claude | Viết thẻ việc; review diff theo tài liệu và INV; là người duy nhất cập nhật tài liệu, Backlog, Nhật ký phiên, CONTEXT.md | Viết phần lớn code của một US (để dành token), trừ khi Dev bị chặn |
| Trợ lý phụ | ChatGPT, Gemini (bản miễn phí) | Câu chữ giao diện, dữ liệu thử, giải thích thông báo lỗi; chỉ nhận nội dung được dán vào | Đọc repo; sửa code trực tiếp; nhận khóa, .env, mật khẩu hay số tiền thật |
| Tester | Anh Lâm (phiên riêng, sau khi code xong) | Test theo tiêu chí chấp nhận, ghi lỗi | Cho qua US khi còn tiêu chí chưa đạt |

## 3. Các cổng kiểm soát

Chưa qua cổng thì không được sang bước sau. Không có ngoại lệ “làm trước, bổ sung sau”.

| Cổng | Khi nào | Điều kiện qua cổng |
| --- | --- | --- |
| G0 Khởi động | Trước sprint 1 | Sponsor ký quy chế này và BRD; trả lời Q-01 (ngày lương = hạn MVP) và Q-02 (hệ tư chất SIU); đã kiểm suất Supabase (A-05); repo có file PROJECT\_RULES.md và CONTEXT.md (mục 7) |
| G1 Vào làm một US | Trước khi chuyển US sang “Đang làm” | Đạt đủ Definition of Ready (mục 4) |
| G2 Gộp code | Trước khi gộp nhánh vào main | Đạt đủ Definition of Done (mục 5) |
| G3 Phát hành | Trước khi lên production | Danh sách phát hành ở mục 10 đã tick hết; Sponsor đồng ý |
| G4 Đóng giai đoạn | Cuối mỗi giai đoạn | Đo KPI BO-01..03, LI-01..03; Sponsor quyết định làm tiếp, điều chỉnh hay dừng |

## 4. Definition of Ready (đủ điều kiện bắt đầu một US)

- Tiêu chí chấp nhận có số liệu cụ thể, test được.
- Có truy vết tới UC/FR/BR (NT-02) và đã có SP.
- Các US mà nó phụ thuộc đã “Xong”.
- Mọi tham số nó dùng đã có trong bảng Tham số của GDD.
- Không còn câu hỏi mở Q- nào liên quan.

## 5. Definition of Done (được gộp vào main)

- Đạt mọi tiêu chí chấp nhận, test tay trên điện thoại thật rộng 360px.
- Unit test của engine pass, kể cả test cho các bất biến liên quan.
- Không có key nào trong code; không có tham số viết cứng.
- Thay đổi schema (nếu có) nằm trong file migration và đã chạy thử trên dự án trống.
- Đã cập nhật CONTEXT.md, trạng thái Backlog, và tài liệu nếu có điều chỉnh (đi qua CR).
- Commit ghi mã US, ví dụ: “US-05: cập nhật số dư tăng”.

## 6. Nhịp làm việc

Sprint dài 1 tuần. MVP gồm 3 sprint (S1 17 SP, S2 20 SP, S3 16 SP phần Must). Mỗi lúc chỉ có **đúng 1 US ở trạng thái “Đang làm”**.

| Khi nào | Việc | Thời lượng |
| --- | --- | --- |
| Tối thứ Hai | Lập kế hoạch sprint: chọn US theo thứ tự Must, kiểm DoR | 15 phút |
| Đầu mỗi phiên code | Mở phiên: Claude viết thẻ việc, Sponsor giao cho Dev (mục 14) | 3 phút |
| Cuối mỗi phiên code | Review và đóng phiên: Claude cập nhật Backlog, Nhật ký phiên, CONTEXT.md (mục 14) | 5 phút |
| Tối Chủ nhật | Demo cho chính mình, retro, cập nhật rủi ro, chạy danh sách rà soát nhất quán | 30 phút |
| Ngày lương | Dùng thật app với tiền thật, ghi nhận mọi chỗ vướng vào Backlog | Theo nhu cầu |

## 7. Cơ chế chống quên

AI viết code không nhớ gì giữa các phiên, còn con người thì quên giữa các tuần. Vì vậy trí nhớ của dự án phải nằm trong file, không nằm trong đầu ai hay trong lịch sử chat.

- **PROJECT\_RULES.md** ở gốc repo: bản rút gọn của quy chế này và 10 bất biến. AI viết code vào qua AGENTS.md, rồi đọc PROJECT\_RULES.md, CONTEXT.md và thẻ việc docs/tasks/US-xx.md.
- **CONTEXT.md** ở gốc repo: trạng thái hiện tại gồm US đang làm, đã xong tới đâu, việc dở, bước tiếp theo, lỗi đã biết.
- **Việc dở chỉ ghi ở Backlog hoặc CONTEXT.md**, không ghi trong chat.
- **Lịch nhắc cố định** (đặt trên điện thoại): tối thứ Hai lập kế hoạch, tối Chủ nhật rà soát, ngày lương, ngày 25 hằng tháng đối soát và xuất file sao lưu.

Đầu phiên, Dev đọc AGENTS.md: file này buộc Dev nhắc lại phạm vi, INV liên quan và file sẽ sửa trước khi code, rồi chạy lint, test, build và điền báo cáo trước khi báo xong. Cuối phiên, Claude viết lại CONTEXT.md và ghi sheet Nhật ký phiên. Sponsor chỉ gõ các câu lệnh ngắn ở mục 14.

## 8. Cơ chế chống xung đột

- **Một nguồn sự thật** (NT-01), cùng thứ tự ưu tiên ở mục 1.
- **WIP = 1**: cùng lúc chỉ có một US đang làm và một nhánh đang mở.
- **Git:** nhánh main lúc nào cũng chạy được. Mỗi US một nhánh feat/US-xx. Chỉ gộp sau khi qua G2. Không push thẳng vào main. Vercel tạo bản preview cho mỗi nhánh; production chỉ lấy từ main.
- **Tách chat:** chat thiết kế (BA/PM) không sửa code; chat code không sửa tài liệu gốc. Phát hiện chỗ cần đổi thì mở CR.
- **Dữ liệu:** schema chỉ đổi qua file migration trong repo, không sửa tay trên dashboard Supabase.
- **Đóng băng sprint:** trong sprint không nhận thêm Must; yêu cầu mới vào sprint sau. Ngoại lệ duy nhất là lỗi mức S1 (mục 11).

## 9. Quản lý rủi ro và điểm kích hoạt

Sổ rủi ro nằm ở BRD và được xem lại mỗi tối Chủ nhật. Mỗi điểm kích hoạt dưới đây đi kèm hành động bắt buộc, không cần họp lại.

| Điểm kích hoạt | Hành động bắt buộc |
| --- | --- |
| Cuối S1 làm xong dưới 12 SP | Cắt hết Should khỏi MVP; giữ hạn ngày lương, cắt phạm vi chứ không dời hạn |
| Trễ quá 3 ngày so với kế hoạch sprint | Sponsor chọn một trong hai: bỏ bớt Must ít quan trọng nhất, hoặc dời MVP sang kỳ lương sau (ghi thành D-) |
| Thay đổi chạm vào bất biến, đến chi phí hoặc đến phạm vi Must | Dừng lại, hỏi Sponsor, ghi D- |
| Lộ key Supabase | Xoay key ngay trong dashboard, cập nhật biến môi trường Vercel, ghi sự cố |
| Dự án Supabase bị tạm dừng | Resume trong dashboard; kiểm tra Vercel Cron giữ kết nối có chạy đúng 08:00 không (R-08, US-35) |
| Số liệu tu vi lệch so với tính lại từ nhật ký | Lỗi S1: dừng mọi việc để sửa (vi phạm INV-06) |
| Có bất kỳ hóa đơn hoặc yêu cầu nâng gói nào | Dừng, báo Sponsor (INV-09) |

## 10. Phát hành và quay lui

- [ ] main đã qua G2 cho mọi US trong đợt phát hành.
- [ ] Đã xuất file sao lưu JSON trước khi chạy migration.
- [ ] Migration chỉ thêm, không xóa hay đổi tên cột trong giai đoạn MVP, để luôn quay lui được bản code trước.
- [ ] Bản preview trên Vercel đã được test trên điện thoại.
- [ ] Ghi ghi chú phát hành: phiên bản, US đã gộp, lỗi đã biết.

Nếu production lỗi: quay về bản deploy trước đó trên Vercel trước, rồi mới tìm nguyên nhân.

## 11. Mức độ lỗi

| Mức | Ví dụ | Xử lý |
| --- | --- | --- |
| S1 Nghiêm trọng | Sai hoặc mất số dư, tu vi lệch nhật ký, lộ dữ liệu, vi phạm bất biến | Dừng mọi việc, sửa ngay, được phá đóng băng sprint |
| S2 Chức năng | Phạt sai công thức, nhắc thu nhập sai ngày | Sửa trong sprint hiện tại |
| S3 Giao diện | Lệch chữ, màu, hiệu ứng | Đưa vào Backlog |

## 12. Bảo mật và chi phí

- **Không nhập thẻ thanh toán vào Vercel hay Supabase** trong giai đoạn 1–2. Không có thẻ thì không thể phát sinh phí.
- Key chỉ nằm trong biến môi trường; file .env có trong .gitignore; service\_role key không bao giờ nằm trong repo.
- Đăng nhập Vercel, Supabase, GitHub đều bật xác thực hai lớp. AI (mọi phiên, mọi vai) không tạo tài khoản, không đăng nhập và không gõ mật khẩu hộ Sponsor; những bước đó Sponsor tự làm (D-16).

## 13. Ký duyệt quy chế (Cổng G0)

| Vai | Người | Quyết định | Ngày |
| --- | --- | --- | --- |
| Sponsor | Anh Lâm |  |  |
| PM | Claude (vai PM) | Đã lập, chờ duyệt | 09/12/2026 |

## 14. Quy trình phiên nhiều AI (D-18)

Mỗi US đi qua 4 bước, mỗi bước Sponsor chỉ gõ một câu lệnh ngắn. Claude lập kế hoạch và review; Antigravity viết code; Sponsor test và merge. Mỗi bước để lại kết quả ở một chỗ cố định, nên không có gì nằm lại trong chat.

| Bước | Sponsor gõ / làm | Ai xử lý | Kết quả ghi vào |
| --- | --- | --- | --- |
| 1. Mở phiên | Gõ cho Claude: `Mở phiên` | Claude chọn US theo Backlog, viết thẻ việc `docs/tasks/US-xx.md`, đưa lệnh tạo nhánh và câu giao việc | Backlog: Đang làm |
| 2. Làm | Dán vào Antigravity: `Đọc AGENTS.md rồi làm thẻ docs/tasks/US-xx.md. Xong thì điền mục Báo cáo của Dev trong thẻ.` | Dev viết code, chạy lint, test, build | Thẻ việc: Báo cáo của Dev |
| 3. Review | Gõ cho Claude: `Review US-xx` | Claude đọc diff và báo cáo, chạy lại test, đối chiếu tài liệu và INV | Thẻ việc: Kết quả review; Backlog: Chờ Sponsor (đạt) hoặc Đang làm (chưa đạt) |
| 3a. Sửa | Dán vào Antigravity: `Làm tiếp mục Yêu cầu sửa trong thẻ docs/tasks/US-xx.md` | Dev | Quay lại bước 3 |
| 4. Đóng | Test trên điện thoại 360px, commit và merge theo lệnh Claude đưa, rồi gõ `Đóng US-xx` | Claude | Backlog: Xong; sheet Nhật ký phiên; CONTEXT.md; changelog nếu tài liệu đổi |

Theo dõi tiến độ: mở Sheet Backlog, tab **Tổng quan** (tự tính % SP Must đã xong, US đang làm, US chờ review, US chờ Sponsor, tiến độ từng sprint). Lịch sử từng phiên ở tab **Nhật ký phiên**. Hỏi nhanh: gõ cho Claude `Tình hình dự án?`.

Trạng thái của một US: Chưa làm → Đang làm → Chờ review → Chờ Sponsor → Xong.

Công cụ theo vai (kiểm tra ngày 13/12/2026; hạn mức gói miễn phí có thể đổi bất cứ lúc nào):

| Vai | Công cụ | Chi phí, hạn mức | Khi hết hạn mức |
| --- | --- | --- | --- |
| PM, BA, Reviewer | Claude, Project “Văn phòng AI” | Theo gói Claude của Sponsor; tiết kiệm bằng cách chỉ viết thẻ việc và review, không viết phần lớn code | Gộp review, mỗi US review một lần |
| Dev chính | Google Antigravity, gói Individuals | 0đ; hạn mức agent làm mới mỗi tuần, Google không công bố con số | GitHub Copilot Free trong VS Code (2.000 gợi ý code mỗi tháng, chat có giới hạn) |
| Trợ lý phụ | ChatGPT, Gemini bản miễn phí | 0đ; giới hạn theo ngày | Đổi qua lại giữa hai công cụ |
| Theo dõi | Sheet Backlog trên claude.ai | 0đ | — |

Gemini CLI không còn cho đăng nhập miễn phí bằng tài khoản Google từ 18/06/2026, nên không dùng trong quy trình này.

Quy tắc khi dùng nhiều AI:

- WIP = 1: mỗi lúc chỉ một Dev sửa code, trên đúng một nhánh `feat/US-xx`.
- Mọi AI nhận cùng một bộ tài liệu: AGENTS.md (riêng Dev), PROJECT\_RULES.md, CONTEXT.md, thẻ việc.
- Gói miễn phí có thể dùng dữ liệu để huấn luyện: không bao giờ dán khóa, `.env`, mật khẩu hay số tiền thật của Sponsor.
- Câu chữ hay dữ liệu do Trợ lý phụ viết chỉ là bản nháp: đưa vào thẻ việc để Dev dùng, rồi qua review như mọi code khác.
- Chỉ Claude sửa tài liệu, Backlog, CONTEXT.md; chỉ Sponsor commit, push, merge. Mỗi thứ chỉ có một người ghi, nên không có hai bản lệch nhau.
