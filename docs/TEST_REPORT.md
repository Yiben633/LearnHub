# LearnHub · Báo cáo kiểm thử

## Phase 12 · Kiểm chứng bàn giao

Ngày 2026-12-01 theo giờ Việt Nam. Windows, Node 24.18.0, Vitest 5.1.2, Supabase local qua Docker và Chrome headless 158. Rà SRS, router, guard, services, migration, cache, validation và toàn bộ bộ test frontend/lab. `git diff` và index trống do nhánh chưa có commit. Phần audit đối chiếu trực tiếp nội dung working tree. Các mục lịch sử bên dưới giữ kết quả theo môi trường ban đầu.

### User stories Must

PASS dưới đây nghĩa là luồng chính và ranh giới quyền của story có bằng chứng local trong Phase 12 từ UI test, API hoặc browser. Cột cuối ghi rõ biến thể chưa chạy. Số P0 không bao gồm Should, lab, deploy và số liệu hiệu năng.

| P0 | Trạng thái | Bằng chứng và giới hạn |
| --- | --- | --- |
| AUTH-01 · T01 | NOT RUN toàn luồng | E2E đăng nhập bằng account local đã xác nhận và chuyển vai trò. RTL kiểm tra đăng ký cần xác nhận, restore, đích nội bộ, 403, logout và dọn cache. Signup công khai qua Mailpit từ đầu đến cuối chưa chạy lại. Xem bằng chứng Phase 05. |
| AUTH-02 · T02 | PASS | RTL xác minh chỉ chỉnh tên và bỏ phản hồi cũ sau đổi phiên. API lưu tên đã trim, từ chối tên rỗng, sửa role và truy cập sai quyền. |
| PUB-01 · T03 | PASS | RTL dùng URL, debounce, filter, sort, phân trang và loading/empty/error/retry. API xác nhận matching search, vị trí ổn định và chỉ published. |
| PUB-02 · T04 | PASS | RTL chi tiết công khai và CTA đăng nhập. API khóa draft trả 404 và projection loại dữ liệu bài riêng. Browser tìm khóa vừa được duyệt rồi mở chi tiết. |
| STU-01 · T05 | PASS | API ghi danh đồng thời giữ một ID, từ chối người khác vai trò và khóa chưa mở. Browser ghi danh và đi tới bài học. |
| STU-02 · T06 | PASS | Browser tải lại vẫn 50%. API kiểm tra hoàn thành lặp, cặp lesson/course, chữ ký hết hạn và quyền xem. RTL kiểm tra bài trống và hủy signed request sau logout. |
| STU-03 · T07 | PASS | API xác nhận đáp án đúng không có trong payload, lookup/option sai bị từ chối và grading 50% đạt ngưỡng trong fixture, replay an toàn. E2E nộp quiz trả 100% và tải lại còn kết quả. Fixture bốn câu, đúng ba và ngưỡng 75% không chạy riêng trong lượt này. |
| INS-01 · T08 | PASS | Browser tạo draft. API kiểm tra xóa draft đủ điều kiện, dashboard scoped và từ chối Instructor khác hoặc trạng thái đã khóa. |
| INS-02 · T09 | PASS | Browser lưu và sắp xếp lesson, lưu quiz. API và RTL kiểm tra validation, phạm vi edit và lookup quiz keys. |
| INS-03 · T10 | PASS | Browser gửi duyệt và đọc trạng thái pending. API kiểm tra điều kiện gửi, quyền sở hữu/trạng thái và khóa chưa xuất hiện công khai. |
| ADM-02 · T11 | PASS | Browser Admin duyệt đúng vòng, Student tìm được khóa. API kiểm tra lý do từ chối được lưu, bác lý do trống và quyết định cũ hoặc sai vai trò. |

