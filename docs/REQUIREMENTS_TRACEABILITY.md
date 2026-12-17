# LearnHub requirements traceability

## V5.1.5 · Global Event Themes

- **ADM-01 / UX-01 · PASS source.** Admin có route/menu riêng, năm thẻ, preview tại chỗ, xác nhận và tắt sự kiện. Bốn preset có trang trí/cursor nội bộ; công tắc motion cũ đã gỡ. [Trang Admin](../src/features/event-theme/event-theme-admin-page.tsx) · [Nền portal](../src/features/auth/account-layout.tsx)
- **SEC-02 · PASS local.** [Migration](../supabase/migrations/20261217000100_event_themes.sql) có trong ledger QA. [Kiểm thử Supabase](../supabase/scripts/event-theme-local.mjs) xác nhận từ chối đọc ẩn danh, từ chối ghi REST/RPC cho cả Student và Instructor, kiểm tra version và audit Admin.
- **QA-01 / UX-02 · PASS local.** [Chrome](../supabase/scripts/event-theme-browser.mjs) xác nhận preview, bốn lần đổi, tắt, refresh, reduced motion, quiz, cursor và polling khi chặn WebSocket. [Báo cáo và giới hạn](V5_1_5_TEST_REPORT.md). Hosted **PASS** migration, RLS/grants, publication và HTTP. **NOT RUN** đổi theme bằng tài khoản production. [Nhật ký](PROGRESS.md).

## OTP xác nhận đăng ký · 2026-12-17

- **AUTH-01 / UX-02 · PASS source.** Học viên và Giảng viên dùng cùng trang nhập mã 8 chữ số, giữ số 0 đầu và có thời gian chờ gửi lại. Supabase Auth xác minh mã, email và phiên trước khi provider tải role để điều hướng. [Trang OTP](../src/features/auth/pages/check-email-page.tsx) · [Auth service](../src/features/auth/services/auth-service.ts)
- **SEC-01 / QA-01 · BLOCKED local, NOT RUN hosted.** Template local dùng token gốc của Supabase; Docker Engine không chạy nên chưa xác minh Mailpit. Hosted chưa thử với hộp thư thật. Link cũ vẫn được chấp nhận qua callback riêng. [Template](../supabase/templates/confirmation.html)

## V5.1.4 · Lesson content

- **INS-02 / STU-02 / ADM-01 · PASS local.** Chrome đã lưu bài có văn bản, YouTube, liên kết và tệp, mở bản duyệt Admin và tải cùng tệp hai lần ở trang học. Kiểm tra bài cũ và tiến độ qua RPC. [Báo cáo](V5_1_4_TEST_REPORT.md)
- **SEC-02 · PASS local.** Giảng viên khác bị từ chối sửa và upload. Khách, học viên chưa đăng ký bị từ chối ký URL. Kiểm tra MIME và xóa object không còn gắn vào bài. [Migration](../supabase/migrations/20261216000100_lesson_content.sql)
- **OPS-01 · PASS preflight.** Production có đủ 18 migration, RPC và bucket riêng. Không seed hoặc cập nhật Auth. [Runbook](DEPLOYMENT.md)

## V5.1.2 · Recovery OTP 8 chữ số

- **AUTH-02 / UX-02 · PASS source, NOT RUN hosted provider.** Form recovery chỉ cho xác minh mã 8 chữ số, giữ số 0 đầu, kiểm tra dán mã và submit; local config đã đồng bộ về 8. Supabase Auth tiếp tục xác minh mã và danh tính trước reset. [Báo cáo](V5_1_2_TEST_REPORT.md)
- **OPS-01 · PASS production frontend, NOT RUN Auth.** Commit `94267dd` đã deploy lên `bin-b827/learn_hub`, alias production trỏ deployment `dpl_7eoYpcQDFto8rMzu8pignhTUaTCz` ở trạng thái `READY`; smoke route/header qua protection bypass đạt. [Báo cáo](V5_1_2_TEST_REPORT.md)

## V5.1.1 · Supabase recovery email

- **AUTH-02 · PASS local provider, BLOCKED hosted.** Form nhận mã 6/8 chữ số; local Auth/Mailpit xác minh thư mã, OTP sai/hết hạn/dùng lại, cập nhật mật khẩu và đăng nhập lại. Hosted cùng ref nhưng body template chưa được đồng bộ/kiểm thử bằng inbox thật. [Báo cáo](V5_1_1_TEST_REPORT.md)

## V5.1 U41–U47 · Recovery OTP và background motion

- **OPS-01 · PASS deploy/smoke, BLOCKED provider.** Commit `f2960f4` đã push lên `origin/main`, deployment `dpl_GDwM2FtPZCeaLS8T4vDnNifFqrbx` đạt Ready trên `learnhub-omega.vercel.app`; HTTP route/header smoke đạt qua protection bypass. Template OTP hosted và xác minh inbox thật chưa thực hiện. [Bằng chứng](V5_1_TEST_REPORT.md)
- **AUTH-02 · PASS mocked, NOT RUN provider.** Luồng mã Supabase trong cùng tab, profile khóa UUID/email, reset chỉ sau `verifyOtp` hợp lệ; link V4 còn dùng được. Docker local bị chặn và template hosted chưa đổi. [Nguồn](../src/features/auth/pages/password-recovery-pages.tsx) · [Ma trận](V5_1_TEST_REPORT.md)
- **UX-01 · PASS Chrome CSS và visual fixture.** Nền portal chuyển động khi bật, dừng khi tắt/reduced motion; OTP không tràn 320/390/768/1440. Chưa kiểm tra tài khoản thật ở ba portal. [Bằng chứng](V5_1_TEST_REPORT.md)

## V5 U25–U40 · UI/UX

- **OPS-01 · PASS hosted smoke có giới hạn.** Source V5 `08196f8` được deploy thủ công lên `bin-b827/learn_hub`; alias chính trỏ deployment `dpl_6EJyrKF474tmPAcknT7GCn12efZe` ở trạng thái `Ready`. Trang chủ, catalog và recovery trả HTTP 200 qua Vercel protection bypass; xác minh Auth/role hosted **NOT RUN**. [Báo cáo](UI_V5_TEST_REPORT.md)
- **UX/VISUAL · PASS có giới hạn.** Đọc và render 38 HTML Stitch; token, font, layout responsive và component chung được triển khai. 7 route app có ảnh ở 3 viewport, kiểm tra không tràn ngang. Route có dữ liệu bảo vệ cần đối chiếu tiếp. [Ma trận](UI_V5_ROUTE_MATRIX.md) · [Hệ thống giao diện](UI_V5_DESIGN_SYSTEM.md)
- **AUTH/SEC · PASS hồi quy unit, NOT RUN backend.** Giữ confirmation/recovery V4, chỉ Student/Instructor trong đăng ký công khai, bỏ Admin request UI và chuyển route cũ. Service Supabase, RLS, migration giữ nguyên. [Route](../src/app/router/app-routes.tsx) · [Báo cáo](UI_V5_TEST_REPORT.md)
- **QA/PERF · PARTIAL.** Lint, format, typecheck, build và 172/172 test đạt; Chrome 21 viewport app không tràn ngang và 3 ảnh dark mode. Backend local bị chặn do Docker chưa chạy; bundle chính còn cảnh báo kích thước. [Báo cáo](UI_V5_TEST_REPORT.md)

## V3 U15

