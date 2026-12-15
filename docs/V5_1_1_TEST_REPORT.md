# LearnHub V5.1.1 · Supabase recovery email

## Kết quả và phạm vi

- **PASS · Đúng project.** `.env.local`, `supabase/.temp/project-ref`, Supabase CLI `projects list` và URL công khai trong bundle Vercel đều trỏ tới `goerbklmywzxizqyvann` (`supabase-byzantine-candle`). Bản Vercel đang dùng alias `learnhub-omega.vercel.app`. `supabase/config.toml` chỉ cấu hình stack local `learnhub-lms`.
- **PASS · Luồng mã.** Forgot và Change Password đều gọi `resetPasswordForEmail(email)`; `verifyOtp({ email, token, type: 'recovery' })` phải trả session và user đúng email/UUID rồi mới cho mở form reset. Guard giữ trạng thái recovery ngoài dashboard; password input hiện/ẩn và thiết kế V5 được giữ. Bỏ câu hướng dẫn mở link còn sót ở bước OTP/reset. Form nhận 6 hoặc 8 chữ số vì local và hosted có cấu hình khác nhau; Supabase quyết định mã nào hợp lệ.
- **PASS · Template repo.** `supabase/templates/recovery.html` đã dùng `{{ .Token }}` và không có `ConfirmationURL`, `TokenHash`, nút hoặc liên kết. Supabase local CLI sử dụng mẫu này và `auth.email.smtp.enabled=false` để thư chỉ tới Mailpit. `supabase/templates/confirmation.html` không đổi.
- **PASS · Provider local cách ly.** Docker Engine 29.6.2 và Supabase CLI 3.5.0 chạy stack `learnhub-u16-v511` trên cổng 55321–55327 từ bản sao migration/template. Script `password-authority-local.mjs` với tài khoản hư cấu đã đọc thư do Auth phát qua Mailpit, xác nhận body chỉ có OTP, mã sai/hết hạn/dùng lại bị từ chối, resend bị giới hạn, đổi mật khẩu và đăng nhập lại đạt; signup Student/Instructor/Admin và link xác nhận đăng ký còn đạt. Không gửi email ra SMTP ngoài.
- **PASS · Source gates.** `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test -- --pool=threads --maxWorkers=1 --reporter=dot` (176/176), `npm run build` đạt. Build vẫn báo chunk chính trên 500 kB như trước.
- **PASS · Chrome visual fixture.** Forgot 375/1440 và OTP 320/390/768/1440 không tràn ngang sau khi thêm hint mã 8 chữ số; nền portal vẫn bật/tắt theo preference và reduced motion.
- **BLOCKED · Hosted template và email ngoài.** `supabase config diff --remote=goerbklmywzxizqyvann` đọc được subject recovery hosted là “Mã OTP đặt lại mật khẩu LearnHub”, `otp_length=8`, `otp_expiry=3600`; local là 6/600. CLI diff không trả body template hosted, nên chưa xác minh trực tiếp body hoặc ghi thay đổi riêng template. Theo email lỗi được báo, thư production vẫn chứa nút “Chọn mật khẩu mới”. Chưa có inbox thử được phép để kiểm tra Gmail/SMTP hosted. Không thay Auth config hosted, migration hay RLS.

Stack `learnhub-lms` cũ đã có nhiều Admin, nên migration U03 dừng có chủ đích. Kiểm thử chuyển sang stack cách ly, không sửa dữ liệu local cũ. CLI 3.6.0 yêu cầu image PostgREST v17.1 không tồn tại trên registry tại thời điểm chạy; CLI 3.5.0 với image v16.6 đã có sẵn cho phép hoàn tất ca local.

## Đồng bộ Reset password trên Supabase hosted

1. Mở project ref `goerbklmywzxizqyvann` trong Supabase Dashboard → **Authentication → Email Templates → Reset Password**. Sao lưu subject/body hiện tại trong môi trường tin cậy.
2. Giữ subject “Mã OTP đặt lại mật khẩu LearnHub” hoặc dùng subject trong `supabase/config.toml`. Thay **chỉ body Reset Password** bằng nội dung [recovery.html](../supabase/templates/recovery.html). Kiểm tra `{{ .Token }}` còn nguyên, không còn `{{ .ConfirmationURL }}`, `{{ .TokenHash }}`, `<a href`, nút “Chọn mật khẩu mới” hay hướng dẫn mở link.
3. Giữ nguyên **Confirm Signup** và các template khác. Không dùng `supabase config push` từ config local hiện tại: lệnh có thể đổi cả Site URL, độ dài/hạn OTP và các thiết lập Auth không thuộc bản sửa này.
4. Dùng một inbox thử được phép trên đúng project hosted để gửi recovery, xác nhận email có mã **8 chữ số** theo cấu hình hiện tại, nhập mã trong cùng tab, thử mã sai và dùng lại, đặt mật khẩu mới, đăng xuất và đăng nhập lại. Đối chiếu SMTP, giới hạn gửi lại và Auth logs. Chỉ đánh dấu hosted **PASS** sau bài kiểm thử này.

Nếu tài khoản Dashboard không cho lưu template, kiểm tra quyền quản trị project và cấu hình Custom SMTP/gói dịch vụ theo [Supabase email templates](https://supabase.com/docs/guides/auth/auth-email-templates). Tạm giữ recovery link cũ cho đến khi template OTP hosted được lưu và kiểm thử thành công; frontend vẫn có handler nhận link đã phát trước đó.
