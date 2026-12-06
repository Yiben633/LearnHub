# LearnHub V3 · Luồng xác thực

## Hiện trạng đã kiểm tra

- SDK cài thực tế `@supabase/supabase-js` và `@supabase/auth-js` đều là `2.119.2`. Client chọn `flowType: 'pkce'`, dùng `sessionStorage` theo tab và xử lý URL chủ động. Form gửi `requested_role` Student/Instructor. `/register` chuyển sang `/register/student`; `/register/admin` hiện chưa tồn tại. Login chung xác thực mật khẩu qua SDK. [Client](../src/services/supabase-client.ts) · [Service](../src/features/auth/services/auth-service.ts) · [Router](../src/app/router/app-routes.tsx)
- Template signup dùng `{{ .ConfirmationURL }}`. Callback `/auth/callback` gọi `exchangeCodeForSession`, dọn tham số nhạy cảm và tách recovery. Có thể xác nhận email tại Supabase rồi báo lỗi trên app khi tab nhận thiếu verifier. Signup V2 thành công hiện điều hướng về login theo thiết kế đã triển khai. [Template](../supabase/templates/confirmation.html) · [Callback](../src/features/auth/pages/auth-callback-page.tsx) · [Auth V2](AUTH_V2.md)
- AuthProvider dùng `getUser`, xác nhận email và profile đúng UUID trước khi render portal. Guard đọc quyền server, từ chối sai role, blocked hoặc lỗi profile. Query account có phạm vi UUID và được dọn khi đổi danh tính/đăng xuất. `/profile` là màn hình dùng chung. [Provider](../src/features/auth/auth-provider.tsx) · [Guard](../src/features/auth/auth-guards.tsx) · [Profile](../src/features/auth/pages/profile-page.tsx)

### Hợp đồng route V2 cần giữ khi chuyển đổi

| Nhóm         | Route hiện có và ranh giới                                                                                                                                                                                                              |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Công khai    | `/`, `/courses`, `/courses/:courseId`, `/403`, `/404`; catalog dùng projection công khai.                                                                                                                                               |
| Auth         | `/login`, `/register` chuyển sang `/register/student`, `/register/student`, `/register/instructor`, `/auth/check-email`, `/auth/callback`, `/account-blocked`. `/forgot-password` và `/reset-password` phụ thuộc cờ recovery lúc build. |
| Đã đăng nhập | `/profile` dùng `ProtectedRoute`. Student có `/student/dashboard`, `/student/my-courses`, `/student/results`, `/learn/:courseId/:lessonId`, `/quiz/:quizId` qua `RoleGuard`. Lesson và quiz tiếp tục kiểm tra quyền học ở backend.      |
| Instructor   | `/instructor/dashboard`, `/instructor/courses`, `/instructor/courses/create`, alias `/instructor/courses/new`, `/instructor/courses/:id/edit` và `/instructor/courses/:id/students`. Backend giữ kiểm tra sở hữu khóa.                  |
| Admin        | `/admin/dashboard`, `/admin/users`, `/admin/courses`, `/admin/courses/:id` và `/admin/categories`. Admin của V2 được cấp qua bootstrap tin cậy.                                                                                         |
| Dev          | `/dev/ui-kit` và `/dev/portals/:role` chỉ phục vụ xem thử trong dev, không cấp quyền.                                                                                                                                                   |

[Router V2](../src/app/router/app-routes.tsx) · [Ma trận route hiện có](ROUTES.md)

## U11 · Tiếp nhận và phê duyệt

`/register` hiển thị ba liên kết riêng. Student/Instructor giữ cách cấp quyền hiện có sau khi xác minh email. Form Admin chỉ gửi yêu cầu với thông tin tối thiểu. Trigger lưu yêu cầu theo UUID, email xác minh đọc từ Auth và trạng thái do server quản lý. Khi đang chờ hoặc đã bị từ chối, identity yêu cầu Admin không có quyền Student, Instructor hoặc Admin. RPC access context trả tối thiểu trạng thái hồ sơ yêu cầu để `/auth/pending-approval` có thể hiển thị và đăng xuất. Thiếu mapping cũ hoặc quyền không nhận diện được fail closed.

