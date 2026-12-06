# Vị trí chèn ảnh giao diện Learn365/LearnHub

Tài liệu này ánh xạ các vị trí `[Chèn ảnh ...]` trong phần mô tả thực nghiệm vào screenshot đã có trong repository. Chỉ dùng ảnh có thật; mục chưa có ảnh được giữ là `TODO` để bổ sung sau khi chạy browser smoke test.

## Danh mục ảnh

Lưu ảnh theo nhóm để dễ tìm và chèn vào báo cáo:

| Danh mục | Thư mục | Nội dung |
| --- | --- | --- |
| Học viên | `docs/screenshots/student/` | Dashboard, khóa học, bài học, tiến độ |
| Bài kiểm tra | `docs/screenshots/quiz/` | Câu hỏi, nộp bài, kết quả |
| Giảng viên | `docs/screenshots/instructor/` | Dashboard, course editor, curriculum |
| Quản trị viên | `docs/screenshots/admin/` | Dashboard, người dùng, duyệt khóa học |
| Hồ sơ và bảo mật | `docs/screenshots/profile/` | Hồ sơ, avatar, đổi/khôi phục mật khẩu |
| Responsive và triển khai | `docs/screenshots/responsive/`, `docs/screenshots/deployment/` | Desktop/mobile và môi trường online |

Tên file nên ghi viewport, ví dụ `student-dashboard-1440.png`, `student-dashboard-375.png`.

## Hình 4.8 — Giao diện học trực tuyến và theo dõi tiến độ

**Vị trí trong nội dung:** sau đoạn mô tả học viên mở chương/bài giảng, đánh dấu hoàn thành và cập nhật tiến độ.

**Ảnh cần chèn:**

`TODO: docs/screenshots/learnhub-learning-lesson-progress-1440.png`

Ảnh nên thể hiện curriculum theo section, video/text lesson, nút hoàn thành và progress bar. Không dùng ảnh dashboard thay thế.

### Vị trí chèn ảnh tiến độ

`TODO: docs/screenshots/student/lesson-progress-1440.png`

Ảnh cần nhìn thấy phần trăm tiến độ, số bài đã hoàn thành/tổng số bài, bài đang học và nút **Đánh dấu hoàn thành**. Tiến độ phải lấy từ dữ liệu thật hoặc fixture được gắn nhãn rõ ràng.

## Hình 4.9 — Giao diện bài kiểm tra và kết quả học tập

**Vị trí trong nội dung:** sau đoạn mô tả chọn đáp án, nộp bài và nhận kết quả.

**Ảnh cần chèn:**

`TODO: docs/screenshots/learnhub-quiz-result-1440.png`

Ảnh nên thể hiện câu hỏi single-choice, tiến độ câu hỏi, nút nộp và score/pass-fail sau khi server chấm.

### Vị trí chèn ảnh tiến độ bài kiểm tra

`TODO: docs/screenshots/quiz/quiz-progress-1440.png`

Ảnh cần thể hiện câu hiện tại/tổng số câu, thanh tiến độ câu hỏi và trạng thái câu đã trả lời. Không hiển thị đáp án đúng trước khi nộp.

## Hình 4.10 — Giao diện tổng quan giảng viên

**Vị trí trong nội dung:** sau đoạn mô tả dashboard giảng viên.

**Ảnh có thể dùng:**

![Dashboard giảng viên](ui-v2/u08-instructor-dashboard-1440.png)

Ảnh mobile tùy chọn: `ui-v2/u08-instructor-dashboard-375.png`.

## Hình 4.11 — Quản lý khóa học và nội dung giảng dạy

**Vị trí trong nội dung:** sau đoạn mô tả CRUD khóa học, chương, bài giảng, quiz và gửi duyệt.

**Ảnh có thể dùng:**

![Course editor](ui-v2/u08-instructor-editor-1440.png)

Ảnh responsive tùy chọn: `ui-v2/u08-instructor-editor-768.png`, `ui-v2/u08-instructor-editor-375.png`.

## Hình 4.12 — Giao diện tổng quan quản trị viên

**Vị trí trong nội dung:** sau đoạn mô tả dashboard quản trị.

**Ảnh có thể dùng:**

![Dashboard quản trị viên](ui-v2/u08-admin-dashboard-1440.png)

Ảnh mobile tùy chọn: `ui-v2/u08-admin-dashboard-375.png`.

## Hình 4.13 — Quản lý người dùng và kiểm duyệt khóa học

**Vị trí trong nội dung:** sau đoạn mô tả danh sách người dùng, danh mục và duyệt/từ chối khóa học.

**Ảnh có thể dùng:**

![Quản lý người dùng](ui-v2/u08-admin-users-1440.png)

Ảnh responsive tùy chọn: `ui-v2/u08-admin-users-768.png`, `ui-v2/u08-admin-users-375.png`.

## Hình 4.14 — Hồ sơ cá nhân theo vai trò

**Vị trí trong nội dung:** sau đoạn mô tả hồ sơ học viên, giảng viên và quản trị viên.

**Ảnh cần chèn:**

`TODO: docs/screenshots/learnhub-role-profiles-1440.png`

Nên chụp ba màn hình riêng hoặc một ảnh ghép có nhãn Student/Instructor/Admin. Không hiển thị email, token hoặc dữ liệu cá nhân thật.

## Hình 4.15 — Đổi hoặc khôi phục mật khẩu

**Vị trí trong nội dung:** sau đoạn mô tả Supabase Auth recovery/OTP.

**Ảnh có thể dùng:**

`ui-v2/u08-login-1440.png` cho màn hình bắt đầu, kèm ảnh reset mới cần bổ sung:

`TODO: docs/screenshots/learnhub-reset-password-1440.png`

## Hình 4.16 — Giao diện thích ứng trên máy tính và điện thoại

**Vị trí trong nội dung:** sau đoạn mô tả responsive, mobile navigation và nền động.

**Ảnh có thể dùng:**

`ui-v2/u08-student-dashboard-1440.png` và `ui-v2/u08-student-dashboard-375.png`.

Nên đặt hai ảnh cạnh nhau và ghi rõ viewport 1440 px/375 px.

## Hình 4.17 — Hệ thống LearnHub trên môi trường trực tuyến

**Vị trí trong nội dung:** sau đoạn mô tả triển khai Vercel/Supabase.

**Ảnh có thể dùng:**

`screenshots/learnhub-home-1440.png` nếu ảnh được chụp từ deployment đã xác minh. Nếu ảnh là local/preview, phải ghi chú `local` hoặc `preview`, không gọi là production.

`TODO: docs/screenshots/learnhub-production-home-1440.png` nếu cần bằng chứng production mới.

## Quy tắc chụp và chèn ảnh

- Chụp bằng browser tại viewport ghi trong chú thích; không dùng ảnh giả hoặc ảnh của tài khoản thật có thông tin nhạy cảm.
- Ảnh cần có trạng thái giao diện rõ ràng: loading, empty, error hoặc success nếu nội dung mô tả yêu cầu.
- Che email, UUID, token, URL có mã xác nhận và dữ liệu học viên trước khi lưu.
- Tên file dùng tiếng Anh, kebab-case; lưu trong `docs/screenshots/` hoặc `docs/ui-v2/`.
- Nếu chưa chạy được browser/backend tương ứng, giữ `TODO` và ghi `NOT RUN` trong báo cáo kiểm thử.
