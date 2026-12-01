# LEARNHUB LMS — BỘ PROMPT VIBE CODING

Dành cho thực tập Front-end Intern (React Developer). Sử dụng với AI coding agent có quyền đọc/ghi repository và chạy terminal. Đây là đặc tả và bộ prompt triển khai, không phải source code ứng dụng đã hoàn thành.

## Cách sử dụng

1. Tạo repository `learnhub-lms` riêng hoặc mở repository đã chọn trong coding agent. Nếu repo có sẵn, sao lưu/commit phần đang làm; không ghi đè dự án khác.
2. Gửi MASTER PROMPT một lần. Sau khi agent tạo kế hoạch và các file tài liệu, gửi lần lượt PROMPT 01–12. Nếu đổi phiên chat, yêu cầu agent đọc `AGENTS.md`, `docs/PROJECT_PLAN.md`, `docs/PROGRESS.md`, `docs/DECISIONS.md` và trạng thái Git trước khi tiếp tục.
3. Mỗi phase phải có kết quả có thể kiểm chứng. Không chuyển phase nếu còn lỗi build, lỗi luồng chính, lỗi bảo mật nghiêm trọng hoặc phụ thuộc chưa được cung cấp. Không yêu cầu AI tự ý tạo tài khoản, dùng key thật, thay đổi remote production, commit/push/deploy nếu chưa được cho phép.
4. Tuần 1–3 theo PDF là nghiên cứu lý thuyết, quiz ≥80%, tuần 3 có mindmap; các ví dụ code nhỏ là bổ sung. Tuần 4–7 thực hành; tuần 8–12 mới là đồ án. Có thể tái sử dụng bài tập để giảm phạm vi. Các phase kỹ thuật dưới đây không tương đương từng tuần.

---

## MASTER PROMPT — gửi đầu tiên