U11 giữ callback `/auth/callback` và PKCE của V2. Sau khi Gmail được xác minh, người nộp dùng `/login` chung và được đưa đến trang chờ nếu chưa có hồ sơ quyền. `/admin/registration-requests` chỉ liệt kê yêu cầu đang chờ của danh tính đã xác minh và vẫn giữ Gmail đã đăng ký. Admin duyệt hoặc từ chối với phiên còn hiệu lực và AAL2 hoặc phiên bắt đầu trong 15 phút gần nhất. Sau quyết định, người nộp có thể bấm **Làm mới trạng thái**. Thao tác cấp quyền và ghi audit nằm trong cùng giao dịch PostgreSQL.

Ba form và trigger dùng phiên bản điều khoản `learnhub-registration-v1`. Migration bật kiểm tra điều khoản, nên khi phát hành cần tạm dừng signup cho đến khi frontend U11 và backend tương ứng cùng sẵn sàng. Giá trị giới thiệu và trường tùy chọn chỉ đi trong metadata lúc signup, dùng trong phạm vi U11 để thu nhận thông tin tự khai. Hồ sơ chi tiết có thể sửa thuộc U14. Cấu hình Instructor signup vẫn do máy chủ quản lý. CAPTCHA chỉ bật sau khi cấu hình provider và kiểm tra tương thích, hiện đăng ký dùng rate limit của Supabase Auth.

Chuẩn hóa signup bằng cách bỏ khoảng trắng đầu/cuối và chuyển về chữ thường. GoTrue xử lý đăng ký lại cùng địa chỉ. Việc quy bí danh dấu chấm và `+tag` về cùng hộp thư chỉ áp dụng khi bảo vệ địa chỉ Admin gốc. Gộp bí danh của các tài khoản Gmail thông thường cần kiểm kê dữ liệu cũ và quyết định riêng về tài khoản hợp lệ hiện có.

Đề xuất nhánh `admin` mới trong trigger chỉ tạo yêu cầu và chưa tạo `public.profiles` có role. Dùng transaction để ghi nhận và chống trùng. Kiểm tra các RPC V2 khi thiếu profile, bảo vệ `repair_student_profile` để không dùng cho pending hoặc rejected. Duyệt từ server bởi Admin đang hoạt động, kiểm tra UUID/email đã xác minh, khóa/conflict, ghi audit nguyên tử rồi tạo profile `admin`; từ chối giữ hồ sơ yêu cầu để phục vụ audit. V2 giới hạn duy nhất một Admin, cần migration tương thích để giữ duy nhất **Admin gốc** và có thể duyệt Admin bổ sung. Thiếu Admin gốc đã bootstrap là blocker phát hành quy trình phê duyệt. [Nguồn quyền](V3_SECURITY.md)

Form Student/Instructor dùng dữ liệu tối thiểu và trường tùy chọn phù hợp. Xác định phiên bản điều khoản với owner trước khi lưu đồng ý, không tự backfill cho các tài khoản cũ. Admin form không công khai danh tính giữ chỗ, duplicate và lỗi backend trả thông báo phù hợp. Còn cờ rollout riêng và chống spam theo khả năng provider.

## U12 · Callback và định tuyến

