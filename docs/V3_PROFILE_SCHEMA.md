# LearnHub V3 · Hồ sơ và migration dữ liệu

## U14 · Schema và ranh giới đã triển khai

`public.profiles.id`, `full_name`, `role`, `account_status` và quan hệ Auth được giữ. Hai cột nullable `avatar_path`, `cover_path` tham chiếu object riêng. `private.student_profiles` và `private.instructor_profiles` dùng `user_id` làm PK/FK tới `profiles.id`, bật RLS và thu hồi truy cập API trực tiếp. Backfill tạo bản ghi trống theo UUID và vai trò hiện hành. Dữ liệu tự khai đã có trong Auth được giữ nguyên ở nguồn cũ. Email, vai trò, trạng thái xác minh và mã sinh viên không được suy ra từ metadata.

`get_my_profile_details()` đọc hồ sơ theo `auth.uid()` đã xác minh và đang hoạt động. `save_my_profile_details()` lưu trọn bộ trường được phép của vai trò, trim giá trị và dùng `null` cho trường tùy chọn được xóa. Cả hai luồng giao diện và RPC kiểm tra ngày sinh, số điện thoại, số năm làm việc, URL HTTPS và độ dài trường. Admin chỉ thay ảnh đại diện qua RPC media. RPC đổi tên cũ tiếp tục phục vụ Student/Instructor và trả từ chối cho Admin. Tên giảng viên trên khóa đã xuất bản đến từ projection `private.published_course_instructor_names` qua RPC catalog, với khóa học và tên hiển thị là hai cột duy nhất. [Migration hồ sơ](../supabase/migrations/20261205000200_private_role_profiles.sql) · [Projection](../supabase/migrations/20261205000300_catalog_instructor_projection.sql)

U14 hỗ trợ ảnh đại diện và ảnh bìa Student/Instructor ở mức riêng tư theo chủ sở hữu. Bucket `avatars` giới hạn JPEG/PNG/WebP và 3 MB. RPC kiểm tra phần đường dẫn theo UUID và loại ảnh. Thao tác thay ảnh giữ ảnh cũ cho tới khi đường dẫn mới được lưu. URL ký có hạn 5 phút. Kiểm tra chữ ký byte, số pixel và cắt ảnh ở máy chủ thuộc U15. Đổi mật khẩu vào luồng recovery Auth sau khi đăng xuất, để bắt đầu PKCE trong tab phù hợp. Đổi mật khẩu trong phiên bằng OTP thuộc U16.

Form hiển thị trạng thái chưa lưu và yêu cầu xác nhận khi hủy hoặc rời trang qua liên kết thường. Trình duyệt nhận yêu cầu cảnh báo ở `beforeunload`. Nút Back/Forward của router hiện theo lịch sử bình thường.

