# CONTEXT — Tích Tiểu Thành Tiên

## 0. Rà soát khung AI Studio theo bộ tài liệu (13/12/2026)
Khung do Google AI Studio sinh ra đã được đối chiếu với BRD, GDD, SRS, Backlog và PROJECT_RULES v0.7.
Phần khớp, giữ nguyên: `balance.ts` (đúng từng tham số GDD), 5 tab, chế độ demo khi thiếu env, Repository, format tiền và ngày giờ VN, PWA, `.gitignore`.

Đã sửa:
- `package.json`: đổi tên `react-example` → `tich-tieu-thanh-tien` (tên theo D-19). Gỡ các gói của môi trường AI Studio mà tài liệu không yêu cầu: `@google/genai`, `express`, `dotenv`, `motion`, `tsx`, `@types/express`, `autoprefixer`, `esbuild` (`esbuild` còn làm npm install lỗi vì xung đột với Vite 8). Thêm `vitest` và lệnh `npm test`.
- Đổi `bun.lock` → `package-lock.json` (dùng npm cho thống nhất với PROJECT_RULES và Vercel).
- Thêm `vitest.config.ts` và `src/lib/format.test.ts`. Tiêu chí US-01: 1234567 → "1.234.567đ"; thêm test ngày theo giờ VN.
- `.env.example`: chỉ còn 2 biến Supabase (bỏ `GEMINI_API_KEY`, `APP_URL`). `metadata.json`: bỏ quyền gọi Gemini phía server.
- `PROJECT_RULES.md` v0.7 đặt ở gốc repo. Xóa 2 bản trong `public/assets/aistudio` (một bản là v0.5 cũ; thư mục `public` sẽ bị deploy công khai).
- `WithdrawScreen`:
  - Mức phạt dự kiến tính đúng BR-06: min(1, rút/số dư) × penaltyRate × (tu vi − ngưỡng đại cảnh giới). Trước đó dùng hệ số 0.15 tự đặt.
  - Thêm trường hợp điều chỉnh nhỏ ≤ `minorAdjust`.
  - Rút viên mãn chỉ khi quỹ mục tiêu đạt 100% (BR-07).
  - Danh sách lý do theo GDD/UC-04.
  - Số giây Tịnh tâm lấy từ `balance.withdraw.meditationSeconds` (bỏ chữ "30 giây" viết cứng, cả trong `DemoDrawer`).
- `mockData`: tiểu cảnh giới giả đổi Hậu kỳ → Trung kỳ cho khớp BR-02 (12.340/20.000 = 62%).

Kết quả kiểm tra (13/12/2026, chạy trên bản sao): `npm run lint` pass · `npm test` 4/4 pass · `npm run build` pass (JS 95,5 kB gzip).

- Đã chép nguyên văn `PROJECT_RULES.md` từ tài liệu gốc (bản trước ở gốc repo có vài câu tự thêm, lệch tài liệu).

Đã chốt với Sponsor:
- D-17 (13/12/2026): GIỮ màn "Lời dẫn nhập môn" (`OnboardingIntroScreen`, 7 nhịp). Đã ghi vào BRD (D-17), SRS (FR-32), Backlog (US-36, Should, 1 SP, S2), changelog 0.8. Phần lưu dữ liệu thật của màn này làm cùng US-03/US-04.
- S3: Các giá trị dự phòng `?? 10`, `15_000_000`, `3_500_000`, `spiritRoots[3]` trong màn demo (Setup, Onboarding, Trắc linh căn) chỉ là dữ liệu giả, không phải tham số cân bằng. Sẽ bỏ khi làm form thật ở US-03/US-04.

## 0b. US-29 — schema Supabase + RLS (13/12/2026, nhánh feat/US-29)
Hiện trạng kết nối Supabase trước US-29: 0%. App chỉ tạo client khi có env; mọi dữ liệu vẫn qua `MockRepository`.

Đã làm:
- `supabase/migrations/20261213000000_init_schema.sql`: 15 bảng theo mô hình dữ liệu SRS, tên snake_case.
  - Mọi bảng có `user_id` (mặc định `auth.uid()`) và bật RLS `user_id = auth.uid()`; anon không có quyền gì (INV-08).
  - `balance_records`, `cultivation_events`, `merit_ledger` chỉ đọc + thêm, không sửa/xóa (INV-06). Trigger chặn số dư CH âm (INV-10).
  - Ràng buộc: 1 nguồn thu chính, 1 quỹ đang hoạt động, 1 khung đang trang bị, mỗi nguồn mỗi tháng 1 khoản thu.
  - Thêm 4 cột so với SRS cũ (đã cập nhật SRS): `last_seen_at` (BR-14), `undo_of`, `goals.created_at`, `inventory.item_type`.
- `supabase/tests/rls_check.sql`: kịch bản 2 tài khoản A/B theo tiêu chí US-29, dùng được trên Supabase thật (SQL Editor).
- `supabase/tests/rls.test.ts`: chạy migration + kịch bản trên PGlite (Postgres trong bộ nhớ) mỗi lần `npm test`, có test đối chứng (tắt RLS 1 bảng thì phải báo lỗi).
- `supabase/README.md`: các bước Sponsor tự làm trên Supabase.
- Sửa nhãn "Chế độ demo": nay dựa vào `repository.kind` thay vì có env hay không. Trước đó điền `.env.local` là nhãn biến mất dù app vẫn dùng dữ liệu giả (nguy cơ S1: tưởng số dư đã lưu thật).

US-29 XONG (13/12/2026): dự án Supabase `tich-tieu-thanh-tien` đã tạo (Seoul), migration chạy thành công, `rls_check.sql` ra "US-29: RLS đạt" (15 bảng, 54 policy, anon 0 quyền). `.env.local` đã có URL + publishable key. Nhánh `feat/US-29` đã gộp vào main. Chi tiết: `supabase/README.md`.
Lưu ý: có `.env.local` thì app tạo được client Supabase nhưng VẪN dùng dữ liệu giả và hiện nhãn "Chế độ demo" cho tới US-24.

Kết quả kiểm tra (13/12/2026, trên bản sao): lint pass · `npm test` 7/7 pass · build pass.

## 0c. Quy trình làm việc nhiều AI (D-18, 13/12/2026)
- Từ nay mỗi US đi 4 bước: Mở phiên (Claude viết thẻ việc) → Làm (Antigravity) → Review (Claude) → Đóng (Sponsor test, merge; Claude cập nhật). Chi tiết: PROJECT_RULES.md mục 6.
- AI viết code bắt đầu từ `AGENTS.md`. Thẻ việc nằm trong `docs/tasks/` (mẫu: `_MAU_THE_VIEC.md`; thẻ kế tiếp đã viết sẵn: `US-24.md`, giao khi US-29 đạt trên Supabase thật).
- Theo dõi tiến độ: Sheet Backlog, tab "Tổng quan" và "Nhật ký phiên".

## 0d. Tên sản phẩm (D-19, 13/12/2026)
- Tên: **Tích Tiểu Thành Tiên**; tên ngắn trên màn hình điện thoại: "Thành Tiên"; tên kỹ thuật: `tich-tieu-thanh-tien` (không dùng `tieu-tien`).
- Slogan "Không có tiền tu cái gì tiên." đặt ở nhịp đầu của Lời dẫn nhập môn (`OnboardingIntroScreen`).
- "Linh thạch" vẫn là đơn vị tiền tiết kiệm trong game. Repo GitHub `SaveLL` và thư mục `D:\TICH-LINH-THACH` giữ nguyên tên.

## 0e. Tài liệu trong repo (13/12/2026)
- Bộ tài liệu thiết kế đã xuất vào `docs/`: BRD.md, GDD.md, SRS.md, BACKLOG.md, QUY_CHE_PM.md, NGUYEN_TAC_VA_THAY_DOI.md, kèm `docs/README.md` (mục lục). Phiên bản 0.10.
- Bản gốc vẫn ở claude.ai (bộ tài liệu + Sheet Backlog). File trong `docs/` là bản xuất, không sửa tay; Claude xuất lại ở bước Đóng phiên mỗi khi tài liệu gốc đổi.
- Sơ đồ vòng lặp lõi trong GDD là hình vẽ, chỉ xem được ở bản gốc.

