# Learn365 V4 — Nâng cấp xác thực email và giao diện quản trị

## Prompt dành cho coding agent (áp dụng trực tiếp trên repository hiện tại)

Bạn là kỹ sư React/TypeScript và Supabase. Đọc AGENTS.md, package.json, cấu trúc src, supabase, vercel.json và đặc tả V3 hiện hành. Kiểm tra git status, xác định đúng branch và bảo toàn thay đổi của người dùng. Tiếp tục nâng cấp Learn365/LearnHub đang có, không tạo lại dự án. V4 thay thế phần OTP nhập tay cho luồng đổi/khôi phục mật khẩu thông thường bằng liên kết xác nhận email gốc của Supabase; không làm suy yếu yêu cầu xác thực lại do nhà cung cấp thực thi. Giữ nguyên mascot, theme, nền động, các portal, nội dung và các tính năng khác. Không xóa dữ liệu hoặc migration cũ. Không deploy/push hoặc chỉnh cấu hình production nếu chưa được người dùng cho phép.

## U18 — Kiểm tra hiện trạng

- Tìm toàn bộ auth client/provider/store, route guard, đăng ký theo vai trò, đăng nhập, callback, quên/đổi mật khẩu, trang reset và menu/admin request. Đối chiếu phiên bản Supabase SDK, cấu hình flowType, detectSessionInUrl, persistSession, storage, redirect URL và email template. Không đoán tên file/route khi chưa đọc source.
- Xác định origin production thực tế từ cấu hình Vercel. Báo cáo trước đây ghi https://learnhub-omega.vercel.app; chỉ dùng nếu vẫn là deployment chính. Dùng URL localhost theo port thực tế. Không hardcode localhost trong email production.
- Tái sử dụng singleton Supabase client; tránh tạo nhiều client cạnh tranh xử lý callback. Tách trạng thái xác thực ban đầu, chờ email, đang xác minh, recovery, đã xác thực, chờ cấp quyền, lỗi và bị khóa.

## U19 — Xác nhận đăng ký bằng Gmail/email

1. Gọi `supabase.auth.signUp({ email, password, options: { emailRedirectTo: callbackUrl, data: safeRegistrationMetadata } })`. Metadata từ client chỉ là dữ liệu hồ sơ/yêu cầu, không cấp quyền quản trị. Kiểm tra Confirm email đã bật trên Supabase. Không yêu cầu OTP nhập tay cho luồng này.
2. Khi gửi thành công, giữ trang đăng ký ở trạng thái chờ email, hiển thị địa chỉ email, hướng dẫn mở Gmail, nút gửi lại và đổi email. Gửi lại bằng API phù hợp (ví dụ `auth.resend({ type: 'signup', email, options: { emailRedirectTo: callbackUrl } })`); chống bấm lặp, xử lý rate limit thực tế. Không lưu mật khẩu vào storage và không gửi mail tự động liên tục.
3. Email Confirm signup chứa nút “Xác nhận tài khoản”. Link phải tới callback hợp lệ, không điều hướng nhầm login. Xử lý link hết hạn, đã dùng, sai loại, token lỗi và tài khoản không khớp. Tạo session thực qua SDK trước khi chuyển trang.
4. Chọn một luồng callback phù hợp SDK/config thực tế. Nếu dùng template token_hash, link cố định dạng `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`, gọi `auth.verifyOtp({ token_hash, type: 'email' })` sau khi kiểm tra tham số. Nếu cần chống trình quét email tiêu thụ link, dùng trang xác nhận trung gian có thao tác người dùng và không verify khi prefetch. Nếu giữ ConfirmationURL mặc định, xử lý PKCE bằng `exchangeCodeForSession` hoặc implicit bằng cơ chế SDK tương ứng. Không gọi verify/exchange hai lần hoặc để cả SDK và code thủ công cạnh tranh xử lý một callback. Kiểm tra hỗ trợ luồng mở email trên browser khác (PKCE thường cần verifier ở browser gốc; token_hash là phương án nếu phù hợp).
5. Sau thành công, dùng `getUser()` và nguồn vai trò/trạng thái do backend bảo vệ, kiểm tra email xác nhận, trạng thái tài khoản và quyền. Điều hướng bằng replace đến dashboard thực tế của student/instructor/admin. Admin chưa được cấp quyền không được vào admin dashboard; tài khoản bị khóa không được truy cập.
6. Tab đăng ký ban đầu cùng origin/browser profile phải tự nhận phiên chia sẻ qua Supabase Auth. Subscribe `onAuthStateChange` một lần, callback nhẹ, chuyển việc đọc profile/getUser ra khỏi callback bằng effect/queue để tránh deadlock. Có thể bổ sung BroadcastChannel hoặc storage event chỉ làm tín hiệu “auth changed”, không truyền token hoặc mật khẩu; khi nhận tín hiệu, kiểm tra lại session/user và đối chiếu email/user ID đang chờ, chỉ điều hướng khi thực sự đúng tài khoản. Không tin payload broadcast hay localStorage như chứng cứ xác thực. Khi tab lấy lại focus, recheck nếu cần; unsubscribe khi unmount. Không dùng polling dày. Không cố đóng tab bằng JS nếu browser không cho phép. Khác browser/device: xử lý phiên tại nơi mở link, tab gốc hiển thị hướng dẫn đăng nhập lại nếu không có phiên hợp lệ; không chuyển token giữa thiết bị.

