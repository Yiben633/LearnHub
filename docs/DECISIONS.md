# LearnHub technical decisions

## 2026-12-17 · V5.1.5 giao diện sự kiện toàn hệ thống

Giữ nền portal hiện có ở trạng thái tĩnh và gỡ công tắc chuyển động theo UUID vì layer nằm sau các bề mặt đục khiến trạng thái bật khó quan sát. Sự kiện dùng một bảng singleton chỉ chứa cấu hình render công khai cho tài khoản đang hoạt động; audit Admin ở schema private. RPC kiểm tra `private.require_role('admin', true)` và version hiện hành trước khi cập nhật trong cùng giao dịch. Provider đặt ở `AccountPortal`, nhận Postgres Changes và refetch định kỳ; không lưu lựa chọn toàn hệ thống vào localStorage. Preset và cursor nằm trong source, không nhận CSS/HTML từ DB. Quiz và bài học không mount lớp hạt. CSS ẩn hạt khi giảm chuyển động hoặc nhập form. Provider luôn đọc lại khi lấy lại focus hoặc kết nối để tránh bỏ lỡ bản cập nhật trong thời gian cache còn mới. [Báo cáo](V5_1_5_TEST_REPORT.md)

## 2026-12-17 · Mã xác nhận đăng ký

Dùng Supabase Auth `verifyOtp` với loại `email` cho đăng ký Học viên và Giảng viên. OTP dài 8 chữ số theo cấu hình email local hiện có; UI chỉ kiểm tra định dạng, nhà cung cấp quyết định hiệu lực và thời hạn. Client xác minh tạm không lưu phiên, kiểm tra email đã xác nhận và chỉ chuyển phiên vào client chính khi chưa có tài khoản khác. Giữ route token-hash cũ để xử lý thư đã phát trước khi đổi template. Mẫu email xác nhận là cấu hình chung của Supabase nên cả yêu cầu đăng ký Admin cũng nhận mã; quyền Admin vẫn do máy chủ duyệt. Hosted cần xác minh template và inbox riêng trước khi áp dụng.

## V5.1.4 · Lesson resources

Keep `public.lessons` as the lesson record and add `youtube_id`, `reference_links`, and `attachments` without changing existing `content`, `video_path`, or `captions_path`. The new `save_lesson_content` RPC checks Instructor ownership and editable status; existing `save_lesson` remains available for older artifacts. The private `lesson-files` bucket is separate from `lesson-media`; Storage RLS permits an eligible Student or reviewer to sign a listed attachment and an owner to upload into an editable lesson. The browser accepts only known YouTube URL forms and stores the video ID. Text stays escaped React output with HTTPS links, so author input cannot execute HTML. A new lesson can be saved with text, video, YouTube, or reference links; an existing lesson is required before uploading an attachment. [Migration](../supabase/migrations/20261216000100_lesson_content.sql) · [Report](V5_1_4_TEST_REPORT.md)

## V5.1.2 · Recovery OTP 8 chữ số

Chốt độ dài recovery OTP là 8 theo cấu hình hosted đã đối chiếu ở V5.1.1. Form dùng một hằng số và Zod để chặn mã thiếu hoặc sai ký tự trước `verifyOtp`; Supabase vẫn quyết định mã có hợp lệ và cấp session hay không. Đổi `auth.email.otp_length` local thành 8 để Mailpit kiểm thử đúng UI. Đây là cấu hình email OTP chung của local project; nonce reauthentication và MFA được kiểm tra riêng, không áp dụng hằng số recovery cho các luồng đó. Giữ nguyên `{{ .Token }}` và callback link legacy. Hosted Auth config chưa đổi. [Báo cáo](V5_1_2_TEST_REPORT.md)

## V5.1.1 · Mã recovery theo độ dài provider

Form nhận đúng 6 hoặc 8 chữ số để tương thích local (6) và hosted (8) mà không đổi cấu hình Auth dùng chung. Chỉ `verifyOtp(type:'recovery')` của Supabase quyết định tính hợp lệ và cấp session; frontend không suy ra quyền reset từ độ dài mã. Local dùng Mailpit, SMTP ngoài tắt. Không dùng `config push` của local lên production vì diff còn Site URL, MFA và các setting ngoài phạm vi. [Bằng chứng](V5_1_1_TEST_REPORT.md)

## V5.1 U41–U47 · Recovery OTP và motion

Giữ Supabase Auth làm nguồn mã và quyền reset. `resetPasswordForEmail` gửi thư, `verifyOtp(type:'recovery')` phải trả session/user cùng email và UUID profile đã khóa trước khi form mật khẩu mở. OTP/password chỉ ở memory, còn callback link V4 giữ tương thích để thay template an toàn. Profile kết thúc phiên trước khi nhập mã trong cùng tab, Admin vẫn cần MFA tại lúc gửi. Template OTP local tách khỏi Confirm signup. [Báo cáo](V5_1_TEST_REPORT.md)