## 0f. Công ty Tích Tiểu Thành Tiên — nhân viên Claude Code (D-20, 13/12/2026)
- Văn phòng ảo: `C:\Users\bc\Documents\van-phong-ao-3d\cong-ty-tich-tieu-thanh-tien`, cổng 7790 (SIU 7788, Linh Kỵ 7789). Mở: `MO-CONG-TY-TICH-TIEU-THANH-TIEN.bat`; tắt: `TAT-VAN-PHONG-TICH-TIEU-THANH-TIEN.bat`.
- 3 vai Claude Code: Quản lý dự án, Dev Claude, Kiểm thử QA. Sổ đội: `so-doi/` (đã loại khỏi git bằng `.git/info/exclude`). Hướng dẫn: `CLAUDE.md`, `so-doi/KICH-BAN-MO-PHIEN.md`.
- Claude làm US khó, Antigravity làm US dễ; WIP = 2. Dev Claude làm trong worktree `D:\TICH-LINH-THACH-CLAUDE`.
- Đang làm song song: US-24 (Antigravity, `feat/US-24`) và US-02 engine (Dev Claude, `feat/US-02`, thẻ `docs/tasks/US-02.md`). Kế tiếp: US-35 (Claude), US-04 (Antigravity).

## 0g. Ngoại hình chibi và ảnh (D-21, 13/12/2026)
- Phong cách: chibi dễ thương tu tiên. Ảnh đã đưa vào `public/assets/ngoai-hinh/` (61 ảnh WebP, ~2,4 MB, danh mục `manifest.json`, bảng `docs/art/ASSETS.md`): 4 nền theo cảnh giới, 2 bộ ngoại trang × nam/nữ, 4 vật phẩm (Gemini); 39 Linh Thú + 4 trứng + 6 khung Ngũ hành (lấy từ SIU Chinese).
- Bản vẽ giao diện: `docs/UI_DONG_PHU.md`. Thẻ việc giao diện đầu tiên: `docs/tasks/US-37.md` (Antigravity, sau US-24).
- Dữ liệu thật: US-42 (kho dữ liệu Supabase, Dev Claude) — đặc tả `so-doi/spec/US-42-kho-du-lieu-supabase.md`, thẻ do Quản lý dự án viết.
- Tài liệu xuất trong `docs/` (BRD, GDD…) vẫn là bản 0.10; các thay đổi 0.11–0.12 (D-20, D-21) đã có ở `PROJECT_RULES.md` mục 6a, 6b và bộ tài liệu gốc trên claude.ai; sẽ xuất lại ở lần Đóng kế tiếp.

## 0h. D-22 + US-42 — linh căn SIU, Hồ sơ kiểu SIU, lưu thật Supabase (13/12/2026, nhánh feat/US-42)
- Sponsor yêu cầu (23:00): dữ liệu lưu thật trên Supabase cả bản thử lẫn bản chính; linh căn lấy hệ tư chất SIU; màn Hồ sơ làm y màn thông tin cá nhân của SIU.
- US-02 (engine của Dev Claude, QA đạt 41/41) đã commit vào feat/US-02 (13c13ff) và gộp vào feat/US-42.
- Code mới: `src/config/linhCan.ts` (+test), `src/data/supabaseLogic.ts` (+test), `src/data/supabaseRepository.ts`, `src/data/index.ts` (chọn kho: đăng nhập → Supabase, chưa → demo), `src/screens/KhaiLinhScreen.tsx`, `src/screens/HoSoScreen.tsx` (mới, kiểu SIU), `src/screens/hoSo/TaiKhoanPanel.tsx` (Hồ sơ cũ chuyển thành tab Tài khoản).
- Kiểm: lint đạt, 65/65 test, build đạt; ảnh màn Hồ sơ 390px đã xem.
- Còn treo: (1) bật đồng bộ biến Supabase cho Vercel Preview + Development (Supabase → Integrations → Vercel → Edit), auto mode chặn Claude bấm; (2) đổi Site URL xác nhận email sang tich-tieu-thanh-tien.vercel.app; (3) Nhập JSON / Xóa dữ liệu trên tài khoản thật để US-21/22; (4) ghi nhiều bảng không trong một giao dịch (rủi ro đã biết, spec US-42 mục 5).

## 0i. D-23 — ngồi thiền, nền đổi được, Tàng Bảo Các kiểu SIU (13/12/2026)
- Site URL xác nhận email đã đổi sang https://tich-tieu-thanh-tien.vercel.app (+ redirect /** và localhost:3000/**).
- Code: `src/config/baoCac.ts`, `src/data/shopLogic.ts` (+6 test), Tàng Bảo Các và Hồ sơ mới, Động phủ dùng ảnh ngồi thiền + nền/ngoại trang/Linh Thú đang dùng. 71/71 test, build đạt.
- Treo: Sponsor chạy migration `20261213200000_inventory_cosmetics.sql` (đã dán sẵn trong SQL Editor, auto mode chặn Claude bấm Run). Chưa chạy thì mua bảo hộp/trứng/nền/ngoại trang trên tài khoản thật sẽ báo lỗi; khung và vật lưu niệm vẫn mua được.
- Đã đăng nhập thì không còn dữ liệu cố định: ẩn "Màn hình demo" (thay bằng nút Nhận lương ghi income_events thật), bỏ xem thử ngoại hình, giới tính chọn lúc Khai Linh (cột characters.gender trong cùng migration; chưa chạy migration thì vẫn tạo được nhân vật, mặc định Nam).

## 0j. D-24 — đan dược, đột phá có tỉ lệ, đan tư chất, chỉ số SIU, luồng chơi đầy đủ (14/12/2026)
- Logic thuần mới: `src/data/tuLuyen.ts` (+8 test), `src/config/chiSo.ts`; nhiệm vụ đủ luồng trong `supabaseLogic.planToggleMission`. 79/79 test, build đạt.
- INV-03 và INV-10 đã sửa theo quyết định Sponsor (đột phá có tỉ lệ; CH mua đan). Rủi ro: thất bại đột phá có thể làm người dùng nản — tỉ lệ nằm ở `balance.breakthrough`, chỉnh được.
- Hồ sơ: giữa 10 ô trang bị là nhân vật đứng toàn thân; ảnh đại diện dời lên góc trên phải (như Navbar SIU), bấm mở menu tài khoản (tu vi, linh thạch, chuỗi, tuổi đạo, lối tắt Hồ sơ/Nhiệm vụ/Đột phá/Bảo các/Túi đồ/Nhận lương, Cài đặt → Tài khoản, Đăng xuất).
- Đổi tên & ảnh đại diện (như SIU): Hồ sơ → bút chì, hoặc menu ảnh đại diện. Chọn mặt nhân vật, Linh Thú đã có, ảnh tải lên (thu nhỏ JPEG 160px) hoặc liên kết; đổi được giới tính. Cột characters.avatar_url — migration `20261214120000_avatar.sql`.
- Treo: Sponsor chạy 2 migration (`20261213200000_inventory_cosmetics.sql`, `20261214000000_dan_duoc.sql`) — chưa chạy thì không mua được đan/trang bị/trứng và không có Linh Thú khởi đầu.

## 0zzt. D-77 — Vẽ lại Huyền/Địa/Thiên/Thần theo ngôn ngữ riêng + khung/hiệu ứng mới (02/01/2027)
- Công cụ vẽ: /home/claude/d75/tiers.py (prompt theo bậc), cut.py. Còn: Thiên Thượng/Cực, Thần ×4, vũ khí kiểu mới 4 bậc. Chi tiết PROJECT_RULES 6ba.

## 0zzs. D-76 — 5 loại vũ khí + thẻ chi tiết trang bị (29/12/2026)
- WEAPON_TYPES, WEAPON_ART_READY (02/01: hoang, huyen, dia đủ 4 phẩm); components/GearDetail.tsx. Còn: ảnh vũ khí Huyền Thượng/Cực + Địa (vẽ khi Gemini u/3 hồi 22:59), Thiên/Thần vẽ chung đợt làm lại Chủ nhật 03/01 (lịch đã hẹn). Chi tiết PROJECT_RULES 6az.