Sau khi phát hành cùng frontend U14, ưu tiên rollback frontend đã xác nhận tương thích và giữ các bảng/object mới. Không xóa hồ sơ mở rộng, thay UUID, sửa email Admin gốc hoặc thu hồi quyền đã duyệt để quay về giao diện trước. Dùng quy trình vận hành Admin tin cậy nếu cần khôi phục danh tính. [Runbook triển khai](DEPLOYMENT.md#rollback) · [Nguồn quyền](V3_SECURITY.md)

## Baseline trước U14

`public.profiles.id` là UUID PK/FK tới `auth.users.id`. V1 có `full_name` (1–80 ký tự sau khi trim), `avatar_url` HTTPS tùy chọn, `role` (`student`, `instructor`, `admin`), `created_at`, `updated_at`. U03 thêm `account_status` (`active`, `blocked`), thu hồi direct writes và áp chỉ mục `profiles_single_admin_idx` cho role Admin. Không có bảng Student/Instructor riêng hay `avatar_path`. `get_my_profile()` trả `id`, `displayName`, `avatarUrl`, `role`, `accountStatus` cho UUID đã xác minh. `update_my_profile(p_display_name)` cập nhật tên. Email đọc từ Auth. [Schema V1](../supabase/migrations/20261130000100_learnhub_schema.sql) · [Grants/RPC V1](../supabase/migrations/20261130000200_learnhub_access.sql) · [Nguồn quyền V2](../supabase/migrations/20261203000100_account_authority.sql) · [Service hồ sơ](../src/features/auth/services/profile-service.ts)

`courses.instructor_id`, ghi danh, tiến độ và attempt có liên kết hiện hữu đến người dùng/hồ sơ và khóa học. Quy tắc FK/trạng thái hiện có là hợp đồng tương thích. Bucket `lesson-media` riêng tư được đọc thông qua quyền preview hoặc quyền học khóa tương ứng. Migration hiện hữu không tạo bucket `avatars`. [ERD](ERD.md) · [Storage và RLS](../supabase/migrations/20261130000200_learnhub_access.sql)

## U11/U14/U15 · Thay đổi bổ sung dự kiến

| Phạm vi             | Thiết kế đề xuất                                                                                                                                                                                                                                                |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Quyền và trạng thái | Tiếp tục dùng `profiles.role/account_status` được DB bảo vệ cho một quyền có hiệu lực trên mỗi identity. Giữ email và trạng thái xác nhận trong Auth. Thêm yêu cầu Admin theo UUID trong schema private và dấu nhận diện Admin gốc được bảo vệ riêng.           |
| Identity chung      | Giữ `profiles.id`, tên và timestamp. Thêm quyền tham chiếu avatar bằng `avatar_path` nullable ở U15. Giữ `avatar_url` trong hợp đồng V2, không cố tải hoặc import URL cũ vào Storage.                                                                           |
| Student             | `student_profiles.user_id` PK/FK `profiles.id`. Tùy chọn điện thoại, ngày sinh, trường, chuyên ngành, lớp, mã, năm/trình độ, giới thiệu, sở thích, mục tiêu và ảnh bìa khi có chính sách lưu trữ. Tiến độ, ghi danh và quiz đọc từ nguồn hiện có.               |
| Instructor          | `instructor_profiles.user_id` PK/FK `profiles.id`. Tùy chọn điện thoại, đơn vị, chức vụ, khoa, học vị, chuyên môn, kinh nghiệm, giới thiệu, kỹ năng, portfolio và ảnh bìa khi có chính sách lưu trữ. Số liệu chỉ từ khóa sở hữu/học viên được ghi danh.         |
| Admin               | Trang mới chỉ có avatar, email Auth chỉ đọc và thao tác bảo mật. Không cung cấp form đổi tên, quyền, email hay hồ sơ chi tiết trên route Admin. Giữ dữ liệu cũ đã có.                                                                                           |
| RLS và RPC          | Ưu tiên RPC sở hữu theo `auth.uid()` và kiểm tra verified/active/role, có input allowlist tường minh. Extension tables áp RLS và revoke client writes hoặc grant theo cột đã duyệt. Direct API và RPC cũ phải được rà để chặn các trường bị giới hạn theo role. |
| Catalog public      | Giữ contract `list_public_courses`/`get_public_course` và projection tên giảng viên cần thiết. Không join dữ liệu mở rộng riêng tư, email, điện thoại, số định danh hoặc URL avatar ký vào catalog.                                                             |

Các trường tùy chọn mặc định `NULL`, hỗ trợ xóa giá trị. Chốt độ dài, định dạng/ngày hợp lệ và URL HTTPS ở Zod lẫn DB/endpoint tin cậy trước U14. Không chuyển metadata đăng ký thành quyền. Trường Instructor tự khai trước đây chỉ có thể dùng làm giá trị gợi ý sau khi kiểm tra định dạng và người dùng duyệt. Ảnh bìa tùy chọn cần chính sách owner được duyệt trước khi lưu hoặc hiển thị.

## Tương thích, backfill và rollback

1. Chụp ledger, số đếm và UUID/quan hệ theo điều kiện vận hành. Diễn tập trên bản sao cách ly. Thêm bảng/cột/RPC bằng migration tăng dần, triển khai frontend tương thích với bản ghi cũ. Dùng generated types khi stack được chuẩn bị.
2. Giữ dữ liệu V1/V2 và UUID. Không suy đoán role hoặc backfill tên từ email. Tạo bản ghi Student/Instructor theo role hiện có đã chứng minh, có thể lazy create hoặc batch idempotent. Identity thiếu hồ sơ, thiếu bằng chứng role hoặc Admin có collision được ghi nhận riêng. Root chỉ dựa vào mapping UUID đã xác minh và quy trình bootstrap được duyệt.
3. Giữ `/profile` và RPC cũ trong thời gian chuyển tiếp để tránh làm hỏng client đã deploy. Chặn trực tiếp việc cập nhật trường bị cấm theo role ở phiên bản DB dùng cho V3. Đo tương thích preflight trước khi siết RPC cũ. Khi thử cả hai phiên bản frontend, không cho bản cũ ghi đè các trường V3.
4. Khi rollback, tắt cờ tính năng và dùng frontend đã xác minh với DB mới. Giữ yêu cầu duyệt, audit, hồ sơ mở rộng và ảnh đã ghi. Ưu tiên migration bù chỉ chỉnh hành vi, tránh xóa bảng hoặc khôi phục đè dữ liệu mới. Backup dữ liệu và tệp Storage riêng, diễn tập restore trước khi quyết định cutover. [Runbook V2](DEPLOYMENT.md#rollback)

### Điều kiện dừng và đối soát dữ liệu

- Đối chiếu cả số dòng lẫn cặp ID trước/sau trên cùng bản sao. Dùng `profiles.id → auth.users.id`, `courses.instructor_id → profiles.id`, `course_reviews.admin_id → profiles.id`, `enrollments.(user_id, course_id)` và các FK ghép của `lessons`, `lesson_progress`, `quiz_attempts`, `attempt_answers`. Kiểm tra trạng thái duyệt khóa, owner, kết quả quiz và tham chiếu media vẫn trùng. [Schema gốc](../supabase/migrations/20261130000100_learnhub_schema.sql)
- Nếu thấy profile mồ côi, quyền thiếu bằng chứng, xung đột danh tính root, runbook backup chưa khôi phục thử hoặc client V2 ghi sai schema mới, dừng cutover. Giữ bản ghi hiện có và chuyển đối soát cho owner. Quyền không xác định không được cấp portal. Chỉ chạy backfill sau khi có mapping đúng UUID, role và dấu vết xác minh; chạy lại phải cho cùng kết quả.
- Sau khi đã duyệt nhiều Admin, rollback không được tái áp chỉ mục V2 chỉ cho một Admin hoặc hạ quyền người dùng để thỏa chỉ mục. Tắt tiếp nhận và duyệt mới, giữ invariant Admin gốc theo UUID và dùng bản frontend đã kiểm tra tương thích với mô hình quyền đang lưu.

## U15 · Thao tác avatar

Trình duyệt đọc nguồn JPEG/PNG/WebP tối đa 5 MB, kiểm tra chữ ký tệp, giải mã và giới hạn 20 triệu pixel, tối đa 8.192 px một cạnh. Trình cắt 1:1 dùng thanh trượt chỉnh thu phóng, vị trí ngang và dọc. Ảnh xem trước được chuyển thành JPEG 320×320, giữ tỷ lệ trong vùng cắt và phủ trắng vùng trong suốt. Người dùng có thể hủy trước khi gửi hoặc thử lại từ cùng bản xem trước khi gặp lỗi.

Edge Function `profile-avatar` xác minh JWT với Supabase Auth và xác nhận người gọi có hồ sơ đang hoạt động. Function giới hạn body 1 MiB, giải mã JPEG ở chế độ nghiêm ngặt, yêu cầu đúng 320×320 và chỉ mã hóa lại pixel để bỏ metadata. Object được ghi vào bucket private `avatars` theo `<user-uuid>/avatar/<object-uuid>.jpg`. RPC chỉ dành cho `service_role` xác nhận ảnh tồn tại, chủ sở hữu và trạng thái tài khoản trước khi thay `avatar_path`. Trình duyệt có thể xóa avatar hiện tại hoặc tải ảnh bìa theo quyền U14. [Migration U15](../supabase/migrations/20261205000400_verified_avatar_uploads.sql) · [Auth cho Edge Function](https://supabase.com/docs/guides/functions/auth) · [Thư viện JPEG](https://github.com/jpeg-js/jpeg-js/releases)

Sau khi RPC lưu thành công, function yêu cầu dọn object cũ bằng quyền của chính người gọi. Khi lỗi truyền hoặc thao tác dọn dẹp thất bại, RLS bảo vệ đường dẫn đang được tham chiếu. Object mồ côi có thể còn lại nếu worker bị ngắt trước khi dọn. Query ảnh theo UUID dùng URL ký 5 phút, làm mới trước khi hết hạn và thử ký lại một lần khi ảnh báo lỗi. Header, sidebar và trang hồ sơ đọc cùng nguồn avatar. Giao diện hiện chữ cái đầu khi thiếu ảnh. Service Worker bỏ qua endpoint upload và signed URL. Avatar Instructor mặc định vẫn riêng tư.

U15 cần Edge Function `profile-avatar` và migration `20261205000400` trên cùng dự án với frontend. Kiểm tra trên staging sau khi owner duyệt trước khi cập nhật giao diện đang phục vụ. Giữ dữ liệu `avatar_path` và bucket khi hoàn tác frontend. Một bản cũ chỉ sửa được avatar theo luồng cũ khi đồng thời thay đổi quyền phía máy chủ đã được duyệt. [Runbook](DEPLOYMENT.md)
## U16 · Mật khẩu

U16 sử dụng phiên recovery của Supabase Auth và giữ nguyên schema hồ sơ, quyền lưu avatar và UUID. Hộp thoại dùng chung lấy email xác thực từ phiên. Student, Instructor và Admin dùng cùng luồng. Admin cần phiên xác thực đa yếu tố `aal2` cho thao tác này. [Luồng Auth](V3_AUTH_FLOW.md#u16--bảo-mật-mật-khẩu)

## U17 · Triển khai và tương thích dữ liệu hồ sơ

Phát hành theo thứ tự hồ sơ riêng, projection catalog, rồi upload avatar. Sao lưu DB và object của bucket riêng, kiểm tra UUID/profile, số bản ghi và object sau restore. Triển khai `profile-avatar` sau khi migration tương ứng có trong ledger. Khi hoàn tác frontend, giữ bảng, cột và dữ liệu V3, chọn artifact hỗ trợ RPC hiện hành. [Runbook V3](DEPLOYMENT.md#phát-hành-v3-u17)
