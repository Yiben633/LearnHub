# V5.1.5 · Global Event Themes

## Phạm vi và tiêu chí

- Bỏ nút chuyển động nền cũ, giữ nền portal tĩnh và thay bằng một lớp trang trí sự kiện dùng chung.
- Admin có trang `/admin/event-themes` với năm lựa chọn, preview riêng, xác nhận trước khi lưu và nút tắt.
- Supabase lưu một cấu hình singleton; RPC yêu cầu Admin đã xác minh, khóa version chống ghi đè và ghi audit. Student/Instructor chỉ đọc; Realtime phát UPDATE, Query refetch khi reconnect/focus và mỗi 30 giây.
- Theme không tác động nghiệp vụ, dark/light, trang public hoặc Auth. Quiz và bài học tắt particle/cursor tùy chỉnh; reduced motion tắt animation; tab ẩn tạm dừng.

## File chính

- `supabase/migrations/20261217000100_event_themes.sql`: bảng cấu hình, audit, RLS, RPC và publication.
- `src/features/event-theme/`: preset allowlist, service, provider, trang Admin, layer/CSS và bốn cursor SVG nội bộ.
- `src/features/auth/account-layout.tsx`, `src/layouts/`: mount provider một lần cho portal, bỏ nút cũ, thêm menu/route.

## Kết quả ngày 17/12/2026

- **PASS** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd test` (188/188 trong 22 file), `npm.cmd run build`, `git diff --check`. Vite cảnh báo chunk chính 870,76 kB sau minify. Unit test kiểm tra preview, lưu sau xác nhận, thay thế và gỡ layer, ẩn/hiện tab.
- **PASS** Docker local `learnhub-v515-qa`, ledger đã có `20261217000100`, không reset hay chạy lại migration. Anonymous bị từ chối đọc. Student và Instructor đọc được nhưng cả hai bị từ chối UPDATE và RPC. Admin đổi được, version cũ trả PT409, preset lạ trả PT400, audit ghi đúng người. Đã kiểm tra publication, OTP đăng ký hai vai trò qua Mailpit với SMTP ngoài tắt và bucket lesson-files private.
- **PASS** Chrome headless dùng phiên SDK riêng cho ba vai trò trên Vite local. Preview Tết giữ hai portal ở default. Thời gian từ thao tác xác nhận tới khi cả hai portal có thuộc tính theme mới trong lần chạy cuối như sau.

| Thao tác | Thời gian |
| --- | ---: |
| Tết | 1.704 ms |
| Halloween | 1.185 ms |
| Ngày Nhà giáo | 2.847 ms |
| Giáng sinh | 574 ms |
| Tắt | 978 ms |

- **PASS** Một layer cho mỗi sự kiện, có animation, pointer-events none, cursor URL trên desktop và gỡ khi tắt. Đã chụp hai dashboard 1440 px cho mỗi preset. Refresh giữ Giáng sinh. Student 375/768 px với dark và reduced motion không tràn ngang, layer ẩn. Phiên touch 375 px chặn WebSocket nhận Tết sau 27.947 ms, không ép cursor. Route quiz dùng ID giả không có layer hoặc cursor sự kiện. Một lần chạy song song với Vitest đã timeout khi click modal. Chạy lại với thời gian chờ thao tác 20 giây đạt toàn bộ. Các số đo chỉ phản ánh máy local.
- **NOT RUN** Thiết bị vật lý, kiểm tra hotspot chuột bằng mắt, bài quiz có dữ liệu thật, video toàn màn hình, ngắt toàn bộ mạng rồi reconnect, kiểm tra rò bộ nhớ dài hạn, đăng nhập qua form trong kịch bản Chrome này và phát hành hosted. Chưa xác minh lại toàn bộ luồng tệp V5.1.4 trên browser.

## Chạy lại trên QA cô lập

Dùng stack Docker Supabase riêng tên `learnhub-v515-qa` trong `.local-qa-v515` với migrations và templates tương ứng, SMTP ngoài tắt, Mailpit bật, theme default. Không dùng DB thật. Script tạo tài khoản giả lập, dùng lại Admin QA nếu đã có và đọc version hiện hành. Chrome cần cài trên máy. Dùng playwright-core từ devDependencies. Hai kiểm tra bổ sung trong lượt QA ban đầu đã được tách thành cờ `--signup-otp` và `--lesson-files` cho stack có template OTP và migration V5.1.4.

Trong PowerShell riêng, từ thư mục repo, chạy các dòng sau. Không in JSON chứa secret. Chỉ publishable key và URL được cấu hình cho frontend.

```powershell
$s = npx --offline supabase@latest status --workdir .local-qa-v515 -o json | ConvertFrom-Json
$env:LEARNHUB_EVENT_QA_URL = $s.API_URL
$env:LEARNHUB_EVENT_QA_PUBLIC_KEY = $s.PUBLISHABLE_KEY
$env:LEARNHUB_EVENT_QA_SECRET_KEY = $s.SECRET_KEY
$env:LEARNHUB_EVENT_QA_MAILBOX = $s.MAILPIT_URL
$env:LEARNHUB_EVENT_QA_DB_CONTAINER = 'supabase_db_learnhub-v515-qa'
node supabase/scripts/event-theme-local.mjs --browser
```

Ảnh PNG trong `.local-qa-v515/` được bỏ qua khi theo dõi Git. Kết thúc lượt này đã trả theme về default và dừng các container QA, giữ volume. Trước khi phát hành cần duyệt đích, backup, ledger V5.1.4, migration sự kiện và publication theo [runbook](DEPLOYMENT.md). Chưa commit, push, deploy hay áp dụng migration remote.