## U20 — Quên mật khẩu và đổi mật khẩu qua email

- Quên mật khẩu: dùng `auth.resetPasswordForEmail(email, { redirectTo: recoveryCallbackUrl })`. Phản hồi chung không tiết lộ email có tồn tại hay không. Giữ trang nhập email ở trạng thái chờ, cho gửi lại có giới hạn.
- Đổi mật khẩu khi đã đăng nhập: lấy email từ user đã được xác minh, không cho đổi sang email khác trong luồng này. Nút “Đổi mật khẩu” trong hồ sơ gửi liên kết recovery đến đúng tài khoản. Không gọi updateUser(password) ngay trước xác minh. Thông báo trạng thái gửi email và chờ xác nhận như trang quên mật khẩu.
- Template Reset password riêng: nút “Đặt lại mật khẩu”. Nếu dùng token_hash flow, `{{ .SiteURL }}/auth/recovery?token_hash={{ .TokenHash }}&type=recovery` và `auth.verifyOtp({ token_hash, type: 'recovery' })`. Nếu giữ ConfirmationURL, nhận callback recovery thông qua SDK theo đúng flow đã chọn; phân biệt PASSWORD_RECOVERY với SIGNED_IN thông thường, không coi session đăng nhập bình thường là bằng chứng vừa xác nhận email. Xử lý callback và cross-tab như U19 nhưng giữ mục đích recovery riêng.
- Khi email được xác nhận, tab mở link vào trang đặt lại mật khẩu. Tab chờ ban đầu cùng browser/origin cũng chuyển vào trang reset khi có session recovery hợp lệ đúng tài khoản. Chỉ truyền tín hiệu điều hướng giữa tab; xác minh lại danh tính/phiên và trạng thái recovery do luồng xác thực tạo ra. Nếu không thể xác minh mục đích recovery một cách đáng tin cậy ở tab chờ, chỉ hiển thị “Đã mở liên kết, vui lòng tiếp tục ở tab xác nhận” thay vì bỏ qua bảo mật. Không dùng `?type=recovery`, cờ localStorage hoặc session bất kỳ làm quyền đặt lại mật khẩu.
- Recovery route ưu tiên hơn auto-redirect dashboard; không để AuthGuard đá người dùng về trang chính. Xử lý refresh, back, mở nhiều tab, callback lỗi, đổi tài khoản, timeout và replay. Một lần reset thành công/hủy phải vô hiệu hóa trạng thái UI recovery ở các tab. Không truyền token/mật khẩu qua BroadcastChannel, URL tự tạo, log hoặc analytics. Xóa tham số nhạy cảm khỏi URL sau xác minh, hạn chế referrer và tài nguyên bên thứ ba trên callback.
- Sau xác minh thành công và kiểm tra đúng danh tính, gửi `auth.updateUser({ password: newPassword })`; xử lý yêu cầu current password/nonce/MFA của Supabase nếu cấu hình yêu cầu. Không vô hiệu hóa Secure password change để né lỗi. Hiện thông báo thành công chỉ khi API trả thành công. Đăng xuất phiên recovery, điều hướng về đăng nhập để dùng mật khẩu mới; kiểm tra mật khẩu cũ bị từ chối. Dọn trạng thái/caches nhạy cảm và kiểm tra chính sách thu hồi phiên theo SDK/provider.
- Yêu cầu email mỗi lần đổi mật khẩu là chính sách của luồng giao diện này; không tuyên bố mọi lời gọi trực tiếp Auth API đều bắt buộc link nếu Supabase không thực thi điều đó. Nếu yêu cầu bắt buộc ở cấp máy chủ, đánh giá khả năng provider và thiết kế riêng, không giả lập bảo mật ở client.