Giữ một preference motion theo UUID hiện có; switch biểu diễn preference, còn reduced motion của OS và tab ẩn quyết định hiệu ứng thực tế. Chuyển động CSS dùng transform của nền portal đã có, không thêm state mỗi frame. [Nguồn](../src/features/auth/use-portal-motion.ts) · [CSS](../src/components/common/authenticated-background.css)

## V5 phát hành production · Deployment thủ công

Giữ `git.deploymentEnabled.main=false` để các push sau không tự đổi production. Phát hành commit đã kiểm thử bằng archive Git sạch, liên kết với Vercel project `bin-b827/learn_hub`, rồi xác nhận deployment `Ready` và alias chính. Giữ Vercel Authentication hiện có; smoke qua protection bypass chỉ chứng minh routing và static assets, không thay cho kiểm thử Auth/RLS hosted. [Bằng chứng](UI_V5_TEST_REPORT.md)

## V5 U25–U40 · Giao diện và ranh giới quyền

Ưu tiên Stitch V5 cho giao diện và giữ hợp đồng backend V4. Đăng ký công khai có Student/Instructor; Admin không xuất hiện trong menu chọn. Bỏ đường vào yêu cầu quản trị khỏi Admin UI và chuyển deep link cũ sang trang danh mục; không xóa bảng/RPC để tránh mất dữ liệu. Token ở `src/index.css` áp dụng cho cả theme hệ thống; font được self-host để giảm phụ thuộc ngoài. Dashboard chỉ hiển thị số thật từ query hiện có, không đưa số mẫu Stitch vào production. Biểu đồ Admin dùng thanh CSS với dữ liệu tổng hợp thực để giảm mã tải. [Báo cáo V5](UI_V5_TEST_REPORT.md)

## V3 U15 · Xác minh nội dung avatar

