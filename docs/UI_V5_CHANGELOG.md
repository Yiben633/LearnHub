# LearnHub V5 · Nhật ký thay đổi

## Đã triển khai

- Chuẩn hóa token màu, dark mode theo hệ thống, font đóng gói nội bộ, panel, form, button, dialog, bảng và card khóa học.
- Làm mới header công khai, menu mobile, hero trang chủ, danh mục và nhóm khóa mới xuất bản. Catalog giữ filter theo URL, trạng thái tải/lỗi/rỗng và thêm xóa bộ lọc khi có kết quả.
- Làm mới trang chọn đăng ký Student/Instructor; giữ logic email confirmation, recovery và password của V4. Nút hiện mật khẩu có nhãn truy cập và không submit form.
- Làm mới sidebar ba vai trò và tổng quan Student/Instructor/Admin; biểu đồ Admin đọc số tổng hợp thật và render CSS nhẹ.
- Bổ sung đường quay về khóa học của tôi trong màn bài học và quiz, giữ nguyên quyền truy cập và API học tập.
- Bỏ mục yêu cầu quản trị khỏi giao diện Admin; route cũ chuyển hướng an toàn. Không thay đổi Supabase, RLS, migration hoặc service.
- Thêm script chụp đối chiếu 38 mẫu Stitch và 7 route ứng dụng ở ba viewport; kiểm tra tràn ngang và menu mobile.

## Giới hạn hiện tại

- Các màn yêu cầu đăng nhập và dữ liệu backend thật chỉ được đối chiếu ở mức layout chung hoặc dev preview. Chưa có bằng chứng pixel/luồng thực tế cho từng mẫu D03, D06–D19.
- Docker/Supabase local chưa sẵn sàng trong phiên làm việc. Kiểm thử Gmail thật, hồi quy RLS và tương tác end-to-end ba vai trò chưa chạy.
- Bundle chính vẫn lớn hơn ngưỡng cảnh báo 500 kB của Vite; cần đo và chia nhỏ tiếp nếu triển khai giai đoạn tối ưu hiệu năng.

## Tệp đã thay đổi trong phiên V5

- Cấu hình: `.prettierignore`, `eslint.config.js`, `package.json`, `package-lock.json`.
- Nền giao diện: `src/index.css`, `src/layouts/public-frame.tsx`, `src/layouts/dashboard-layout.tsx`, `src/layouts/sidebar.tsx`, `src/components/common/{site-brand,data-table,page-intro}.tsx`, `src/components/ui/{button,dialog,input,select}.tsx`.
- Trang và tính năng: `src/features/courses/{components/course-card.tsx,components/home-hero.tsx,pages/home-page.tsx,pages/courses-page.tsx}`, `src/features/auth/pages/{login-intro,password-input,registration-options-page}.tsx`, `src/features/lessons/pages/{student-pages,lesson-page,quiz-page}.tsx`, `src/features/instructor/instructor-pages.tsx`, `src/features/admin/{admin-dashboard,course-status-chart}.tsx`, `src/app/router/app-routes.tsx`.
- Kiểm thử và đối chiếu: `src/app/app.test.tsx`, `src/features/auth/auth-flow.test.tsx`, `src/test/home-first-paint.test.ts`, `scripts/ui-v5-visual.mjs`, `docs/ui-v5/visual/`.
- Tài liệu: `docs/{PROGRESS,DECISIONS,REQUIREMENTS_TRACEABILITY,UI_V5_DESIGN_SYSTEM,UI_V5_ROUTE_MATRIX,UI_V5_TEST_REPORT,UI_V5_CHANGELOG}.md`.

`docs/PROGRESS.md` đã có mục V4 chưa commit từ trước; mục đó được giữ nguyên. Các tài liệu V4, `VIBECODE.md`, thư mục Stitch và ảnh deployment chưa theo dõi cũng là dữ liệu có sẵn của người dùng.