```text
Bạn là Senior Front-end Engineer, UI/UX Designer, QA Engineer và mentor của một React Front-end Intern. Hãy hỗ trợ tôi phát triển LearnHub, một Learning Management System (LMS) responsive, theo từng phase, có thể dùng để báo cáo thực tập và portfolio.

MỤC TIÊU
- Xây dựng hệ thống học trực tuyến cho Student, Instructor và Admin.
- Ưu tiên React, TypeScript, tái sử dụng component, data fetching, authentication, authorization, kiến trúc, accessibility, kiểm thử và hiệu năng. Giới hạn backend ở các nghiệp vụ thiết yếu.
- Phát triển theo từng bước có thể chạy và kiểm tra; giải thích lý do kỹ thuật đủ để intern tự bảo vệ đề tài.
- Giao diện tiếng Việt, tên biến/code tiếng Anh. Dữ liệu demo hư cấu, không dùng dữ liệu cá nhân thật.

STACK
React + TypeScript strict + Vite; Tailwind CSS + shadcn/ui; React Router; TanStack Query; Zustand cho client state dùng chung; React Hook Form + Zod; Supabase Auth + PostgreSQL + Storage nếu cần; Axios cho REST API riêng nếu được cung cấp; Recharts; Vitest + React Testing Library; ESLint + Prettier; Husky + lint-staged; GitHub Actions; Docker; Vercel; Service Worker/PWA.
- Kiểm tra phiên bản đang cài và tài liệu chính thức trước khi dùng API thư viện. Chọn phiên bản stable tương thích, không tự nâng cấp major trong repo có sẵn. Dùng npm và commit lockfile trừ khi repo đã chuẩn hóa package manager khác.
- Supabase SDK xử lý auth và dữ liệu trực tiếp qua RLS. Không giả định Axios tự động gắn token cho SDK. Nếu chưa có REST API riêng, minh họa Axios instance/interceptor bằng adapter REST mock hoặc bài lab tách riêng (có test); chỉ dùng trong production nếu có endpoint thực sự, ví dụ Edge Function được xác thực. Không duy trì hai nguồn dữ liệu thật cho cùng một nghiệp vụ.
- Vite SPA là sản phẩm chính; Next.js SSR/SSG, Redux Toolkit, Jotai, Context, CSS Modules, Yup, Jest, Ant Design và MUI là nội dung so sánh/học tập, không cài tất cả. Context có thể dùng cho theme nếu có lý do. Với React 19 nghiên cứu ref-as-prop và đối chiếu forwardRef của React trước đó; không ép API cũ vào production.

MVP
Public: home, catalog, search/filter/pagination, course detail, login/register.
Student: enroll khóa học miễn phí, my courses, lesson player (video URL hợp lệ và text), mark completed, progress, quiz single-choice, results, profile.
Instructor: CRUD khóa học của mình, section/lesson, quiz/questions/options, submit for review, xem danh sách học viên và kết quả thuộc khóa học mình sở hữu.
Admin: quản lý danh mục, danh sách user, cấp/thu hồi quyền bằng cơ chế an toàn ở server, duyệt/từ chối khóa học, thống kê đơn giản.
Out of scope MVP: thanh toán, livestream, chat realtime, AI tutor, chứng chỉ PDF, upload video lớn, gamification. Chỉ làm khi MVP pass và có thời gian.

UI/UX
- Design system hiện đại, tối giản, indigo chủ đạo (#4F46E5), nền sáng trung tính, font Inter hoặc system fallback, spacing 4/8 px, sidebar responsive, topbar, breadcrumb, cards, bảng, form, skeleton, empty/error states, toast, confirmation dialog.
- Desktop 1440px, tablet 768px, mobile 375px; không tràn ngang ngoài bảng cuộn có chủ đích. Không dùng emoji thay icon; dùng Lucide nếu phù hợp. Tất cả control hoạt động; không tạo nút giả.
- Semantic HTML, label liên kết input, keyboard navigation, focus visible, dialog quản lý focus, contrast WCAG AA theo khả năng kiểm thử, reduced motion. Không lấy tài sản có bản quyền không rõ nguồn.

ARCHITECTURE
src/app/{providers,router}, src/layouts, src/components/{ui,common}, src/features/{auth,courses,lessons,enrollments,progress,quizzes,dashboard,users,categories}, src/hooks, src/services, src/stores, src/types, src/utils, src/config. Trong feature có components/pages/hooks/services/schemas/types theo nhu cầu. Không tạo folder rỗng chỉ để đủ mẫu. UI không gọi DB trực tiếp: service -> feature query/mutation hook -> component. TanStack Query quản lý server state; Zustand chỉ lưu state giao diện phù hợp, không sao chép cache server. Dùng TypeScript generics/utility types có ý nghĩa, tránh any và type assertion không cần thiết.

SECURITY VÀ DỮ LIỆU
- Không hardcode token, password, service_role key. `.env.example` chỉ có placeholder; `.env.local` gitignored. VITE_* là dữ liệu công khai phía client; chỉ đặt Supabase URL + publishable/anon key phù hợp ở client. Secret chỉ ở server/CI.
- Supabase Auth quản lý session; dùng cơ chế SDK thay vì tự lưu access token thêm vào Zustand/localStorage. Session persistence mặc định của SDK có trade-off XSS; ghi rõ và giảm rủi ro bằng CSP, không inject HTML tùy ý. Không tuyên bố đây là HttpOnly-cookie auth nếu chưa có backend thực hiện.
- Signup chỉ tạo Student. Không tin role do client gửi, user_metadata có thể sửa hoặc UI guard. Role phải được lưu/kiểm soát từ phía server. Student không thể tự nâng quyền. Instructor chỉ quản lý resource sở hữu; Student chỉ đọc nội dung đã enroll và tiến độ/kết quả của mình. Admin chỉ có đặc quyền đã định nghĩa.
- RLS bật trên mọi bảng được expose; kiểm tra bằng các tài khoản khác nhau và người chưa login. Protected Route chỉ là UX, không thay thế RLS. Role changes, course moderation, quiz grading, private storage access do backend/RPC/Edge Function có xác thực và kiểm tra quyền thực thi.
- Đáp án đúng không xuất hiện trong response trước khi nộp. Chấm điểm server-side, kiểm tra answer ID thuộc câu hỏi và quiz, enrollment và quyền, xử lý submit trùng bằng idempotency/constraint. Không cho client tự ghi score, role, progress của người khác.
- Không cache dữ liệu cá nhân, auth response, quiz keys, private video/API trong Service Worker; clear cache query theo session khi logout/chuyển user.

QUY TRÌNH BẮT BUỘC
1. Trước phase: đọc repo, git status, package.json, docs hiện có; liệt kê file sẽ sửa, dependency và acceptance criteria.
2. Chỉ thực hiện phase được yêu cầu, giữ chức năng cũ; không xóa/sửa lớn không liên quan. Không tự commit/push/deploy/migrate remote khi chưa được phép.
3. Viết code thật trong workspace, không chỉ trả ví dụ; ưu tiên thay đổi nhỏ có test. Không để fake success, mock lẫn production, TODO cho chức năng đã đánh dấu done.
4. Chạy lệnh lint, typecheck, test và build theo script có thật; báo kết quả thực tế. Nếu chưa có backend credential hoặc không thể chạy công cụ, ghi BLOCKED/NOT RUN cùng lý do. Không bịa kết quả, coverage, Lighthouse hay screenshot.
5. Cập nhật docs/PROGRESS.md (Done/In progress/Blocked), docs/DECISIONS.md (lý do lựa chọn), docs/REQUIREMENTS_TRACEABILITY.md (keyword PDF -> code/test/lab), README nếu cần.
6. Báo cáo cuối phase: chức năng, file thay đổi, hướng dẫn chạy, kết quả test, vấn đề còn tồn tại, bước tiếp theo. Chờ yêu cầu tiếp tục; không tự phát triển phase khác.

Bắt đầu bằng việc khảo sát repository và lập kế hoạch. Chỉ tạo/cập nhật AGENTS.md, docs/PROJECT_PLAN.md, docs/PROGRESS.md, docs/DECISIONS.md, docs/REQUIREMENTS_TRACEABILITY.md. Chưa implement các module sản phẩm.
```

