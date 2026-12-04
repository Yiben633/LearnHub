# LearnHub V2 · Kế hoạch nâng cấp

U01 chốt hồ sơ audit cho lần nâng cấp tại chỗ. Baseline là nhánh `main`, HEAD `60e0a78dab59f8c23b8e9d256ce5b795d3b68968` cộng working tree có 33 file tracked đã sửa và ba file chưa tracked trước U01. Kết quả kiểm thử thuộc working tree này. Không quy lỗi baseline cho riêng HEAD.

## Màn hình và mô-đun giữ lại

Inventory route đầy đủ, gồm URL alias, query param và quyền, nằm ở [ROUTES](ROUTES.md). Điểm vào runtime là [router](../src/app/router/app-routes.tsx), [layouts](../src/layouts), [CSS tokens](../src/index.css) và [UI primitives](../src/components/ui). Code V1 có `PublicLayout`, `AccountLayout` và `DashboardLayout` dùng chung; Student, Instructor và Admin đã có route guard riêng.

- Công khai. Trang chủ, catalog có bộ lọc URL, chi tiết khóa đã xuất bản và đề cương công khai. Giữ `/`, `/courses`, `/courses/:courseId`; bổ sung đường dẫn đăng ký theo vai trò ở U02/U04.
- Xác thực. V1 dùng `/login`, `/register`, `/auth/callback` và các route phục hồi bật qua cấu hình. V2 giữ login duy nhất và callback PKCE, đưa `/register` sang Student bằng redirect `replace`, thêm `/register/student`, `/register/instructor` và màn hình kiểm tra hộp thư. `/register/admin` tiếp tục là 404. Trang khóa tài khoản dùng trạng thái server. Giữ 403, 404, đích nội bộ hợp lệ và `/profile`.
- Student. Giữ dashboard, khóa đã ghi danh, lịch sử quiz, `/learn/:courseId/:lessonId` và `/quiz/:quizId`; ưu tiên nút Tiếp tục học, tiến độ, đề cương và trạng thái media riêng.
- Instructor. Giữ dashboard, danh sách, tạo, editor, học viên, alias `/instructor/courses/new`. Bài giảng và bài kiểm tra đi qua tab khóa học hiện có. Menu mới dẫn đến công việc thực. Số liệu giới hạn theo khóa sở hữu.
- Admin. Giữ dashboard, users, review queue/detail và categories. Bộ lọc giảng viên có thể dùng lại trang users. Giữ kiểm duyệt theo vòng và RPC có kiểm tra quyền. Tổng quan chỉ dùng số liệu thật.
- Hạ tầng. Giữ route dev UI kit có guard môi trường, production SPA fallback, Docker/Nginx, Vercel, CI và PWA. Giữ CSS token, Radix/shadcn-style primitives, React Query, Zustand, Supabase adapter và Axios lab biệt lập. Không nâng major.

CSS hiện có dùng `--font-ui` (system-ui/Segoe UI), `--primary` (`#4f46e5`), `--spacing` (`0.25rem`), ba mức radius theo chức năng và `focus-ring` bằng `:focus-visible`. Review U02 bắt đầu từ các token này và tiếp tục dùng `Field`, dialog Radix, `DataTable`, `CourseCard`, `Pagination` và trạng thái dùng chung. [UI spec](UI_SPEC.md)

Điểm kiểm tra phát hành gồm [CI](../.github/workflows/ci.yml), [Dockerfile](../Dockerfile), [Vercel](../vercel.json) và [Service Worker](../build/service-worker.js). Giữ SPA fallback và giới hạn precache ở tài nguyên tĩnh đã liệt kê. [Runbook triển khai](DEPLOYMENT.md)

## Lộ trình và hồ sơ dự kiến