Giao diện nhận JPEG, PNG và WebP, chuẩn hóa vùng cắt thành JPEG 320×320. Bucket giữ private. Edge Function xác minh Auth, giới hạn JPEG 1 MiB và mã hóa lại pixel. Client cập nhật hồ sơ/header/sidebar sau phản hồi thành công, phía Storage bảo vệ object còn tham chiếu khi dọn. [Ranh giới avatar](V3_PROFILE_SCHEMA.md#u15--thao-tác-avatar)

## V3 U14 · Hồ sơ riêng tư theo vai trò

Giữ UUID, Auth email, vai trò và trạng thái từ nguồn hiện có; thêm bảng theo vai trò với RPC chỉ thao tác bản ghi của người gọi. Dữ liệu signup tự khai giữ tại Auth và chưa được backfill. Catalog dùng projection tên giảng viên theo khóa đã xuất bản; kết quả riêng tư chỉ xuất hiện trong RPC hồ sơ hợp lệ. Người dùng xóa giá trị tùy chọn bằng cách để trống và lưu. [Schema hồ sơ](V3_PROFILE_SCHEMA.md#u14--schema-và-ranh-giới-đã-triển-khai)

Ảnh dùng bucket private và đường dẫn bất biến theo UUID. RPC thay đường dẫn sau khi upload thành công; Storage chặn xóa đường dẫn đang được sử dụng. Trang Admin chỉ có ảnh đại diện, email đã xác minh và bảo mật. Cổng đổi mật khẩu hiện dùng recovery Supabase PKCE, mở sau khi đăng xuất và tùy cờ recovery. [Luồng Auth](V3_AUTH_FLOW.md)

## V3 U13 · Nền dùng chung cho portal

Một `AccountLayout` bọc các route được bảo vệ để hồ sơ, bài học, quiz và dashboard giữ cùng lớp nền khi điều hướng. Guard của từng vai trò vẫn kiểm tra profile từ server. Nền CSS dùng một node và pseudo-element với z-index không âm, chuyển động `transform` và không nhận pointer. Bảng, form và điều khiển giữ bề mặt đục. [Kế hoạch V3](V3_PLAN.md#nguồn-fe_skill-đã-đối-chiếu)

Thiết bị nhỏ, con trỏ thô và chế độ giảm chuyển động dùng nền tĩnh. Cài đặt chỉ lưu `on/off` theo tài khoản trong trình duyệt. Khi tab ẩn, sự kiện visibility tạm dừng CSS mà không đưa animation vào vòng render React. Portal theo theme hệ thống, còn giao diện công khai giữ theme hiện hành. [Báo cáo U13](V3_TEST_REPORT.md#u13--nền-động-cho-portal)

## V3 U12 · Link xác nhận chủ động

Signup dùng token-hash trong URL fragment và xác nhận chủ động. Sau khi người dùng nhập lại Gmail, client Supabase cô lập xác minh token và kiểm tra email từ `getUser` trước khi chuyển phiên thật vào tab hiện tại. Điều này cho phép dùng tab khác và giảm rủi ro scanner tiêu thụ link. PKCE giữ riêng cho recovery và link cũ. Khi rollback template cần giữ frontend xử lý token-hash đến hết TTL của link đã phát hành. [Luồng Auth](V3_AUTH_FLOW.md#u12--callback-và-định-tuyến)

## V3 U11 · Yêu cầu quyền quản trị

UUID đã xác minh được duy trì trong Auth. Yêu cầu Admin nằm trong bảng private và chỉ tạo `profiles.role=admin` sau quyết định do PostgreSQL ghi cùng audit. Migration thay index giới hạn một Admin bằng UUID Admin gốc được đối chiếu với Gmail đã xác minh và bản ghi bootstrap. Chính sách V2 chống sửa danh tính hay khóa Admin tiếp tục áp dụng. Hệ thống duyệt kiểm tra quyền từ DB và phiên AAL2 còn hiệu lực hoặc phiên đăng nhập trong 15 phút gần nhất. [Luồng Auth](V3_AUTH_FLOW.md)

Điều khoản được lưu theo UUID và phiên bản cho đăng ký mới. Khi phát hành, đóng signup trong lúc chuyển từ form V2 sang V3 và chỉ mở khi kiểm tra hoàn tất. Student và Instructor cũ giữ UUID, vai trò và phiên đăng nhập hiện có. [Kiểm thử](V3_TEST_REPORT.md#u11--đăng-ký-và-duyệt-admin)

## V3 U10 · Compatibility and proof of authority

Keep Auth UUIDs, current profile role/status and legacy routes. Plan additive profile and avatar changes and a protected Admin request with no portal access before approval. Resolve the V2 single-Admin index only after a proven root UUID can retain its own invariant. Verify native Auth nonce behavior in both recent and older sessions before promising OTP enforcement. [V3 plan](V3_PLAN.md) · [Security](V3_SECURITY.md)

## U09 · Release and recovery

The Docker SPA fallback excludes the `/assets` and `/icons` namespace roots as well as missing files. Requests to those roots return 404 with or without a trailing slash. Release demos run against an isolated Auth configuration with Mailpit and confirmation enabled.

Plan a forward migration with an explicit V1 compatibility checkpoint. Preserve Auth UUIDs and learning records, keep the U07 role mutation revoked, and keep Instructor signup closed until the V2 frontend and email checks pass. Pair database snapshots or PITR with separate Storage object backups. Rehearse restore in isolation before exposing production and prefer rolling back to a compatible frontend artifact or applying a reviewed forward SQL repair. Browser config stays public and environment-specific. Hosted readiness depends on the owner checklist. [Release runbook](DEPLOYMENT.md)

## U08 · Verification and callback inputs

Require PKCE exchange inputs in the query and reject competing code or flow parameters in the fragment. Continue using Vitest/RTL and the existing Chrome CDP workflow against isolated Supabase and Mailpit. Keep Lighthouse navigation metrics separate from field INP and use production builds with real local public RPCs. Keep the existing lazy route boundaries and image loading policy without adding memoization for an unmeasured render cost. [U08 evidence](UPGRADE_V2_TEST_REPORT.md#u08--qa-giao-diện-bảo-mật-và-hiệu-năng)

Scope callback validation and feedback to the router history entry. A new entry on the same pathname creates a fresh attempt. Removing sensitive parameters with `replaceState` preserves the entry key, so URL cleanup does not start another exchange. The skip link moves focus directly to main without adding a history entry when the target is present. [U08 audit](UPGRADE_V2_TEST_REPORT.md#audit-sau-u08)

## U07 · Portal account operations

Keep the U02 layouts, the U06 route guards and account-scoped query keys, and the existing server rules for ownership, course transitions, progress and quiz grading. Move routine access suspension to the audited account-status RPC and revoke the older role mutation from API clients. Keep role and content when a non-Admin account is blocked. Apply Instructor sorting before pagination and keep the old list signature for the existing dashboard and clients. Rollback can restore a compatible frontend while preserving the RPC denial and all stored role, course and learning data.

Keep Admin account actions focusable while their confirmation dialog closes and the status RPC is pending. Mark those actions with `aria-disabled` and cancel activation until the request settles. This lets the dialog return focus to the invoking row without reopening or submitting another request. [U07 audit](UPGRADE_V2_TEST_REPORT.md#audit-sau-u07)

## U06 · Session and profile boundaries

Verify the current account with Supabase Auth and match the protected profile to its UUID before mounting a portal. Keep role and status in server results and scope private query data to the account. Serialize credential operations against logout and discard profile results from an earlier access state. Persist only the SDK session in the current tab and use a separate SDK broadcast channel per document. [Auth contract](AUTH_V2.md#u06--phiên-đăng-nhập-và-quyền)

On a persisted `pageshow`, clear private queries and require a fresh profile result before the portal mounts again. Give that lookup a new query key under the same account prefix and reject profile updates started before the restore. A restored page may lose in-memory form edits. [U06 audit](UPGRADE_V2_TEST_REPORT.md#audit-sau-u06)

## U05 · Email delivery and PKCE

Keep the SDK PKCE flow and use `ConfirmationURL` in both email templates. A signup callback retains its verified session and offers the common login route, which waits for the protected server profile. Recovery uses the SDK's recovery result, revokes refresh sessions after updating the password and retries sign-out separately if it fails. The signup tab keeps a short-lived recipient record for resend and renders a masked address. [Email runbook](EMAIL_SETUP.md)

Reject callbacks that mix PKCE codes with implicit tokens or token-hash parameters. Treat password update as one in-flight action and keep the follow-up session revocation independently retryable. Apply auth cache and referrer headers with or without a trailing slash. [U05 audit](UPGRADE_V2_TEST_REPORT.md#audit-sau-u05)

## U04 · Registration form and Auth storage

Share the registration fields across the fixed Student and Instructor routes. The U04 Auth trigger applies the Gmail boundary to new identities including legacy clients without intent. Keep legacy accounts eligible to sign in regardless of email domain. Instructor organization and specialty are optional self-reported Auth metadata. Keep SDK PKCE and persist session data within the current tab so authentication credentials are absent from localStorage. [U04 contract](AUTH_V2.md#u04--hai-luồng-đăng-ký)

Move focus to the confirmation status when the registration form is replaced within the same route. Router-managed focus handles pathname changes. [Audit evidence](UPGRADE_V2_TEST_REPORT.md#audit-sau-u04)

## U03 · Account authority

Keep existing Auth UUIDs and use `profiles.role` and `profiles.account_status` as the sole role and status source. RLS and authorized RPCs read current database state for confirmed, active identities. A block or role revocation affects new API calls made with an existing JWT. Preserve V1 ownership and account data during backfill.

The public Auth trigger consumes Student or Instructor intent at account creation. Operations configure the reserved email from `ADMIN_EMAIL` and authorize a specific UUID before trusted creation. Only a verified identity can be provisioned as the singleton Admin. The migration stops on multiple legacy Admins so an operator can review ownership and audit history before reconciling identities. U07 revokes API execution of the V1 Instructor role mutation. [Operational runbook](AUTH_V2.md)

Check Auth soft deletion alongside confirmation and ban status. An authenticated database request must lose access when the identity has `deleted_at` even if the verification timestamp and existing access token are still present. Keep this enforcement in the database and protect the singleton Admin from soft deletion. [Audit evidence](UPGRADE_V2_TEST_REPORT.md#audit-sau-u03)

## U02 · Portals and development previews

Keep `DashboardLayout` as the primitive for navigation and focus. Student has horizontal desktop navigation. Instructor and Admin use separate static menus and sidebars. AccountLayout chooses the portal from the server profile, and existing route guards and RLS remain the authorization boundaries. Instructor authoring links use the owned course editor and preserve its stable URL. Instructor signup and blocked-account previews have no provisioning path in U02. [UI specification](UI_SPEC.md#v2-u02--các-khu-vực-learnhub)

The router now owns focus on pathname changes across layouts. Each layout retains its main landmark. Query-only changes such as search, pagination and editor tabs keep the user's current focus. The mobile drawer still handles its own focus restoration. [Audit evidence](UPGRADE_V2_TEST_REPORT.md#audit-sau-u02)

## Local Gmail SMTP audit

Track delivery to the test mailbox and browser PKCE confirmation as independent acceptance checks. Supabase Auth keeps confirmation mandatory when Gmail SMTP is enabled. SMTP credentials remain in the ignored local server environment and browser configuration selects the inbox shortcut. [Local verification](EMAIL_SETUP.md#03-12-2026--gmail-smtp-local)

## U01 · V2 planning decisions

- Keep the V1 stack and identifiers. Use versioned forward database changes and maintain the V1 single-Student signup provision until U03/U04 release the server-controlled dual signup.
- Plan one protected role and account status per Auth UUID. Runtime authorization reads the database. A trusted operator verifies the reserved Admin identity before assigning the UUID. Preserve grants, ownership, review and quiz rules. [Auth design](AUTH_V2.md) · [Role checks](ROLE_PERMISSIONS.md)
- Reuse independent LearnHub design tokens, primitives and components. Fe_skill supplies evidence for general UI patterns. Preserve original implementation and assets. [Fe_skill audit](FE_SKILL_AUDIT.md)

This register records the initial architecture and the Phase 01 product defaults. Items marked pending approval are the working assumptions in [SRS.md](SRS.md). Update the affected acceptance criteria when a decision changes.

## D01 Feature ownership and state boundaries · Adopted for planning

Use a Vite SPA and feature-owned services, query hooks, schemas, and UI. TanStack Query manages server state, URL parameters carry shareable catalog state, and Zustand handles shared UI state. Keep auth session management in Supabase and form input in React Hook Form or local components. This keeps cache invalidation and account switching in one place. The trade-off is limited server-rendered SEO, which Phase 10 documents and measures where possible.

## D02 Supabase for product data and a separate Axios lab · Adopted for planning

Use the typed Supabase SDK for the production auth and database path. Demonstrate Axios in a separate tested REST lab, including interceptor setup, injected token retrieval, and 401/403 handling without retry loops. Use fixtures explicitly in the lab or tests. This satisfies the REST integration learning objective with one production source of truth. Supabase URL and publishable key are browser configuration. Keep privileged credentials on authorized servers and out of build inputs and logs. [Supabase React Auth guide](https://supabase.com/docs/guides/auth/quickstarts/react)

## D03 Server-owned roles and scope · Adopted for planning

Signup provisions a Student from a trusted database path. Read the role from server-owned data for each privileged operation. Apply role, ownership, enrollment, and operation checks in database policies, grants, and targeted functions. Route guards guide navigation. Verify permissions against the local API with distinct actors. Supabase SDK session persistence carries browser exposure if injected script can run. Review CSP, avoid unsafe HTML, and clear authenticated query data on session change. [Supabase RLS guidance](https://supabase.com/docs/guides/database/postgres/row-level-security)

## D04 Grading and result integrity · Adopted for planning

Keep keys in an unexposed schema and expose answer editing only to authorized instructors for their own editable quizzes. Expose question and option DTOs to eligible Students. Grade and record attempts transactionally. Store score and pass/fail at submission so history retains its original meaning. Use a submission ID scoped to student and quiz to make exact retries safe. Reject an ID reused for a different payload. Store only the outcome and attempt details that the applicable actor is authorized to see. [Supabase database function guidance](https://supabase.com/docs/guides/database/functions)

## D05 Course lifecycle and deletion · Phase 01 default, pending approval

Use `draft → pending_review → published | rejected`, with rejected courses editable and resubmittable. Freeze each submitted round and require decisions to match that round. Published content is immutable. Changes are authored in a new draft and must pass review as a separate course, with separate enrollments. Hard delete is limited to drafts never submitted and without learning history. Admin archive is Should. It removes a course from the catalog and closes new enrollments, while existing Students retain learning and quiz access. Category deletion is restricted across all course states. This preserves the meaning of prior approvals, progress, and scores.

## D06 Enrollment, quiz attempts, and role changes · Phase 01 default, pending approval

Students enroll only in published free courses. Calculate progress over learnable lessons, with an empty course at 0%. Use at most one optional quiz per course, require all questions answered, allow retakes with new submission IDs, and display score, threshold, pass/fail, and time. Correct-answer review stays outside the MVP. Use one role per account. A Student promoted to Instructor temporarily loses access to the Student portal and recovers it when returned to Student. Preserve records and all course states when revoking Instructor access, so courses continue serving learners and Admins can finish pending reviews. Admins manage Instructor grants and revocations through the portal. Admin role provisioning is an authorized operational process that protects the last Admin.

## D08 Profile fields and media provisioning · Phase 01 default, pending approval

Profile editing covers the display name. Avatar editing is Could. Use private Storage and short-lived signed URLs for protected playback. Instructors attach authorized, already provisioned paths. Local seed or authorized project operators provision the files. Each video and captions revision has its own path. Provisioning preserves objects referenced by pending, published, or archived courses so learners receive the reviewed media. Confirm whether instructors should be able to upload small videos themselves before implementing the editor and storage policies. [Supabase Storage uploads](https://supabase.com/docs/guides/storage/uploads/standard-uploads)

## D07 Offline and release boundaries · Adopted for planning

Precache a public static asset allowlist and a neutral offline shell. Bypass Service Worker caching for API and auth traffic, user records, quiz content and results, and private media. Keep private query data in memory. Validate private cache exclusion in the browser. Prepare Docker and Vercel SPA routing and GitHub Actions CI. Verify tool compatibility when selected and get explicit approval for live release actions. [Workbox caching strategies](https://developer.chrome.com/docs/workbox/caching-strategies-overview/) · [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite)

## D09 Bootstrap configuration · Adopted in Phase 02

The Vite config validates the Supabase URL and publishable key with Zod. Dev accepts both fields blank and HTTP on loopback. Production requires an HTTPS origin and a modern publishable key. A build with missing or invalid settings still produces an artifact for checks and opens a blocking Vietnamese configuration screen. Automatic client environment exposure is disabled. The Phase 02 entry receives only validation diagnostics because the shell has no data service. When the Supabase client is introduced, explicitly select the public configuration that the client needs and keep the validation gate. [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys)

## D10 Composable controls and a development UI kit · Adopted in Phase 03

Use owned shadcn-style components with Radix primitives for modal focus, tabs, accordion and toasts. Use native controls for inputs, select, progress and tables to retain browser semantics. The dev server enables a lazy route and the footer link through a Vite compile-time flag. The build command disables both even if `NODE_ENV` is manually set to development. Preview roles and data live inside the demo. Real role and ownership checks remain part of the Auth and backend phases. [Radix Dialog](https://www.radix-ui.com/primitives/docs/components/dialog) · [Radix Tabs](https://www.radix-ui.com/primitives/docs/components/tabs)

The [course cover atlas](../src/features/dev-ui/assets/course-covers.png) was created with the built-in ImageGen tool and cropped into four display regions with CSS. The generation prompt was:

> Use case: stylized-concept. Asset type: a single 2 by 2 contact sheet of four landscape course thumbnail illustrations, supplied as one image for a Vietnamese learning dashboard. Crop the canvas into four exactly equal quadrants. Each quadrant is an independent complete design, with no gutters, lines, rounded corners, labels or margins along the divisions. Top-left: deep indigo with luminous lavender React-like orbital spheres and tiny code-inspired geometry (no lettering). Top-right: vivid teal with floating mint translucent app-window shapes and a subtle cursor-like pointer. Bottom-left: warm coral and yellow dimensional TypeScript-inspired building blocks, no lettering. Bottom-right: rich blue with a sculptural modern data network pattern and luminous nodes. Clean, restrained editorial 3D rendered objects, soft deliberate shadows, centered within each quadrant, sophisticated palette, clean backdrop, generous negative space near each edge. No text, logos, people or watermarks. Overall canvas landscape around 3:2.

## D11 RPC-owned writes and local Auth fixtures · Adopted in Phase 04

Table grants and RLS permit only scoped reads. RPCs own writes so policies cannot be bypassed through a different mutation path. Public catalog RPCs explicitly select metadata. The quiz key table lives in the unexposed private schema. The database reads current roles, pins function search paths, serializes authoring and moderation on the course row, and serializes quiz submission for each enrollment. Compound foreign keys prevent cross-course or cross-question records even when the database is written through a privileged process. Published data and learning history survive archive. The local fixture runner uses the Auth Admin API and a local PostgreSQL owner for bootstrap. Its generated or supplied password stays in process memory. [Supabase database functions](https://supabase.com/docs/guides/database/functions)

## D12 Explicit public Supabase configuration · Adopted in Phase 04

Phase 04 extends D09 by making validated URL and publishable key available to the typed SDK factory. Vite still disables general client environment injection. The factory fails with `CONFIGURATION` when those settings are missing and has no mock adapter. Signed lesson URLs are returned on demand. The app asks Storage for 120 seconds, and Storage RLS controls which object can be signed. Media provisioning remains an authorized operational step. Axios is a dev dependency for the isolated REST lab and never attaches privileged Supabase credentials.

## D13 PKCE and account-scoped state · Adopted in Phase 05

Supabase Auth owns the session and `get_my_profile` provides the role. The callback exchanges a PKCE code once and removes callback parameters from the address bar. Email recovery is opt-in per build. A recovery session enters the password reset flow, then signs out before password login. A tab-scoped marker stores the account identifier for recovery across reloads. The deployment must allow the exact callback URL, deliver emails and use the same browser and origin that requested the PKCE link. [Supabase PKCE](https://supabase.com/docs/reference/javascript/auth-exchangecodeforsession)

Use `['account', userId, …]` for private query and mutation keys. Logout and account changes cancel or remove cached account reads and clear cached mutations. On a role change, retain the matching profile read and clear other private queries. Run writes through scoped server endpoints and ignore late profile results from a previous account. Route guards wait for role resolution and only accept known destinations that match the current role. PostgreSQL policies and RPCs enforce data access.

The Phase 05 audit preserves the current form during background profile revalidation. Initial session and profile loads still gate the private layout. A confirmed role change remounts the protected layout and invalidates in-flight profile saves. Starting password recovery clears private cache even for the same account. The Supabase SDK persists the browser session in its own storage, which exposure to injected scripts can compromise. Hosted Content Security Policy and release verification are tracked for Phase 11.

## D14 Public catalog state and metadata · Adopted in Phase 06

Use the published-only projections for home, catalog and detail. The featured section shows the three newest published courses using the same listing RPC. The catalog uses 12 results per page, a 350 ms search delay and URL filters. Search replaces the current history entry, and explicit filter and page changes are navigable. The card displays category as its supporting line because the description belongs to the detail projection. Student enrollment reads and writes use account-scoped Query keys and existing RPCs. The enrolled action links to the public curriculum until the Phase 07 player is available.

The Phase 06 audit aligned the client search limit with the server’s character count and strips NUL from URL search text. A definitive not-found enrollment response invalidates public catalog queries so publication changes can be reflected on both the detail and listing.

The Vite SPA sends base metadata in its HTML and adds public route metadata in the browser. A Vercel rewrite serves the app entry on deep links. Server-rendered HTML, generated course pages and hosted response verification remain outside this phase. [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite)

The [home photo](../src/features/courses/assets/learnhub-study-hero.jpg) was generated with built-in ImageGen and encoded as a 1120×747 JPEG. Prompt:

> Generate a photorealistic editorial hero photo for LearnHub, a Vietnamese online learning platform. Landscape 3:2 composed for a right-hand web panel, subjects entirely inside frame with breathing room. A Vietnamese woman university student with dark hair wears a subtle periwinkle-blue button-down and is studying at a warm light-wood desk with an open silver laptop, notebook, pencil, an understated bookshelf and another learner softly blurred in a contemporary sunlit study space. Natural warm window light with gentle plum/indigo accents, calm friendly focus, refined magazine photography, slightly off-center subject looking down at her laptop. Crop usable on mobile at 16:10. No text, no graphic overlays, no brands, no invented UI, no legible screen, no black border.

## D15 Student media and quiz submission · Adopted in Phase 07

The lesson player accepts signed MP4/WebM and optional WebVTT only from the configured Supabase origin and private `lesson-media` bucket. It requests a 120-second link and offers a refresh action that restores the playback position where possible. The media query exists only while the lesson consumes it and uses the account-scoped cache. Lesson text renders as plain text. Completion requires the explicit action and authoritative server response.

Quiz answers stay in the current form. The first confirmation freezes the submission UUID and complete answer set in memory. Retries use that snapshot, and the database grades and deduplicates the submission. After closing or reloading the form following an uncertain response, students can check their result history before starting a new attempt. Question navigation never stores or displays answer keys. Successful submission links to the selected persisted result.

The Phase 07 audit gives settled quiz mutations zero retention once the form stops observing them. Media renewal resets the video element even if the signer returns the same URL. Completion moves focus to a live status before the action button is replaced. Internal Student deep links with trailing slashes remain valid after login.

## D16 Instructor editor and ownership · Adopted in Phase 08

Use account-scoped authoring queries and the existing owner-checked RPCs. Dashboard enrollment totals count only rows joined through the caller’s courses. Mutation success refreshes the authoring list, course detail and dashboard. Quiz keys are loaded through the editable-owner RPC and the private editor query is discarded when it loses its observer or review begins.

The editor accepts public HTTPS thumbnail URLs and course-scoped paths to media provisioned in private Storage. Section and lesson ordering uses up/down controls. Only persisted content is submitted, and the server validates publication readiness. Published courses are read-only for Instructor. Publication and archival remain Admin actions. This phase adds a migration for the enrollment total and retains the existing RPC signature.

The Phase 08 audit prevents simultaneous saves from a single course form and disables its fields while a save is pending. Closing the Quiz tab cancels the answer-key request. The review transition moves focus to the course status so the keyboard has a stable target when the editing actions disappear.

## D17 Admin moderation, roles and aggregates · Adopted in Phase 09

The Admin routes use the existing role-checked RPCs through the signed-in client. User management changes only Student and Instructor access. The database guards the Admin role and the last Admin. Admin review previews the submitted curriculum and quiz without answer keys, sends the exact review round, and requires a trimmed reason for rejection. A conflicting decision offers to reload the latest review state. Published courses can be archived with confirmation. Category names follow the server’s uniqueness rule and reference checks protect courses from category deletion.

Admin queries are scoped to the current account. Moderation and category changes invalidate the public catalog prefix so listings, details and category choices can fetch again. The dashboard uses one RPC response for the five totals and the two chart bars. It renders the heading and textual totals independently, then loads Recharts in a separate chunk when the chart has data. [Recharts BarChart](https://recharts.github.io/en-US/api/BarChart/)

The Phase 09 audit makes closing a lesson preview detach its player and release the signed-media query observer. Category editing moves focus to the name field and restores it to the invoking row when available. A follow-up migration trims surrounding whitespace in the review RPC so an API client must give a substantive reason even when it bypasses the browser form.

## D18 Phase 10 verification and public load · Adopted in Phase 10

Keep the home route eager and lazy-load the Auth forms under their existing permission boundaries. Use responsive WebP for the hero and retain the JPEG metadata asset. Leave the published catalog query flow intact because the Lighthouse waterfall showed one request per home RPC. Compare both builds on the same loopback HTTPS environment with production validation enabled.

RTL substitutes at the service boundary. Local Supabase covers real SDK transport, permissions and grading. The Chrome script provisions synthetic actors locally, then runs the product workflow through the browser. The quiz reducer preserves local choices and the first confirmed submission. The server continues grading and deduplicating attempts. [Test report](TEST_REPORT.md) · [Performance report](PERFORMANCE_REPORT.md)

The LCP follow-up builds an inert HTML template from the shared public frame and hero for configured production. Initial home navigation activates the template and prioritizes the matching WebP. Bundle launch follows the first paint opportunity with a 400 ms fallback, and deep links launch the bundle directly. The template contains public UI only. The app restores matching focus on handoff. This improves measured LCP and adds HTML bytes. The repeatable lab also recorded higher median TBT. [Performance report](PERFORMANCE_REPORT.md)

The audit validates the two insertion markers before rewriting the entry tag. A build with a missing or duplicate marker now fails before it can generate an incomplete startup page.

## D19 Build-time Service Worker and delivery · Adopted in Phase 11

Generate a standard Service Worker from Vite's output and a fixed set of public files. Hash the file names, contents and worker source to version the cache. Installation uses credential-free requests and rejects redirects. Fetch handling serves only entries from the public allowlist and uses a public offline document for failed app navigations. Auth, API, signed media and quiz data access stay on the network. The query client attempts writes immediately and exposes failures without retrying or resuming them on reconnect.

Keep the current worker active while tabs still use it. The replacement installs its own static cache, waits for the preceding clients to close, then removes older LearnHub static caches. Registration follows the browser load event on a configured secure production build, preserving the existing first-paint path. Docker uses public build arguments and serves the artifact as an unprivileged Nginx user. Vercel checks static routes before the SPA fallback. CI uses the same npm quality scripts as local development and contains no deployment job.

The Phase 11 audit treats inaccessible Cache Storage as a cache miss on reads. Static assets can still load from the network, and an offline navigation has a public HTTP 503 fallback when the cached document is unavailable.

## V3 U16 · Khôi phục mật khẩu gốc từ hồ sơ

Chọn `verifyOtp(type: 'recovery')` vì thử trực tiếp ở Supabase local cho thấy nonce sai vẫn được chấp nhận với phiên mới khi mật khẩu hiện tại đúng. Hộp thoại dùng mã do Auth gửi, kiểm tra UUID/email và quyền còn hiệu lực, yêu cầu AAL2 cho Admin và dùng client recovery tạm trong bộ nhớ. Thu hồi refresh sessions từ phiên recovery trước khi đóng portal. Giữ xác nhận đăng ký và PKCE recovery link tương thích V2. Cờ build mặc định tắt để rollout và rollback độc lập với dữ liệu. [Luồng Auth](V3_AUTH_FLOW.md#u16--bảo-mật-mật-khẩu)

## V3 U17 · Cùng kịch bản QA cho V2 và V3

Tái sử dụng Chrome CDP cho luồng khóa học liên vai trò. Script nhận cổng riêng và tạo fixture chấp nhận điều khoản V3. Chạy các probe Auth, hồ sơ và avatar trên Supabase/Mailpit biệt lập. Docker và Vercel truyền cùng các biến build của OTP hồ sơ. Bằng chứng local phục vụ kiểm tra regression, còn việc phát hành cần quyết định của owner dựa trên SMTP, quyền và khôi phục dữ liệu ở staging. [Ma trận U17](V3_TEST_REPORT.md#u17--tích-hợp-và-sẵn-sàng-phát-hành)

Giới hạn ngoại lệ Auth ban ở Admin được duyệt khi UUID root đã được xác định. Auth Admin API tiếp tục dành cho người vận hành tin cậy. Guard của root và điều kiện xác minh danh tính cho mọi Admin được giữ. [Migration](../supabase/migrations/20261206000100_allow_trusted_ban_for_delegated_admin.sql)

### Khung đăng nhập dựng sẵn tại build

Dùng cùng khung Auth, tiêu đề và mô tả cho HTML tĩnh và React. Trang giữ các node đó qua hydration và đổi phần biểu mẫu sau khi SDK kiểm tra phiên. HTML công khai chỉ có trạng thái đang tải, còn trường nhập, xác thực và điều hướng theo role thuộc luồng Auth hiện có. Route đăng nhập tham gia bundle khởi động để lần render đầu khớp với HTML. [Số đo login](PERFORMANCE_REPORT.md#u17--đo-lại-lcp-sau-khi-sửa-trang-đăng-nhập)

## D20 Final review evidence · Adopted in Phase 12

Use the 11 Must stories from the SRS as the handoff denominator. Report current local verification separately from historical runs and from the hosted release state. Use real Supabase on loopback for authorization, server grading and the main role workflow. Scope the production smoke with synthetic public config to browser startup, routing and PWA behavior. Keep historical Lighthouse lab numbers distinct from current bundle sizes and unmeasured field metrics.

## V4 U18–U24 · Link recovery và phiên đa tab

- Supabase Auth vẫn là nguồn quyền xác minh email và recovery. Template recovery dùng `TokenHash` trong fragment và `/auth/recovery` có nút xác nhận để trình quét email không tự tiêu thụ link. Trang reset chỉ mở khi tab đó xử lý kết quả `verifyOtp`; session đang đăng nhập hoặc cờ client không phải bằng chứng recovery.
- Phiên SDK chuyển sang storage dùng chung origin để tab đăng ký tự nhận xác nhận. Đây là thay đổi so với phiên cô lập theo tab ở U04. Người dùng cần sign out trên thiết bị dùng chung. Không broadcast token bằng code ứng dụng; SDK quản lý đồng bộ và cache riêng được xóa khi đổi account.
- Tab chờ recovery không tự mở form reset do không có bằng chứng recovery đáng tin cậy giữa các tab. Thông báo hướng người dùng tiếp tục tại tab mở link. Refresh sau khi link đã dùng không tái cấp quyền reset. Đây là giới hạn có chủ đích cho đến khi có cơ chế provider/server xác thực lại mục đích recovery.
- Menu Admin ẩn mục yêu cầu quản trị; route và quyền backend vẫn còn làm kênh duyệt có guard. Không đổi role, dữ liệu, hay migration để giữ yêu cầu Admin chờ cấp quyền của V3.
## V5.2 - White-purple presentation baseline

V5.2 keeps the existing token system and event provider, but fixes the base presentation to the verified light palette. The system color-scheme is explicitly light so an OS dark preference cannot flash or replace the product theme. Event decoration remains an opt-in accent layer and does not change surfaces, permissions, or data behavior.