---

## PROMPT 01 — Phân tích nghiệp vụ và tài liệu

```text
Thực hiện Phase 01 cho LearnHub theo MASTER PROMPT. Đọc docs và repo trước.
Tạo docs/SRS.md: mục tiêu, scope MVP, out-of-scope, 3 actors, user stories có ID, functional/non-functional requirements, role-permission matrix, business rules, user flows, edge cases, acceptance criteria Given/When/Then cho luồng chính.
Quy tắc: Student đăng ký khóa học miễn phí đã publish; mỗi user/course chỉ một enrollment. Progress = số lesson hoàn thành / số lesson có thể học, course chưa có lesson = 0%. Instructor chỉ CRUD khóa học của mình; trạng thái draft -> pending_review -> published hoặc rejected; khi sửa nội dung đã publish cần xác định quy tắc duyệt lại. Quiz single-choice, mỗi quiz có passing score, kết quả chỉ ghi từ server. Admin có quyền moderation và quản lý danh mục; không tự tạo admin từ form signup.
Tạo docs/ROUTES.md cho public/student/instructor/admin, docs/UI_SPEC.md liệt kê màn hình, layout, responsive, loading/error/empty/success/forbidden states; docs/API_CONTRACT.md cho request/response/error/pagination và mapping Supabase SDK/RPC hoặc REST. Tạo docs/ERD.md bằng Mermaid, ghi constraints, access rules, indexing. Tạo docs/TEST_PLAN.md và backlog Must/Should/Could.
Chốt phạm vi vừa sức: P0 auth, catalog, enrollment, lesson/progress, quiz đơn giản, instructor CRUD, admin review. Dashboard đơn giản và profile. Không đưa các tính năng nâng cao vào đường găng. Chưa viết app nếu phase này chỉ đang phân tích.
Acceptance: mỗi user story P0 có actor, luồng, điều kiện chấp nhận, màn hình, dữ liệu và quyền; không có yêu cầu mâu thuẫn. Báo cáo các giả định cần tôi duyệt.
```

## PROMPT 02 — Setup React + TypeScript

```text
Thực hiện Phase 02. Nếu repo rỗng, scaffold React TypeScript với Vite; nếu đã có app, kiểm tra và giữ cấu trúc hiện có. Thiết lập npm scripts dev, build, preview, lint, format:check, typecheck, test (non-watch), test:watch; TypeScript strict, path alias @ nếu cấu hình được; Tailwind CSS và shadcn/ui đúng phiên bản, React Router, QueryClientProvider, error boundary gốc, Zustand, React Hook Form, Zod, Vitest/RTL, ESLint/Prettier.
Tạo layout placeholder có nội dung rõ ràng, route /, /login, /register, /courses, /403 và catch-all 404. Tạo thư mục feature theo nhu cầu. Cấu hình .gitignore, .env.example, validation env hợp lý (mock dev không yêu cầu key thật, production thiếu cấu hình báo lỗi rõ). Thêm README hướng dẫn cài/chạy. Thiết lập Husky + lint-staged kiểm tra file staged, quy chuẩn Conventional Commits. Viết smoke test render route.
Acceptance: cài dependency thành công, dev chạy, lint/typecheck/test/build pass nếu môi trường cho phép; không có secret trong repo. Ghi chính xác phiên bản thực tế và lệnh đã chạy. Chưa triển khai CRUD/auth thật.
```

## PROMPT 03 — Design system và UI/UX

