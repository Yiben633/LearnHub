# V4 U18–U24 · Auth email và giao diện Admin

## Phạm vi và hiện trạng U18

V4 thay OTP đổi mật khẩu trong hồ sơ bằng email recovery của Supabase, giữ đăng ký Student/Instructor/Admin và quyền do backend cấp. Trước sửa, recovery dùng PKCE tại `/auth/callback`, yêu cầu mở tab gốc; hộp thoại hồ sơ dùng mã 6 số; phiên Auth lưu theo tab; menu Admin hiện mục yêu cầu quản trị. SDK theo lockfile là `@supabase/supabase-js` 2.x. Supabase client duy nhất xử lý phiên; `detectSessionInUrl: false` và callback được ứng dụng xử lý. `vercel.json` có SPA rewrite và header cho callback. Ngày 2026-12-11, Vercel CLI xác nhận project `bin-b827/learn_hub`, production branch `main` và alias `learnhub-omega.vercel.app`. Repo đặt `deploymentEnabled.main=false`, nên push không tự phát hành domain.

## Thiết kế và file U19–U22

- Signup giữ token-hash fragment tại `/auth/confirm`, trang xác nhận trung gian có thao tác người dùng, `verifyOtp` gốc và kiểm tra `getUser` cùng role/status từ RPC được bảo vệ. SDK lưu phiên dùng chung localStorage để tab đăng ký cùng origin nhận sự kiện Auth; trang chờ hiển thị địa chỉ nhận thư và chỉ tự đi tiếp khi email của phiên khớp email đã yêu cầu. Admin chưa cấp quyền đến trạng thái chờ.
- Forgot và profile gửi email recovery tới `/auth/recovery`. Template Recovery dùng `TokenHash` trong fragment và nút “Đặt lại mật khẩu”. Trang callback không tự tiêu thụ link khi tải trước; người dùng bấm xác nhận rồi SDK gọi `verifyOtp(type: 'recovery')`, kiểm tra `getUser` và chuyển sang `/reset-password`. Callback xóa fragment khỏi URL. Refresh sau callback không tái cấp quyền từ session thường; cần mở lại link chưa dùng hoặc yêu cầu link mới.
- Tab recovery nhận link là nơi có quyền mở form reset. Tab chờ cùng origin nhận thay đổi phiên nhưng không tự cấp quyền reset vì Supabase không cung cấp bằng chứng mục đích recovery cho tab ấy. UI hướng dẫn tiếp tục ở tab xác nhận. Sau `updateUser(password)` thành công, ứng dụng sign out global và về login. Secure password change/current password/MFA của provider vẫn được giữ; cần thử cấu hình hosted thực tế.
- Hồ sơ gửi link đến email đăng nhập đã xác minh, sau đó sign out local. Form reset dùng RHF/Zod, hai ô mật khẩu và hai nút hiện/ẩn độc lập. Menu Admin bỏ “Yêu cầu quản trị”; route `/admin/registration-requests` vẫn được guard Admin bảo vệ làm kênh xử lý yêu cầu chờ. Không có thay đổi bảng, RPC, role hoặc migration.

## Cấu hình U23 trước khi phát hành

1. Xác minh project ref, origin HTTPS production/staging, migration history và alias Vercel. Cấu hình Site URL đúng origin, allowlist `/auth/confirm`, `/auth/recovery`, và `/auth/callback` cho link cũ. Kiểm tra deep link và header `no-store`, `no-referrer` thực tế.
2. Bật Confirm email. Dùng template `supabase/templates/confirmation.html` và `supabase/templates/recovery.html` đồng bộ với artifact. Chọn SMTP đã xác minh domain/sender, kiểm tra Auth Logs, rate limit và tắt link tracking rewrite. Không đưa SMTP hay service role vào build/browser.
3. Cờ `VITE_AUTH_RECOVERY_ENABLED=true` chỉ dùng sau khi thử sender, link, Secure password change và redirect trên staging được duyệt. Artifact Vercel phải build lại khi đổi cờ. Duy trì route Admin được bảo vệ cho người vận hành có quyền duyệt yêu cầu, hoặc thiết lập quy trình provision Admin tin cậy riêng trước khi bỏ route.
4. Theo `docs/DEPLOYMENT.md`, giữ backup/restore và artifact rollback; không apply migration remote, push hay deploy trong lượt V4 này.

## Kiểm thử U24

Trạng thái ghi trong `docs/PROGRESS.md`. Chưa có bằng chứng Gmail thật, staging hoặc production trong lượt này; không coi cấu hình local là bằng chứng hosted. Cần nghiệm thu email Student/Instructor/Admin, hai tab, link sai/hết hạn/dùng lại, đổi mật khẩu qua profile từng vai trò, MFA/current password, RLS và không hồi quy portal trước khi phát hành.