**Tiến độ kiểm chứng P0 Phase 12** là **10/11 PASS**, **0 FAIL story** và **1 NOT RUN toàn luồng**. Bằng chứng Auth từ Phase 05 vẫn có trong lịch sử. [Acceptance chi tiết](SRS.md#yêu-cầu-chức-năng-và-user-stories-must-p0)

### Rà từng route và ranh giới dữ liệu

Đối chiếu khai báo hiện hành với [danh mục route](ROUTES.md). Cột kiểm chứng ghi rõ tổ hợp đã chạy. Kiểm tra guard ở browser hoặc mã nguồn không thay cho RLS.

| Route | Quyền và kiểm chứng |
| --- | --- |
| `/`, `/courses`, `/courses/:courseId` | Public. RTL home/catalog/detail và 404. API projection chỉ published. E2E xác nhận bản được duyệt và chi tiết. |
| `/login`, `/register`, `/auth/callback` | Public. RTL xác minh form, restore, callback an toàn và redirect nội bộ. Login ba vai trò với local fixture PASS. Xác nhận email mới qua Mailpit chưa chạy lại. |
| `/forgot-password`, `/reset-password` | Route có điều kiện cấu hình. RTL kiểm tra validation và phiên phục hồi. Luồng email recovery thực mới chưa chạy. |
| `/403`, route không tồn tại, `/dev/ui-kit` | Trang từ chối và trang 404 công khai. UI kit dùng role giả lập ở dev và bị loại khỏi production qua build flag. |
| `/profile` | Phiên hợp lệ của mọi vai trò. RTL kiểm tra lỗi session, chỉ sửa tên và dọn dữ liệu riêng khi đăng xuất. API từ chối khách và cập nhật ngoài scope. |
| `/student`, `/student/dashboard`, `/student/my-courses`, `/student/results` | Alias về dashboard. Chỉ Student. API đọc enrollment, tiến độ và kết quả theo actor. E2E lấy lại kết quả sau reload. |
| `/learn/:courseId/:lessonId`, `/quiz/:quizId` | Student và enrollment hợp lệ. API kiểm tra cặp ID, trạng thái và scope. Chrome đi qua học, hoàn thành và quiz. Test RTL chặn tải dữ liệu trước guard. |
| `/instructor`, `/instructor/dashboard`, `/instructor/courses` | Alias và route Instructor. API xác minh số liệu và khóa sở hữu. Smoke UI có các kiểm tra từ phase triển khai. |
| `/instructor/courses/create`, `/instructor/courses/new`, `/instructor/courses/:id/edit` | Instructor, alias new → create, owner và trạng thái quyết định thao tác sửa. E2E chạy tạo/sửa/gửi, RTL/API chạy denial. |
| `/instructor/courses/:id/students` | Instructor sở hữu. API cấp danh sách/kết quả có scope và từ chối truy cập chéo. |
| `/admin`, `/admin/dashboard`, `/admin/users`, `/admin/categories` | Alias và route Admin. RTL/API kiểm tra giới hạn đổi role, dữ liệu scoped, trùng tên và danh mục còn tham chiếu. |
| `/admin/courses`, `/admin/courses/:id` | Admin. E2E duyệt, API kiểm tra phản hồi từ chối, lý do và vòng review. Preview bỏ đáp án đúng. |

Auth provider hủy và xóa private query/mutation theo scope trước, rồi màn hình riêng thay theo account/role. Form RHF/Zod giữ thông báo lỗi tiếng Việt. Các test API loading/empty/error dùng mock tại service trong RTL, còn API local kiểm tra dữ liệu thật và quyền. Worker chỉ đọc allowlist tĩnh và không tự gửi lại thao tác offline.

### Ma trận kiểm tra Phase 12

| Hạng mục | Trạng thái | Kết quả |
| --- | --- | --- |
| `npm.cmd run lint` | PASS | Exit 0. |
| `npm.cmd run format:check` | PASS | Exit 0 sau khi định dạng README bằng Prettier. |
| `npm.cmd run typecheck` | PASS | Exit 0. |
| `npm.cmd run test -- --maxWorkers=1 --no-color` | PASS | Exit 0 khi chạy lại. 101 test, 18 file. |
| `npm.cmd run build` | PASS | Exit 0. Vite còn cảnh báo entry chunk 550,46 kB trên bản không env. |
| SQL lint local | PASS | `npx.cmd --offline --package=supabase supabase db lint --local --schema public,private --fail-on error` thoát 0. Cảnh báo còn lại gồm enum assignment, biến dùng để guard và routine STABLE gọi helper VOLATILE. |
| RLS, grading, quiz keys và media | PASS | `npm.cmd run test:backend:local` thoát 0. Kiểm tra actor khác scope, quyền ghi trực tiếp, answer keys, replay, chữ ký media hết hạn/gia hạn, thay role và archive. |
| Core E2E có xác thực | PASS | `node supabase/scripts/local-browser-e2e.mjs` thoát 0 trên Vite dev và Supabase local. Instructor tạo, soạn, gửi. Admin duyệt. Student ghi danh, giữ 50% tiến độ và kết quả quiz sau tải lại. |
| Production smoke | PASS | Chrome kiểm tra route public, 20 URL có guard khi chưa đăng nhập, manifest, cache tĩnh, offline, reflow và Tab. Phạm vi cấu hình được ghi dưới đây. |
| AUTH qua Mailpit, PWA đã cài, screen reader và WCAG toàn diện | NOT RUN | Chưa chạy lại luồng thư thật từ signup/recovery và chưa xác minh standalone, trình đọc màn hình hay mọi tiêu chí WCAG. |
| CSP thực thi, coverage, CI hosted, Vercel và Docker rebuild | NOT RUN | Cấu hình phát hành hiện chưa thực thi CSP. Phase 12 không chạy lệnh coverage, rebuild Docker hoặc workflow hosted. Docker smoke Phase 11 có trong lịch sử. |
| Smoke production có phiên và cache sau đổi tài khoản thật | NOT RUN | Production smoke kiểm tra khách bằng cấu hình tổng hợp. RTL kiểm tra xóa private query khi đăng xuất/đổi phiên. E2E có phiên chạy trên Vite dev. |
| Deploy và migration remote | BLOCKED | Chờ phê duyệt và môi trường đích. |

18 file test gồm shell/config/RPC/HTML first paint, Auth/schema, query provider, worker, catalog/card, lesson/reducer, Instructor, Admin, dialog, hai suite dev UI và lab Axios. RTL giữ router, form và query thật tại ranh giới mock service. Lần Vitest đầu có 100/101 test qua và một timeout 5 giây ở test focus dialog khi các tác vụ browser chạy đồng thời. Lần chạy lại qua đủ bằng cùng lệnh, không đổi mã ứng dụng hoặc test. Tỷ lệ coverage dòng/nhánh chưa được đo.

### Production smoke và ảnh chụp

Dùng Chrome 158 headless và artifact Vite có cấu hình publishable tổng hợp. Server tĩnh phục vụ qua loopback, Supabase production probe dùng origin `learnhub.invalid`. Smoke này xác nhận cách frontend và PWA khởi động, chuyển route, xử lý trạng thái guest và ngoại tuyến. Luồng nghiệp vụ có dữ liệu thật được kiểm tra riêng bằng Supabase local ở trên.

- Chrome mở Home, catalog và ID chi tiết sai, Register, callback thiếu code, hai route recovery, 403, 404, và xác nhận UI kit vắng trong bản production. Tất cả 20 URL riêng, gồm alias, đưa khách tới Login. Positive role smoke có trong E2E và các phase portal. Việc mở mọi tổ hợp route/role trong browser production chưa chạy.
- Manifest giải mã thành công và Chrome báo 0 lỗi installability. Cache chỉ có 36 tệp công khai. Ngắt origin rồi mở `/student/results` hiển thị trang offline. Trang offline vừa ở 320/375/768/1440 CSS px, liên kết cao tối thiểu 44 px và Tab tạo focus. Login mobile không tràn ngang.
- Ảnh chụp bằng browser ở phiên khách. Home hiển thị hero và trạng thái lỗi gọi API do origin tổng hợp. Form Login trống. Không có token, thông tin đăng nhập hay dữ liệu học viên trong ảnh. [Home và lỗi API 1440×900](screenshots/learnhub-home-1440.png) · [Login 375×812](screenshots/learnhub-login-375.png) · [Offline 375×812](screenshots/learnhub-offline-375.png)

## Bằng chứng lịch sử Phase 10

### Môi trường và cách chạy

Ngày 2026-12-01 theo giờ Việt Nam. Workspace Windows, Node 24.18.0, Vitest 5.1.2, React Testing Library và jsdom. Kiểm thử tích hợp dùng Docker/Supabase local với migration hiện hành. E2E dùng Chrome headless 158 qua CDP và Vite dev tại `127.0.0.1:5173`. Các tài khoản và khóa học E2E là dữ liệu thử nghiệm `example.test` trên local. Bản đo hiệu năng dùng production build riêng. [Báo cáo Lighthouse](PERFORMANCE_REPORT.md)

```powershell
npm.cmd run lint
npm.cmd run format:check
npm.cmd run typecheck
npm.cmd run test
npm.cmd run build
npm.cmd run test:backend:local
node supabase/scripts/local-browser-e2e.mjs
```

Hai lệnh cuối cần Supabase CLI stack tại `http://127.0.0.1:54321`, `LEARNHUB_LOCAL_SUPABASE_PUBLISHABLE_KEY` và `LEARNHUB_LOCAL_SUPABASE_SECRET_KEY` từ stack. Secret chỉ dùng bởi Node để cấp tài khoản test. Dùng `LEARNHUB_CHROME` nếu Chrome ở đường dẫn khác. Đặt `LEARNHUB_AXE` đến `axe.min.js` của axe-core để bật kiểm tra axe. [Thiết lập local](../README.md)

RTL mock ở ranh giới service để giữ router, guard, form, TanStack Query và reducer thật. Deferred promise kiểm tra loading trước khi có phản hồi và xác nhận chỉ gọi một lần. Không thêm MSW vì các case frontend kiểm soát được phản hồi ở service, còn kiểm tra transport, RLS và grading dùng SDK với backend local.

### Phạm vi P0

| Kịch bản                      | Bằng chứng                                                                                                                                                                                                                                                               |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| T01–T02 · Auth và hồ sơ       | RTL kiểm tra validation, loading phiên, 403, đích điều hướng nội bộ, profile chỉ có tên hiển thị và phản hồi cũ sau đổi tài khoản. Suite local kiểm tra vai trò Student và bảo vệ quyền. E2E đăng nhập/chuyển vai trò bằng tài khoản local.                              |
| T03–T04 · Catalog             | RTL kiểm tra URL search, filter, sort, phân trang, loading, empty, error/retry, metadata và ảnh fallback. Suite local kiểm tra thứ tự, projection public và khóa chưa xuất bản. Browser kiểm tra tìm khóa và mở chi tiết.                                                |
| T05–T06 · Ghi danh và tiến độ | Kiểm tra ghi danh song song, chặn truy cập chéo và media ký. Browser xác nhận ghi danh, hoàn thành 1/2 bài, tải lại vẫn 50%. RTL kiểm tra UI tiến độ 0 khi không có bài.                                                                                                 |
| T07 · Quiz và kết quả         | Unit test reducer kiểm tra đổi đáp án, giữ lựa chọn khi chuyển câu và đóng băng submission. RTL kiểm tra chặn câu chưa trả lời và retry cùng payload. API kiểm tra phương án sai, replay, grading và cô lập kết quả. Browser nộp một quiz, nhận 100% và tải lại kết quả. |
| T08–T10 · Instructor          | RTL và API kiểm tra validation, quyền sở hữu, khóa trạng thái và answer key. Browser tạo draft, tạo và sắp xếp bài, lưu quiz và gửi duyệt.                                                                                                                               |
| T11 · Moderation              | Browser Admin duyệt khóa và khách thấy bản công khai. Kiểm thử local kiểm tra từ chối thiếu lý do, vòng duyệt cũ và vai trò trái phép.                                                                                                                                   |

## Kết quả thực thi

`npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd run test` và `npm.cmd run build` đều **PASS** với mã thoát 0. Vitest chạy **91/91 ca trong 15 file**. Build mặc định cảnh báo chunk vào 549,78 kB trước gzip. Báo cáo hiệu năng ghi kích thước của build có cấu hình Supabase local. Quét JavaScript của build có cấu hình không thấy route UI kit hoặc mẫu key đặc quyền đã quét.

| Kiểm tra                                       | Trạng thái | Kết quả quan sát                                                                                                                                                                                                                                                                  |
| ---------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Supabase RLS, grading và tiến độ               | PASS       | `npm.cmd run test:backend:local` thoát 0. Hai lần ghi danh cùng ID. Tiến độ đi từ 0% đến 50% rồi 100%. Chấm quiz 50%, retry đồng thời giữ một attempt. Student B bị từ chối khi đọc dữ liệu riêng.                                                                                |
| Chrome E2E                                     | PASS       | `node supabase/scripts/local-browser-e2e.mjs` thoát 0. Các thao tác tạo/gửi khóa, duyệt, ghi danh, hoàn thành bài và nộp quiz đều thực hiện qua UI. Tải lại giữ tiến độ 50% và quiz 100%, đối chiếu attempt với RPC.                                                              |
| Reflow, bàn phím và axe                        | PASS       | Editor Instructor ở 320/375/768/1440 px. Phím Enter kích hoạt skip link ở chi tiết công khai và đưa focus vào `main`. axe-core 4.14.0 chạy sáu quy tắc chọn trước trên lesson/quiz gồm contrast, main, label, ARIA, lang và H1. Cả hai lượt không báo vi phạm hay mục incomplete. |
| SEO production trang chủ                       | PASS       | Lighthouse sau thay đổi không báo audit SEO lỗi. Chrome E2E kiểm tra title và description riêng trên trang chi tiết đã render.                                                                                                                                                    |
| Hosting, trình đọc màn hình, video thật và PWA | NOT RUN    | Backend và Chrome chạy local. Video fixture chỉ dành cho kiểm tra Storage. Chưa có Service Worker trong phase này.                                                                                                                                                                |

## Lỗi phát hiện

- Production baseline trả nội dung SPA cho `/robots.txt` trong lab. Thêm tài nguyên tĩnh `robots.txt`, rồi ba lần đo lại đều hết lỗi SEO tương ứng.
- Fixture bài thứ hai thiếu tham số thời lượng, nên lượt tích hợp đầu báo `PGRST202`. Tham số bắt buộc đã được thêm và lượt sau qua đủ ca.
- ESLint bắt bốn tên global Node thiếu khai báo trong công cụ E2E. Các import Node và `globalThis.fetch` đã được bổ sung. Prettier được chạy lại sau lần thêm ca bàn phím.

## Bằng chứng và giới hạn

- [RTL catalog](../src/features/courses/catalog-flow.test.tsx) · [Auth](../src/features/auth/auth-flow.test.tsx) · [Validation](../src/features/auth/schemas.test.ts) · [Error boundary](../src/app/app.test.tsx)
- [Reducer quiz](../src/features/lessons/quiz-reducer.test.ts) · [RTL học tập](../src/features/lessons/learning-flow.test.tsx) · [RLS và grading](../supabase/scripts/local-demo.js) · [Chrome E2E](../supabase/scripts/local-browser-e2e.mjs)
- **NOT RUN** với luồng nhận email trên hosting, trình đọc màn hình, playback video thật trong browser và Service Worker. Bộ tích hợp kiểm tra cấp, hết hạn và gia hạn URL Storage ký bằng fixture. Nhánh reject/gửi lại được kiểm tra qua RPC riêng.

## Audit Phase 10

Ca RTL mới tái hiện focus tới tiêu đề khi nó còn hiển thị `Câu 1/2`. Bản sửa đưa focus vào tiêu đề sau khi DOM đã cập nhật câu tiếp theo. `npm.cmd run test:backend:local` và `node supabase/scripts/local-browser-e2e.mjs` đều thoát 0 khi chạy lại. Chrome kiểm tra thêm Home, Login và Register ở 320/375/768/1440 CSS px, ảnh WebP, chặn deep link hồ sơ với khách và Cache Storage trống. [Nhật ký audit](PROGRESS.md#2026-12-01--phase-10-audit)

Lượt audit qua **92/92 ca trong 15 file**. Lint, format, typecheck, test và build đều thoát 0.

## Kiểm tra bổ sung cho LCP

**PASS · Chrome production tại 375 CSS px.** CDP giữ request bundle chính trong khi trang chủ hiển thị ảnh hero và chấp nhận focus trên CTA. Sau khi tiếp tục request, ứng dụng giữ focus, kích thước và nguồn ảnh, rồi điều hướng CTA đến catalog. Lần thử đầu phát hiện ảnh đổi chiều rộng khi thanh cuộn xuất hiện. CSS giữ sẵn gutter trên trang chủ đã sửa điểm này. [Kết quả hiệu năng](PERFORMANCE_REPORT.md)

**PASS · Lệnh kiểm tra.** Lint, format, typecheck và build thoát 0. `npm.cmd run test -- --maxWorkers=1` qua 92/92 ca trong 15 file khi chạy riêng sau bộ đo. Các lượt đầu có ca RTL hết thời gian chờ. Vite vẫn cảnh báo kích thước chunk đầu vào.

## Audit tối ưu LCP

Hai ca hồi quy xác nhận build báo lỗi khi thiếu dấu chèn HTML. Build production có cấu hình Supabase ghi lại cùng hash HTML đã đo. Chrome chạy lại ca giữ bundle, kiểm tra focus và kích thước ảnh ở 375 CSS px, mở catalog, mở `/profile` khi chưa đăng nhập và giữ request WebP để thử nhánh dự phòng. Cache Storage trống trong phiên thử. [Nhật ký audit](PROGRESS.md#2026-12-01--audit-of-the-phase-10-lcp-follow-up)

Lint, format, typecheck và build đều thoát 0. `npm.cmd run test -- --maxWorkers=1` qua **94/94 ca trong 16 file**. Suite RLS và grading đầy đủ chưa chạy lại trong audit này.
