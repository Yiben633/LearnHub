# LearnHub V2 · Xác thực

## U09 · Cổng xác thực phát hành

Đối chiếu Site URL, callback allowlist và Confirm email ở từng project. Giữ signup Instructor tắt tới khi flow V2 và thư Gmail của staging đạt. Ghi nhận exact UUID, mailbox đã xác nhận và role Admin duy nhất bên kênh vận hành, không đưa địa chỉ thật vào README, nguồn frontend hoặc ảnh demo. Ghi secret `ADMIN_EMAIL` ở phía vận hành và cấu hình qua hàm private. [Runbook](DEPLOYMENT.md) · [Thiết lập email](EMAIL_SETUP.md)

Backend hiện áp điều kiện identity verified, active và role từ DB. Repo chưa yêu cầu MFA/AAL2 cho quyền Admin. Nếu môi trường triển khai MFA, owner cần kiểm tra enrollment, challenge và enforcement đối với thao tác Admin, bao gồm từ chối phiên chưa đủ cấp. [Supabase MFA](https://supabase.com/docs/guides/auth/auth-mfa)

## U06 · Phiên đăng nhập và quyền

- SDK phát hiện phiên theo tab. AuthProvider chỉ mở portal sau khi `auth.getUser()` xác minh UUID và `get_my_profile` trả profile đúng UUID. Role đến từ RPC. [Supabase getUser](https://supabase.com/docs/reference/javascript/auth-getuser)
- Trạng thái gồm `initializing`, `anonymous`, `loadingProfile`, `unverified`, `authenticated`, `blocked`, `error`, cùng trạng thái recovery và thiếu cấu hình. Thiếu profile đưa tới màn hình lỗi có thể thử lại. Profile bị khóa chuyển tới `/account-blocked`. Phiên hết hiệu lực đưa về login.
- SDK event callback xử lý đồng bộ. Kiểm tra quyền lặp lại khi SDK làm mới token hoặc cập nhật người dùng, khi lấy lại focus hoặc kết nối lại. Khi ứng dụng nhận sự kiện `pageshow` với `persisted=true`, AuthProvider xóa cache riêng tư, bắt đầu lượt kiểm tra profile mới và giữ màn hình chờ xác thực đến khi có kết quả. Portal được mount lại sau khi có quyền hợp lệ nên thay đổi chưa lưu trên màn hình có thể mất. RPC và RLS áp quyền hiện tại trên từng request. [Supabase onAuthStateChange](https://supabase.com/docs/reference/javascript/auth-onauthstatechange)
- TanStack Query dùng prefix `['account', userId]`. Logout, thay danh tính và thay role loại dữ liệu riêng khỏi cache. Các request đang chạy bị hủy hoặc bị loại khi trả kết quả muộn. Layout và UI theo tài khoản được tạo lại khi UUID hoặc role đổi.
- Supabase quản lý token trong `sessionStorage` của từng tab. Reload giữ phiên. Kênh sự kiện SDK riêng mỗi document giúp cách ly khi trình duyệt sao chép tab. Đăng xuất thường dùng scope local, khôi phục mật khẩu dùng global. [Supabase signOut](https://supabase.com/docs/reference/javascript/auth-signout)

## U05 · Email PKCE

`/auth/check-email` hiển thị địa chỉ đã che và cho gửi lại sau 60 giây. Cả xác nhận và recovery dùng `ConfirmationURL` và callback PKCE trong tab yêu cầu. Callback xác nhận dẫn đến login chung. Callback recovery chỉ mở form reset khi SDK xác minh luồng khôi phục. Sau khi đổi mật khẩu, app gọi đăng xuất global. [Cấu hình và nghiệm thu](EMAIL_SETUP.md)

## U04 · Hai luồng đăng ký

- `/register` chuyển đến `/register/student`. Hai form gửi intent cố định theo route. Cả hai dùng Gmail chuẩn hóa và mật khẩu LearnHub tối thiểu 8 ký tự. Đơn vị công tác và chuyên môn của Instructor là metadata tự khai, không tham gia phân quyền. Dự án hiện chưa có điều khoản cần xác nhận.
- Migration U04 yêu cầu Gmail trên mọi Auth identity mới, kể cả client cũ không gửi intent. Người có email ngoài Gmail từ trước vẫn đăng nhập được. U03 lưu role và giữ chỗ Admin như trước; cấu hình Instructor chỉ được bật khi backend và frontend đã sẵn sàng.
- Sau signup, giao diện dùng cùng trạng thái kiểm tra email cho yêu cầu được tiếp nhận và tài khoản trùng. Giao diện không đọc user/identities để đoán tài khoản có tồn tại. Lỗi giới hạn tần suất, mạng và backend hiển thị thông báo thử lại chung. GoTrue trả mã HTTP theo cấu hình Auth; API gốc không có hợp đồng đồng nhất toàn bộ payload hay thời gian phản hồi. [Supabase signUp](https://supabase.com/docs/reference/javascript/auth-signup)
- Phiên và PKCE verifier dùng bộ nhớ của SDK trong tab hiện tại. Sao chép liên kết từ thư và mở trong tab đã gửi yêu cầu, cùng origin LearnHub. Tải lại tab giữ phiên. Sau nâng cấp, phiên V1 còn trong `localStorage` được dọn và người dùng đăng nhập lại nếu cần. [Supabase Auth storage](https://supabase.com/docs/reference/javascript/auth)
- Trước khi mở Instructor signup trên môi trường đích, yêu cầu xác nhận email và tắt cơ chế auto-confirm SMS trong Auth. GoTrue dùng cả hai cài đặt khi quyết định cách trả phản hồi đăng ký trùng. Đăng ký bằng số điện thoại vẫn tắt. Kiểm tra callback allowlist và cấu hình SMTP rồi chạy `private.configure_registration` với `ADMIN_EMAIL` và cờ Instructor `true`. [GoTrue signup](https://github.com/supabase/auth/blob/master/internal/api/signup.go)

## U03 · Hợp đồng đăng ký và bootstrap

`profiles.role` và `profiles.account_status` là nguồn quyền. Supabase Auth giữ địa chỉ email và UUID. Trigger đọc `requested_role` đúng lúc tạo identity. Signup V1 không gửi intent vẫn tạo Student sau khi cấu hình server đã sẵn sàng. Intent rõ phải là `student` hoặc `instructor` và dùng Gmail. Chỉ bật intent Instructor sau khi U04 sẵn sàng. Sửa metadata và thử đăng ký lại không cập nhật profile, role hoặc ghi danh.

Trigger trước khi ghi `auth.users` chặn địa chỉ dành riêng khi signup hoặc đổi email. Trigger dùng lỗi chung; Supabase có thể trả mã khác nhau cho lỗi SQL và signup trùng xử lý trước trigger. U04 cần phản hồi chung ở giao diện và đánh giá luồng tiếp nhận public nếu cần đồng nhất hoàn toàn HTTP responses. U03 không thay SDK gửi confirmation, không bật signup Instructor trong frontend.

### Bootstrap Admin từ môi trường vận hành

1. Trước migration, sao lưu Auth, LMS và object Storage theo [runbook](DEPLOYMENT.md#kế-hoạch-migration-và-bản-sao-lưu-u09). Kiểm tra số Admin, UUID, email Auth, khóa sở hữu và lịch sử. Migration dừng nguyên tử nếu có hơn một Admin. Duyệt danh sách UUID với chủ dự án trước bất kỳ thay đổi role nào.
2. Đặt `ADMIN_EMAIL` trong môi trường server là địa chỉ được chủ dự án chỉ định. Configure reservation trước khi mở signup. Chạy bằng kết nối PostgreSQL của người vận hành đã được ủy quyền. Hàm private không mở cho anon, authenticated hoặc service-role SDK.

   ```sql
   \getenv admin_email ADMIN_EMAIL
   select private.configure_registration(:'admin_email', false);
   ```

3. Tra cứu địa chỉ trong Supabase Auth bằng dashboard hoặc SDK Admin từ server. Nếu đã có UUID, không tạo bản ghi mới. Xác minh người vận hành và quyền sở hữu hộp thư. Khi gặp identity cũ, cần duyệt collision trước khi dùng tham số `p_allow_legacy => true`. Địa chỉ chỉ chuẩn hóa trim/lowercase.
4. Nếu chưa có identity, sinh một UUID ngẫu nhiên và đặt vào biến server `ADMIN_USER_ID`. Duyệt trước UUID này bằng lệnh dưới, sau đó dùng Auth Admin API từ server để gọi `createUser({ id: uuid, email, password, email_confirm: false })`, với `email` lấy từ `ADMIN_EMAIL` và mật khẩu ngẫu nhiên sinh riêng. Public signup không được chọn UUID. Tiếp theo gọi `auth.resend({ type: 'signup', email })`. Chủ hộp thư mở liên kết thật để Auth ghi `email_confirmed_at`. Giữ mật khẩu ngẫu nhiên trong môi trường tin cậy hoặc thay qua recovery đã xác minh. [Supabase Auth Admin create user](https://github.com/supabase/auth/blob/master/internal/api/admin.go)

   ```sql
   \getenv admin_user_id ADMIN_USER_ID
   select private.authorize_admin_identity(:'admin_user_id'::uuid);
   ```
5. Đặt `ADMIN_USER_ID` theo UUID của identity đã xác minh. Sau đó chạy lệnh dưới. Lần đầu trả true và ghi audit, chạy lại trả false. Nên bật MFA cho Admin trước khi dùng hệ thống thật.

   ```sql
   \getenv admin_user_id ADMIN_USER_ID
   select private.bootstrap_admin(:'admin_user_id'::uuid);
   ```

   Với collision đã được duyệt, người vận hành gọi cùng hàm với tham số thứ hai `true`. Phục hồi Admin cần quy trình vận hành tin cậy. Profile bị thiếu được trả PT404 và không fallback role. Dùng `private.repair_student_profile(uuid)` cho identity verified đã được xác nhận là Student; trường hợp Instructor hoặc Admin phải kiểm tra vai trò gốc trước khi sửa.

### Triển khai và phục hồi dữ liệu

- Sao lưu có mã hóa theo quy trình của môi trường đích, bao gồm Auth, dữ liệu LMS và cấu hình Storage cần phục hồi. Kiểm tra restore trong môi trường cách ly rồi ghi lại số lượng và UUID của profile, khóa học, ghi danh và kết quả. Chụp trạng thái Auth email confirmation và kiểm tra các tích hợp dùng quyền ghi trực tiếp lên profile trước khi áp dụng.
- Áp dụng migration tiến tới, cấu hình `ADMIN_EMAIL`, bootstrap hoặc tiếp nhận Admin đã xác minh, rồi kiểm tra lại các số liệu và luồng V1. Giữ Auth bật xác nhận email và để `instructor_signup_enabled=false` đến khi luồng U04 sẵn sàng. Kiểm tra quyền từng actor trước khi mở lại signup. Quy trình có sẵn cho local; mọi migration remote cần phê duyệt riêng.
- Nếu cần ngừng rollout, tắt đăng ký Instructor qua `private.configure_registration` và có thể tạm tắt signup trong Auth. Giữ dữ liệu, audit và ranh giới từ chối tài khoản bị khóa. Chuẩn bị migration bù sau review nếu cần thay SQL. Sao lưu lại ghi nhận phát sinh sau mốc snapshot trước khi cân nhắc phục hồi để tránh mất tiến độ học.

### Chạy kiểm thử U03 local

Tạo thư mục làm việc Supabase riêng với project ID `learnhub-u03-audit-recheck`, API 56321, PostgreSQL 56322, shadow DB 56320 và Mailpit 56324. Dùng các migration trong repo, tắt seed V1, bật Storage và xác nhận email, dùng Mailpit thay SMTP Gmail. Script cần database thử mới chưa có Admin và chỉ kết nối các cổng cùng tên container này.

```powershell
$u03Status = supabase --workdir $u03Workdir status -o json | ConvertFrom-Json
$env:LEARNHUB_U03_PUBLISHABLE_KEY = $u03Status.PUBLISHABLE_KEY
$env:LEARNHUB_U03_SECRET_KEY = $u03Status.SECRET_KEY
npm.cmd run test:authority:local
```

Dùng `ANON_KEY` và `SERVICE_ROLE_KEY` từ cùng output nếu CLI chỉ có tên cũ. Thư và tài khoản trong lần chạy này là fixture tổng hợp, không gửi Gmail thật.

Có thể dùng stack mới với cổng riêng bằng cách đặt `LEARNHUB_U03_URL`, `LEARNHUB_U03_MAILBOX` và `LEARNHUB_U03_DB_CONTAINER` trỏ đến stack thử nghiệm trên loopback. Suite hiện tại cần toàn bộ migrations tới U07. Suite tự bootstrap Admin tổng hợp trên database sạch.

## Baseline V1

- `src/features/auth/pages/auth-pages.tsx` gửi email đã nhập qua `services/auth-service.ts` vào Supabase SDK. `supabase/config.toml` bật xác nhận email local. UI hiển thị địa chỉ nhận và có shortcut Mailpit hoặc Gmail theo cấu hình. SMTP Gmail trong repository vẫn là mẫu chú thích.
- `private.provision_profile()` trên `auth.users` tạo role Student. `profiles.id` là UUID có FK Auth. `get_my_profile()` cấp role từ DB; `AuthProvider` đợi session và profile; `auth-guards.tsx` kiểm tra role trước khi mở portal.
- `redirects.ts` giới hạn đích nội bộ; callback giữ PKCE; recovery có feature flag. Logout và đổi identity dọn dữ liệu theo scope. Kiểm tra lại baseline với luồng suspended/lazy trong U06.
- Khoảng trống V2 gồm hai signup, trạng thái blocked, dự trữ Admin phía server, resend, trạng thái callback chi tiết và vận hành gửi email thật.

## Hợp đồng đề xuất cho U03–U06

1. Signup Student và Instructor có route riêng. Server chỉ nhận hai intent public, xác thực domain Gmail ở signup mới, và lưu role đúng một lần trên bản ghi được bảo vệ. DB là nguồn quyền. Auth metadata có thể mang intent lúc tạo nếu dùng hook/trigger, không dùng để quyết định quyền khi chạy.
2. Normalize trim/lowercase, giữ dấu chấm và plus suffix; danh tính do Supabase quản lý theo UUID. Signup trùng không thay role hay profile. Cùng một phản hồi công khai cho các trường hợp đủ điều kiện hiển thị kiểm tra hộp thư, tránh cho biết địa chỉ đã tồn tại hay được dành riêng. Xác minh cả status, body và hành vi trực tiếp của public Auth API trước khi chọn hook hay endpoint.
3. Login có một form, dùng mật khẩu LearnHub. Giữ legacy email hợp lệ đã tồn tại. Chờ session + profile đáng tin cậy trước khi render. Session hợp lệ nhưng profile thiếu hoặc lỗi vào màn hình retry/help. Blocked vào màn hình riêng, giữ API deny. Sai role trả 403; route không tồn tại trả 404.
4. Provision Admin chỉ trong môi trường tin cậy. Người vận hành đặt `ADMIN_EMAIL` ở server, đối chiếu với `auth.users.email` và trạng thái xác thực, duyệt collision trước khi bind UUID, ghi audit và bảo vệ Admin duy nhất. Cấu hình địa chỉ quản trị thuộc runbook vận hành. MFA Admin là quyết định kiểm chứng ở U03/U06.
5. Email callback xử lý hợp lệ, hết hạn, dùng lại, thiếu verifier hoặc sai trình duyệt. Gửi lại giới hạn qua Supabase, UI trình bày cooldown. Không lưu password/token trong client state. Khi logout, đổi identity/role hoặc bắt đầu recovery, dọn scope auth query và hạn chế request cũ ghi lại cache.

Supabase Before User Created có thể chặn tạo tài khoản nhưng lỗi trả từ hook có thể xuất hiện trong phản hồi Auth. U03 phải chứng minh hành vi công khai nhất quán bằng kiểm thử API. Nếu hook không đáp ứng, cần xác định cơ chế server-controlled và đóng đường signup công khai tương ứng trước khi mở rollout. [Supabase Auth hook](https://supabase.com/docs/guides/auth/auth-hooks/before-user-created-hook)

Kết quả kiểm chứng U03 được ghi trong báo cáo test; U04–U06 tiếp tục theo hợp đồng thiết kế. [Quyền server](ROLE_PERMISSIONS.md) · [Email](EMAIL_SETUP.md) · [Kết quả U03](UPGRADE_V2_TEST_REPORT.md#u03--nguồn-quyền-và-đăng-ký)