```text
Thực hiện Phase 03. Đọc UI_SPEC và xây dựng design token CSS, typography, color, border radius, spacing, semantic color, focus state. Tạo PublicLayout, DashboardLayout, responsive Sidebar/Topbar, breadcrumb; Button/Input/Select/Dialog/Tabs/Accordion/Badge/Skeleton/Toast, CourseCard, SearchInput, Pagination, EmptyState, ErrorState, ConfirmDialog, DataTable<T> generic. Ưu tiên shadcn/ui và composition, tránh duplicate.
Tạo trang /dev/ui-kit chỉ ở dev để xem component và states. Dùng mock data hư cấu ở fixture riêng. Xây dựng CourseCard có ảnh, tiêu đề, mô tả, level, thời lượng, giảng viên; progress bar accessible. Modal dùng portal/dialog; form có label và thông báo lỗi. Dashboard sidebar có menu theo role giả lập cho UI preview, không coi đây là auth.
Kiểm tra responsive ở 375/768/1440px bằng browser nếu có; không tuyên bố đã xem nếu không có. Viết test cho dialog, tìm kiếm, pagination và component chính. Không cài đồng thời nhiều UI library. Cập nhật docs/UI_SPEC.md với component inventory và quy tắc responsive.
Acceptance: UI kit hiển thị các state, keyboard điều hướng được, không overflow ngoài chủ đích, lint/typecheck/test/build pass.
```

## PROMPT 04 — Supabase, schema, RLS và API layer

```text
Thực hiện Phase 04. Tạo migration SQL có version trong supabase/migrations; không chạy trên remote nếu chưa có xác nhận. Schema tối thiểu: profiles(id tham chiếu auth.users, full_name, avatar_url, role do server quản lý), categories, courses(instructor_id, category_id, title, description, thumbnail_url, level, status, rejection_reason), sections(course_id, position), lessons(section_id, title, content, video_url, duration, position), enrollments(user_id, course_id, unique), lesson_progress(user_id, lesson_id, completed_at, unique), quizzes(course_id, title, passing_score), questions(quiz_id, content, position), answer_options(question_id, content, position), quiz_answer_keys(question_id, correct_option_id, chỉ backend/instructor sở hữu theo quyền), quiz_attempts(user_id, quiz_id, score, submitted_at, submission_id), attempt_answers(attempt_id, question_id, option_id). Dùng FK, CHECK, unique, index cho filter/join, created_at/updated_at khi cần; chặn tham chiếu khác course/quiz không hợp lệ. Chọn quy tắc xóa/archiving không làm mất lịch sử tùy tiện.
Bật RLS tất cả bảng expose. Tạo policy select/insert/update/delete theo actor và ownership; public chỉ xem metadata course published, không xem private lesson hoặc answer key; Student không sửa role/status/score; Instructor chỉ sở hữu; Admin có quyền giới hạn. Nếu dùng SECURITY DEFINER RPC, fix search_path, qualify schema, revoke execute public/anon nếu cần, grant role tối thiểu, xác minh auth.uid() và quyền ngay trong hàm. Không để policy recursion hoặc lỗ hổng update column. Role update/moderation/grade quiz đi qua RPC/Edge Function được kiểm tra. Nếu dùng storage, bucket public chỉ chứa tài sản công khai, private bucket có policy và signed URL phù hợp.
Tạo seed demo dùng môi trường local với 3 roles qua cơ chế auth hợp lệ; không lưu credential thật. Tạo hướng dẫn bootstrap admin/instructor ngoài signup. Tạo test RLS hoặc kịch bản integration: anonymous, student A/B, instructor A/B, admin, thử direct API trái phép. Chưa có local Supabase/Docker thì ghi NOT RUN và hướng dẫn.
Tạo Supabase client, generated database types nếu CLI khả dụng, service interfaces và feature query keys; map lỗi sang AppError. Fixture/mock adapter chỉ bật explicit dev/test. Tạo lab Axios + interceptor (gắn token qua callback, xử lý 401/403 không loop) nếu chưa có REST API thật; không dùng service role. Cập nhật API_CONTRACT và ERD.
Acceptance: migrations hợp lệ được kiểm tra ở môi trường local nếu có; RLS và grading không coi như pass khi chưa test; production không tự chuyển sang mock; ghi blocker nếu thiếu URL/key/backend.
```

## PROMPT 05 — Authentication và Authorization

```text
Thực hiện Phase 05. Tạo pages Login, Register, Profile, ForgotPassword/ResetPassword nếu email redirect đã cấu hình (nếu chưa, ghi setup). Dùng React Hook Form + Zod, validate email, password theo chính sách Supabase; field error tiếng Việt, loading, toast, submit disabled khi pending. Không log password/token.
Kết nối Supabase Auth SDK; AuthProvider/hook quản lý loading, session, onAuthStateChange cleanup, profile/role do server cung cấp. Đăng ký mới chỉ Student, xử lý xác nhận email nếu bật, không giả lập đăng nhập thành công khi chưa có session. ProtectedRoute/RoleGuard, redirect intended route hợp lệ nội bộ, 403 khi sai quyền, 404 khi route không tồn tại; không flicker nội dung riêng khi auth đang tải. Logout hủy/clear query cache riêng tư, reset UI state cần thiết.
Tạo route nhóm student/instructor/admin. Test login form validation, session loading, route guards theo 3 role, logout, truy cập URL trực tiếp; kiểm thử server/RLS riêng. Không có UI tự chọn Admin khi đăng ký. Profile chỉ sửa field cho phép.
Acceptance: login/register/logout/session restore hoạt động với backend thực nếu đã cấu hình; unauthorized không thể truy cập bằng URL/API; nếu thiếu auth config thì test mock riêng và đánh dấu live auth BLOCKED.
```