1. **U01** · Audit và sáu hồ sơ V2, traceability, quyết định. Chốt baseline, nguồn thiết kế, lỗi đã biết và điều kiện trước khi triển khai.
2. **U02** · `src/index.css`, `src/layouts`, shared UI, router và dashboard. Public/Auth/Student/Instructor/Admin có shell riêng. Đăng ký Instructor và tài khoản bị khóa có preview dev trong khi chờ U03–U06; signup thật hiện vẫn là Student. [Đặc tả U02](UI_SPEC.md#v2-u02--các-khu-vực-learnhub)
3. **U03** · Migration mới trong `supabase/migrations`, types/service contract và test API local. Backfill trạng thái, bảo vệ identity/role/status, áp dụng điều kiện active/verified cho private access và thiết kế provisioning Admin theo UUID. Nghiệm thu dữ liệu V1, vai trò, ownership, API/RPC/storage.
4. **U04** · `src/features/auth`, router, forms RHF+Zod và test. Kết nối hai route signup với allowlist server U03. Giữ email legacy hoạt động ở login. Không mở đăng ký Instructor khi backend chưa sẵn sàng.
5. **U05** · Xác nhận email, resend, lỗi hết hạn, forgot/reset và vận hành SMTP. Cần HTTPS allowlist và inbox kiểm thử được phép. Tách PKCE phía trình duyệt khỏi cấu hình nhà gửi.
6. **U06** · AuthProvider, role/status guard, safe redirect và cache invalidation. Đợi profile, chặn tài khoản blocked kể cả JWT cũ qua server, xóa cache khi đổi danh tính, không flicker portal.
7. **U07** · Tinh chỉnh chức năng ba portal bằng API V1 và quyền U03. Giữ course lifecycle, RLS, grading và lộ trình học.
8. **U08** · Kiểm thử V2, browser ba vai trò, API/RLS trực tiếp, inbox thật, đối chiếu layout/accessibility và đo performance. Khắc phục trước khi khóa release.
9. **U09** · Runbook, staging smoke, migration/rollback và bàn giao. Chỉ chạy remote sau duyệt. Liên kết [prompt từng phase](../LearnHub_V2_Upgrade_Prompts.md).

## Migration, bảo toàn dữ liệu và rollback

Inventory backend V1 gồm [tám migration](../supabase/migrations) cho schema, grants/RLS, authoring, learning, portals và ba lần hardening; [Supabase config](../supabase/config.toml) bật Confirm email cho local. Service layer dùng SDK qua `auth-service`, `profile-service`, `catalog-service`, `authoring-service`, `learning-service` và `admin-service`. Giữ các service boundary và typed kết quả RPC. [Hợp đồng API](API_CONTRACT.md) · [ERD](ERD.md)

- Migration bổ sung cột `profiles.account_status` mặc định active cho dữ liệu cũ còn hợp lệ và giữ nguyên UUID, role, course owner, review, enrollment, progress và lịch sử quiz. Kiểm tra orphan, trùng vai trò và số Admin trước khi áp bảo đảm duy nhất. Nếu nhiều Admin hiện có, dừng rollout để duyệt từng UUID. Dùng tên migration version mới, không sửa bản đã áp dụng.
- Migration và cấu hình Auth kế tiếp xử lý địa chỉ Admin dành riêng và lifecycle provision. Chỉ chọn cơ chế hook hoặc trigger sau thử nghiệm ở bản CLI/backend đích. Token và email không dùng làm nguồn phân quyền. Khi bật, triển khai backend fail closed, tiếp theo là UI mới, sau đó mở signup Instructor. Giữ khả năng tắt signup Instructor ở server.
- Kiểm tra số dòng, khóa ngoại và tập role trước/sau trên bản sao staging. Sao lưu DB và ghi lại Auth settings, hook config, grants, profile/RPC contract và artifact trước rollout. Khi rollback, tắt mới signup Instructor, giữ kiểm tra active/verified và trả artifact V1 tương thích. Dùng migration bù bảo toàn role/status đã ghi. Không drop cột hay khôi phục đè lên ghi danh sau rollout. Chỉ restore backup sau kế hoạch khôi phục theo thời điểm được duyệt.

## Rủi ro và điều kiện bàn giao

- U07 chuyển việc thu hồi quyền truy cập thường ngày sang khóa tài khoản. DB giữ vai trò, nội dung và lịch sử; mở khóa trả lại quyền theo dữ liệu hiện có. RPC đổi Student ↔ Instructor của V1 bị thu hồi quyền gọi từ client. Quay về UI V1 vẫn giữ quyền chặn này; các nút đổi role cũ sẽ bị server từ chối.
- Chính sách blocked phải phủ từng RPC, RLS reads, profile và storage, kể cả token còn hạn. Signed URL đã phát có thời hạn độc lập với DB. Chốt TTL và kiểm thử URL cũ trước release.
- Xác nhận ownership Admin bằng mailbox thật và UUID, xử lý collision riêng. Gmail SMTP local đã gửi được thư thử đến hộp Gmail của người vận hành. Callback PKCE qua Gmail và cấu hình hosted vẫn cần kiểm chứng. Chặn phát hành khi chưa kiểm chứng luồng xác nhận đầy đủ, duplicate, role isolation và regression. [Bằng chứng email local](EMAIL_SETUP.md)
- Kiểm thử frontend baseline có thể nhạy với thời gian tải lazy route. Khi có lỗi ghi bằng chứng và xác minh nguyên nhân riêng; không nới timeout toàn suite để che lỗi app. [Báo cáo baseline](UPGRADE_V2_TEST_REPORT.md)
- Fe_skill chỉ dùng làm tham chiếu thiết kế. Giữ bản sắc LearnHub, tránh sao chép sản phẩm được mô phỏng. [Audit nguồn](FE_SKILL_AUDIT.md)

Khi triển khai U02, đối chiếu route và chức năng với baseline V1 trước khi đặt nguyên nhân cho một test lỗi. Ghi riêng kết quả kiểm tra reflow V1, kiểm tra thiết kế V2 và kiểm tra live API. Với lỗi xuất hiện ở cả hai phiên bản, chạy riêng case trên cùng môi trường và ghi lại điều kiện tái hiện. Với thay đổi RLS/role ở U03, bổ sung test quyền theo tài khoản và tài nguyên ngay cùng migration. [Kịch bản nghiệm thu](UPGRADE_V2_TEST_REPORT.md#ma-trận-nghiệm-thu-các-phase-triển-khai)

[Auth](AUTH_V2.md) · [Quyền](ROLE_PERMISSIONS.md) · [Email](EMAIL_SETUP.md)