Template signup mới dùng `{{ .SiteURL }}/auth/confirm` với `token_hash` và `type=signup` trong fragment. Fragment không đi trong request HTTP đến host. Trang lấy token vào bộ nhớ và xóa fragment khỏi history. Người dùng chủ động nhập lại Gmail nhận thư và bấm xác nhận. Chỉ khi đó SDK mới gọi `verifyOtp`. Client tạm không lưu phiên. LearnHub đối chiếu `getUser(access_token)`, UUID, email đã xác minh và địa chỉ đã nhập trước khi lưu phiên vào client chính. Callback cũ `/auth/callback` tiếp tục dùng PKCE cho link cũ và recovery. [Template và token-hash Supabase](https://supabase.com/docs/guides/auth/auth-email-templates)

Triển khai handler tương thích trước khi đổi template. Nếu rollback sau khi đã gửi link token-hash, đổi template về mẫu trước để thư mới dùng PKCE và giữ handler token-hash tương thích cho đến hết TTL thực tế của các thư đã phát hành. Chỉ quay về frontend chỉ hỗ trợ PKCE sau khi các link token-hash đã hết hạn. Nếu handler mới phải tắt vì lỗi bảo mật, dùng luồng gửi lại an toàn để phát hành link tương thích. Kiểm thử cả hai hướng chuyển đổi ở U12/U17.

AuthProvider giữ trạng thái đang xác thực cho tới khi có phiên và quyền theo UUID. Sau đó router thay thế callback bằng dashboard Student, Instructor, Admin hoặc trang chờ duyệt. Tài khoản bị khóa đến `/account-blocked`. Vai trò không hợp lệ đến `/403`. Tab đã có phiên cần dùng cửa sổ riêng tư hoặc đăng xuất trước khi mở lại thư gốc. Nếu nhập sai Gmail, link có thể đã xác minh địa chỉ bên Supabase. LearnHub thu hồi phiên tạm và hướng dẫn đăng nhập hoặc yêu cầu thư mới. Reload trước khi bấm xác nhận cần mở lại thư vì token đã bị xóa khỏi history. Vercel và Nginx dùng `no-store` và `no-referrer` cho route xác thực. PWA vẫn dùng network-only cho API Auth và dữ liệu riêng.

## U16 · Bảo mật mật khẩu

SDK `2.119.2` hỗ trợ `reauthenticate()`, `nonce` và `current_password`. Auth local yêu cầu mật khẩu hiện tại cho cập nhật trực tiếp. Phiên mới chấp nhận bỏ nonce hoặc gửi nonce sai khi mật khẩu hiện tại đúng. Phiên được đưa về 25 giờ từ chối nonce thiếu hoặc sai và chỉ chấp nhận nonce thật từ Mailpit. Luồng hồ sơ chọn mã recovery gốc để có xác minh email ở mỗi lần sử dụng giao diện. [Mật khẩu Supabase](https://supabase.com/docs/guides/auth/password-security) · [SDK updateUser](https://supabase.com/docs/reference/javascript/auth-updateuser)

1. Xác thực UUID/email đã xác nhận bằng `getUser()`, kiểm tra role/trạng thái từ DB. Admin cần phiên `aal2` để dùng hộp thoại.
2. Khi người dùng chủ động yêu cầu, gọi `resetPasswordForEmail` từ client riêng trong bộ nhớ. Template Recovery gửi `{{ .Token }}` khi redirect đúng Site URL nối `/reset-password`. Luồng công khai `/forgot-password` dùng redirect `/auth/callback` và link PKCE như trước. Confirm Signup vẫn dùng link riêng.
3. `verifyOtp({ type: 'recovery' })` phải tạo phiên đúng UUID/email. Kiểm tra lại danh tính hiện tại và quyền DB trước `updateUser({ password })`. Auth gốc chấp nhận phiên recovery hợp lệ để đặt lại mật khẩu.
4. Thu hồi refresh sessions từ phiên recovery, sau đó dọn cache và đóng phiên portal qua AuthProvider. Hiển thị cảnh báo nếu việc thu hồi phiên khác chưa được xác nhận. JWT đã phát hành có thể còn hiệu lực tới khi hết hạn.

Mã giữ dạng chuỗi trong form và xóa khi đóng hoặc chuyển danh tính. Đếm ngược 60 giây hỗ trợ UX. Auth quyết định rate limit/expiry. Hướng dẫn cấu hình và nghiệm thu hosted nằm trong [README](../README.md#đổi-mật-khẩu-trong-hồ-sơ-u16).

## U17 · Kiểm tra triển khai Auth

Bản phát hành giữ chung trang đăng nhập, ba form đăng ký, callback PKCE V2 và trang xác nhận token hash V3. Địa chỉ root do owner quản lý ở môi trường vận hành. Trước rollout, thử các liên kết trên origin HTTPS thật, kiểm tra scanner và chính sách rewrite link của SMTP, đo giới hạn tần suất, thử MFA và kiểm tra đăng xuất đa tab. Recovery OTP yêu cầu Site URL chuẩn trùng origin đang mở. Với origin khác, giữ chế độ link hoặc kiểm thử một cấu hình riêng đã duyệt. [Runbook V3](DEPLOYMENT.md#phát-hành-v3-u17)