## PROMPT 06 — Public website và Course Catalog

```text
Thực hiện Phase 06. Tạo trang / gồm hero, danh mục, khóa học nổi bật từ dữ liệu publish, CTA học tập, footer. Tạo /courses với search debounce, category/level filter, sort, pagination server-side, lưu filter vào URL; query key chứa params, handle loading/error/retry/empty. Tạo /courses/:id gồm thumbnail, mô tả, instructor, curriculum metadata, thời lượng, CTA enroll miễn phí; user chưa login được điều hướng login; đã enroll hiển thị tiếp tục học; không expose private lesson content cho anonymous.
Tái sử dụng CourseCard, DataTable/Pagination, Skeleton. Custom hook useDebounce/useCourseFilters, typed query and service; không fetch lặp bằng useEffect nếu TanStack Query đã quản lý. Thêm title/description public, semantic heading, OG metadata cơ bản; ghi giới hạn SPA SEO và so sánh SSR/SSG. Kiểm tra mobile, keyboard, ảnh fallback.
Acceptance: search/filter/sort/pagination và detail hoạt động; draft không hiện; error/empty có UX; direct route refresh trên hosting được chuẩn bị bằng SPA rewrite; tests và build pass.
```

## PROMPT 07 — Student Portal, Learning Progress và Quiz

```text
Thực hiện Phase 07. Tạo /student/dashboard, /student/my-courses, /learn/:courseId/:lessonId, /quiz/:id, /student/results. Dashboard: khóa học đã enroll, progress, tiếp tục học, kết quả gần đây, số liệu thực từ API. Enrollment mutation idempotent/unique, invalidate danh sách/detail, xử lý double-click. Chỉ Student đủ quyền mới mở nội dung học.
Learning page: sidebar curriculum theo section, video player HTML5 hoặc embed an toàn (allowlist nguồn phù hợp, URL validate), text lesson plain/sanitized, next/previous, nút hoàn thành; ghi progress server, invalidate đúng query keys. Course progress dựa trên lesson hợp lệ, không chia 0, không tự đánh dấu xong bằng video play. Responsive sidebar dạng drawer.
Quiz: single choice, useReducer hoặc state phù hợp để quản lý câu trả lời local, navigation, progress câu, confirm submit, disable khi đang submit; server/RPC kiểm tra enrollment/quiz/option, chấm điểm và ghi attempt transaction/idempotency. Không tải answer key trước submit, không tin score client. Kết quả có score, pass/fail, thời gian, lịch sử; không hiện đáp án đúng nếu chưa có chính sách review. Xử lý quiz rỗng, unanswered theo quy tắc SRS, retry network không tạo attempt trùng.
Acceptance: Student A enroll, hoàn thành lesson, reload giữ progress, nộp quiz và xem result; Student B không xem progress/result của A; anonymous không xem lesson; unit/integration tests chạy hoặc ghi rõ NOT RUN.
```

## PROMPT 08 — Instructor Portal

```text
Thực hiện Phase 08. Tạo /instructor/dashboard, /instructor/courses, /instructor/courses/create, /instructor/courses/:id/edit, /instructor/courses/:id/students. Dashboard chỉ thống kê course/học viên thuộc sở hữu. Course list search/filter/pagination; create/edit form RHF+Zod, draft/pending/published/rejected status, confirm delete/archive theo rule, image URL hoặc upload thumbnail nếu storage policy sẵn sàng.
Course editor tabs General/Curriculum/Quiz. CRUD section, lesson, sắp xếp position bằng nút up/down hoặc drag/drop nếu đủ thời gian, validate lesson URL. Quiz editor tạo câu hỏi, option, đúng một đáp án, passing score 0–100; server bảo vệ answer key. Submit review chỉ khi đủ field và curriculum theo SRS, status transition do server kiểm tra. Instructor xem danh sách enrollment và kết quả thuộc course mình, không xem dữ liệu user không liên quan. Query keys và mutation invalidate theo feature.
Acceptance: Instructor A tạo khóa học từ draft, thêm lesson/quiz, gửi duyệt; Instructor B không sửa bằng UI hoặc direct API; form validate và hiển thị lỗi, cache cập nhật; không tự publish. Tests và build.
```

