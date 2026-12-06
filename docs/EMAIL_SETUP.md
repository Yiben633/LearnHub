# LearnHub · Thư xác nhận và khôi phục

## U12 · Mẫu thư đăng ký V3

Giữ **Confirm email** bật. Đặt **Site URL** của Supabase theo đúng origin HTTPS của LearnHub ở từng môi trường. Dùng các URL tuyệt đối `/auth/confirm` và `/auth/callback` trên origin được duyệt, hoặc localhost trong dev. Mẫu Confirm signup lấy origin từ `{{ .SiteURL }}` và đặt token sau dấu `#`. Callback cũ và recovery tiếp tục dùng PKCE. Chỉ đổi mẫu thư sau khi frontend mới đã qua smoke test. [Mẫu signup](../supabase/templates/confirmation.html) · [Kế hoạch hoàn tác](V3_AUTH_FLOW.md#u12--callback-và-định-tuyến)

Custom SMTP gửi từ sender đã xác minh đến Gmail mà người dùng nhập. Tắt click tracking vì nhà gửi có thể viết lại URL. Chỉ ghi thời gian, mã trạng thái đã làm sạch và kết quả nhận thư. Trong lần U12, gửi thư Gmail thật trên hosted **NOT RUN**. [Mẫu thư Supabase](https://supabase.com/docs/guides/auth/auth-email-templates)

## U09 · Trạng thái dùng cho phát hành

Owner cần xác nhận sender/domain đã verified, custom SMTP được lưu trong Supabase Auth, Confirm email bật và origin/callback chính xác trên staging. Ghi bằng chứng Student và Instructor nhận thư ở Gmail được phép và bấm xác nhận PKCE từ cùng tab. Kiểm tra recovery nếu bật ở build. Dùng thời điểm và kết quả đã che thông tin thay cho địa chỉ hoặc URL xác nhận. **BLOCKED** cho tới khi có project, domain, sender và hộp thư thử được phê duyệt. Gmail SMTP local và Mailpit là bằng chứng local. [Checklist phát hành](DEPLOYMENT.md#checklist-owner-trước-phát-hành)

## Thiết lập U05 · Tham chiếu cho luồng PKCE cũ

LearnHub dùng Supabase JS 2.119.2 với PKCE và `{{ .ConfirmationURL }}`. Supabase gửi thư cho Gmail mà Student hoặc Instructor nhập. **Sender** là địa chỉ đã được xác minh của LearnHub. **Recipient** là email được nhập trong form. [Supabase JS](https://supabase.com/docs/reference/javascript/auth-signup) · [PKCE và flow ID](https://supabase.com/docs/guides/auth/sessions/pkce-flow)

### 1. Xác nhận URL và chính sách Auth của từng môi trường

1. Trong Supabase Dashboard, vào **Authentication → Sign In / Providers → Email** và bật **Confirm email**. Giữ app dùng PKCE. Dùng password tối thiểu 8 ký tự và để đăng ký qua điện thoại tắt.
2. Vào **Authentication → URL Configuration**. Đặt **Site URL** thành origin HTTPS thực tế của LearnHub ở môi trường hosted. Production chỉ thêm callback chính xác có dạng `https://<origin-learnhub-thực-tế>/auth/callback`. Staging dùng origin chính xác của staging. Trên stack dev, Site URL hiện là `http://127.0.0.1:5173` và danh sách gồm `http://127.0.0.1:5173/auth/callback` và `http://localhost:5173/auth/callback`. Giữ nguyên scheme, hostname và port giữa lúc yêu cầu thư và lúc mở liên kết. Dọn wildcard và origin đã ngừng sử dụng. [Confirm email](https://supabase.com/docs/guides/auth/general-configuration) · [Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls)
3. Trong **Authentication → Rate Limits**, đối chiếu hạn mức gửi của Supabase và nhà gửi. UI đợi 60 giây giữa hai lượt resend trong cùng tab. Giữ giới hạn tần suất phía Auth kể cả khi client bỏ qua UI. [Auth rate limits](https://supabase.com/docs/guides/auth/rate-limits)

### 2. Cấu hình custom SMTP

1. Dùng Resend cho hosted khi có tài khoản được ủy quyền và tên miền do dự án kiểm soát. Trong Resend **Domains**, thêm miền gửi, cài SPF/DKIM theo hướng dẫn nhà gửi và kiểm tra trạng thái Verified. Thiết lập DMARC phù hợp với chính sách miền và kiểm tra alignment của thư thử. Tắt click tracking cho thư Auth để URL xác nhận không bị viết lại. [Miền gửi Resend](https://resend.com/docs/dashboard/domains/introduction) · [Supabase Auth email templates](https://supabase.com/docs/guides/auth/auth-email-templates)
2. Trong Supabase **Authentication → Emails → SMTP Settings**, bật custom SMTP. Điền cấu hình dưới đây từ kho secret của môi trường. Khóa SMTP thuộc tài khoản gửi và chỉ dùng phía Supabase Auth. Các biến `VITE_*` trong frontend dành cho cấu hình công khai. [Supabase Custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp) · [Resend SMTP](https://resend.com/docs/send-with-smtp)

   ```text
   Host: <SMTP_HOST>
   Port: <SMTP_PORT>
   Username: <SMTP_USER>
   Password: <SMTP_PASSWORD>
   Sender name: <SMTP_FROM_NAME>
   Sender email: <SMTP_FROM_ADDRESS>
   ```

   Với Resend, dùng `smtp.resend.com`, cổng `587`, username `resend`, API key làm mật khẩu, tên gửi `LearnHub` và một địa chỉ thuộc miền gửi đã xác minh. [Resend SMTP](https://resend.com/docs/send-with-smtp)

3. Nếu dùng thử Gmail SMTP local đã được phê duyệt, giữ `smtp.gmail.com:587`, địa chỉ gửi và App Password trong cấu hình Auth server. App Password thuộc hộp thư gửi. Người học dùng mật khẩu LearnHub. Mailpit phù hợp cho kiểm thử tính năng không giao thư ra bên ngoài. Dịch vụ SMTP mặc định của Supabase chỉ gửi tới email được phép trong nhóm dự án và có hạn mức thấp; tài liệu hiện ghi 2 thư/giờ. U05 dùng custom SMTP khi rollout public. [Google App Passwords](https://support.google.com/mail/answer/185833) · [Giới hạn SMTP Supabase](https://supabase.com/docs/guides/auth/auth-smtp)

### 3. Mẫu thư và callback

1. Trong **Authentication → Emails → Templates**, đặt **Confirm signup** thành tiêu đề **Xác nhận tài khoản LearnHub** và nội dung từ [confirmation.html](../supabase/templates/confirmation.html). Dùng **Reset password** với tiêu đề **Đặt lại mật khẩu LearnHub** và [recovery.html](../supabase/templates/recovery.html). Supabase CLI nạp hai mẫu từ `supabase/config.toml`. Cả hai thư dùng biến chính thức `{{ .ConfirmationURL }}` và nội dung tĩnh tiếng Việt. [Mẫu thư hosted](https://supabase.com/docs/guides/auth/auth-email-templates) · [Mẫu thư local](https://supabase.com/docs/guides/local-development/customizing-email-templates)
2. Sau đăng ký, `/auth/check-email` che địa chỉ, hướng dẫn kiểm tra Thư rác và Quảng cáo, rồi dùng Supabase `resend({type: 'signup'})` theo yêu cầu của người dùng. Trạng thái chung tránh tiết lộ tài khoản trùng trên giao diện. Mở liên kết trong tab đã bắt đầu để SDK tìm đúng verifier. Khi thiếu verifier, hãy quay về cùng tab hoặc yêu cầu thư mới. Nếu Supabase đã xác nhận địa chỉ khi mở nhầm tab, người dùng có thể thử đăng nhập bằng mật khẩu LearnHub.
3. Callback chỉ trao đổi code PKCE, xóa query và fragment khỏi URL, và hiển thị kết quả ngay trên app. Sau xác nhận signup, phiên hợp lệ được giữ và nút tiếp tục mở trang đăng nhập chung. Trang đăng nhập đợi profile server trước khi vào portal. Mã khôi phục được SDK phân biệt với xác nhận signup, mở form reset, rồi LearnHub yêu cầu đăng xuất toàn bộ phiên sau khi đổi mật khẩu. Supabase thu hồi refresh token, còn access token đã cấp có thể còn hiệu lực đến hết hạn. [Supabase signOut](https://supabase.com/docs/reference/javascript/auth-signout)
4. Nếu SDK chưa gửi request vì tab offline, callback cho thử lại sau khi kết nối. Nếu quá trình exchange đã lỗi, hãy lấy liên kết mới vì SDK có thể đã dọn verifier. Với mail scanner tự mở link, kiểm tra lại cấu hình nhà gửi và thử trên inbox thật trước rollout. Mailpit không mô phỏng scanner. Nếu xác nhận scanner tiêu thụ link, thiết kế và kiểm thử bước xác nhận chủ động theo hướng dẫn Supabase trước khi áp dụng ở production. [Email prefetch](https://supabase.com/docs/guides/auth/auth-email-templates)

### 4. Kiểm thử trước khi mở cho người dùng

1. Dùng Mailpit local với hai vai trò. Kiểm tra đúng người nhận, chưa vào portal trước xác nhận, gửi lại sau cooldown, liên kết thiếu verifier/hết hạn/dùng lại và đặt lại mật khẩu. Bật `VITE_AUTH_RECOVERY_ENABLED=true` ở môi trường đã chuẩn bị recovery.
2. Sau khi có quyền truy cập project hosted, origin chính xác và hộp Gmail kiểm thử được chủ hộp thư cho phép, lặp lại quy trình trên staging. Kiểm tra thư đến đúng hộp, liên kết giữ origin và SPF/DKIM/DMARC trong thông tin thư nếu phù hợp. Ghi thời điểm, trạng thái và mã lỗi đã bỏ thông tin nhận diện. Tránh lưu URL đầy đủ, query callback, mã xác nhận hoặc secret trong log, ảnh và analytics.

**Trạng thái hosted U05** · Chờ origin HTTPS được duyệt, quyền cấu hình Supabase hosted, sender đã xác minh và hộp Gmail kiểm thử được chỉ định. Bằng chứng Mailpit chỉ áp dụng cho môi trường local.

## 03-12-2026 · Gmail SMTP local

Supabase local đã khởi động lại với `smtp.gmail.com:587`. Auth health trả HTTP 200. Một yêu cầu signup mới cho địa chỉ phụ của hộp Gmail gửi thành công qua SDK. Auth trả thời điểm gửi xác nhận và chưa tạo session. Người dùng xác nhận đã thấy thư trong Gmail khi audit lại. Lần gửi thử dùng SDK trực tiếp với flow mặc định để kiểm tra giao thư. Callback PKCE của đăng ký trong ứng dụng qua Gmail chưa được chạy trong lần kiểm tra này. Shortcut Gmail được bật qua `.env.local`. Thông tin SMTP nằm trong `.env` đã được Git bỏ qua.

## U01 · Baseline trước khi kích hoạt Gmail

Supabase Auth dùng email được nhập làm người nhận. Gmail SMTP dùng một tài khoản gửi của LearnHub. `supabase/config.toml` bật xác nhận email nhưng khối Gmail SMTP hiện là mẫu tắt. Giá trị local không qua kiểm tra định dạng. Email thật **BLOCKED**. `VITE_AUTH_EMAIL_INBOX` đổi shortcut trên giao diện. `VITE_AUTH_RECOVERY_ENABLED` điều khiển giao diện recovery. [README](../README.md)

Nếu Supabase local chưa dùng được Gmail, kiểm tra hai dòng trong `.env` ở thư mục gốc. `LEARNHUB_GMAIL_SMTP_USER` cần địa chỉ đầy đủ của tài khoản gửi. `LEARNHUB_GMAIL_SMTP_APP_PASSWORD` cần 16 ký tự của Mật khẩu ứng dụng sau khi bỏ khoảng trắng. Sau khi có thông tin hợp lệ, bật khối SMTP và khởi động lại Supabase local theo [hướng dẫn](../README.md#gửi-thư-xác-nhận-qua-gmail).