## 0zzr. D-75 — Viền theo bậc trang bị + tên bộ + vẽ lại ảnh (29/12/2026)
- Đợt 1 (55ae9cf): viền/hiệu ứng .gf-*. Đợt 2: tên SIU 20 cấp + danh từ ô SIU, 200 ảnh trang bị + 11 ảnh đan vẽ lại (Gemini tài khoản u/3), nền ô đan .dan-nen, GEAR_SET_NAMES_ON=true. Chi tiết PROJECT_RULES.md mục 6ay.

## 0zzq. D-74 — Túi đồ bỏ mục Tất Cả (29/12/2026)
- TuiDoPanel: SECTIONS bỏ 'all', mặc định 'gear'; Ngoại Hình mặc định 'outfit'; thông báo mục trống. Chi tiết PROJECT_RULES.md mục 6ax.

## 0zzp. D-72/73 — Biểu tượng thao tác với đồ; đan dược và ảnh Tàng Bảo Các kiểu màu nước (29/12/2026)
- VeIcon thêm bo-do, phan-ra, khoa, mo-khoa, lang-quen, canh-bao, chon-nhieu, sap-xep, ban-nhanh; dan-duoc/*.webp và bao-cac/tang-bao-cac.webp vẽ lại. Chi tiết PROJECT_RULES.md mục 6av, 6aw.

## 0zzo. D-71 — Bán nhanh khi mở bảo hộp; VeIcon; xóa theo đợt 150 món; ảnh gốc ở anh-goc/2026-12-29 (29/12/2026)
- Store `autoSellTiers` / `lastAutoSold`; TangBaoCacScreen chọn phẩm bán nhanh; `components/VeIcon.tsx` + `ngoai-hinh/icon/`; supabaseRepository `deleteInventory`. Chi tiết PROJECT_RULES.md mục 6av.

## 0zzn. D-70 — Túi đồ phẩm cao lên trên; +5/+10 cộng dồn; đọc quá 1.000 dòng (29/12/2026)
- D-70c: `allRows` đọc phân trang 1.000 dòng cho inventory, merit_ledger, medals, balance_records, income_events và bản sao lưu (trước bị cắt ở 1.000 dòng).
- TuiDoPanel: `giaOf`, `pbRank` để sắp xếp; TangBaoCacScreen: nút +5/+10 cộng dồn. Chi tiết PROJECT_RULES.md mục 6au.

## 0zzm. D-69 — Huân chương, biểu tượng thành tựu vẽ lại (29/12/2026)
- Ảnh `huan-chuong/hc-<bậc>.webp`, `thanh-tuu/<id>.webp`; MedalCollection lưới 3 cột có ảnh; ThanhTuuScreen dùng ảnh thay icon lucide; CSS `.tt-icon-*`, `.hc-*`. Chi tiết PROJECT_RULES.md mục 6at.

## 0zzl. D-67b/D-68 — Sửa biển danh hiệu bị cắt; hiệu ứng tư chất Thiên mới; soát giao diện (29/12/2026)
- Tách nền lại dh-*.webp, danh hiệu menu một hàng riêng; khi-trang-thien.webp mới; DongPhuHero: bóng pháp tướng mặc định mờ + mask, `gon` chỉ khi có Nguyên Thần; TopBar, Công pháp, CpThongKe, ThanhTuu, BangXepHang, TangBaoCac sửa cắt chữ / chữ nhỏ. Chi tiết PROJECT_RULES.md mục 6ar, 6as.

## 0zzk. D-67 — Danh hiệu thành tấm biển vẽ theo bậc, thêm bậc Thần (29/12/2026)
- `DanhHieuBadge` + CSS `.dh-*` dùng border-image từ `danh-hieu/dh-<bậc>.webp`; `rarityByMerit` thêm `than`; 2 danh hiệu Thần mới (dh-chuoi-1000, dh-cp-than-vien-man). Việc tiếp: vẽ lại huân chương, icon thành tựu. Chi tiết PROJECT_RULES.md mục 6ar.

## 0zzj. D-66 — Tên công pháp lên trên, không cắt (29/12/2026)
- HabitCard, hàng Sắp xếp: tên công pháp trên, tên thói quen dưới nhỏ; bỏ truncate / line-clamp ở tên công pháp (Tàng Kinh, CpRevealModal). Chi tiết PROJECT_RULES.md mục 6ap.

## 0zzi. D-65 — Vẽ lại 3 bảo hộp trang bị đồng bộ (29/12/2026)
- Ảnh mới `bao-cac/bao-hop-<so|trung|cao>-cap.webp`; ITEM_META hộp trung cấp đổi sang ảnh mới. Chi tiết PROJECT_RULES.md mục 6aq.

## 0zzh. D-64 — Lửa ở ảnh đại diện không hiện số (29/12/2026)
- Bỏ số trong chân lửa ở TopBar; màu vẫn theo `luaBac(n)` như menu và Thống kê. Chi tiết PROJECT_RULES.md mục 6an.

## 0zzg. D-62/63 — Màn khai mở Thiên/Thần phẩm; thẻ thói quen gọn, tự sắp xếp (29/12/2026)
- D-62: component `ThanKhaiMo` (bac `thien`/`than`, hook `useKhaiMo`) gắn ở Tàng Bảo Các (trang bị, trứng), Bảo Hạp Pháp Bảo, công pháp (CpRevealModal, NgoDaoModal), vòng quay Nguyên Thần. Ảnh Gemini ở public/assets/ngoai-hinh/than-pham/.
- D-63: HabitCard gọn (nút ✓ tròn khi đã luyện, chạm thẻ mở chi tiết); nút Sắp xếp + hành động `sap-xep` (trường `thuTu`). Chi tiết PROJECT_RULES.md mục 6ap.

## 0zzf. D-61b/c — Lửa đạo tâm ở góc dưới phải ảnh đại diện (29/12/2026)
- Bỏ khung nền; lửa 28px ở góc dưới phải (ngoài khung tròn), số ngày nằm trong chân lửa. Chi tiết PROJECT_RULES.md mục 6an.

## 0zze. D-61 — Mở tiếp ngay sau khi mở hộp (29/12/2026)
- Kết quả mở Bảo Hạp, Tàng Kinh Các, bảo hộp trang bị, trứng: nút Đóng + Mở tiếp N (cùng số lượng). Chi tiết PROJECT_RULES.md mục 6ao.

## 0zzd. D-60b — Lửa đạo tâm 5 màu theo số ngày, bỏ số bậc ở ảnh đại diện (29/12/2026)
- Trắng 1–10, lam 11–50, vàng 51–100, đỏ 101–200, xanh lục từ 201; bậc cao thêm ngọn phụ, hào quang, vòng sáng, sao. Bỏ huy hiệu số nền vàng ở ảnh đại diện. Chi tiết PROJECT_RULES.md mục 6an.

## 0zzc. D-60 — Thống kê Công pháp, lửa chuỗi tu hành, 17 danh hiệu mới (29/12/2026)
- Tab Thống kê làm lại (bảng chuỗi mọi thói quen, hành trình 66 ngày, lịch đạo tâm, nhịp tuần); lửa xanh động + số ngày chuỗi tu hành ở ảnh đại diện; 17 danh hiệu theo cảnh giới / chuỗi / công pháp. 180/180 test. Còn hỏi Sponsor: danh hiệu cho cả tiểu cảnh giới không. Chi tiết PROJECT_RULES.md mục 6an.

## 0zzb. D-59 — Hiệu ứng Linh Thú mới, cắt lại ảnh, màn Linh Thú (28/12/2026)
- Hào quang Phàm/Linh/Huyền vẽ lại bằng Gemini; ô Hồ sơ có hào quang sẵn; cắt lại 15 ảnh Linh/Huyền bị mất góc; menu ảnh đại diện có "Linh Thú" mở màn đồng hành + Nuôi Dưỡng (sắp mở) + Bộ sưu tập. YT-14 nuôi Linh Thú chờ làm. Chi tiết PROJECT_RULES.md mục 6am.

## 0zza. D-58 — Tốc độ tu luyện 0 có lý do, ảnh Linh Thú hết nền trắng (28/12/2026)
- Hồ sơ: tốc độ 0 thay bằng lý do + nút Động phủ. 16 ảnh Linh Thú Linh/Huyền nền tối theo bậc; Thanh Thiên Tổ Long làm lại. 175/175 test. Chi tiết PROJECT_RULES.md mục 6al.

## 0zz. D-57d — Cơ duyên tiên y 0,05%, dọn ảnh cũ, đồng bộ tài liệu (28/12/2026)
- `tienYRate` 0,01% → 0,05%. Xóa ảnh khí cũ không dùng và file khóa git cũ. GDD thêm mục Ngoại hình, SRS thêm Bổ sung D-50 → D-57d, Backlog có Nhật ký phiên D-51 → D-57d. 175/175 test.
- Việc Sponsor tự làm: bật 2FA Vercel trước 20/1/2027.

## 0zy. D-57c — Đổi dáng 3 bộ nữ (28/12/2026)
- Vẽ lại Băng Ngọc nữ, Huyết Sát nữ (bỏ quạt), Lôi Đình nữ (cầm kích sấm, thêm dáng thiền mới). Lôi Đình nữ dùng thương ý như bản nam. Hết việc treo của D-57. 175/175 test. Chi tiết PROJECT_RULES.md mục 6ak.

## 0zx. D-57b — Tiên y mỗi bộ một nguồn, cơ duyên 0,01% (28/12/2026)
- Lôi Đình, Huyết Sát chỉ quay ra (0,01%/hộp); Thanh Long, Long Hoàng chỉ thưởng thành tựu; 4 bộ này không bán. 5 bộ còn lại bán ×100. 175/175 test. Chi tiết PROJECT_RULES.md mục 6ak.

## 0zw. D-57 — Tiên y ×100, cơ duyên Bảo Hạp, thưởng thành tựu, dáng mới (28/12/2026)
- Bộ có hiệu ứng giá ×100; Bảo Hạp Pháp Bảo 0,2%/hộp cho thêm 1 bộ chưa có; Thanh Long (Nhất Niên Tu Hành) và Long Hoàng (Tích Tiểu Nhất Niên) là thưởng thành tựu. Vẽ lại dáng Xích Diễm nam/nữ, Băng Ngọc nam. Còn treo: Băng Ngọc nữ, Huyết Sát nữ, Lôi Đình nữ (Gemini hết lượt, mở lại 4:16). 174/174 test. Chi tiết PROJECT_RULES.md mục 6ak.

## 0zv. D-56e — Hào quang theo binh khí (28/12/2026)
- Kiếm trận (kiếm), thương ý tỏa tia (thương), vòng lửa phượng hoàng (lửa), vòng băng tinh (băng) sau lưng, thay vật bay rời rạc; lớp hiệu ứng nằm dưới Nguyên Thần và tư chất. Chi tiết PROJECT_RULES.md mục 6aj (chỉnh D-56e).

## 0zu. D-56d — Kiếm bay loạn, thương khí hiện ẩn, hỏa diễm, băng tinh (28/12/2026)
- Kiếm ý rải quanh người bay loạn nhẹ (không quay vòng), thương ý hiện to nhỏ rồi tan, Xích Diễm có lửa dưới chân, Băng Ngọc có băng tinh lơ lửng. Chi tiết PROJECT_RULES.md mục 6aj (chỉnh D-56d).

## 0zt. D-56c — Kiếm ý, thương ý, Phật quang theo binh khí (28/12/2026)
- Kiếm khí bay vòng quanh (Kiếm Tiên, Thanh Long, Lôi Đình nữ), thương khí phóng lên (Lôi Đình nam), lông hạc bay (Bạch Hạc), Phật quang (Phật Tử). Chi tiết PROJECT_RULES.md mục 6aj (chỉnh D-56c).

## 0zs. D-56b — Hiệu ứng ngoại trang nhẹ, theo phẩm cấp (28/12/2026)
- Bộ Phàm không hiệu ứng; Linh 1 lớp mờ; Huyền 2 lớp, riêng Phật Tử là Phật quang; Địa dải khí; Thiên khí xoắn. Lớp khí nằm dưới hiệu ứng tư chất, không che Nguyên Thần. Chi tiết PROJECT_RULES.md mục 6aj (chỉnh D-56b).

## 0zr. D-56 — 3 bộ ngoại trang ngầu, khí bay lượn (27/12/2026)
- Thanh Long Kiếm Đế, Lôi Đình Chiến Thần, Huyết Sát Ma Tôn (nam + nữ, mỗi bộ dáng đứng riêng); khí bay lượn quanh nhân vật cho 10 bộ cao cấp ở Động phủ, Hồ sơ, Tàng Bảo Các. 170/170 test. Chi tiết PROJECT_RULES.md mục 6aj.

## 0zq. D-55 — Thêm nền Động phủ, ngoại trang; menu dưới icon vẽ (27/12/2026)
- 4 nền mới (Đào Hoa Cốc, Băng Tuyết Cung, Liệt Hỏa Phượng Sơn, Tinh Hà Đài) và 2 bộ ngoại trang nam + nữ (Băng Ngọc Hàn Y, Xích Diễm Phượng Y) vẽ bằng Gemini; menu dưới dùng ảnh vẽ tab thay icon nét. 170/170 test. Chi tiết PROJECT_RULES.md mục 6ai.

## 0zp. D-54 — Soát Hồ sơ, shop 3 cột (27/12/2026)
- Bỏ chữ thừa / nút vô tác dụng ở Hồ sơ (Hấp thu trùng, "Chiến đấu làm sau", nút khôi phục / xóa dữ liệu không chạy với tài khoản thật…), Chỉ Số thu gọn phần nguồn; Tàng Bảo Các 3 món một hàng. Chi tiết PROJECT_RULES.md mục 6ah.

## 0zo. D-53 — Gộp mục Ngoại Hình (27/12/2026)
- Khung ảnh, nền, ngoại trang gộp vào thẻ "Ngoại Hình" có thẻ con, ở Tàng Bảo Các và Túi đồ. Chi tiết PROJECT_RULES.md mục 6ag.

## 0zn. D-52 — Bỏ hẳn vật phẩm lưu niệm (27/12/2026)
- Bỏ 3 món lưu niệm khỏi shop, bỏ mục Vật Lưu Niệm ở Tàng Bảo Các và Túi đồ; món cũ ẩn. Chi tiết PROJECT_RULES.md mục 6af.

## 0zm. D-51 — Công pháp: Lãng quên (27/12/2026)
- Sponsor: bên Công pháp cũng có bỏ nhanh, gọi là "lãng quên". Tàng Kinh có nút Lãng quên / nhấn giữ, chọn theo cấp, một hộp xác nhận; chỉ cuốn chưa luyện. Dấu `cp-nhap-mon` chống nhận lại nhập môn. 170/170 test. Chi tiết PROJECT_RULES.md mục 6ae.

## 0zl. D-50 — Túi đồ: Pháp bảo ô icon, bỏ đi có xác nhận (27/12/2026)
- Sponsor: Pháp bảo trong túi phải là icon như các món khác (bấm mới ra thông tin); món gì trong túi cũng bỏ được nhưng qua một bước xác nhận.
- Code: `planDiscard`, `discardItemsMock`, store `discardItems`, `TuiDoPanel.tsx`. 169/169 test. Chi tiết PROJECT_RULES.md mục 6ad.

## 0zk. D-49 — Bộ 50 công pháp hệ thống (27/12/2026)
- Sponsor: cuốn hệ thống phải có sẵn thói quen; chỉ tàn thư tự đặt tên và thói quen; làm sẵn khoảng 50 cuốn; cấp cao thói quen khó hơn (hít đất Hoàng 10–50, Huyền 100–200…). Chốt: 10 dòng × 5 cấp, phẩm cao mức cao, ngộ đạo lên cuốn cấp trên cùng dòng (không tự đặt tên), reset Công pháp tài khoản Sponsor.
- Code: `config/congPhap.ts` (CP_DONG, CP_SACH, thoiQuenSach, sachCapTren), `data/congPhap.ts` (ma, pickSach, lĩnh ngộ khóa thói quen, ngộ đạo cùng dòng luyện lại, chuyển tu cùng dòng), `components/CongPhap.tsx` (thẻ thói quen khóa, "Luyện: … mỗi ngày"), `CongPhapScreen.tsx`. 167/167 test.
- Bổ sung: shop Công pháp mua nhiều một lượt (Mua 5 tàn thư, Mở 10 hộp); hào quang Pháp bảo 5 bậc vẽ bằng Gemini (`phap-bao/fx`). 168/168 test.
- Màn Công pháp chia 3 mục Hôm nay / Tàng Kinh / Thống kê. Đã reset Công pháp tài khoản Sponsor (bảng sao lưu sao_luu.cong_phap_truoc_reset_20261227).
- Chi tiết: PROJECT_RULES.md mục 6ac.

## 0zj. D-48 — Công pháp nguyên tố, ảnh theo cấp, tên màu, mô tả; Nhiệm vụ gọn; sửa Nguyên Thần Hồ sơ (27/12/2026)
- Sponsor 19:01–19:09: không chặn thói quen thứ 3 (để 5); giữ Nhiệm vụ nhưng ít đi, không trùng Công pháp; cuốn càng cao càng nhiều thói quen khó; Nguyên Thần ở Hồ sơ ra hình chữ nhật nổi; rà lại UI bằng skill; mỗi nguyên tố một màu, mỗi cấp một kiểu ảnh đẹp hơn, linh căn hợp nguyên tố luyện nhanh hơn, tên màu đẹp hơn khi cấp cao, có mô tả.
- Code: `config/congPhap.ts` (nguyên tố, tên, mô tả, ảnh, 20 mẫu theo độ khó), `data/congPhap.ts` (he, hopLinhCan, thưởng ×1,15), `components/CongPhap.tsx` (ảnh, CpName, HeChip), MISSION_KEYS còn 3, tab 'cong-phap' mới, BottomNav 5 cột, CSS `.cp-ten-*`, `.ho-so-nt`. 41 ảnh công pháp + icon tab (Gemini). 165/165 test.
- Rà màn phụ: về đầu trang khi đổi tab, menu tài khoản đóng khi bấm ngoài/Esc/đổi tab, sửa dòng Cảnh giới, Chỉ số bỏ phông máy.
- Chi tiết: PROJECT_RULES.md mục 6ab.

## 0zi. D-47 — Công pháp: tu luyện thói quen, tiết kiệm là một phần (27/12/2026)
- Sponsor chốt YT-13 (18:02–18:34): kết hợp tiết kiệm với tạo thói quen + thống kê; nhập môn 3 cuốn quay ngẫu nhiên (tối đa Huyền, rất khó); tàn thư 100 CH luôn Hoàng, tự đặt tên; hộp Tàng Kinh Các bằng CH; Viên Mãn có cơ hội ngộ đạo ra cuốn cao hơn + tự đặt tên (tư chất cao tăng tỉ lệ); chuyển tu giữ chuỗi; thưởng CH + tu vi có trần; 5 nhiệm vụ cũ thành thư viện mẫu; tối đa 5 Công pháp; bỏ thói quen xấu để sau. "Bắt đầu triển khai làm đi, thực hiện toàn bộ."
- Code: `config/congPhap.ts`, `data/congPhap.ts` (+test 13), `components/CongPhap.tsx`, `screens/CongPhapScreen.tsx` (thay NhiemVuScreen ở tab 'nhiem-vu'), repository `congPhapMock(CpAction)`, store `congPhap`, Tàng Bảo Các danh mục "Công Pháp", thẻ Động phủ "Công pháp hôm nay". Không migration. 165/165 test.
- Chi tiết: PROJECT_RULES.md mục 6aa. Lộ trình: tab "Lộ trình Thói quen" của bộ tài liệu BA.

## 0zh. D-46 — hiệu ứng theo bậc, sửa ảnh Linh Thú, rà UI/UX bằng skill (27/12/2026)
- Sponsor yêu cầu 27/12 17:44: hiệu ứng khác biệt đẹp mắt giữa các bậc Nguyên Thần và Pháp bảo; làm lại ảnh Linh Thú mất hình do xóa nền; rà UI/UX bằng các skill mới.
- Code: `components/BacFx.tsx` (BacSau, BacTruoc, BacBung, bacFrame, toRung), `components/ThaiCuc.tsx`, CSS `.bac-*`, `.pb-vong`, `.dp-nt-r*`, `.dp-q-r*`; sửa NguyenThanCard, PhapBao, HoSoScreen, DongPhuHero, CharacterCard, TangBaoCacScreen, TuiDoPanel, TichTieuCard, NhiemVu, KhaiLinh, AdminPanel, BangXepHang, baoCac.ts. 12 ảnh `public/assets/ngoai-hinh/linh-thu/`. 152/152 test.
- Chi tiết: PROJECT_RULES.md mục 6z.

## 0zg. D-45 — Pháp Tướng gộp vào Nguyên Thần, thêm Pháp bảo (27/12/2026)
- Sponsor chốt 27/12 (YT-12): pháp tướng = Nguyên Thần (14 món thành Nguyên Thần, chỉ Sponsor đang có nên tự chuyển); Pháp bảo có chỉ số, nhận bằng hộp mù + một ít thành tựu, hiện bên trái nhân vật ở Động phủ; ảnh Pháp bảo + hộp mù vẽ bằng Gemini. Số liệu (giá, bậc, tỉ lệ) là Claude đề xuất, Sponsor chỉnh được. PROJECT_RULES 6y.

- Code D-45: `config/phapBao.ts`, `data/phapBao.ts` (+test), `components/PhapBao.tsx` (ô, danh sách, Bảo Hạp + kết quả), repository `openPhapBaoBoxMock`/`equipPhapBaoMock`, tự đổi pháp tướng cũ sang Nguyên Thần khi tải dữ liệu, cấp pháp bảo thành tựu Tích Tiểu; 13 ảnh Gemini ở `public/assets/ngoai-hinh/phap-bao/`. Rà giao diện toàn app (chữ, tương phản, cỡ nút). 152/152 test.

## 0zf. D-44 — sửa lỗi đột phá lại cảnh giới cũ vẫn nhận huân chương (27/12/2026)
- `planBreakthrough` không cấp huân chương nếu đã có huân chương `fromRealm` = cảnh giới đích; snapshot đọc thêm `medals.from_realm`. Test mới trong `tuLuyen.test.ts` (147/147). Dữ liệu thật chưa có ai bị trùng. PROJECT_RULES 6k.

## 0ze. Supabase production: đã chạy migration D-31 và D-42 (27/12/2026)
- Claude chạy trong SQL Editor (Sponsor đồng ý, đăng nhập sẵn trong trình duyệt của app Claude): `20261222120000_bang_xep_hang.sql` rồi `20261225090000_tich_tieu.sql`. Kiểm tra: Bảng xếp hạng trả 2 người chơi; hàm đã lọc 'tich-tieu'; anon không gọi được, authenticated gọi được.
- Sao lưu trước khi chạy: bảng `sao_luu.truoc_migration_20261227` (schema riêng, đã revoke anon/authenticated, bật RLS) chứa JSON của cả 16 bảng public. Thêm bản file: `Downloads\LamDH_27-12-2026_Sao_luu_truoc_migration_D31_D42.json` trên máy Sponsor (đã kiểm tra đủ 16 bảng).
- Redirect URLs đã có `https://tich-tieu-thanh-tien.vercel.app/**` và tên miền lam-hoang-s-projects; Site URL là `https://tich-tieu-thanh-tien-lam-hoang-s-projects.vercel.app/`. Code `redirectUrl()` đổi thành `origin + '/'` để khớp mẫu `/**` (không đổi cài đặt Supabase).

## 0zd. D-43 — màn bắt đầu có logo SIU, châm ngôn; đăng nhập/đăng ký hợp lý hơn (25/12/2026, 08:00)
- Luật ở PROJECT_RULES 6x. D-43b: trước màn logo có màn lời dẫn hiện chữ từng dòng (7 dòng, chạm để nhanh, Bỏ qua). Màn bắt đầu mới (logo SIU, 9 châm ngôn đổi 7 giây, 3 cam kết) → một màn 2 tab Đăng nhập/Đăng ký (nhớ email cuối, hiện/ẩn mật khẩu, nhập lại mật khẩu) → Kiểm tra hộp thư (gửi lại sau 60 giây) / Quên mật khẩu → Đặt mật khẩu mới.
- Đã cài 5 skill giao diện (unslop, logo-design, pixelfx, impeccable, ui-ux-pro-max) vào `.claude/skills/` (không lên git, nguồn và chỗ đã gỡ ở `.claude/skills/NGUON_GOC.md`); đã dùng để rà màn bắt đầu: chữ ≥ 12px, nút chạm 44px, tên app ngắt dòng cân.
- Code: `config/chamNgon.ts`, `components/BrandHeader.tsx`, `screens/auth/StartScreen.tsx`, `screens/auth/NewPasswordScreen.tsx`, `lib/auth.ts`, store `passwordRecovery`. 146/146 test.
- Sponsor tự kiểm Supabase → Authentication → URL Configuration: Redirect URLs có địa chỉ vercel.app (để link quên mật khẩu mở được app).

## 0zc. D-42 — Tích Tiểu mỗi ngày (25/12/2026, 07:00)
- Luật ở PROJECT_RULES 6w; INV-10 thêm Bùa Giữ Chuỗi. Sponsor chốt 24/12 (YT-11): tự nhập tiền, sàn 5.000đ; bùa giữ chuỗi kiểu Duolingo (tối đa 2, hết mua thêm); thưởng tăng tốc + huân chương + nhiệm vụ/thành tựu; không tính Đạo Tâm Bảng và Thiên kiếp.
- Code: `balance.tichTieu`, `data/tichTieu.ts` (+test), `components/TichTieuCard.tsx`, repository `setTichTieuEnabledMock`/`tichTieuMock`/`buyBuaGiuChuoiMock`, buff cộng vào `rateOf`/`rateFromSnapshot`, 4 thành tựu `tich-tieu-*`. 146/146 test.
- Sponsor cần chạy migration `20261225090000_tich_tieu.sql` (sau D-31) để Đạo Tâm Bảng không tính Tích Tiểu.

## 0zb. D-41 — tư chất cao cày nhanh hơn nhiều (23/12/2026, 15:45)
- Hệ số tốc độ tu luyện theo tư chất: Hoàng 1 · Huyền 1,4 · Địa 2 · Thiên 2,8 · Thần 3,6 × Hạ 0,95 · Trung 1 · Thượng 1,1 · Cực 1,2. Lộ trình D-40 là mốc của Hoàng. PROJECT_RULES 6v.

## 0za. D-40 — lộ trình cày lâu hơn, khóa tư chất từ Nguyên Anh, Nguyên Thần (23/12/2026, 15:30)
- Luật ở PROJECT_RULES 6u; INV-03 và INV-10 có thêm Nguyên Thần. Sponsor chốt: không khóa tuổi đạo, chỉ nâng ngưỡng tu vi; kỹ năng có tác dụng nhỏ + để sẵn tác dụng chiến đấu; tỉ lệ quay "rất khắt khe"; Nguyên Thần khác chỉ mua hoặc thành tựu.
- Code: `balance.nguyenThan`, `config/nguyenThan.ts`, `data/nguyenThan.ts` (+test), repository `spinNguyenThanMock`/`buyNguyenThanMock`/`equipNguyenThanMock`, `VongQuayNguyenThan`, `NguyenThanBanner`, `hoSo/NguyenThanPanel`, `NguyenThanCard`, CSS `.nt-*`. 139/139 test.
- Còn lại: trang chủ Bảo Các chưa có mục Nguyên Thần (mua ở Hồ sơ → Nguyên Thần).

## 0z. D-39 — Đỉnh Phong, Viên Mãn tự chọn, độ kiếp theo tư chất, lôi kiếp 35–50 giây, bảng Chỉ Số (23/12/2026, 13:00)
- Luật mới ở PROJECT_RULES 6t; INV-03 thêm cảm ngộ Viên Mãn. Số liệu trong `balance.ts` (`subRealms` 4 bậc, `breakthrough.tuChatSuccessMult/gradeSuccessMult/minSuccessRate/vienMan/tribulation`, `stats.realmBonus`).
- Code: `tuLuyen.ts` (Viên Mãn, tỉ lệ theo tư chất, `tribulationPlan`), repository mock + Supabase (`rollVienManMock`, `chooseVienManMock`, dòng ẩn `vien-man-*`, ghi `sub_realm` tối đa 2), `CanhGioiScreen` (thẻ cơ duyên Viên Mãn, tỉ lệ thực), `DoKiepOverlay` (35–50 giây, nhiều hướng sét, đếm đạo, admin tua), `hoSo/ChiSoPanel.tsx`. 133/133 test.
- Còn lại: anh xem thử trên điện thoại; trước khi ra mắt vẫn cần bật `requireAgeAndTribulation`.

## 0y. D-38 — pháp tướng không bị cắt (23/12/2026, 06:20)
- Sponsor gửi ảnh Thanh Long bị cắt đầu ở Hợp Thể Hậu kỳ. Khung Động phủ 340px, pháp tướng đáy 70px, cao tối đa 246px (DongPhuHero + CSS). Đã chụp kiểm tra ở Hợp Thể Hậu kỳ: đỉnh pháp tướng cách mép khung ~28px.

## 0x. D-37 — cấp bù pháp tướng thành tựu, nút cài app trong menu (23/12/2026, 05:30)
- Sponsor báo acc admin đạt điều kiện nhưng thiếu pháp tướng thành tựu: do nhận thành tựu trước D-27. `missingPhapTuongRewards` + cấp bù trong `SupabaseRepository.getSnapshot`. +1 test (129/129).
- `PWAInstallButton` thêm kiểu `compact` (bảng hướng dẫn dùng portal), đặt trong menu avatar.

## 0w. D-36 — danh hiệu tự chọn, 5 kiểu theo độ hiếm (23/12/2026, 00:40)
- `src/config/danhHieu.ts` (titleRarity), `src/components/DanhHieuBadge.tsx`, CSS `.dh-*`; Repository `setTitleMock` (mock + supabase: cờ equipped trên dòng ẩn thanh-tuu-<id>), store `setTitle`, snapshot `equippedTitleId`. Màn chọn ở Thành tựu → Danh Hiệu; hiện ở Động phủ, Hồ sơ, menu avatar.
- +4 test (`src/config/danhHieu.test.ts`), 128/128, build OK, đã chụp 360px. Chi tiết PROJECT_RULES 6q.

## 0v. D-35 — Hồ sơ bỏ lặp, menu avatar 4 lối vào, thẻ nhân vật gọn (23/12/2026, 00:10)
- Menu avatar: Nhân vật, Túi đồ, Thành tựu, Xếp hạng + Tài khoản. Hồ sơ 4 tab con (bỏ Ngoại hình vì trùng Túi đồ; Danh hiệu vào Thành tựu; Xếp hạng riêng). Động phủ có lại thẻ nhân vật gọn (CharacterCard viết lại) thay dải đè ảnh.
- 124/124 test, build OK, đã chụp 360px. Chi tiết PROJECT_RULES 6p.

## 0u. D-34 — gọn giao diện (22/12/2026, 23:55)
- Sponsor chốt: gộp Cảnh giới vào Động phủ và Thành tựu vào Hồ sơ (còn 4 tab), rút gọn menu avatar, Động phủ đưa số dư lên đầu + bỏ thẻ nhân vật trùng, Bảo Các lưới 2 cột + bảng chi tiết, Thành tựu dạng dòng, Hồ sơ 5 tab con, Nhiệm vụ 1 khối tóm tắt. Chi tiết PROJECT_RULES 6o.
- File đổi: App.tsx, BottomNav, TopBar, DongPhuHero (prop children), DongPhuScreen, CanhGioiScreen, NhiemVuScreen, TangBaoCacScreen, ThanhTuuScreen (prop embedded), HoSoScreen, useAppStore (setActiveTab 'thanh-tuu' → Hồ sơ). `CharacterCard.tsx` không còn dùng.
- 124/124 test, build OK, đã chụp đủ màn 360px. Trang Pháp Tướng ở Bảo Các dài ~2.300px (trước ~9.500px), Thành tựu ~1.900px (trước ~5.400px).

## 0t. D-33 — thêm 8 pháp tướng, shop pháp tướng đủ, icon app mới (22/12/2026, 23:30)
- Ảnh `public/assets/ngoai-hinh/phap-tuong/pt-{bach-ho-khieu-nguyet,ky-lan-tuong-thuy,huyen-vu-tran-hai,than-thu-kien-moc,con-bang-cuu-thien,loi-de-chan-thien,tu-la-huyet-ma,thai-cuc-dao-to}.webp`; khai báo ở `balance.shop.catalog`, `balance.phapTuong`, `ITEM_META`.
- `TangBaoCacScreen`: mục Pháp Tướng có thêm phần "Pháp tướng thành tựu · không bán". Icon PWA + favicon mới, `short_name` = "Tích Tiểu Thành Tiên".
- 124/124 test, build OK, đã chụp shop 360px. Chi tiết PROJECT_RULES 6n.

## 0s. D-32 — đưa bộ ảnh mới vào game (22/12/2026, Sponsor: "đẩy luôn")
- 17 khung có ảnh (`public/assets/ngoai-hinh/khung/`), +11 khung mới trong `balance.shop.catalog`; `AvatarFrame` vẽ ảnh khung; Tàng Bảo Các xem trước khung trên nhân vật.
- `TuLuyenAura` dùng ảnh khí tràng + pháp ấn theo Phẩm Cấp (`tu-chat/`), CSS `.tc-khi-trang`, `.tc-phap-an`. `DoKiepOverlay` dùng ảnh `loi-kiep/` (sét vàng từ Hóa Thần), CSS `.lk-*`; chốt tên cảnh giới lúc bấm độ kiếp. 6 pháp tướng thay ảnh mới.
- 124/124 test, build OK, đã xem ảnh chụp 360px (Động phủ, Tàng Bảo Các, độ kiếp).
- Chỉnh lớp 22:40: có pháp tướng thì pháp tướng lùi lên cao (bottom 92px, cao 250px, mờ dần phần dưới) và khí tràng thu gọn (`tc-fx-gon`), không còn đè kín nhau.
- Còn lại: ảnh nhân vật "gồng mình" khi độ kiếp (YT-05), shop 3 món/hàng + tìm kiếm (YT-06).
- 22:50: hào quang Linh Thú vẽ bằng Gemini theo bậc (`linh-thu-fx/hao-quang-{linh,huyen,than}.webp`, bỏ vòng cầu vồng CSS). Bậc nhỏ tăng dần: tư chất theo Phẩm Chất (cỡ, sáng, tốc độ xoay; Thượng +vòng ấn thứ hai; Cực +quầng sáng), pháp tướng theo cảnh giới + Sơ/Trung/Hậu kỳ (cao hơn, sáng hơn).

## 0r. D-31 — Bảng xếp hạng Phong Thần / Thiên Tài / Đạo Tâm (22/12/2026, ý tưởng YT-07)
- Logic `src/data/bangXepHang.ts` (+12 test), màn `src/screens/thanhTuu/BangXepHang.tsx` (tab Thành tựu → Xếp Hạng), hàm SQL `bang_xep_hang` + cột `characters.show_on_leaderboard` trong `supabase/migrations/20261222120000_bang_xep_hang.sql` (+5 test PGlite). Repository thêm `getLeaderboard`, `setLeaderboardVisibleMock`. 124/124 test, build OK.
- Sponsor chốt: tên Đạo Tâm Bảng; chỉ hiện đạo hiệu + có nút ẩn, không hiện tiền/tu vi; Đạo Tâm xếp theo chuỗi ngày gửi liên tục.
- TREO: Sponsor chạy migration D-31 trên Supabase (chưa chạy thì bảng báo "chưa mở").
- Ảnh Gemini 22/12 (27 ảnh, `Downloads\tlt-2212`, đã xử lý ở bản sao cloud): 5 khí tràng + 5 pháp ấn theo tư chất, 6 pháp tướng mới, 16 khung, 7 ảnh lôi kiếp. Đã gửi ảnh ghép, CHỜ Sponsor duyệt mới đưa vào code.

## 0q. D-30 — sửa INV-05: độ kiếp thất bại có thể rớt cảnh giới (15/12/2026)
- 3 mức thất bại trong `balance.breakthrough.failOutcomes` (70/25/5%); mức Đạo cơ tổn hại mất 70% tổng tu vi, rớt tối đa 1 đại cảnh giới. Hàm `pickFailOutcome` + `planBreakthrough` (tuLuyen.ts), cả 2 kho lưu realm khi rớt. Admin: "Bại nặng (rớt cảnh)". Test 107/107.
- Đã sửa INV-05 ở tab Nguyên tắc (changelog 0.13) và đoạn đột phá trong GDD.

## 0p. D-29 — 2 bộ nam Kiếm Tiên / Phật Tử, dáng đứng riêng từng bộ (15/12/2026)
- Thêm `kiem-tien` 3.500 CH, `phat-tu` 8.000 CH (onlyGender 'nam'); vẽ lại dáng đứng Tử Vân nam/nữ, Bạch Hạc nam/nữ, Long Hoàng nam. Test 102/102.
- Đã xong cả dáng đứng Long Hoàng nữ và Kim Lân nam/nữ (22:30). Mọi bộ có dáng riêng, Thanh Sam giữ dáng gốc.
- Sổ ý tưởng: `docs/Y_TUONG_PHAT_SINH.md` (YT-01..06 ngày 15/12; YT-03 vướng INV-05).
- Tách nền: script `outfit.py` (rembg isnet + lấp lỗ + cờ --key giữ kiếm phát sáng/vầng hào quang + bỏ bóng đổ dưới chân).

## 0o. D-28 — thêm 3 bộ ngoại trang (15/12/2026)
- Tử Vân Tiên Y 2.000 CH, Bạch Hạc Ngân Sương 5.000 CH, Cửu Thiên Long Hoàng 12.000 CH; đủ nam/nữ, đứng + ngồi thiền (Gemini, tách nền rembg isnet + lấp lỗ áo sa mỏng, xóa dấu sao Gemini bằng inpaint).
- Code: `ngoaiHinh.OUTFITS`, `baoCac.OUTFIT_OF_ITEM` (kiểu OutfitId) + `ITEM_META`, `balance.shop.catalog`. Test 100/100, build OK.
- Nhắc lại: trước khi ra mắt bật lại `balance.breakthrough.requireAgeAndTribulation = true`.

## 0n. D-27 đợt 1 (15/12/2026)
- Túi Đồ kiểu SIU (`src/screens/hoSo/TuiDoPanel.tsx`), mua nhiều (`planPurchaseMany`), phân rã/khóa (`planDecompose`, meta.locked), huân chương sang Thành tựu (`screens/thanhTuu/MedalCollection.tsx`), ảnh đại diện Động phủ đồng bộ + khung phát sáng, Linh Thú Hồ sơ kiểu SIU (`components/LinhThuIcon.tsx`, ảnh `linh-thu-nen/`), hiệu ứng tu luyện theo tư chất (`components/TuLuyenAura.tsx`). 98/98 test.
- Đợt 2–3 xong: 6 ảnh biểu tượng tab + 6 pháp tướng (ảnh gốc ở `anh-goc/d27/`), `config/phapTuong.ts`, thành tựu đặc biệt "Viên Mãn Đạo Quả". 100/100 test.

## 0m. Làm nốt + ô trang bị (14/12/2026)
- TRƯỚC KHI RA MẮT: bật lại `balance.breakthrough.requireAgeAndTribulation = true` (14/12 Sponsor tạm tắt điều kiện tuổi đạo + Thiên kiếp để thử đột phá; hiện chỉ cần đủ tu vi + có đan).
- US-07 rút linh thạch làm thật: `planWithdraw` (lý do, Rút viên mãn không phạt — INV-05, lượt miễn phạt trừ 1, điều chỉnh nhỏ không phạt, chặn rút quá số dư), màn Rút: ô dùng lượt miễn phạt, chỉ bắt tịnh tâm 30s khi bị phạt. +4 test. Chưa có: tự hồi 2 lượt miễn phạt đầu mỗi quý.
- Viên mãn ngày: bỏ nút mẫu; thưởng +15 CH tự cộng khi đủ 5 nhiệm vụ (đã có từ D-24), ô hiện "Đã nhận". Bản demo cũng cộng CH khi làm nhiệm vụ.
- Hồ sơ: ô trang bị 60px có tên dưới ô, xếp theo thân người (trái Mũ/Giáp/Thắt Lưng/Bao Tay/Giày, phải Dây Chuyền/Vũ Khí/Ngọc Bội/Hộ Uyển/Nhẫn), nhân vật cao 360px.
- Tài khoản Lam Hoang: đã là admin, +99.999.999 CH và +99.999.999 tu vi (Claude chạy SQL trên Supabase 14/12). Test RLS cập nhật 16 bảng (thêm app_admins). 94/94 test.

## 0l. D-26 — chế độ Admin (Thiên Đạo Lệnh) cho tài khoản Sponsor (14/12/2026)
- `src/data/admin.ts` (+5 test), `src/screens/hoSo/AdminPanel.tsx`; đột phá/đan tư chất nhận cờ bỏ điều kiện và ép kết quả; mua miễn phí khi admin. 90/90 test, build đạt.
- Treo: Sponsor chạy `supabase/migrations/20261214220000_admin.sql` (thay EMAIL_DANG_NHAP) — chưa chạy thì tài khoản chưa phải admin.

## 0k. D-25 — mục Thành tựu riêng, nhận thưởng (14/12/2026)
- Màn mới `src/screens/ThanhTuuScreen.tsx`, tab dưới thứ 6, menu ảnh đại diện có lối tắt; Hồ sơ → Danh Hiệu hiện danh hiệu từ thành tựu + huân chương.
- Logic `src/data/thanhTuu.ts` (+5 test), số liệu `balance.achievements`. 85/85 test, build đạt, ảnh 390px đạt.
- Treo (không bắt buộc): Sponsor chạy `supabase/migrations/20261214180000_thanh_tuu.sql` để CH thành tựu ghi đúng lý do 'achievement'.

## 1. US đang làm
- **US-01**: Khung app + điều hướng + giao diện mẫu (dữ liệu giả qua `Repository`).
- **Môi trường lưu ý**: Vite + React 19 (`^19.0.1`) có sẵn trong AI Studio (đã thống nhất dùng thay React 18), TypeScript, Tailwind CSS v4, Zustand, `@supabase/supabase-js`, `vite-plugin-pwa`.

## 2. Đã xong tiêu chí nào (US-01)
- [x] Khung mobile-first (360–430px không cuộn ngang; tối đa 480px căn giữa trên desktop), vùng chạm tối thiểu 44px, nút chính ở nửa dưới màn hình.
- [x] Thẩm mỹ tu tiên nền mực đêm `#14161F`, ngọc bích `#3FA38A`, vàng kim `#D9A441` (chỉ cho thưởng/đột phá), giấy dó `#F3EEE3`; font `Noto Serif` + `Be Vietnam Pro`; tôn trọng `prefers-reduced-motion`.
- [x] Thanh tab dưới cùng 5 tab: **Động phủ**, **Nhiệm vụ**, **Cảnh giới**, **Tàng Bảo Các**, **Hồ sơ** hoạt động mượt, bấm tiến độ `3/5` ở Động phủ chuyển sang tab Nhiệm vụ.
- [x] Đủ các màn hình ngoài tab (truy cập qua nút `Màn hình demo` ở thanh trên hoặc các nút ngữ cảnh): **Lời dẫn nhập môn (Intro 7 nhịp thiết lập nhân vật từ từ chạm cảm xúc)**, Đăng nhập, Trắc linh căn (hiệu ứng 4 giây lấy kết quả giả), Thiết lập (không có ô số tiền lương), Lương về bao nhiêu & Tông môn phát bổng, Bàn phím nhập số dư bottom sheet (1 ô số tự tách hàng nghìn), Rút tiền (lý do, mức phạt dự kiến, lượt miễn phạt, đếm ngược Tịnh tâm 30 giây, Chấp nhận tẩu hỏa).
- [x] `src/config/balance.ts` giữ nguyên mọi con số cân bằng; không viết cứng số cân bằng trong component.
- [x] `src/lib/supabase.ts` đọc `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY`; thiếu env tự chạy chế độ dữ liệu giả kèm nhãn `Chế độ demo`, không báo lỗi, không chứa key thật. `.env.example` liệt kê đủ 2 biến Supabase; `.env*` nằm trong `.gitignore`.
- [x] PWA: `vite-plugin-pwa`, manifest tiếng Việt, `icon.svg`, `pwa-192x192.png`, `pwa-512x512.png`, `pwa-maskable-512x512.png`, `apple-touch-icon.png` và nút cài đặt `PWAInstallButton` trong Hồ sơ.
- [x] `src/engine/README.md` giữ chỗ `"Engine làm ở US-02"`.

## 3. Còn dở gì
- Chưa test hiển thị thực tế trên thiết bị điện thoại thật 360px sau khi deploy (mới kiểm tra qua mã nguồn responsive).
- Toàn bộ logic tính toán nghiệp vụ và kết nối Supabase thật để ở các US tiếp theo (`US-02`, `US-05`, `US-07`, `US-10`, `US-17`, `US-24`, `US-27`, `US-31`, `US-33`).

## 4. Bước tiếp theo
- Sponsor commit US-01, rồi tạo nhánh `feat/US-29` và commit phần Supabase (lệnh trong tin nhắn bàn giao).
- Mở phiên US-24 (thẻ `docs/tasks/US-24.md`), giao cho Antigravity. Sponsor tạo tài khoản của mình rồi tắt đăng ký công khai.
- Thứ tự đề xuất cho Sprint 1 còn lại: US-24 (đăng nhập thật + Repository Supabase đầu tiên) → US-35 (Vercel Cron giữ kết nối) → US-02 (engine) → US-04.
- Sang **US-02**: cài đặt các hàm thuần tính toán trong `src/engine/` kèm unit test bằng Vitest (bao gồm test cho `INV-02..07` và `INV-10`).

## 5. Lỗi hoặc nghi vấn mới
- Đã cập nhật theo `PROJECT_RULES.md` v0.7 (Vite + React 19 + TypeScript + Tailwind v4 + Zustand + Supabase + Vitest).
- Các hành động nghiệp vụ trong US-01 chỉ cập nhật trạng thái giả trong bộ nhớ (`MockRepository`) và hiện thông báo `"Sẽ làm ở US-xx"`.

## 6. Danh sách file đã tạo & chỉnh sửa
- Cấu hình & PWA: `.env.example`, `metadata.json`, `index.html`, `tsconfig.json`, `vite.config.ts`, `public/icon.svg`, `public/pwa-192x192.png`, `public/pwa-512x512.png`, `public/pwa-maskable-512x512.png`, `public/apple-touch-icon.png`
- Dữ liệu, Kiểu & Tiện ích: `src/config/balance.ts`, `src/engine/README.md`, `src/types/index.ts`, `src/lib/supabase.ts`, `src/lib/format.ts`, `src/lib/pwa.ts`, `src/data/repository.ts`, `src/data/mockData.ts`, `src/data/mockRepository.ts`, `src/store/useAppStore.ts`
- Giao diện & Màn hình: `src/index.css`, `src/App.tsx`, `src/components/TopBar.tsx`, `src/components/BottomNav.tsx`, `src/components/CharacterCard.tsx`, `src/components/BalanceSheetModal.tsx`, `src/components/PWAInstallButton.tsx`, `src/components/ToastBanner.tsx`, `src/screens/DongPhuScreen.tsx`, `src/screens/NhiemVuScreen.tsx`, `src/screens/CanhGioiScreen.tsx`, `src/screens/TangBaoCacScreen.tsx`, `src/screens/HoSoScreen.tsx`, `src/screens/demo/DemoDrawer.tsx`, `src/screens/demo/OnboardingIntroScreen.tsx`, `src/screens/demo/LoginScreen.tsx`, `src/screens/demo/SpiritRootTestScreen.tsx`, `src/screens/demo/SetupScreen.tsx`, `src/screens/demo/IncomeReceiveModal.tsx`, `src/screens/demo/WithdrawScreen.tsx`
- Tài liệu phiên: `CONTEXT.md`

## 7. Đề xuất nội dung commit
- US-29: `US-29: schema Supabase 15 bảng, RLS theo user_id, kịch bản kiểm tra RLS và test PGlite`
- US-01: `US-01: rà soát khung AI Studio theo tài liệu - gỡ gói thừa, thêm Vitest, sửa công thức phạt BR-06, đưa PROJECT_RULES ra gốc`