## PROMPT 09 — Admin Portal

```text
Thực hiện Phase 09. Tạo /admin/dashboard, /admin/users, /admin/courses, /admin/categories. Dashboard số liệu thực: users, published/pending courses, enrollments, quiz attempts; chart chỉ hiển thị số liệu thực hoặc seed demo được gắn nhãn. Quản lý user: danh sách, tìm kiếm, filter role, cấp/thu hồi instructor qua server RPC được xác thực; không gọi Auth admin API bằng service key ở frontend; giới hạn việc đổi quyền Admin, không cho tự khóa quyền quản trị cuối cùng theo rule backend. Không xóa tài khoản nếu chưa có workflow an toàn.
Course moderation: danh sách pending, xem thông tin, approve/reject kèm lý do, trạng thái thay đổi server-side; ngăn client thường gọi RPC. Category CRUD, kiểm tra trùng tên, khi đang có course liên quan thì chặn xóa hoặc quy tắc reassign đã duyệt. ConfirmDialog, toast, pagination, loading/error/empty. Không cho Student/Instructor truy cập.
Acceptance: Admin duyệt course pending, public catalog cập nhật; reject có lý do; role changes được bảo vệ và kiểm thử; các actor khác bị chặn; dữ liệu không giả, lint/typecheck/test/build pass.
```

## PROMPT 10 — Testing, Performance, Accessibility và SEO

```text
Thực hiện Phase 10. Rà soát toàn bộ luồng P0. Viết Vitest + RTL cho validation, component render/interaction, search/filter/pagination, auth guard, query states, progress calculation, quiz reducer, error boundary. Mock service/network có chủ đích (MSW nếu tương thích), test success/empty/error/loading, không mock đến mức bỏ mất logic cần kiểm tra. Tạo integration test RLS/grading nếu local backend chạy; nếu có browser automation thì chạy E2E: instructor create -> admin approve -> student enroll -> lesson complete -> quiz -> result. Ghi docs/TEST_REPORT.md gồm PASS/FAIL/NOT RUN, môi trường, command, bug và bằng chứng.
Đo baseline production build trước tối ưu bằng React DevTools Profiler/Lighthouse nếu có browser. Lazy load route, Suspense fallback, code splitting, resize/lazy image phù hợp, tránh request trùng, memo/useMemo/useCallback chỉ khi có lý do đo được. Đo lại cùng điều kiện. Lighthouse lab không trực tiếp thay thế field INP; dùng TBT làm tín hiệu lab và web-vitals nếu muốn thu INP thực (không thu dữ liệu cá nhân). Báo LCP/CLS, TBT, INP nếu thực sự đo, bundle size và hạn chế đo. Mục tiêu tham khảo: LCP ≤2.5s, CLS ≤0.1, INP ≤200ms ở p75 field khi đủ dữ liệu, không bịa số. Kiểm tra semantic HTML, focus, keyboard, contrast, axe nếu có; page title/description, SPA SEO trade-off. Không làm giảm bảo mật để tăng điểm.
Acceptance: không critical bug, tests/build pass; báo trước/sau từ số đo thật hoặc NOT RUN; docs/PERFORMANCE_REPORT.md và TEST_REPORT cập nhật.
```

## PROMPT 11 — PWA, Docker, CI/CD và Deployment

```text
Thực hiện Phase 11. Tạo manifest, icon gốc hợp lệ, service worker dùng plugin phù hợp phiên bản Vite hoặc cấu hình chuẩn; precache app shell và tài nguyên tĩnh công khai. Network-only cho auth/private APIs, video private, quiz results/keys; offline fallback rõ, không hứa xem bài học riêng offline hoặc queue mutation khi chưa thiết kế đồng bộ. Kiểm tra update SW, installability trên browser phù hợp, cache versioning và offline app shell. Không cache credentials.
Tạo Dockerfile multi-stage build Node -> static server (Nginx hoặc tương đương), .dockerignore, SPA fallback, non-root nếu khả thi. VITE_* public config được truyền lúc build; không đưa service key/secret vào image. Tạo GitHub Actions CI cho pull_request/push: install lockfile, lint, format:check, typecheck, test, build. Cache dependency đúng cách, không cần secret cho mock test. Không tự chạy deploy/migrate production. Tạo cấu hình Vercel SPA routing đúng, docs/DEPLOYMENT.md gồm env, Supabase redirect URLs, migrations, RLS checks, production smoke tests, rollback, Docker build/run.
Acceptance: build chạy; Docker image/container được test local nếu có Docker; CI config hợp lệ, PWA offline shell test nếu có browser; ghi deploy BLOCKED nếu không có quyền, không tạo link giả. Chỉ deploy thật khi tôi yêu cầu và cung cấp môi trường phù hợp.
```

