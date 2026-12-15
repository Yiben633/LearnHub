# LearnHub V5.1 · OTP recovery và chuyển động nền

## Production deployment 2026-12-15

**PASS:** commit `f2960f4` đã push lên `origin/main`; deployment `dpl_GDwM2FtPZCeaLS8T4vDnNifFqrbx` của `bin-b827/learn_hub` đạt `Ready` và alias `https://learnhub-omega.vercel.app`. `vercel inspect` xác nhận alias. `vercel curl` qua Vercel Authentication trả HTTP 200 cho `/`, `/forgot-password`, `/auth/recovery`, `/reset-password`, 404 cho asset thiếu; các route khôi phục có `no-store` và `no-referrer`. **NOT RUN:** browser/Auth/Gmail trên hosted. Template Reset password hosted vẫn là link V4; chưa phát OTP thật trên production. Không apply migration remote.

## Hiện trạng và nguyên nhân

- V4 dùng `resetPasswordForEmail` với template chứa `TokenHash` và `/auth/recovery`, nên tab bắt đầu chỉ chờ email; việc mở link quyết định tab nào nhận phiên recovery. Ảnh nhiều tab không đủ để quy lỗi cho SDK hoặc Router. Không tái hiện được luồng email thật vì Docker local chưa chạy và chưa có staging được duyệt.
- Motion V5 dùng một preference theo UUID nhưng media query chỉ cho desktop từ 64rem, chuột và `no-preference`. CSS dịch chuyển 3% trong 32–48 giây, nên trên mobile hiệu ứng bị tắt và trên desktop rất khó nhận thấy. Nền đã mount một lần ở `AccountLayout` và nằm dưới nội dung portal.
- Auth client dùng singleton Supabase SDK, PKCE, session chung theo origin; guard chỉ mở `/reset-password` khi AuthProvider có recovery state. V5.1 giữ link callback cũ để thư đã gửi còn dùng được.

## Luồng mới và giới hạn phát hành

`/forgot-password`: email → mã 6 chữ số → `/reset-password` trong cùng tab → đăng nhập lại. `resetPasswordForEmail` gửi thư; `verifyOtp({ email, token, type: 'recovery' })` xác minh; chỉ sau khi SDK trả session và user đúng email/UUID mới cho `updateUser`. Mã và password chỉ ở bộ nhớ của tab; refresh giữa chừng cần bắt đầu lại. Đổi mật khẩu trong profile kiểm tra UUID, email, vai trò và Admin MFA hiện có, gửi đến email chỉ đọc rồi kết thúc phiên trước khi nhập mã. Resend dùng lại `resetPasswordForEmail`, cooldown UI 60 giây; backend quyết định quota và thời hạn thực.

Template local `supabase/templates/recovery.html` dùng `{{ .Token }}`. Template hosted chưa được đổi; code mới vẫn nhận link recovery V4, vì vậy deploy frontend trước không làm mất đường khôi phục hiện hành. Để email production chứa OTP, cần lưu template cũ, thử OTP trên Supabase local/staging với Mailpit hoặc inbox được duyệt, đối chiếu `otp_length`, expiry, rate limit, Secure password change và SMTP, rồi chuyển riêng template Reset password tại project đích. Giữ nguyên Confirm signup và các template khác. Rollback: phục hồi template V4 và deployment V5 đã duyệt; link callback vẫn được giữ trong code V5.1.

## Kết quả kiểm thử 2026-12-15

Môi trường: repo local, Vitest mocked Auth và Chrome headless với recovery response fixture. Docker API **BLOCKED** vì Linux Engine không chạy. Các ảnh `ui-v5-1-forgot-*` và `ui-v5-1-otp-*` là bố cục local, không phải bằng chứng Gmail hoặc RLS.