## U21 — Giao diện đặt lại mật khẩu

- Hai input “Mật khẩu mới” và “Xác nhận mật khẩu mới” mặc định type=password, mỗi input có nút Eye/EyeOff độc lập, `type="button"`, aria-label tiếng Việt, hỗ trợ bàn phím, `autoComplete="new-password"`. Nút không submit form và không làm mất nội dung khi đổi trạng thái.
- Tái sử dụng Input/Button và icon hiện tại (lucide-react nếu repo đã dùng). Sử dụng RHF + Zod theo cấu trúc có sẵn, kiểm tra chính sách mật khẩu thực của Supabase và hai giá trị khớp. Hiển thị lỗi theo trường; khóa submit khi đang xử lý, chống gửi hai lần; reset không hợp lệ/hết hạn có nút gửi link mới.
- Giữ theme, bố cục, mascot và responsive. Không render mật khẩu ở console, notification, analytics, localStorage hoặc URL. Kiểm tra viewport 360/390/768/1440.

## U22 — Loại bỏ mục “Yêu cầu quản trị” khỏi giao diện admin

- Xóa mục menu/sidebar, icon, badge đếm yêu cầu, shortcut/dashboard card, breadcrumb và link UI liên quan; kiểm tra menu mobile và desktop, điều chỉnh thứ tự menu, loại import/query không còn dùng. Không để route mồ côi; nếu bỏ cả trang UI, chuyển route cũ tới trang phù hợp hoặc 404 theo quy ước hiện có.
- Giữ các mục tổng quan, người dùng, danh mục, khóa học, kiểm duyệt và hồ sơ hiện có. Không xóa bảng/record admin_requests, RPC, RLS hoặc quyền backend chỉ vì ẩn UI. Không cho phép tự cấp quyền admin từ form công khai, metadata hay email domain.
- Nếu đăng ký admin công khai ở V3 vẫn tồn tại, bảo toàn trạng thái chờ và luồng cấp quyền bởi người có thẩm quyền qua kênh quản trị được bảo vệ hiện có; nếu xóa UI duyệt khiến không còn đường cấp quyền, báo rõ và đề xuất quy trình provision admin tin cậy ngoài menu. Không tự bỏ đăng ký admin, tự duyệt yêu cầu, sửa role hoặc xóa dữ liệu khi chưa được yêu cầu.

## U23 — Cấu hình Supabase/Vercel cần xác nhận