## PROMPT 12 — Final Audit, bàn giao và báo cáo thực tập

```text
Thực hiện Phase 12. Đọc SRS, PROJECT_PLAN, PROGRESS, DECISIONS, REQUIREMENTS_TRACEABILITY, git diff và tất cả test. Audit từng user story P0, từng route, quyền UI và server, RLS, quiz keys, cache logout, form validation, API states, responsive và accessibility. Sửa critical bug trong phạm vi; không thêm feature ngoài MVP. Kiểm tra lint, format, typecheck, test, build, production smoke test nếu có; báo chính xác PASS/FAIL/NOT RUN và blocker.
Hoàn thiện README (setup, env, local Supabase, demo roles, scripts, architecture, troubleshooting), docs/USER_GUIDE.md cho 3 role, docs/DEMO_SCRIPT.md (5–8 phút), docs/FINAL_REPORT_OUTLINE.md (mục tiêu, lý thuyết, phân tích, thiết kế, triển khai, kiểm thử, hiệu năng, kết quả, hạn chế, hướng phát triển), docs/TEST_REPORT.md, docs/PERFORMANCE_REPORT.md, docs/REQUIREMENTS_TRACEABILITY.md. Tạo Mermaid sơ đồ architecture, ERD, luồng chính. Nếu có browser, chụp screenshot thật không chứa secret. Không bịa Figma, ảnh, deployment URL, coverage, Lighthouse hoặc log. Liệt kê phần nào chỉ nghiên cứu/lab, phần nào triển khai production. Cập nhật tiến độ theo số user stories pass/total đã chốt, không tự nhận 100% nếu còn blocker.
Acceptance: sản phẩm có thể chạy theo README, core flows đã xác minh hoặc ghi rõ chưa chạy, không còn critical bug đã biết, tài liệu đủ cho mentor review. Đề xuất commit message Conventional Commit; không tự commit/push nếu chưa được tôi yêu cầu.
```

---

## PROMPT bổ sung — học lý thuyết và bám sát PDF

```text
Bạn là mentor thực tập React. Đọc các keyword trong bảng traceability dưới đây, đối chiếu repo LearnHub. Tạo docs/learning/week-01.md, week-02.md, week-03.md theo từng tuần. Mỗi keyword có định nghĩa, khi dùng/không dùng, ví dụ LearnHub, bài tập ngắn, câu hỏi phản biện, đường dẫn tài liệu chính thức. Tạo quiz 20 câu/tuần kèm đáp án ở cuối file riêng; điểm mục tiêu 16/20, không tự điền điểm của tôi. Tạo mindmap Mermaid tổng hợp tuần 3. Các bài lab tách khỏi production: forwardRef/ref-as-prop, Render Props, HOC, useLayoutEffect, Axios/Fetch, Next.js SSR/SSG, so sánh state libraries. Không đưa pattern thừa vào app. Gắn link file/test thực tế nếu đã có; nếu chưa thì ghi planned. Không chuyển sang implement phase khác.
```

## Ma trận kiến thức Giai đoạn 1

| Tuần | Keyword theo PDF | Minh chứng dự kiến |
|---|---|---|
| 1 | JSX, Component, Props, State, Event, Conditional Rendering, List/Key | CourseCard, CourseList, Filter, states |
| 1 | Form, TS cơ bản, Generics, Partial/Pick/Omit | CourseForm, DataTable<T>, DTO |
| 1 | StrictMode, Fragment, Portals | main.tsx, composition, Dialog |
| 1 | CSS Modules/Tailwind; shadcn/ui/Ant Design/MUI | Tailwind + shadcn; so sánh lựa chọn |
| 2 | useState/useEffect/useRef/useContext, Custom Hooks, lifecycle | UI state, auth subscription cleanup, video ref, theme, useDebounce |
| 2 | useReducer/useLayoutEffect/forwardRef/useImperativeHandle | Quiz state; lab đo UI và ref/video control |
| 2 | Compound Component/Render Props/HOC | Tabs/Accordion; lab Render Props và HOC |
| 2 | Router Layout/Nested Route/Params | role layouts, detail/learn routes |
| 2 | Axios/Fetch, API service, interceptor | service layer + REST lab nếu Supabase SDK |
| 2 | React Hook Form, Zod/Yup | auth/course forms; so sánh Yup |
| 3 | TanStack Query Query/Mutation/Cache/Invalidate | courses/enrollment/progress/quiz |
| 3 | Authentication/Token/Protected Route | SDK auth, guards, RLS/RPC |
| 3 | Context/Zustand/Redux Toolkit/Jotai | Zustand UI store + bảng so sánh |
| 3 | Feature-based, permissions | features, role matrix, ownership/RLS |
| 3 | render/re-render, memo/useMemo/useCallback, Lazy/Suspense/Error Boundary | profiler, route splitting, lab/tối ưu có lý do |
| 3 | Vitest/Jest + RTL | Vitest/RTL tests; so sánh Jest |
| 3 | Vite, Next.js SSR/SSG | Vite build + nghiên cứu Next.js |
| 3 | Vercel/Netlify, .env, GitHub Actions | hosting config, env example, CI |
| 3 | ESLint/Prettier, Conventional Commit, Husky/lint-staged | config, pre-commit, commit convention |
| 3 | Docker image/container/Dockerfile | Dockerfile + build/run thực tế |
| 3 | Service Worker/PWA | static cache, offline fallback |
| 3 | SEO, Lighthouse, LCP/CLS/INP | metadata, performance report, đo thật |

