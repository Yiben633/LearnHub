# LearnHub V3 · Bảo mật và điều kiện phát hành

## Ranh giới đã kiểm tra

- `private.actor_role`, `private.verified_actor` và `private.require_role` đọc Auth đã xác minh cùng profile active/ownership. Policies tự đọc hồ sơ theo UUID, scope khóa và ghi danh. `private.quiz_answer_keys` cách ly khỏi tệp API công khai. RPC cấp quyền Instructor V1 đã bị thu hồi quyền chạy từ các client. [Grants/RLS](../supabase/migrations/20261130000200_learnhub_access.sql) · [Authority V2](../supabase/migrations/20261203000100_account_authority.sql) · [Quyền portal](../supabase/migrations/20261203000300_portal_account_management.sql)
- `private.registration_settings`, `private.authorize_admin_identity`, `private.bootstrap_admin` và audit riêng bảo vệ UUID Admin gốc. U11 nhận intent `admin` qua bảng yêu cầu riêng. Quyền quản trị chỉ được cấp khi RPC duyệt đã xác minh quyền của người duyệt và danh tính người được duyệt. Migration yêu cầu bằng chứng UUID root khi DB đã có Admin V2. Giữ địa chỉ dành riêng trong cấu hình vận hành. [Bootstrap](AUTH_V2.md#bootstrap-admin-từ-môi-trường-vận-hành)
- Worker chỉ precache allowlist tĩnh cùng origin (`credentials: 'omit'`), bỏ Auth/API/Storage và request có Authorization/Range, dùng fallback offline riêng cho navigation. `AuthProvider` dọn private query theo UUID khi đổi phiên. Mọi avatar, hồ sơ, URL ký, trạng thái phê duyệt và mật khẩu/OTP giữ network-only. [Service Worker](../build/service-worker.js) · [Vite config](../vite.config.ts) · [AuthProvider](../src/features/auth/auth-provider.tsx)

## Production · Bằng chứng chỉ đọc trong U10

Supabase có 11 migration, 1 identity xác minh khớp cấu hình dự trữ, **0 Admin active**, chưa có bucket `avatars`, và cờ đăng ký Instructor đang tắt. `config diff` chỉ đọc xác nhận Site URL `https://learnhub-omega.vercel.app`, redirect chính xác `/auth/callback`, signup bật và Confirm email bật. Custom SMTP đã bật. Email OTP của provider hiện **8 chữ số**, Secure password change và Require current password đều **tắt**. Độ dài và hạn nonce `reauthenticate()` thực tế chưa đo. Không chỉnh cấu hình trong U10. [Bằng chứng](V3_TEST_REPORT.md) · [Cấu hình Supabase](https://supabase.com/docs/guides/local-development/cli/config)

Owner cần duyệt chính sách sender/SMTP, inbox thử, redirect HTTPS cho từng môi trường, yêu cầu mật khẩu hiện tại, secure password change, mật khẩu mạnh, TTL, rate limits, bucket/Storage backup và secrets runtime. Bảo toàn Gmail SMTP, callback V2, đăng ký Student hiện có và quy trình khôi phục trong quá trình chuyển đổi. Giữ `service_role`, token CLI, SMTP Apps Password ở phía vận hành. `VITE_*` chỉ nhận các biến công khai đã allowlist. MFA/AAL2 cho Admin là gate cần thiết kế và xác minh riêng trên phía server; hiện chưa được thực thi tại các RPC như một điều kiện tổng quát.

Brief V3 do owner cung cấp hiện có định danh hộp thư Admin và chưa được Git theo dõi tại thời điểm audit. Nếu đưa brief vào repository công khai, bản xuất bản cần dùng tham chiếu `ADMIN_EMAIL`. Giá trị thật tiếp tục được đối chiếu trong môi trường vận hành và việc cấp quyền vẫn gắn với UUID đã xác minh.

| Việc cần owner duyệt trước production | Bằng chứng khi bàn giao                                                                                                                          |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Auth domain và mẫu thư                | Site URL và từng callback HTTPS chính xác, kiểm thử callback V2 và V3 trong thời gian chuyển tiếp.                                               |
| SMTP và hộp thư thử                   | Sender được provider chấp nhận, thử gửi/nhận có phép, xác nhận redirect và giữ nguyên Confirm email.                                             |
| Mật khẩu và OTP                       | Quyết định cho Secure password change, current password, MFA, độ dài/TTL/rate limit dựa trên kết quả thử provider thật.                          |
| Storage và dữ liệu                    | Duyệt bucket riêng, quyền owner, kiểm tra tệp và thời hạn URL ký. Khôi phục thử dữ liệu cùng các object trước cutover.                           |
| Bí mật và quyền root                  | Đặt credential ở runtime/kho bí mật phù hợp, xác minh UUID root trong môi trường vận hành, chưa mở duyệt Admin khi chưa có Admin được bootstrap. |

## U16 · Ranh giới mật khẩu

Auth local thực thi mật khẩu hiện tại ở cập nhật trực tiếp. Phiên mới có thể bỏ qua nonce ở API của Supabase. Giao diện đổi mật khẩu từ hồ sơ chọn Recovery OTP của provider và kiểm tra hai phiên theo UUID. Phiên recovery có bằng chứng email gốc. Việc thu hồi refresh sessions được yêu cầu từ phiên recovery vì phiên ban đầu có thể đã bị vô hiệu hóa. JWT đang lưu hành phụ thuộc thời hạn của Auth.

Admin cần AAL2 của SDK trong luồng hồ sơ. Chính sách MFA và quyền truy cập trực tiếp hosted phải do owner cấu hình và nghiệm thu ở môi trường được phép. Cấu hình tiền kiểm U10 ở trên là bằng chứng lịch sử. U16 chưa xác nhận thiết lập hosted, SMTP bên ngoài, quyền MFA thực tế hoặc chính sách mật khẩu tối thiểu 12 ký tự. [Luồng xác thực](V3_AUTH_FLOW.md#u16--bảo-mật-mật-khẩu)

## Guardrail U11–U17

U11 đã thay index một Admin của V2 bằng UUID Admin gốc được bảo vệ trong cấu hình private. Hai bảng private lưu yêu cầu Admin và điều khoản. Cả hai bật RLS và thu hồi quyền trực tiếp của client. Tài khoản yêu cầu chưa duyệt không có `profiles.role`. RPC duyệt khóa bản ghi yêu cầu và danh tính Auth, rồi cập nhật quyền và audit trong cùng giao dịch. Phiên Admin phải còn hiệu lực và mới trong 15 phút hoặc đã đạt AAL2. Các kiểm tra này đã được diễn tập ở Supabase local, còn AAL2 hosted thuộc đợt nghiệm thu sau. [Báo cáo U11](V3_TEST_REPORT.md#u11--đăng-ký-và-duyệt-admin)

| Kịch bản            | Tiêu chí kiểm thử                                                                                                                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Signup và cấp quyền | Role/status từ DB; admin metadata tùy ý bị từ chối, yêu cầu chờ duyệt không đọc được tài nguyên portal, không đổi trạng thái từ client, duplicate không ghi đè identity/role; reserved UUID giữ nguyên |
| Admin duyệt/từ chối | Quyền verified/active, đã có quyền server, audit và transaction; race/retry không tạo thêm role; thao tác blocked/old JWT bị từ chối tại RLS/RPC                                                       |
| Callback            | Phiên thật và đúng UUID; không open redirect, không trộn token signup/recovery, token hết hạn/đã dùng, scanner, tab mới và account đã đăng nhập khác; URL sạch/referrer và phản hồi đúng               |
| Hồ sơ/avatar        | A/B không đọc hoặc ghi chéo; Admin không sửa quyền hoặc email qua form; không rò email, mã, URL ký ra catalog; file hỏng/MIME giả/quá dung lượng; thay ảnh thất bại giữ tham chiếu cũ                  |
| Mật khẩu            | Direct Auth có phiên mới/cũ, OTP thiếu/sai, số 0 đầu, mã hết hạn/đã dùng, lỗi/rate limit, mật khẩu hiện tại, account mismatch; chỉ báo thành công theo phản hồi provider                               |
| Hồi quy và riêng tư | Catalog, quyền preview/enroll, progress, quiz, moderation, PWA offline, logout/account switch; không cache data hoặc media private, không gửi OTP đến inbox thật chưa được phép                        |
| Responsive và a11y  | 360/390/768/1440 px, focus/keyboard, giảm chuyển động, menu/modal trên lớp trang trí, theme sáng/tối nếu có, skeleton/empty/error và không bịa số đo trước/sau                                         |

Trước mỗi migration, kiểm tra ledger và dữ liệu trên bản sao, xác nhận projection public, giữ ngoại khóa, ghi bằng chứng quyền từ API và local/staging. Không dùng tắt RLS, service key trên client, hoặc phụ thuộc metadata để vượt trường hợp provider chưa hỗ trợ. [Kế hoạch rollout](V3_PLAN.md) · [Hồ sơ](V3_PROFILE_SCHEMA.md)

## U17 · Điều kiện an toàn khi phát hành

Thử SDK bằng publishable key và phiên của từng vai trò. Chỉ script fixture chạy riêng mới dùng khóa vận hành để dựng dữ liệu hư cấu. Trước cutover, xác nhận callback `no-store` và `no-referrer`, worker chỉ lưu tài nguyên công khai, URL ký giới hạn người dùng, xác thực đa yếu tố Admin, sender đã xác minh và khả năng khôi phục DB/Storage. Môi trường hosted chỉ được thử sau khi có phạm vi và inbox do owner duyệt. [Báo cáo tích hợp](V3_TEST_REPORT.md#u17--tích-hợp-và-sẵn-sàng-phát-hành) · [Runbook](DEPLOYMENT.md#phát-hành-v3-u17)

Migration U17 cho phép người vận hành dùng Supabase Auth khóa Admin đã được duyệt khi cần xử lý sự cố. Bảo vệ UUID Admin gốc, kiểm tra email đã xác minh và quyền của client giữ theo chính sách trước đó. Quyền DB được đánh giá lại từ trạng thái Auth, kể cả với JWT đã phát hành. [Migration](../supabase/migrations/20261206000100_allow_trusted_ban_for_delegated_admin.sql)