- Authentication > URL Configuration: Site URL là origin production thật; Redirect URLs chứa callback xác nhận và recovery/reset theo route thực tế (HTTPS production, localhost dev phù hợp). Kiểm tra Vercel SPA rewrite để mở trực tiếp URL callback không 404.
- Authentication > Providers > Email: bật email confirmation. Email Templates: Confirm signup và Reset password là hai template riêng. Dùng ConfirmationURL hoặc token_hash nhất quán với flow; nếu tùy chỉnh template cần SMTP tùy chính sách Supabase hiện hành. Không gửi mã tự tạo.
- Cấu hình custom SMTP (ví dụ Resend/Brevo hoặc dịch vụ được doanh nghiệp duyệt), xác thực sender/domain, kiểm tra rate limits và Auth Logs, tắt tracking rewrite link. SMTP mặc định hạn chế địa chỉ nhận và tần suất; không tuyên bố Gmail nhận thư thật nếu chưa test. Không đưa SMTP password/service role vào VITE_*, code, commit hoặc log. Không tắt email confirmation vì lỗi gửi mail.
- Ví dụ HTML template token_hash (chỉ khi chọn flow tương ứng; callback phải tồn tại):

Confirm signup:
```html
<h2>Xác nhận tài khoản Learn365</h2>
<p>Vui lòng xác nhận địa chỉ email để hoàn tất đăng ký.</p>
<p><a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&amp;type=email">Xác nhận tài khoản</a></p>
<p>Nếu bạn không yêu cầu đăng ký, hãy bỏ qua email này.</p>
```

Reset password:
```html
<h2>Đặt lại mật khẩu Learn365</h2>
<p>Vui lòng sử dụng liên kết dưới đây để đặt mật khẩu mới.</p>
<p><a href="{{ .SiteURL }}/auth/recovery?token_hash={{ .TokenHash }}&amp;type=recovery">Đặt lại mật khẩu</a></p>
<p>Nếu bạn không yêu cầu thay đổi mật khẩu, hãy bỏ qua email này.</p>
```

## U24 — Kiểm thử nghiệm thu

- Đăng ký học viên/giảng viên, email thật đến Gmail thử nghiệm được phép, bấm link, đúng dashboard, tab gốc tự điều hướng, refresh không lặp; admin chưa cấp quyền vẫn bị chặn.
- Quên mật khẩu và đổi mật khẩu trong profile từng vai trò: email đến, link vào reset, tab chờ đồng bộ đúng tài khoản, không vào dashboard trước khi đổi, eye toggle độc lập, validation, mật khẩu mới đăng nhập được và mật khẩu cũ không được.
- Link hết hạn, dùng lại, sai type, lỗi network/SMTP, resend/rate limit, browser profile khác, account khác đã đăng nhập, callback reload, direct reset URL không có recovery hợp lệ, thử giả broadcast hoặc client metadata, RLS và truy cập trái quyền.
- Admin không còn mục Yêu cầu quản trị ở desktop/mobile, direct route cũ có hành vi đúng, không tự cấp quyền admin; các chức năng học tập/quản lý khác không bị hồi quy.
- Chạy lint, typecheck, test, build theo scripts trong package.json; bổ sung test cho auth callback và form; kiểm tra local/staging/production riêng. Không ghi PASS cho ca email thật hay deploy chưa chạy. Không gửi email hàng loạt, chỉ dùng tài khoản thử nghiệm được phép.
- Báo cáo cuối: nguyên nhân lỗi thực tế, file sửa, cấu hình Supabase/Vercel cần người dùng thực hiện, kết quả từng ca PASS/FAIL/NOT RUN, rủi ro còn lại. Không chứa bí mật hoặc thông tin xác thực.

## Tài liệu chính thức
- https://supabase.com/docs/guides/auth/passwords
- https://supabase.com/docs/guides/auth/auth-email-templates
- https://supabase.com/docs/reference/javascript/auth-verifyotp
- https://supabase.com/docs/reference/javascript/auth-resetpasswordforemail
- https://supabase.com/docs/guides/auth/auth-smtp

## Lệnh giao việc ngắn

Đọc file này và đặc tả V3 hiện hành. Triển khai U18–U24 vào source code hiện có, không chỉ viết kế hoạch. Kiểm tra file/route/SDK thật trước khi sửa, giữ bảo mật và thiết kế hiện tại. Chạy các kiểm thử có thể chạy, cung cấp diff và báo cáo PASS/FAIL/NOT RUN. Không push/deploy nếu chưa được cho phép.