- **PROFILE/AVATAR · PASS local.** Nguồn JPEG/PNG/WebP, chọn vùng cắt vuông, hủy, thử lại và xóa. Cùng avatar được dùng trong hồ sơ, thanh trên và menu theo tài khoản. [Trình cắt](../src/features/profile/avatar-uploader.tsx)
- **SEC/STORAGE · PASS local.** Tạo avatar qua Edge Function đã xác minh JWT và pixel. RLS giữ quyền đọc/xóa theo UUID, Admin thường bị từ chối truy cập ảnh người khác. URL ký hết hạn và ảnh lỗi giữ tham chiếu cũ. [Báo cáo U15](V3_TEST_REPORT.md#u15--tải-lên-và-chỉnh-sửa-avatar)

## V3 U14

- **UX/PROFILE · PASS local.** Ba route theo role đọc từ Auth, form sửa trường phù hợp, thống kê server chỉ đọc và dữ liệu riêng theo chủ tài khoản. Trang Admin giới hạn ảnh đại diện, email Auth và bảo mật. [Giao diện](../src/features/profile/profile-page.tsx)
- **SEC/RLS · PASS local.** RPC kiểm tra UUID và vai trò, bỏ qua mọi đường gán trực tiếp role hoặc trạng thái. RLS Storage giới hạn ảnh theo chủ sở hữu. Catalog chỉ lấy tên hiển thị giảng viên từ projection khóa đã xuất bản. [Kiểm thử API](../supabase/scripts/private-profile-local.mjs)

## V3 U13

- **UX-01 · PASS local.** Một nền theo vai trò trong khung đã xác thực, dùng lại giữa dashboard, hồ sơ, khóa học, bài học và quiz. Giao diện công khai và xác thực nằm ngoài khung này. [Route](../src/app/router/app-routes.tsx) · [Nền CSS](../src/components/common/authenticated-background.css)
- **UX-01/A11Y · PASS local.** `prefers-reduced-motion`, con trỏ cảm ứng, viewport nhỏ và tab ẩn đều có đường xử lý. Nút bật/tắt giữ thiết lập cho đúng tài khoản trên trình duyệt. Lớp trang trí ẩn khỏi cây trợ năng và có `pointer-events: none`. [Cài đặt](../src/features/auth/use-portal-motion.ts) · [Báo cáo U13](V3_TEST_REPORT.md#u13--nền-động-cho-portal)

## V3 U12

- **AUTH/UX · PASS local.** `/auth/check-email` che Gmail, gửi lại theo yêu cầu và có đường dùng email khác. `/auth/confirm` xác nhận chủ động rồi tự vào portal bằng phiên Supabase thật nếu UUID và quyền server khớp. Admin chưa duyệt vào trang chờ. [Báo cáo](V3_TEST_REPORT.md#u12--xác-nhận-email-và-mở-portal)
- **SEC-01/SEC-02 · PASS local.** Token signup chỉ ở fragment/bộ nhớ. Trang xóa fragment, từ chối kiểu khác và check bất đồng Gmail với phiên cô lập. Tab đang có phiên không bị đổi tài khoản. Profile quyền được kiểm tra trước khi render portal. Cache phiên tiếp tục phân theo UUID. [Nguồn](../src/features/auth/pages/confirm-signup-page.tsx) · [Luồng Auth](V3_AUTH_FLOW.md#u12--callback-và-định-tuyến)
- **EMAIL/DEPLOY · NOT RUN hosted.** Thư Mailpit đã được kiểm thử. Gmail thật, hạ tầng hosted và bộ quét mail của nhà cung cấp chờ lần nghiệm thu được duyệt.

## V3 U11

- **AUTH/UX · PASS local.** `/register` dẫn đến ba form độc lập. Login dùng chung. Vitest xác nhận validation Gmail và điều khoản, giữ intent theo route, chặn submit lặp và hiển thị trạng thái chờ/từ chối. [Kiểm thử U11](V3_TEST_REPORT.md#u11--đăng-ký-và-duyệt-admin)
- **SEC-01/SEC-02 · PASS local.** Yêu cầu Admin tách khỏi quyền có hiệu lực. Mailpit và REST/RPC xác nhận chỉ Admin có phiên hợp lệ mới có thể duyệt danh tính đã xác minh. Signup trùng địa chỉ đã chuẩn hóa giữ role cũ. Metadata và direct profile update không tăng quyền. [Migration](../supabase/migrations/20261205000100_admin_registration_requests.sql) · [Kiểm thử local](../supabase/scripts/admin-registration-local.mjs)
- **DEPLOY · BLOCKED.** Nghiệm thu hosted chờ owner duyệt đích, tính sẵn sàng của Admin gốc, SMTP và thời điểm chuyển đổi signup.

## V3 U10

- **DOC-01/SEC-01/SEC-02/SEC-04/UX-01 · PASS audit và thiết kế.** Hồ sơ U10 đối chiếu runtime V2, schema/RLS, Storage, PWA và Fe_skill. Luồng đăng ký/PKCE, profile/avatar và OTP của V3 được lập kế hoạch theo phase. Chưa ghi nhận PASS triển khai V3. [Kế hoạch](V3_PLAN.md) · [Báo cáo](V3_TEST_REPORT.md)
- **DOC-01/SEC-01 · Audit lại PASS sau bổ sung.** Kế hoạch rollback bao phủ link xác nhận đã gửi trước khi rollback và giữ yêu cầu xác minh Admin theo UUID. Supabase production chỉ được đọc. [Audit](V3_TEST_REPORT.md#audit-lại-u10)

## Mở đăng ký Học viên production

- **AUTH-01/SEC-01 · PASS cấu hình.** Bật đăng ký công khai Học viên với Confirm email và callback production. Chưa chạy đăng ký Học viên đầu-cuối. Cờ Giảng viên vẫn đóng. [Báo cáo](UPGRADE_V2_TEST_REPORT.md#mở-đăng-ký-học-viên-production)

## Auth production sau cutover

- **SEC-01 · PASS cấu hình, BLOCKED triển khai đầy đủ.** Site URL, callback HTTPS, custom SMTP và mẫu thư đã áp dụng. Supabase ghi nhận đã gửi thư xác nhận cho reserved Admin, chờ xác nhận trước khi cấp quyền. Đăng ký công khai vẫn đóng. [Báo cáo](UPGRADE_V2_TEST_REPORT.md#thiết-lập-auth-production)

## V2 trên Vercel production

- **OPS-01/SEC-04/UX-01 · PASS smoke HTTP.** Cùng project Vercel chuyển domain production hiện có sang commit V2 đã kiểm tra. Xác minh bundle, route, header callback và tài nguyên thiếu trên domain production. **NOT RUN.** Auth/Gmail, restore và E2E ba vai trò hosted vẫn được theo dõi riêng. [Bằng chứng](UPGRADE_V2_TEST_REPORT.md#v2-trên-vercel-production)

## Triển khai schema Supabase hosted

- **OPS-01/SEC-02/SEC-03 · PASS giới hạn schema.** Supabase mới nhận đủ 11 migration. Smoke hosted xác minh catalog HTTP 200, RLS bật trên 13 bảng public và quyền truy cập quiz keys, RPC đổi role cũ bị chặn như thiết kế. **BLOCKED · Phát hành đầy đủ.** Signup tạm đóng trong khi chờ xác minh Admin, Gmail SMTP, callback, dữ liệu ban đầu và deployment Vercel. [Bằng chứng](UPGRADE_V2_TEST_REPORT.md#triển-khai-schema-supabase-hosted)

## Audit sau V2 U09

- **OPS-01/SEC-04 · Docker và cache. PASS sau sửa.** HTTP smoke tái hiện đường dẫn `/assets` không trả 404, rồi xác nhận các prefix gốc và tệp tĩnh thiếu 404 sau sửa. Deep link, header Auth, log và precache tĩnh tiếp tục đạt. Vercel và CI đạt kiểm tra tĩnh. [Bằng chứng](UPGRADE_V2_TEST_REPORT.md#audit-sau-u09)
- **SEC-01/DOC-01 · Vận hành. PASS tài liệu, BLOCKED hosted.** Demo chỉ dùng SMTP local cách ly và runbook phân biệt gate Instructor staging/production. Restore, Auth và smoke trên hosted vẫn cần xác minh theo runbook. [Checklist](DEPLOYMENT.md#checklist-owner-trước-phát-hành)
- **QA-01/QA-02/UX-01 · Hồi quy và responsive. PASS sau sửa.** Hai lượt Vitest trước sửa đạt 143/144. Sau khi đồng bộ test sau chuyển hướng, 20/20 ca tập trung, 144/144 ca toàn suite, bốn quality gates còn lại và Chrome E2E đạt. Course editor giữ reflow ở 320/375/768/1440 px. [Báo cáo](UPGRADE_V2_TEST_REPORT.md#audit-sau-u09)

## V2 U09

- **SEC-01 · V2 email và Admin. BLOCKED hosted.** Auth PKCE qua Mailpit tại U08 và cấu hình trusted runtime có bằng chứng local. Xác minh Gmail tại staging, sender, Confirm email, UUID/role Admin hosted và MFA nếu áp dụng vẫn là điều kiện phát hành. [Email](EMAIL_SETUP.md) · [Auth](AUTH_V2.md)
- **SEC-02/SEC-03 · Quyền và dữ liệu. PASS local.** Nâng cấp fixture V1 giữ role, UUID, dữ liệu học và attempt. Cổng đăng ký Instructor và RPC cấp role cũ đã được kiểm tra. Ma trận A/B và chấm quiz khi bị khóa có bằng chứng hồi quy U08. [Quyền](ROLE_PERMISSIONS.md) · [Báo cáo](UPGRADE_V2_TEST_REPORT.md#u09--sẵn-sàng-phát-hành)
- **OPS-01/SEC-04 · Triển khai và cache. PASS local.** Docker smoke, precache tĩnh, rewrite và header cấu hình đạt. **NOT RUN.** Workflow GitHub Actions, restore bản sao vào môi trường cô lập, rollback thử trên hosted và smoke production. [Runbook](DEPLOYMENT.md)
- **QA-01/QA-02 · Hồi quy. PASS local.** Lint, format, typecheck, build và 144/144 test đạt. Chrome chạy luồng Instructor → Admin → Student trên stack fixture sau nâng cấp. [Lệnh và kết quả](UPGRADE_V2_TEST_REPORT.md#u09--sẵn-sàng-phát-hành)
- **DOC-01/UX-01 · Bàn giao. PASS.** Kế hoạch DB và rollback, route map, demo tổng hợp ba vai trò và traceability nguồn UI. [Route map](ROUTES.md) · [Demo](DEMO_SCRIPT.md) · [Fe_skill](FE_SKILL_AUDIT.md)

## V2 U08

- **AUTH-01, SEC-01, SEC-02** · Reject ambiguous callback inputs, verify separate signup roles, replay, invalid and expired Mailpit links, live resend throttle, browser storage tampering and direct role/ownership denial. Staging Gmail remains blocked. [U08 evidence](UPGRADE_V2_TEST_REPORT.md#u08--qa-giao-diện-bảo-mật-và-hiệu-năng)
- **UX-01, UX-02, QA-01** · Chrome checks three widths, keyboard, reduced motion, loading/error/empty states and selected axe rules. The selected Fe_skill rules map to source and screenshots, with manual contrast gaps recorded. [Visual evidence](FE_SKILL_AUDIT.md#đối-chiếu-u08)
- **SEC-03, SEC-04, STU-01–03, INS-01–04, ADM-02** · Local role isolation and the authoring-to-quiz E2E workflow use synthetic users and real persisted results. Logout and cache isolation have regression tests. [U08 evidence](UPGRADE_V2_TEST_REPORT.md#u08--qa-giao-diện-bảo-mật-và-hiệu-năng)
- **SEC-04, PERF-01** · The production PWA smoke compares the browser cache to the static allowlist after login and a private dashboard response. Offline deep links show the public fallback. Lighthouse records mobile lab values with the real local catalog. Field INP and React profiling remain unmeasured. [U08 evidence](UPGRADE_V2_TEST_REPORT.md#u08--qa-giao-diện-bảo-mật-và-hiệu-năng) · [Performance](PERFORMANCE_REPORT.md#u08--lighthouse-production-local--2026-12-04)
- **AUTH-01, SEC-01, UX-02, QA-01** · Same-path callback entries get independent validation and URL cleanup. The regression verifies rejection after a completed or late earlier exchange, a subsequent fresh valid callback and keyboard focus via the skip link. [U08 audit](UPGRADE_V2_TEST_REPORT.md#audit-sau-u08)

## V2 U07

- **ADM-01, SEC-02, T13** · User and Instructor lists show server status. Admin may block/unblock a non-Admin account through an audited RPC. V1 role mutation execution is revoked for API clients. [Permission contract](ROLE_PERMISSIONS.md) · [Migration](../supabase/migrations/20261203000300_portal_account_management.sql)
- **INS-01, INS-04, ADM-02, STU-01–03, QA-01** · The Instructor list carries sort, filters and page in its URL and query key. The portal integration scenario covers authoring, moderation, catalog visibility, Student progress and results, and ownership isolation. [Local browser scenario](../supabase/scripts/local-browser-e2e.mjs)
- **ADM-01, UX-02, QA-01** · The regression holds both block and unblock responses and checks that focus returns to the invoking row. Repeat click and Enter cannot reopen the dialog or trigger another status request while it is pending. [Admin regression](../src/features/admin/admin-flow.test.tsx) · [U07 audit](UPGRADE_V2_TEST_REPORT.md#audit-sau-u07)

## V2 U06

- **AUTH-01, SEC-01, SEC-02** · SDK identity validation and server profile role determine the portal. Tests cover blocked, unverified, missing profile, expired session, wrong role and late responses. [Auth contract](AUTH_V2.md#u06--phiên-đăng-nhập-và-quyền)
- **SEC-03, SEC-04, QA-01** · Isolate tab sessions, evict private query state on access changes, and recheck restored history pages. Existing learning URLs retain server enrollment and role protections. [Test evidence](UPGRADE_V2_TEST_REPORT.md#u06--phiên-và-điều-hướng-theo-quyền)
- **SEC-02, SEC-03, QA-01** · Require a fresh role result before rendering a restored protected page. The regression test holds the profile response, checks that the portal and private cache are gone, then verifies the new role receives 403 on the old route. [U06 audit](UPGRADE_V2_TEST_REPORT.md#audit-sau-u06)

## V2 U05

- **AUTH-01, SEC-01, SEC-02, UX-02, QA-01** · The audit adds tests for mixed callback inputs, offline retry, result focus and recovery submission races. Cache headers cover both forms of the auth callback path. [Audit evidence](UPGRADE_V2_TEST_REPORT.md#audit-sau-u05)
- **AUTH-01, SEC-01, SEC-02** · Branded confirmation and recovery use a single PKCE callback. Local Chrome and Mailpit verify resend, replay rejection, verified-role navigation and recovery. Local Auth checks cover an expired link and a missing verifier. [Test evidence](UPGRADE_V2_TEST_REPORT.md#u05--xác-nhận-email-và-khôi-phục)
- **UX-02, QA-01** · The check-email route masks the recipient and enforces a UI cooldown. Hosted custom SMTP and delivery to an authorized Gmail mailbox remain blocked. [Setup and verification](EMAIL_SETUP.md)

## V2 U04

- **AUTH-01, SEC-01, UX-02, QA-01** · The U04 audit covers keyboard focus when registration changes to check-email, the SDK response to an unexpected signup session, and browser checks for the route alias and missing Admin signup route. [Audit evidence](UPGRADE_V2_TEST_REPORT.md#audit-sau-u04)
- **AUTH-01, SEC-01, SEC-02** · Separate Student and Instructor forms send distinct fixed intents. Signup enforces Gmail while login retains support for existing email domains. Local Auth tests cover duplicate role retention, verification and denial of invalid intent. [Auth contract](AUTH_V2.md#u04--hai-luồng-đăng-ký) · [Test evidence](UPGRADE_V2_TEST_REPORT.md#u04--đăng-ký-và-đăng-nhập)
- **UX-02, QA-01** · Registration uses labelled fields, inline error states, password visibility and a pending-submit guard. Chrome exercised 375, 390, 768, 1024 and 1440 px on both form routes and login. [Test evidence](UPGRADE_V2_TEST_REPORT.md#u04--đăng-ký-và-đăng-nhập)

## V2 U03

- **AUTH-01, SEC-01–04, QA-01** · The U03 audit confirmed that a JWT from an Auth identity marked as soft-deleted is denied by direct RLS reads and private RPCs. The singleton Admin soft-delete guard also passed locally. Chrome smoke evidence applies to public login and Student registration. [Audit evidence](UPGRADE_V2_TEST_REPORT.md#audit-sau-u03)

- **AUTH-01, SEC-01, SEC-02** · The existing Auth UUID and protected profile role/status drive authorization. The public signup trigger accepts the two allowed intents, while a trusted operator reserves the Admin identity. [Implementation and verification](UPGRADE_V2_TEST_REPORT.md#u03--nguồn-quyền-và-đăng-ký)
- **SEC-03, SEC-04, STU-01–03, INS-01–04, ADM-01–04** · Account checks apply through RLS and authorized RPCs. The migration preserves the existing ownership and learning data model. Live checks and Gmail delivery for U03 await rollout approval. [Role permissions](ROLE_PERMISSIONS.md) · [Rollback](AUTH_V2.md#triển-khai-và-phục-hồi-dữ-liệu)

## V2 U02

- **UX-02, QA-01** · The U02 audit reproduced keyboard focus loss on layout changes, then verified router-managed landmark focus and existing drawer focus in Chrome. [Audit evidence](UPGRADE_V2_TEST_REPORT.md#audit-sau-u02)

- **V2 design, UX-02** · Public/Auth/Student/Instructor/Admin layouts follow the verified Fe_skill mappings. Chrome checked reflow at five widths, mobile drawer focus, reduced motion and selected token contrast pairs. [Implementation mapping](FE_SKILL_AUDIT.md#áp-dụng-ở-u02) · [Screenshots](ui-v2/README.md)
- **AUTH-01, SEC-01–04, STU-01–03, INS-01–04, ADM-01–04** · Production uses server profile roles and existing guards, services and RLS. Browser flow and API/RLS passed locally. Instructor signup and blocked-account handling remain dependent on later phases. [U02 results](UPGRADE_V2_TEST_REPORT.md#u02--design-system-và-ba-portal)

## V2 U01

- **QA-01, AUTH-01** · The final verification run passed all 103 Vitest tests, including session restore. Repository formatting passed. Gmail delivery remains blocked by the local app password. [Fix verification](UPGRADE_V2_TEST_REPORT.md#sửa-lỗi-sau-audit)
- **QA-01, SEC-01–04** · Post-U01 audit confirmed the source fingerprint. DB lint, local API/RLS and Chrome E2E passed, including the Instructor editor reflow assertion. The full Vitest suite passed 87/103. No V2 layout or role test has run. [Audit evidence](UPGRADE_V2_TEST_REPORT.md#audit-sau-u01)
- **V2 design** · Fe_skill source audited at a pinned commit. Proposed mappings and responsive/accessibility checks are documented. V2 implementation awaits U02. [Design evidence](FE_SKILL_AUDIT.md)
- **QA-01** · The baseline rerun passed lint, typecheck and build and reported 93/103 Vitest tests passing. The different results on the same application snapshot remain audit evidence. [Rerun evidence](UPGRADE_V2_TEST_REPORT.md#phạm-vi-lần-đối-chiếu-u01)
- **AUTH-01/02, SEC-01–03** · V1 signup, protected role, profile and session boundaries inspected. V1 RLS/API passed locally. V2 dual signup, reserved Admin and blocked-account enforcement are planned. Real email is blocked. [Auth](AUTH_V2.md) · [Roles](ROLE_PERMISSIONS.md) · [Email](EMAIL_SETUP.md)
- **PUB-01/02, STU-01–03, INS-01–04, ADM-01–04, SEC-04, OPS-01** · V1 route/module inventory and preservation plan. Three-role baseline Chrome E2E passed. 98/103 frontend tests passed. [Upgrade plan](UPGRADE_V2_PLAN.md) · [Verification](UPGRADE_V2_TEST_REPORT.md)

Requirements come from the project brief and the [workspace prompt material](../LearnHub_Vibe_Coding_Prompts.md). Phase numbers identify the expected implementation or evidence phase. The sections below distinguish verified foundation work from planned product requirements. Use stable IDs when adding evidence.

## Local email-confirmation follow-up

- **AUTH-01, SEC-01, T01** · Local Auth returned a pending confirmation with no session and the user confirmed Gmail receipt. Browser PKCE link traversal is **NOT RUN**. [SMTP verification](EMAIL_SETUP.md#03-12-2026--gmail-smtp-local)

- **AUTH-01, T01.** The [signup regression](../src/features/auth/auth-flow.test.tsx) checks that the submitted address reaches the signup service and appears on the confirmation screen.
- **AUTH-01, T01.** The opt-in Gmail link passed the focused login regression. Live Gmail SMTP delivery is **BLOCKED** pending valid local credentials. [Setup and verification status](PROGRESS.md#2026-12-02--gmail-confirmation-setup)
- **AUTH-01, T01.** Signup and confirmation passed in Chrome with local Supabase and Mailpit. The [Login regression](../src/features/auth/auth-flow.test.tsx) covers the unconfirmed-email message and instructions. [Browser verification](PROGRESS.md#2026-12-02--local-email-confirmation-follow-up)

## Phase 12 handoff evidence

- **AUTH-02, PUB-01–02, STU-01–03, INS-01–03, ADM-02.** The [Phase 12 Must matrix](TEST_REPORT.md#user-stories-must) records 10/11 locally verified stories and links live API results and UI evidence. **AUTH-01** fresh signup with email confirmation remains **NOT RUN** end to end in this phase. The historical Phase 05 result sits below. Should features are excluded from the P0 denominator.
- **SEC-01–04, UX-02, QA-01, T17–T19.** Local Supabase RLS/grading and three-role Chrome E2E passed. The [route matrix](TEST_REPORT.md#rà-từng-route-và-ranh-giới-dữ-liệu) separates guard checks from server checks. The [production smoke and three screenshots](TEST_REPORT.md#production-smoke-và-ảnh-chụp) cover guest routes, offline screen, static cache, reflow and keyboard. Live authenticated production smoke, screen-reader coverage, and cache inspection after a production account switch remain **NOT RUN**.
- **PERF-01, QA-02, OPS-01, DOC-01.** All five release gates passed, including 101 tests in 18 files. The [performance handoff](PERFORMANCE_REPORT.md) keeps historical lab metrics and the current build sizes separate. [Setup](../README.md), [role guide](USER_GUIDE.md), [demo](DEMO_SCRIPT.md) and [report and architecture](FINAL_REPORT_OUTLINE.md) separate production code, local lab fixtures and research. Hosted deployment remains **BLOCKED**.

## Phase 11 audit evidence

- **SEC-04, QA-01, OPS-01, T19.** Two [regressions](../src/test/service-worker.test.ts) reproduced asset and navigation failures when Cache Storage rejected a read. The [worker fix](../build/service-worker.js) preserves the online asset request and a public 503 fallback. Chrome rechecked public precache entries, synthetic private traffic, offline navigation and update. Authenticated cache inspection and live permission/grading tests are **NOT RUN**. [Audit log](PROGRESS.md#2026-12-01--phase-11-audit)
- **AUTH-01, UX-02, T18.** Chrome confirmed the production guest profile redirect, Login reflow and the offline document’s reflow, landmark and keyboard focus. Screen-reader testing is **NOT RUN**. [Audit log](PROGRESS.md#2026-12-01--phase-11-audit)
- **QA-02, OPS-01.** All five npm gates passed, with 101 tests in 18 files. Local assertions passed for [CI](../.github/workflows/ci.yml) and [Vercel](../vercel.json). Docker rebuild and container retest, hosted CI and Vercel smoke are **NOT RUN**. The previous Docker smoke is recorded in [Phase 11 delivery evidence](PROGRESS.md#2026-12-01--phase-11-pwa-and-delivery).

## Phase 11 PWA and delivery evidence

- **SEC-04, QA-01.** The [Service Worker](../build/service-worker.js) only precaches public build files with credentials omitted. [Worker tests](../src/test/service-worker.test.ts) exercise the cache boundary, network failures and version cleanup. The [query provider test](../src/app/providers/app-providers.test.tsx) verifies writes are attempted once and are not deferred until reconnect. Chrome reached synthetic quiz and signed-media endpoints through the network, kept them outside Cache Storage, and displayed the offline document when a protected deep link lost its connection. Inspection after hosted Auth and role switching is **NOT RUN**.
- **OPS-01, T19.** Chrome validated the [manifest](../public/manifest.webmanifest) and exercised installation of a worker, offline navigation and activation of the next build. The [Dockerfile](../Dockerfile) and [Nginx configuration](../docker/nginx.conf) passed a local container smoke, including non-root operation, deep links, cache headers and missing-asset responses. The [Vercel configuration](../vercel.json) passed local route-pattern checks. Hosted routing and post-deploy smoke are **NOT RUN**. Deployment is **BLOCKED** pending explicit approval and target environment.
- **QA-02, DOC-01.** All five npm gates passed locally, with 99 tests in 18 files. [CI](../.github/workflows/ci.yml) passed local actionlint validation. The hosted workflow is **NOT RUN**. See [Phase 11 progress](PROGRESS.md#2026-12-01--phase-11-pwa-and-delivery) and [deployment and rollback instructions](DEPLOYMENT.md).

## Phase 10 LCP follow-up audit evidence

- **PUB-01, QA-01, PERF-01, T19.** The [build regression](../src/test/home-first-paint.test.ts) reproduced both missing insertion markers. The [production HTML hook](../build/home-first-paint.ts) now stops before removing the entry when a marker is missing or duplicated. Six archived Lighthouse runs still support the baseline and the 1,560 ms reference result. [Audit log](PROGRESS.md#2026-12-01--audit-of-the-phase-10-lcp-follow-up)
- **AUTH-01, SEC-01, UX-02, T01, T18.** A fresh production Chrome smoke confirmed anonymous profile denial, no hero request on Login, empty Cache Storage, stable focus and image bounds at 375 CSS px, and app startup with the WebP request held. The production HTML hash matched the measured artifact. [Audit log](PROGRESS.md#2026-12-01--audit-of-the-phase-10-lcp-follow-up)

## Phase 10 LCP follow-up evidence

- **PUB-01, PERF-01, T19.** The configured [production build](../build/home-first-paint.ts) uses shared public markup and responsive preload for the first home paint. Three new Lighthouse runs recorded 1,560 ms LCP and CLS 0. The deep-link run confirmed no hero request on Login. [Performance report](PERFORMANCE_REPORT.md)
- **UX-02, QA-01, T18.** Chrome verified stable hero bounds, focus and catalog navigation across startup. The isolated Vitest run passed 92 tests. [Test report](TEST_REPORT.md)

## Phase 10 audit evidence

- **STU-03, UX-02, T07, T18.** The [quiz page](../src/features/lessons/pages/quiz-page.tsx) focuses the new question heading after the update on question navigation. The [RTL regression](../src/features/lessons/learning-flow.test.tsx) checks the heading text at the instant focus arrives.
- **SEC-02, SEC-03, T05–T11.** The [local integration suite](../supabase/scripts/local-demo.js) passed again for RLS, role and owner checks, grading, replay, progress and signed Storage.
- **AUTH-01, PUB-01, SEC-01, UX-02, QA-01, T01, T17–T18.** Chrome reran the [author-to-result E2E](../supabase/scripts/local-browser-e2e.mjs), the selected axe checks, and Home, Login and Register reflow at four widths. An anonymous profile deep link redirected to Login with empty Cache Storage. [Audit log](PROGRESS.md#2026-12-01--phase-10-audit)
- **PERF-01, T19.** All six raw Lighthouse results matched the [performance report](PERFORMANCE_REPORT.md), including one successful call per home RPC and the 768 px WebP selection. The audit did not collect additional lab or field samples. [Audit log](PROGRESS.md#2026-12-01--phase-10-audit)

## Phase 10 product verification evidence

- **AUTH-01/02, PUB-01/02, QA-01, T01–T04.** The [test report](TEST_REPORT.md) covers account validation and guards, loading, search, filters, server pagination, conflict and error states, and browser metadata. A deferred catalog test verifies one request through the loading transition.
- **STU-01–03, INS-01–03, ADM-02, SEC-02, SEC-03, T05–T11, T17.** The [browser E2E](../supabase/scripts/local-browser-e2e.mjs) exercises authoring, approval, enrollment, learning and grading. It reloads progress and the saved result. The [backend suite](../supabase/scripts/local-demo.js) independently checks 50% progress, permission boundaries, scoring and replay. The [quiz reducer tests](../src/features/lessons/quiz-reducer.test.ts) protect the frozen submission state.
- **UX-02, PERF-01, T18–T19.** Chrome checked reflow and keyboard focus, and ran selected axe rules on protected lesson and quiz views. [Production lab measurements](PERFORMANCE_REPORT.md) record all six Lighthouse runs, transfer sizes, SPA SEO and unmeasured field INP.

## Phase 09 audit evidence

- **ADM-02, SEC-01, UX-02, T11, T18.** [Review preview](../src/features/admin/admin-review-page.tsx) detaches the player when its lesson closes. The [Admin regression suite](../src/features/admin/admin-flow.test.tsx) checks removal of the mounted video.
- **ADM-02, SEC-02, T11.** The [review RPC migration](../supabase/migrations/20261201000100_trim_review_rejection_reason.sql) trims surrounding whitespace on the server. Local integration reproduced acceptance of a blank reason before migration. After applying it, the RPC rejected the blank reason and persisted the normalized text for a valid rejection.
- **ADM-03, UX-02, T14, T18.** [Category editing](../src/features/admin/admin-lists.tsx) focuses the name field and returns focus to the invoking row when possible. Regression coverage verifies the edit and cancel sequence.
- **ADM-01–04, PUB-01, PUB-02, SEC-02, SEC-03, T11, T13–T16.** The [Supabase local suite](../supabase/scripts/local-demo.js) passed again with role and ownership checks, catalog publication, category constraints, grading and signed Storage. See [audit results](PROGRESS.md#2026-12-01--phase-09-audit) for scope and environment limitations.
- **AUTH-01, SEC-01, UX-02, QA-01, T01, T18.** Chrome verified category keyboard focus, all five Admin views at the three target widths, account switching and local Cache Storage. The full Vitest run passed 86 tests. [Phase 09 audit results](PROGRESS.md#2026-12-01--phase-09-audit)

## Phase 09 Admin evidence

- **ADM-01, SEC-02, T13 (historical V1 evidence).** Chrome and the [V1 local integration test](../supabase/scripts/local-demo.js) checked role transitions, self-change denial and Admin protection. The [U07 contract](#v2-u07) replaces the browser role mutation with block/unblock.
- **ADM-02, PUB-01, PUB-02, SEC-02, SEC-03, T11, T16.** The [moderation preview](../src/features/admin/admin-review-page.tsx) presents the submitted course and quiz, sends the active review round and requires a rejection reason. Chrome verified approved catalog visibility and saved rejection reasons. The local integration test verifies forbidden API calls, stale decisions, archival and published visibility.
- **ADM-03, T14.** Chrome exercised category creation, duplicate feedback, rename and deletion of an unused category. Local RPC checks covered the normalized duplicate rule and rejection of referenced-category deletion.
- **ADM-04, UX-01, UX-02, T15, T18.** The [dashboard](../src/features/admin/admin-dashboard.tsx) displays five accessible textual aggregates and a chart based on the same service response. Chrome matched those totals against the RPC, rendered the chart and exercised the five Admin views at 375, 768 and 1440 CSS px. The local integration test denied non-Admin requests.
- **ARC-02, SEC-01, QA-01.** [Admin queries](../src/features/admin/admin-queries.ts) use account-scoped keys and invalidate the public catalog after successful moderation or category changes. [Admin tests](../src/features/admin/admin-flow.test.tsx) exercise role guards, confirmations, the active review round, required rejection reasons and duplicate feedback. See [Phase 09 verification](PROGRESS.md#2026-12-01--phase-09-admin-portal).

## Phase 08 audit evidence

- **INS-01, INS-03, UX-02, T08, T10.** [Instructor regression tests](../src/features/instructor/instructor-flow.test.tsx) cover preventing duplicate draft submissions, locking fields while saving and moving focus to the new status after review submission.
- **INS-02, SEC-01, SEC-03, T09.** The [authoring service](../src/features/courses/services/authoring-service.ts) passes the editable-quiz query’s abort signal to PostgREST. A regression case closes the tab while the lookup is pending and verifies cancellation. See [audit results](PROGRESS.md#2026-12-01--phase-08-audit).
- **INS-01–04, SEC-02, UX-02, T08–T10, T12, T18.** Chrome reran the local Instructor A/B workflow, focus and reflow at three viewport widths, and older Auth/Student/catalog routes. The [local backend test](../supabase/scripts/local-demo.js) independently passed. Hosted, screen-reader and Service Worker verification remain **NOT RUN**.

## Phase 08 instructor evidence

- **INS-01, INS-04, T08, T12.** [Instructor pages](../src/features/instructor/instructor-pages.tsx) serve the owned dashboard, filtered course list and per-course learners and results. The [dashboard migration](../supabase/migrations/20261130000700_instructor_enrollment_count.sql) adds the owner-scoped enrollment total.
- **INS-02, INS-03, SEC-02, SEC-03, T09–T10.** The [editor](../src/features/instructor/course-editor-page.tsx) enables updates for draft and rejected courses and sends persisted content to the existing review RPC. The [workflow tests](../src/features/instructor/instructor-flow.test.tsx) exercise form validation, ownership denial and the pending read-only transition. The editable quiz query has zero inactive retention and is removed after submission.
- **INS-01–04, UX-02, T08–T10, T12, T18.** Chrome with Supabase local verified creation, lesson ordering, quiz validation and review submission. Instructor B was denied in direct URLs and RPCs. A locally approved fixture verified owned enrollment counts and scored learner reports. [Backend integration](../supabase/scripts/local-demo.js) independently checked scoped totals, draft deletion, role restrictions and archive. See the [phase log](PROGRESS.md#2026-12-01--phase-08-instructor-portal).

## Phase 07 audit evidence

- **AUTH-01, STU-02, SEC-01, T01, T06, T18.** [Learning regressions](../src/features/lessons/learning-flow.test.tsx) cover trailing-slash login return, cancellation of a signed-media read on logout, renewal with an identical source, and keyboard focus after completion. [The player](../src/features/lessons/lesson-video.tsx) recreates the video element after renewal.
- **STU-03, SEC-02, SEC-03, T07.** Quiz retries still preserve the confirmed submission ID and payload. [Quiz mutations](../src/features/lessons/pages/quiz-page.tsx) have zero inactive retention. The local API and browser evidence is recorded in the [audit log](PROGRESS.md#2026-12-01--phase-07-audit).
- **STU-01, STU-02, STU-03, UX-02, T05–T07, T18.** Chrome reran the full Student flow, cross-Student and anonymous denials, three viewport widths and old Auth/catalog routes. [Local integration](../supabase/scripts/local-demo.js) verified an expired signed resource is denied and a renewed link works with HTTP caching bypassed. Hosted, screen-reader and Service Worker verification remain **NOT RUN**.

## Phase 07 student evidence

- **STU-01, T05.** The [enrollment hook](../src/features/courses/hooks/use-course-enrollment.ts) guards repeat clicks and invalidates account learning and course detail queries. The [Student pages](../src/features/lessons/pages/student-pages.tsx) render the enrolled library, server progress and recent results. Local integration verifies uniqueness and cross-Student isolation.
- **STU-02, SEC-02, T06.** The [lesson page](../src/features/lessons/pages/lesson-page.tsx) renders plain text, a protected HTML5 player, curriculum and explicit completion. [Signed URL validation](../src/features/lessons/signed-media.ts) restricts origin, bucket and resource type. The [local API suite](../supabase/scripts/local-demo.js) verifies completion and read permissions.
- **STU-03, SEC-03, T07.** The [quiz page](../src/features/lessons/pages/quiz-page.tsx) freezes the confirmed submission for safe retry. The backend verifies grading, replay, answer-key exclusion and result ownership. [Student workflow tests](../src/features/lessons/learning-flow.test.tsx) exercise guards, plain lesson text, completion, unanswered and empty quizzes, and the retry payload.
- **STU-01, STU-02, STU-03, T18.** Chrome ran the real Student enrollment-to-result workflow with signed video, captions, mobile drawer navigation and refresh persistence for progress and score. A second Student and an anonymous browser state verified the route and data denials. See the [phase log](PROGRESS.md#2026-12-01--phase-07-student-learning).

## Phase 06 audit evidence

- **PUB-01, UX-02, T03, T18.** [Catalog regressions](../src/features/courses/catalog-flow.test.tsx) verify Unicode-safe keyword parsing and focus after keyboard retry. Chrome rechecked server pagination, image fallback, long label reflow at three widths, filter URLs and the empty state.
- **PUB-02, STU-01, SEC-01, SEC-02, T04.** The [enrollment hook](../src/features/courses/hooks/use-course-enrollment.ts) revalidates public catalog reads after an unavailable-course response. Chrome verified the actual archive race and the existing login and enrollment path. The catalog test covers aborting an old account’s lookup, and the [local integration runner](../supabase/scripts/local-demo.js) verifies role and cross-Student denial.
- **ARC-02, QA-01, DOC-01, OPS-01.** Auth and public route regressions were rerun. The Vercel rewrite remains prepared, and hosted verification, screen-reader coverage and Service Worker behavior remain **NOT RUN**. See the [audit log](PROGRESS.md#2026-12-01--phase-06-audit).

## Phase 06 public catalog evidence

- **PUB-01, T03.** [Catalog filters](../src/features/courses/hooks/use-course-filters.ts), [UI cases](../src/features/courses/catalog-flow.test.tsx) and [local API verification](../supabase/scripts/local-demo.js) cover URL sync, search debounce, filters, sorting, stable pagination, and empty results. Chrome exercised a real two-page result set and keyboard pagination.
- **PUB-02, STU-01, SEC-02, T04.** [Published detail](../src/features/courses/pages/course-detail-page.tsx) renders course and outline metadata. Local browser and API checks covered draft denial, private lesson exclusion, login return, and persistence of a real enrollment. The complete learning workflow remains part of Phase 07.
- **UX-02, PERF-01, OPS-01, T18.** Local Chrome checked three breakpoints and the image fallback. [SPA metadata and SEO limitations](../README.md#url-trực-tiếp-và-seo) and the [Vercel rewrite](../vercel.json) are documented. Hosted metadata and deep-link smoke remain **NOT RUN**.

## Phase 05 audit evidence

- **AUTH-01, AUTH-02, SEC-01, T01, T02.** [Auth regression tests](../src/features/auth/auth-flow.test.tsx) cover same-role refresh while editing, a stale save after a server role change, recovery entry with the current account, a direct callback without Auth configuration, and keyboard focus on dashboard navigation. The [provider](../src/features/auth/auth-provider.tsx) rejects stale save results and clears scoped private cache at the access transition.
- **UX-01, UX-02, T18.** Chrome covered existing and Phase 05 routes at 375/768/1440 CSS px. The keyboard smoke verified the skip link, invalid field focus, the error association and focus after mobile menu navigation. Screen-reader verification remains **NOT RUN**.
- **SEC-02, QA-01.** The audit reran [local Auth and RLS integration](../supabase/scripts/local-demo.js) for anonymous callers, Students and Instructors with distinct accounts, and Admin. Protected profile writes and role changes stayed server-controlled. Hosted Auth and Service Worker evidence remain **NOT RUN**. See the [audit log](PROGRESS.md#2026-12-01--phase-05-audit).

## Phase 05 Auth evidence

- **AUTH-01, ARC-02, ARC-03.** [Auth service](../src/features/auth/services/auth-service.ts), [route guards](../src/features/auth/auth-guards.tsx) and [account flow tests](../src/features/auth/auth-flow.test.tsx) cover signup, sign-in, restore, logout, recognized routes for three roles, valid return destinations, and recovery callback handling. Chrome against local Supabase and Mailpit verified signup, email confirmation, password recovery, and role routes. Hosted Auth remains **NOT RUN**.
- **AUTH-02, SEC-02.** The [profile screen](../src/features/auth/pages/profile-page.tsx) edits only display name through the profile RPC. Chrome verified persistence after refresh. The [separate local API run](../supabase/scripts/local-demo.js) verified permission denials and fresh server authorization after role changes.
- **SEC-01, UX-02, QA-01, DOC-01.** The [Auth provider](../src/features/auth/auth-provider.tsx) scopes Query data to the account. RTL covers private query cancellation on logout and ignores a stale response after account switch. Vietnamese forms use associated labels and errors. See [verification and environment details](PROGRESS.md#2026-12-01--phase-05-auth-and-role-routes).

## Phase 04 audit evidence

- **INS-01, SEC-02.** The [audit migration](../supabase/migrations/20261130000600_learnhub_audit_hardening.sql) rejects malformed JSON types and server-managed fields in course patches. The [local integration](../supabase/scripts/local-demo.js) verified rejection and unchanged data. The same run rechecked ownership, role revocation, review, grading and replay.
- **SEC-01, SEC-04, STU-02.** Local signed access passed and the unsigned public media URL was denied. The production bundle excluded preview fixtures, and the Chrome smoke produced no app Cache Storage entries. Authenticated cache invalidation, Service Worker behavior and media expiry remain **NOT RUN**.
- **ARC-03, UX-02, QA-01, QA-02, DOC-01.** Typed catalog, profile and learning calls passed against local PostgREST. Chrome covered the existing routes plus 375/768/1440 px and the keyboard skip link. See the [audit log](PROGRESS.md) for commands, SQL warnings and the exact scope.

## Phase 04 backend evidence

- **ARC-03, SEC-01.** [Generated public types](../src/types/database.types.ts), [typed client](../src/services/supabase-client.ts) and [RPC boundary](../src/services/rpc-result.ts). [Axios lab tests](../labs/axios-rest/client.test.ts) cover token attachment, removal of stale authorization, rejection of other origins and 401/403 handling without replay.
- **AUTH-01, SEC-02.** The [versioned SQL](../supabase/migrations) provisions Student profiles from actual Auth accounts, regardless of supplied role metadata. [Local API integration](../supabase/scripts/local-demo.js) checks anon, two Students, two Instructors, Admin, direct mutation denial, same-session entitlement revocation and Storage signing isolation. Browser auth is planned.
- **PUB-01, PUB-02, STU-01, STU-02, STU-03, SEC-03.** Local PostgREST integration confirms published-only projection, enrollment and completion replay, course isolation, answer-key projection, invalid quiz payload rejection, atomic grading, and concurrent submission replay. Product UI verification remains planned.
- **INS-01–04, ADM-01–04.** The local scenario checks owner-only edits and reports, retry-safe review rounds, Admin-only moderation and user changes, history-preserving archive, category FK protection, and dashboard reads. [API contract](API_CONTRACT.md) records endpoint shapes and [progress](PROGRESS.md) records the test outcomes.

## Phase 03 audit evidence

- **UX-01, UX-02, QA-01.** Chrome rechecked all six Phase 02 routes and the dev UI kit at 375/768/1440 CSS px. [Catalog regression](../src/features/dev-ui/course-browser.test.tsx) covers focus at the pagination boundary and [UI kit regression](../src/features/dev-ui/ui-kit-page.test.tsx) covers focus after retry and reset. Chrome also verified focus when switching from an open mobile drawer to desktop.
- **SEC-01, SEC-02, SEC-04.** The production artifact excluded the dev route, fixture and atlas. Preview role selection created no local/session storage or Cache Storage entries in the clean Chrome profile. Auth, server authorization, private-data caching, and Service Worker checks remain **NOT RUN**.
- **QA-02, DOC-01.** All five npm checks passed and 24 tests passed. See the [audit log](PROGRESS.md) for the command results and verification limits.

## Phase 03 design system evidence

- **UX-01, UX-02.** The [UI inventory](UI_SPEC.md) links implemented tokens, layout and reusable controls. The dev-only [UI kit](../src/features/dev-ui/ui-kit-page.tsx) was verified in Chrome at 375/768/1440 CSS px. Chrome keyboard checks covered the mobile drawer, modal focus return, tabs and accordion. Product-wide T18 remains planned.
- **ARC-02, QA-01.** [Course browser tests](../src/features/dev-ui/course-browser.test.tsx), [dialog tests](../src/components/common/confirm-dialog.test.tsx), [course card tests](../src/features/courses/components/course-card.test.tsx) and [UI kit tests](../src/features/dev-ui/ui-kit-page.test.tsx) cover controls, labelled validation, fixture role menus, the generic table and interaction states. The mock form and catalog exercise the components before product integration.
- **SEC-01, SEC-02.** The [route flag](../vite.config.ts) excludes the demo route and assets from production. Role selection affects presentation inside the UI kit. Server authorization and RLS scenarios remain **NOT RUN**.

## Phase 02 audit evidence

- **UX-01, UX-02, QA-01.** [Shell tests](../src/app/app.test.tsx) assert route titles, keyboard activation, focus after navigation and main landmarks in error states. Chrome checked all six shell routes at 320/375/768/1440 CSS px and the missing-config screen at 320 CSS px. These are shell checks. T18 remains planned as a product-wide audit.
- **SEC-01.** The production preview and built-entry checks verified that missing and invalid settings produce a visible error and that synthetic configuration values stay out of the entry chunk. Auth, authorization and private cache checks remain **NOT RUN**.
- **ARC-01, QA-02, DOC-01.** The Node engine declared in the manifest and lockfile accounts for Vitest’s supported range. All five npm checks and an isolated staged-file hook check passed. See the [audit log](PROGRESS.md).

## Phase 02 setup evidence

- **ARC-01, ARC-02.** The [Vite config](../vite.config.ts), [strict TypeScript config](../tsconfig.json), [router](../src/app/router/app-routes.tsx), and [Query provider](../src/app/providers/app-providers.tsx) are implemented. Zustand, React Hook Form and the Zod resolver are available in the [manifest](../package.json). Feature-level forms, stores and role guards remain planned.
- **SEC-01.** The [environment example](../.env.example) contains blank values. [Validation tests](../src/config/environment.test.ts) cover local, missing and invalid settings. The built entry shows the configuration error without embedding supplied settings. Auth session and account-cache tests remain planned.
- **UX-01, QA-01.** The [public layout](../src/layouts/public-layout.tsx) and [Button](../src/components/ui/button.tsx) provide the initial shell. [Smoke tests](../src/app/app.test.tsx) verify its route, navigation, error and configuration states. Product scenarios T01–T19 remain **NOT RUN**.
- **QA-02, DOC-01.** Lint, format check, typecheck, tests and build passed. [Husky](../.husky/pre-commit) and [lint-staged](../lint-staged.config.js) are configured. [Progress](PROGRESS.md) records the commands, versions, and verification limits. CI remains planned.

## Phase 01 design evidence

- [SRS and backlog](SRS.md) defines the 11 Must stories and testable acceptance scenarios, with Should and Could work listed separately.
- [Routes](ROUTES.md), [UI specification](UI_SPEC.md), [API contract](API_CONTRACT.md), and [ERD](ERD.md) give the screen, interaction, permission, and data boundaries.
- [Test plan](TEST_PLAN.md) assigns T01–T11 in order to AUTH-01, AUTH-02, PUB-01, PUB-02, STU-01, STU-02, STU-03, INS-01, INS-02, INS-03, and ADM-02. T12–T16 cover INS-04, ADM-01, ADM-03, ADM-04, and the optional archive behavior in ADM-02. T17–T19 cover end-to-end, accessibility/responsive, performance, and delivery. These scenarios are defined and **NOT RUN**.

## Phase 01 audit evidence

- **PUB-02, STU-01, ADM-02.** T04 and T05 verify published visibility and enrollment without archive support. T16 owns archived course visibility, enrollment races, and continued access for existing learners.
- **SEC-01, SEC-02, INS-03.** T01 covers a stale private response after a session switch. T10 covers the approved version of private video and captions, including rejection of overwrite and deletion by the provisioning workflow.
- **STU-03, SEC-03.** T07 covers a lost response after grading commits, replay of the same submission and answers, and rejection of a different payload under the same ID.
- **UX-02.** T18 includes reflow at 320 CSS px and checking that fixed UI does not fully obscure the focused control.
- **DOC-01, QA-01, QA-02.** Phase 01 passed the documentation checks recorded in [PROGRESS.md](PROGRESS.md). The five npm commands stopped at missing `package.json`. Runtime evidence and product tests remain **NOT RUN**.

## Product requirements

- **PUB-01 · Browse and discover courses · P06.** Home and catalog show published courses. Search, category, level, sort, and pagination share through URL state. Evidence: component and integration scenarios for filters, no results, and anon visibility.
- **PUB-02 · Read course details · P06.** Detailed metadata, curriculum outline, and an eligibility-aware CTA. Evidence: direct-link and published/draft/private-data access checks.
- **AUTH-01 · Register and sign in · P04–05.** Supabase Auth creates Students, supports sign-in, session restore, and sign-out. Evidence: form and route guard tests, real registration and account-switch checks, and a database assertion for the signup role.
- **AUTH-02 · Manage own profile · P05.** Signed-in users can edit allowed personal fields. Evidence: validation and authorized save tests, with protected fields and other accounts denied by the API.
- **STU-01 · Enroll and find enrolled courses · P07.** Only eligible Students enroll in published free courses. Evidence: enrollment UI, replay and concurrent duplicate checks, and account-scoped results.
- **STU-02 · Learn and record completion · P07.** Authorized Students can watch video or read lesson content, navigate lessons, mark completion and see progress. Evidence: player and completion flows, persistence after reload, empty denominator case, and direct access denial for outsiders.
- **STU-03 · Take quizzes and view results · P04/P07.** Single-choice questions, server-graded submissions, score and pass/fail, and attempt history. Evidence: API response field checks, known-score cases, invalid question/option checks, duplicate submission checks, and result ownership checks.
- **INS-01 · Instructor dashboard and owned courses · P08.** Scoped aggregates plus create/update/manage course operations. Evidence: Instructor A’s dashboard and editor, with Instructor B denied the same private reads and writes.
- **INS-02 · Author curriculum and quizzes · P08.** Manage sections, lesson content and order, quizzes, question text, options and answer keys. Evidence: persisted editor changes, one-correct-answer validation, ownership checks, and protected answer editing.
- **INS-03 · Submit for review · P04/P08.** Validate submission and enforce lifecycle on the server. Evidence: a valid draft enters review and invalid or unauthorized transitions are denied.
- **INS-04 · Inspect enrolled students and learning results · P08.** Limit learner visibility and results to owned courses. Evidence: seeded scoped results and cross-owner read denial.
- **ADM-01 · Manage users and account status · P04/P09/U07.** Search/filter users and block/unblock non-Admin accounts. Evidence includes denial for current tokens after a block, protected Admin accounts and denial of the V1 role mutation.
- **ADM-02 · Approve or reject courses · P04/P09.** Moderate pending courses with a reason on rejection. Evidence: role-sensitive approval and rejection tests, concurrent transition checks, and published catalog visibility.
- **ADM-03 · Manage categories · P09.** Create and edit categories and apply dependency rules on delete. Evidence: CRUD, duplicate-name, and referenced-category checks.
- **ADM-04 · View system statistics · P09.** Use authorized counts and Recharts for the Admin dashboard. Evidence: compare displayed totals with seeded records, check empty aggregates and deny non-Admin requests.

## Architecture, security, and delivery

- **ARC-01 · React, strict TypeScript, Vite, and feature modules · P02–08.** Evidence: app structure, scripts, typed services, validation, feature hooks, and documented import boundaries.
- **ARC-02 · Router, Query, Zustand, React Hook Form, and Zod · P02/P05–09.** Evidence: nested routes and guards, scoped query keys/mutations, UI store, and validated form interaction tests.
- **ARC-03 · Supabase Auth, PostgreSQL, and Axios · P04–05.** Evidence: SDK setup, versioned migrations, generated database types when available, and isolated REST lab tests for the Axios instance and interceptor.
- **SEC-01 · Secrets and sessions · P02/P05/P11.** Evidence: env example with placeholders, ignored local env, browser configuration review, session-safe cache cleanup, and artifact/log checks for privileged credentials.
- **SEC-02 · RLS and server-side authorization · P04–09.** Evidence: migrations with grants and policies plus local anon, Student A/B, Instructor A/B and Admin tests for allowed and denied reads, writes, and RPC calls. Compare catalog projection with private lesson access. Check private video authorization and expiry.
- **SEC-03 · Server-only grading and answer-key isolation · P04/P07/P08.** Evidence: unexposed key storage, pre-submit payload assertions, invalid references rejected, blocked score writes, owner-scoped editing, and safe retry behavior.
- **SEC-04 · Private data excluded from Service Worker caches · P11.** Evidence: static allowlist and browser cache inspection after auth, protected media and quiz activity, offline, and account switching.
- **UX-01 · Tailwind CSS, shadcn/ui, Lucide, and Vietnamese UX · P03/P06–10.** Evidence: Indigo `#4F46E5` tokens, responsive layouts tested at 375/768/1440 px, reusable components, loading skeletons, empty/error views, toast and confirmations. Source identifiers are English.
- **UX-02 · Accessibility · P03/P10.** Evidence: form labels and error associations, keyboard navigation, focus order/restoration, reduced motion, chart summaries, and contrast checks on key screens.
- **QA-01 · Vitest, RTL, and backend verification · P02/P04–10/P12.** Evidence: unit and component tests, local integration output, the full author-to-result flow, and actual check results with environment details.
- **QA-02 · ESLint, Prettier, Husky, lint-staged, and CI · P02/P11.** Evidence: npm scripts, pre-commit setup, lockfile install and GitHub Actions quality checks. Record actual workflow results when available.
- **PERF-01 · Web performance and public SEO · P06/P10.** Evidence: title/description metadata, route splitting, profiling and comparable before/after measurements, bundle sizes, and explicit metric limitations.
- **OPS-01 · Docker, Vercel, and PWA · P11.** Evidence: container build/run, SPA deep-link refresh, manifest and Service Worker lifecycle, offline shell, hosting config and rollback runbook. Record live smoke evidence only after an authorized deployment.
- **DOC-01 · Phase discipline and handoff · P01–12.** Evidence: requirements and design docs, phase verification logs, technical decisions, final user and reviewer documentation, and real test/performance reports.

## V3 U16 · Mật khẩu và xác minh email

- **SEC-01 · PASS local.** Kiểm thử trực tiếp Auth cho nonce phiên mới/cũ, mật khẩu hiện tại, mã gốc 6 chữ số, rate limit, hết hạn, dùng lại, mật khẩu cũ/mới, thu hồi refresh sessions và Recovery PKCE. [Probe](../supabase/scripts/password-authority-local.mjs)
- **UX-02 · PASS RTL.** Hộp thoại trong portal, nhãn mã, focus, dán giữ số 0 đầu, đếm ngược gửi lại và đóng phiên portal sau đổi mật khẩu. [Auth tests](../src/features/auth/auth-flow.test.tsx)
- **QA-01 · PASS Chrome local.** Student đổi mật khẩu bằng mã nhận qua Mailpit, kiểm tra kích thước hộp thoại ở bốn viewport và đăng nhập lại. [Báo cáo](V3_TEST_REPORT.md#u16--đổi-mật-khẩu-và-hồi-quy)
- **OPS-01 · NOT RUN hosted.** Xác minh SMTP thật, rollout MFA và thử ảnh hưởng của cấu hình OTP chung trên project đích trước khi bật cờ. [Báo cáo](V3_TEST_REPORT.md)

## V3 U17 · Tích hợp và phát hành

- **QA-01, SEC-01, SEC-02, SEC-03 · PASS local.** Mailpit và Supabase xác nhận quyền Admin, callback, OTP, A/B, hồ sơ và avatar. Chrome E2E thực hiện soạn khóa đến kết quả quiz. Vitest 169/169. [Kết quả](V3_TEST_REPORT.md#u17--tích-hợp-và-sẵn-sàng-phát-hành)
- **SEC-02 · FAIL trước sửa → PASS local.** Migration cho phép Auth khóa Admin được duyệt, từ chối khóa root và thu hồi quyền DB ngay cả với JWT đã cấp. [Migration](../supabase/migrations/20261206000100_allow_trusted_ban_for_delegated_admin.sql)
- **UX-02 · PASS phạm vi thực thi.** Chrome kiểm 360/390/768/1440, bàn phím, reduced motion, sáng/tối, lớp modal và browser exception. Axe cho lesson/quiz cần xác minh contrast bổ sung. [Browser runner](../supabase/scripts/local-browser-e2e.mjs)
- **SEC-04 · PASS local.** Production artifact chạy qua Nginx và Chrome dùng trang fallback sau khi ngắt server. Cache Storage chỉ chứa tài nguyên tĩnh công khai trong lượt chạy. [Báo cáo](V3_TEST_REPORT.md#u17--tích-hợp-và-sẵn-sàng-phát-hành)
- **PERF-01 · FAIL trước sửa → PASS local.** Sau build HTML và hydration, 3/3 mẫu Lighthouse mobile tại `/login` đạt mốc 2,5 s, CLS 0. TBT trung vị tăng trong phép đo. INP thực địa chưa đo. [Lighthouse](PERFORMANCE_REPORT.md#u17--đo-lại-lcp-sau-khi-sửa-trang-đăng-nhập)
- **OPS-01 · BLOCKED hosted.** Cần owner duyệt SMTP, MFA, backup/restore và staging smoke. [Runbook](DEPLOYMENT.md#phát-hành-v3-u17)

## Internship learning coverage

These themes are mapped from the repository prompt material. Record study, lab, and product evidence separately and report quiz scores only when supplied or measured. The referenced internship PDF was not present in the workspace.

- **LRN-01 · Week 1 fundamentals.** JSX, components, props, state, events, conditions, keys and lists through catalog and reusable UI. TypeScript basics, generics and utility types through forms, DTOs and data tables. StrictMode, fragments and portals through app composition and dialogs. Compare CSS Modules/Tailwind and shadcn/ui/Ant Design/MUI in study notes.
- **LRN-02 · Week 2 hooks, routing, and APIs.** Local state, effects and cleanup, refs, context, custom hooks, reducers, nested routes and params through app code and targeted labs. Study compound components and compare Render Props and HOCs through isolated examples. Use labs for layout effects, imperative handles and ref API differences where the product has no use for them. Cover Axios/Fetch, interceptors, React Hook Form, and Zod/Yup comparisons.
- **LRN-03 · Week 3 state, verification, and delivery.** Trace Query cache and invalidation, Supabase sessions, route guards and RLS, feature organization, and client state. Compare Context/Zustand/Redux Toolkit/Jotai, Vitest/Jest, Vite/Next.js SSR/SSG and Vercel/Netlify. Link profiling, memoization decisions, lazy routes, Suspense and error boundaries, CI, env, code formatting, hooks, Docker, PWA, SEO, and Web Vitals to actual evidence. When requested, add study notes, quizzes targeting at least 80%, and the Week 3 mind map.
## V3 U17 hosted evidence (2026-12-06)

- **OPS-01 - PARTIAL PASS.** Approved five V3 migrations, avatar Edge Function, Auth redirect allowlist and Vercel alias cutover were executed. Production smoke returned HTTP 200 with security headers through the authorized Vercel CLI.
- **SEC-01/SEC-02 - NOT RUN hosted.** Real mailbox, RLS A/B and full business-flow tests remain outstanding; Deployment Protection limits direct public verification.
- **OPS-01 - BLOCKED recovery evidence.** No provider snapshot/PITR artifact was available. An encrypted logical metadata backup exists, but object-byte backup and completed isolated restore are not verified.

## V4 U18–U24 · Evidence

- **AUTH-01 / SEC-01:** signup giữ `verifyOtp` và kiểm tra `getUser`, session cùng origin dùng chung qua SDK; trang chờ đối chiếu email trước khi đi tiếp. [Auth service](../src/features/auth/services/auth-service.ts), [provider](../src/features/auth/auth-provider.tsx), [check email](../src/features/auth/pages/check-email-page.tsx).
- **AUTH-02 / SEC-01:** Forgot và profile gửi recovery link; callback cần hành động người dùng và `verifyOtp`, form reset chỉ nhận recovery state trong tab xác minh. [Recovery route](../src/features/auth/pages/recovery-link-page.tsx), [reset form](../src/features/auth/pages/password-recovery-pages.tsx), [template](../supabase/templates/recovery.html).
- **ADM-01 / SEC-02:** menu bỏ yêu cầu quản trị, route Admin guard còn để duyệt; backend không đổi. [Portal navigation](../src/layouts/portal-layouts.tsx), [route](../src/app/router/app-routes.tsx).
- **OPS-01 / QA-01:** [Báo cáo V4](V4_AUTH_ADMIN_REPORT.md) phân biệt repo/local với hosted. Gmail thật, staging, production và RLS V4 **NOT RUN**.
## V5.2 UI redesign evidence (2026-12-17)

| Requirement | Status | Evidence |
| --- | --- | --- |
| White-purple base theme across public and authenticated surfaces | PASS (static) | Shared tokens in `src/index.css`; public frame, portal rails, ambient background and event preview use light surfaces. |
| Preserve Admin event controls and presentation-only event state | PASS (static) | `src/layouts/dashboard-layout.tsx` and `src/layouts/portal-layouts.tsx` remain unchanged in behavior; event CSS only maps accents. |
| No business/auth/schema/RLS/API changes | PASS (diff review) | V5.2 source diff is limited to CSS/layout presentation and the corresponding first-paint assertion. |
| Automated regression | PASS | 22 Vitest files, 189 tests; lint, typecheck and production build passed. |
| Browser responsive/performance evidence | NOT RUN | No browser/Lighthouse run was performed for this UI-only change. |