| ID | Kết quả | Bằng chứng / giới hạn |
| --- | --- | --- |
| F01 | PASS mocked; NOT RUN email | Form gửi request, mở bước OTP cùng tab; chưa nhận email thật |
| F02 | PASS UI; NOT RUN backend | Phản hồi UI trung tính; chưa thử email không tồn tại trên provider |
| F03 | PASS unit | Zod chặn email sai định dạng trước request |
| F04 | NOT RUN | Chưa có inbox Gmail staging được duyệt |
| F05 | PASS mocked | Dán `001234` giữ hai số 0 đầu |
| F06 | PASS mocked | Dán chuỗi sai độ dài hoặc ký tự bị từ chối, không verify |
| F07 | PASS input cơ bản; NOT RUN autofill | Một input text numeric giữ Backspace/Tab chuẩn; mobile autofill thật chưa thử |
| F08 | PASS mocked | Verify lỗi giữ bước OTP và hiện alert |
| F09 | NOT RUN | Replay cần provider local/staging |
| F10 | PASS mocked; NOT RUN provider | Session giả lập đúng chuyển `/reset-password` trong tab hiện tại |
| F11 | PASS UI; NOT RUN provider | Guard pending ngăn submit lặp trong component; chưa đo request provider dưới StrictMode |
| F12 | PASS UI; NOT RUN 429 | Cooldown theo deadline; quota và Retry-After hosted chưa xác minh |
| F13 | PASS logic; NOT RUN E2E | Đổi email xóa mã và target profile trước request mới; chưa chạy provider |
| F14 | PASS mocked; NOT RUN SMTP | Lỗi có thông báo, SMTP thật chưa thử |
| F15 | PASS unit | Direct reset không có recovery state bị từ chối |
| F16 | PASS thiết kế; NOT RUN browser refresh | Proof chỉ ở memory; refresh/back với provider chưa kiểm thử |
| F17 | PASS guard; NOT RUN đa tab | Tài khoản khác phải sign out, target profile ràng buộc UUID; chưa thử nhiều tab thật |
| F18 | PASS mocked Student; NOT RUN Instructor/Admin provider | Cả ba profile dùng chung component; Admin MFA check còn nguyên |
| F19 | NOT RUN | Current password/nonce/MFA thực cần Supabase local/staging |
| F20 | PASS unit | Schema kiểm tra độ dài local và hai mật khẩu khớp; hosted policy chưa đối chiếu |
| F21 | PASS unit | Hai nút hiện/ẩn độc lập, giữ value |
| F22 | PASS mocked | Chỉ báo thành công sau `updateUser`; lỗi logout có đường thử lại |
| F23 | NOT RUN | Cần tài khoản thử trên provider |
| F24 | PASS mocked | `/auth/recovery` link cũ vẫn cần hành động và verify |
| F25 | PASS unit; NOT RUN hosted | Regression signup/login unit; chưa thử email/role hosted |
| F26 | PASS visual có giới hạn | OTP fixture 320/390/768/1440 không tràn; zoom 200%/dark chưa thử |
| F27 | PASS Chrome CSS | Pseudo-element có transform đổi theo thời gian và dừng khi tắt |
| F28 | PASS unit một phần | Preference theo UUID giữ qua route; reload browser thực chưa thử |
| F29 | PASS CSS một phần | Nền dùng chung ba portal; chưa chụp portal có tài khoản thật |
| F30 | PASS Chrome CSS | `prefers-reduced-motion: reduce` tắt animation |
| F31 | PASS Chrome CSS một phần | `data-paused` dừng animation; listener cleanup từ component, chưa đo leak |
| F32 | PASS CSS một phần | Layer `pointer-events:none`; thao tác portal thật chưa thử |
| F33 | PASS code path; NOT RUN browser | Storage exception có fallback; chưa ép lỗi storage trên Chrome |
| F34 | PASS transform check; NOT RUN profiling | Không render mỗi frame; chưa đo CPU/LCP thực |
| F35 | PASS unit; NOT RUN RLS | Route Admin cũ vẫn chuyển hướng; backend role/RLS chưa thử |

Các lệnh repo và deployment được ghi ở [progress](PROGRESS.md). Không ghi mã OTP, password, token hoặc email thật vào ảnh hay log.
