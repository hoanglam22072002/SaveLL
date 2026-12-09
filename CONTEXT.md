# CONTEXT — Tích Linh Thạch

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
`US-01: dựng khung app, 5 tab điều hướng, màn hình demo, Repository dữ liệu giả và PWA cho Tích Linh Thạch`