## Lịch 12 tuần đề xuất theo PDF

| Tuần | Trọng tâm | Phase/đầu ra |
|---|---|---|
| 1 | Lý thuyết nền tảng | notes + quiz ≥80%; UI lab nhỏ |
| 2 | Hooks, Router, API | notes + quiz ≥80%; API/router lab |
| 3 | Query, Auth, Architecture, Performance | notes + mindmap + quiz ≥80%; technical labs |
| 4 | Component/CRUD local | phase 02–03; Course CRUD local, form/modal/pagination |
| 5 | Router/API thật | phase 04/06 một phần; List–Detail–CRUD, API service, interceptor lab |
| 6 | Auth/Query/Architecture | phase 05 và refactor CRUD Query/Zustand/permissions |
| 7 | Performance/mini project | mini course manager, test, lazy, Docker/PWA/deploy thử |
| 8 | Đồ án: phân tích chính thức, thiết kế | phase 01 hoàn thiện SRS/UI/API, chốt MVP, tận dụng bài lab |
| 9 | Auth/catalog/instructor cơ bản | phase 04–06 hoàn chỉnh, phase 08 phần course/lesson |
| 10 | Student learning/quiz | phase 07, phase 08 phần quiz |
| 11 | Admin, tích hợp và kiểm thử | phase 09–10 |
| 12 | Deploy, kiểm thử cuối và báo cáo | phase 11–12 |

Phase 01 có thể lập bản nháp từ đầu và chốt tuần 8. Phase 08 phần tạo course/lesson cần hoàn thành trước E2E student. Khi thiếu thời gian, bỏ tính năng mở rộng và dùng seed demo hợp lệ, không bỏ kiểm tra quyền hay chấm điểm server.

## Prompt kiểm tra sau mỗi phase

```text
Audit phase vừa thực hiện theo MASTER PROMPT và acceptance criteria. Đọc git diff, kiểm tra code mới có phá luồng cũ không, tìm lỗi runtime/TypeScript, bảo mật, quyền truy cập, cache, responsive, accessibility và test. Chạy lint, format:check, typecheck, test, build. Chỉ sửa lỗi liên quan. Cập nhật docs/PROGRESS.md và REQUIREMENTS_TRACEABILITY. Báo bảng tiêu chí PASS/FAIL/NOT RUN, lệnh và kết quả thực, file thay đổi, blocker và bước tiếp theo. Không tự commit/push hoặc chuyển phase.
```

## Prompt khi bị lỗi

```text
Đọc log lỗi tôi cung cấp và repo. Tái hiện lỗi trước khi sửa nếu có thể. Phân tích root cause, kiểm tra phiên bản/dependency/config thực tế, đề xuất thay đổi nhỏ nhất, viết regression test nếu phù hợp. Không xóa chức năng, không disable TypeScript/ESLint/RLS, không hardcode secret để vượt lỗi. Chạy lại đúng lệnh gây lỗi và các kiểm tra liên quan. Báo kết quả thực tế và cách phòng ngừa.
```

## Prompt handoff khi đổi phiên AI

```text
Tiếp tục LearnHub. Đọc AGENTS.md, docs/PROJECT_PLAN.md, docs/PROGRESS.md, docs/DECISIONS.md, docs/REQUIREMENTS_TRACEABILITY.md, package.json và git status/diff. Không scaffold lại hoặc xóa code. Tóm tắt phase gần nhất, test đã chạy, blocker, phase tiếp theo có dependency nào. Chỉ thực hiện phase tôi chỉ định sau khi đọc. Không suy đoán rằng phase trước pass nếu không có bằng chứng.
```
