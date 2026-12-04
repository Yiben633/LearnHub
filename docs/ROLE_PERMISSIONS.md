# LearnHub V2 · Quyền theo vai trò

## U09 · Kiểm tra quyền trước cutover

Đối chiếu Auth UUID, role và ownership trước/sau trên bản sao cách ly. Chạy actor matrix với anon, pending, Student A/B, Instructor A/B, Admin và blocked. Xác nhận role/status đi qua PostgreSQL, Admin bảo vệ bởi singleton và RPC V1 đổi role bị từ chối. Giữ các ranh giới này trong rollback. Nếu có yêu cầu MFA, xác minh quyền Admin từ chối phiên thiếu AAL trước khi phát hành. [Runbook](DEPLOYMENT.md) · [Bằng chứng](UPGRADE_V2_TEST_REPORT.md#u09--sẵn-sàng-phát-hành)

## U03 · Bảo vệ tại database

- Profile dùng UUID Auth làm khóa chính, `account_status` mặc định `active` cho dữ liệu V1. Khi có đăng nhập, role helper tra DB và kiểm tra email đã xác nhận, Auth ban, `deleted_at` và trạng thái. JWT cũ bị chặn khi tài khoản bị khóa, identity bị xóa mềm hoặc role bị thu hồi. URL đã ký phát trước revocation còn hiệu lực đến TTL.
- RLS V1 giữ các predicate scope và đọc hàm role đã gia cố. Các RPC quyền dùng cùng điều kiện verified/active, còn anon chỉ truy cập các RPC catalog đã cấp quyền. Cột role/status không ghi trực tiếp với browser roles; cập nhật tên đi qua RPC cho riêng identity đang đăng nhập.
- `set_account_status` dùng Admin đã verified, giữ Admin đích ngoài phạm vi và ghi audit UUID. Chức năng tự phát hành, answer key, điểm và ownership vẫn do SQL kiểm tra. SDK service role không có grant mutation trực tiếp đến `profiles` sau migration.
- Index singleton chặn Admin thứ hai. Trigger bảo vệ email và xác nhận của Admin hiện có, đồng thời chặn ban và xóa mềm. Luồng bootstrap đọc email Auth một lần để xác minh UUID, runtime đọc role bảo vệ. [Bootstrap](AUTH_V2.md#bootstrap-admin-từ-môi-trường-vận-hành)

## Đường truy cập hiện có

- Anonymous được gọi RPC catalog công khai cho khóa published; đề cương công khai loại nội dung bài riêng. `20261130000400_learnhub_learning.sql`.
- Student có enrollment được xem lesson, tiến độ và quiz scoped; result và progress theo chính user. Server grading ghi attempt idempotent và không nhận score từ client. Answer keys nằm trong schema private; khớp quiz và đúng option được kiểm tra ở DB. `20261130000100_learnhub_schema.sql`, `20261130000200_learnhub_access.sql`, `20261130000400_learnhub_learning.sql`.
- Instructor sở hữu mới sửa course hợp lệ, section, lesson, quiz đáp án và đọc kết quả thuộc course. Course review quyết định bởi Admin. `20261130000300_learnhub_authoring.sql`, `20261130000500_learnhub_portals.sql`.
- Admin quản lý review, danh mục và trạng thái tài khoản ngoài Admin. V2 U07 thu hồi quyền gọi `set_instructor_access` từ các role API, kể cả Admin phiên trình duyệt. Cấp role theo signup hoặc quy trình vận hành tin cậy đã duyệt. `list_users` chỉ trả UUID, tên hiển thị, vai trò, trạng thái và ngày tạo. [Migration U07](../supabase/migrations/20261203000300_portal_account_management.sql)
- Storage lesson-media là private, dùng chính sách phạm vi và signed URL. Vite chỉ nhận cấu hình Supabase public hợp lệ. Service Worker chỉ cache tài nguyên build đã liệt kê và fetch với credentials omit. `src/config/environment.ts`, `build/service-worker.js`.

## Kiểm tra sau U03 và trước rollout

- Role từ `profiles` theo UUID. Duy trì RLS, schema riêng, revoke execute mặc định, xác minh `auth.uid()`, role, ownership, enrollment và fixed `search_path` cho SECURITY DEFINER. RLS không thay column grants. Đối chiếu cả RPC tự kiểm tra ownership và mọi call site không đi qua `private.require_role()`.
- `private.actor_role()` và `private.require_role()` đọc role, trạng thái và `email_confirmed_at`. `get_my_profile` phân biệt profile thiếu và tài khoản bị chặn để UI có thể xử lý ở phase tương ứng. Kiểm tra lại select trực tiếp, RPC và Storage trên môi trường đích trước rollout.
- Trước rollout hoặc rollback, kiểm tra cùng danh sách quyền trên cả artifact cũ và mới. Giữ server deny cho tài khoản blocked và cho quyền đã thu hồi kể cả khi ứng dụng quay về UI V1. Signed URL đã cấp có thể còn hiệu lực đến hết hạn, nên kiểm tra riêng thời hạn và khả năng cấp URL mới sau revoke.
- Test anonymous, pending, Student A/B, Instructor A/B, Admin, blocked và old token sau revoke. Kiểm tra negative paths của protected columns, admin reservation, khóa chưa publish, quiz key/result và signed media. Kiểm thử trên local/staging bằng dữ liệu tổng hợp.
- Mỗi user có một role. Giới hạn Admin duy nhất sau kiểm tra hiện trạng. Không dùng email làm quyền runtime. Giữ quyền truy cập private có liên quan nghiệp vụ, không biến backoffice thành quyền toàn bộ dữ liệu Auth/quiz.

Xem kết quả kiểm thử theo môi trường ở [báo cáo U03](UPGRADE_V2_TEST_REPORT.md#u03--nguồn-quyền-và-đăng-ký).
