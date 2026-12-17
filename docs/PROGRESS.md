# LearnHub progress

## 2026-12-17 · V5.1.5 · Production

- **PASS** Source `a629d44` trên main. Bản tách riêng đạt 180/180 test, 21 file, lint, format, typecheck và build. Giữ giao diện bài học V5.1.4 và thay đổi OTP đăng ký ngoài bản frontend. Không đổi Auth hosted.
- **PASS** Trước migration, sao lưu logic schema và dữ liệu public, private, auth, storage và supabase_migrations trên Windows bằng DPAPI. Đã khôi phục lên PostgreSQL 17 trong RAM không có mạng và thử cả hai migration. Đã giải mã đối chiếu SHA-256 của hai tệp avatars. Không thử tải lại lên Storage. Không có PITR.
- **PASS** `supabase db push --remote --dry-run` và `supabase db push --remote --yes` trên `goerbklmywzxizqyvann` áp dụng 20261216000100 và 20261217000100. `migration list` khớp 18/18. Truy vấn sau phát hành xác nhận 4 tài khoản, 4 hồ sơ, 4 bài học, 2 object, bucket lesson-files private, RLS và publication sự kiện, trạng thái default phiên bản 1.
- **PASS** `vercel promote` chuyển [learnhub-omega.vercel.app](https://learnhub-omega.vercel.app) sang [dpl_6qHRTw2DHKND18quQecWu4wPobpo](https://vercel.com/bin-b827/learn_hub/6qHRTw2DHKND18quQecWu4wPobpo), trạng thái READY. Trang chủ công khai HTTP 200. Qua Vercel CLI, ba portal HTTP 200 và asset thiếu 404. Bản trước là `dpl_7eoYpcQDFto8rMzu8pignhTUaTCz`.
- **NOT RUN** Đăng nhập, ghi theme bằng Admin và đồng bộ ba phiên trên production. Các kiểm tra tương tác dùng tài khoản giả lập ở local.

## 2026-12-17 · V5.1.5 · Global Event Themes

- **PASS · Source.** Admin xem trước và xác nhận bốn chủ đề hoặc tắt sự kiện. Giữ nền tĩnh, sidebar sticky, độ trễ từng hạt và cursor theo thiết bị. Tắt lớp hiệu ứng khi vào quiz/bài học, giảm chuyển động hoặc nhập form.
- **PASS · Toàn repo.** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd test` (188/188, 22 file), `npm.cmd run build` và `git diff --check`. Vite cảnh báo chunk chính 870,76 kB.
- **PASS · Local.** `node supabase/scripts/event-theme-local.mjs --browser` trên Docker learnhub-v515-qa có sẵn migration 20261217000100. RLS, RPC, audit, Realtime, OTP Mailpit, Chrome ba vai trò và phiên touch mất WebSocket đạt. Đã trả theme về default và dừng bảy container QA. Giữ dữ liệu thử nghiệm trong volume local.

- **NOT RUN · Hosted.** Chưa commit, push, deploy hoặc apply migration từ lượt này. [Báo cáo V5.1.5](V5_1_5_TEST_REPORT.md)

## 2026-12-17 · OTP xác nhận đăng ký Học viên và Giảng viên

- **PASS · Source.** Trang chờ đăng ký nhận mã 8 chữ số, hỗ trợ dán mã và gửi lại sau 60 giây; cả hai vai trò gọi Supabase Auth `verifyOtp(type: 'email')`, kiểm tra email và phiên thật rồi chuyển theo hồ sơ máy chủ. Các hướng dẫn xác nhận còn sót được đổi sang nhập mã. Link xác nhận đã gửi trước đây vẫn có route tương thích.
- **PASS · Kiểm tra.** `npm.cmd run typecheck`, `npm.cmd run build`, `npm.cmd test -- --pool=threads --maxWorkers=1 --reporter=dot` (185/185, 21 file) đạt. Sau chỉnh copy cuối, Vitest Auth chạy lại đạt 88/88 (2 file); ESLint và Prettier trên các file trong phạm vi, cùng `git diff --check` đạt.
- **FAIL · Kiểm tra toàn repo.** Lint báo import `URL` không dùng trong `supabase/scripts/password-authority-local.mjs` đã có sẵn; format báo hai brief V5 chưa được theo dõi. File OTP trong phạm vi đã format.
- **BLOCKED · Provider local.** `docker info --format '{{.ServerVersion}}'` không kết nối được Docker Desktop Linux Engine (không có pipe), nên chưa gửi và xác minh OTP thật qua Supabase local/Mailpit trong lượt này.
- **NOT RUN · Provider hosted.** Template và độ dài 8 chữ số ở hosted cần được kiểm tra bằng hộp thư thử trước khi phát hành; không thay đổi hosted Auth hoặc deploy.

## 2026-12-17 · V5.1.4 · Lesson content upgrade

- **PASS · Production** `git archive 433fbc1` và `vercel deploy --prod` trên bin-b827/learn_hub. [dpl_HhtuL8oumWeNDd7WoUtdqCGKXjyF](https://vercel.com/bin-b827/learn_hub/HhtuL8oumWeNDd7WoUtdqCGKXjyF) READY tại [learnhub-omega.vercel.app](https://learnhub-omega.vercel.app). Kiểm tra HTTP công khai thấy `index-D59z4mGw.js` giữ event-themes, `authoring-service-LKLkM9wU.js` gọi `save_lesson_content`, mã tải về của cả ba vai trò chứa trường tài nguyên. Trang chủ, /student/dashboard và /admin/event-themes trả 200, asset thiếu trả 404. **NOT RUN** đăng nhập và sửa dữ liệu thật.

- **PASS** Bản tách riêng khỏi OTP đạt `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd test -- --reporter=dot` (186/186, 22 file), `npm.cmd run build` và `git diff --cached --check`. Vite cảnh báo chunk chính lớn hơn 500 kB.
- **PASS** `node .local-qa-v515/test514.mjs` là kịch bản QA tạm trên Docker, Mailpit, Chrome và năm tài khoản giả lập. Đã kiểm tra quyền RPC/Storage, sửa và xem tài liệu, tải lặp lại, tiến độ, kích thước màn hình. [Kết quả và giới hạn](V5_1_4_TEST_REPORT.md)
- **PASS** Kiểm tra chỉ đọc production và dry run xác nhận migration 20261216000100 đã có, không chạy lại migration. Không đổi nội dung bài thật hoặc Auth.

## 2026-12-16 · V5.1.2 · Recovery OTP 8 chữ số

- **PASS · Production frontend.** Commit `94267dd` đã được deploy thủ công từ `git archive HEAD` vào Vercel `bin-b827/learn_hub`. Deployment `dpl_7eoYpcQDFto8rMzu8pignhTUaTCz` đạt `READY`; `learnhub-omega.vercel.app` và `learnhub-bin-b827.vercel.app` trỏ bản mới. Trước deploy, lint/format/typecheck, 177/177 test và build đều đạt. Smoke qua Vercel Authentication bypass: `/forgot-password`, `/reset-password`, `/auth/recovery` trả 200 với `no-store`/`no-referrer`; `/assets/missing.js` trả 404. Không apply migration hoặc đổi Auth hosted.
- **NOT RUN · Provider hosted.** Deployment Protection vẫn bật. Chưa dùng inbox test xác minh OTP thật, template Reset Password hosted, reset mật khẩu hay role/RLS production. [Báo cáo](V5_1_2_TEST_REPORT.md)
- **PASS · Source.** Recovery form, schema, submit guard và test được đồng bộ về 8 chữ số. Supabase local `otp_length=8` để khớp cấu hình hosted đã ghi ở V5.1.1. Giữ provider `verifyOtp(type: 'recovery')`, guard session và template `{{ .Token }}`.
- **PASS · Kiểm tra.** `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test -- --pool=threads --maxWorkers=1 --reporter=dot` (177/177), `npm run build` và `git diff --check` đạt. Build vẫn cảnh báo chunk chính lớn hơn 500 kB.
- **BLOCKED · Local provider.** `docker info` không kết nối được Docker Desktop Linux Engine từ sandbox (permission denied), nên chưa chạy Mailpit/OTP 8 chữ số thật sau khi đổi config.
- **NOT RUN · Hosted.** Chưa phát hành frontend, đổi template hosted hoặc xác minh bằng inbox production. [Báo cáo](V5_1_2_TEST_REPORT.md)

## 2026-12-15 · V5.1.1 · Recovery email fix

- **PASS · Mã và UI.** Xóa câu hướng dẫn mở link còn sót, chấp nhận OTP 6/8 chữ số theo cấu hình provider, giữ guard recovery và nút hiện/ẩn mật khẩu. Test source 176/176, lint/format/typecheck/build đạt; Chrome visual fixture đạt ở 320–1440 px.
- **PASS · Supabase local.** Stack cách ly với Mailpit xác nhận thư `{{ .Token }}` không chứa nút/link; mã sai/hết hạn/dùng lại bị từ chối, reset và đăng nhập lại đạt. SMTP ngoài tắt. [Báo cáo](V5_1_1_TEST_REPORT.md)
- **BLOCKED · Hosted.** Localhost và Vercel trỏ cùng project `goerbklmywzxizqyvann`; remote OTP dài 8 chữ số, subject đã ghi OTP, nhưng CLI không đọc body template. Email production theo báo lỗi vẫn có link. Chưa có inbox thử hosted được phép; cần đồng bộ riêng Reset Password và smoke trước khi coi production OTP hoàn tất. Không đổi hosted Auth config.

## 2026-12-15 · V5.1 production deployment

- **PASS · Source và target.** Commit `f2960f4` đã push lên `origin/main` của `Yiben633/LearnHub`. Archive sạch từ commit được triển khai thủ công vào Vercel project `bin-b827/learn_hub`; Git auto deploy của `main` vẫn tắt. Deployment `dpl_GDwM2FtPZCeaLS8T4vDnNifFqrbx` ở target `production`, trạng thái `Ready`; `vercel inspect learnhub-omega.vercel.app` xác nhận alias chính và `learnhub-bin-b827.vercel.app` cùng trỏ tới bản này.
- **PASS · Smoke qua protection bypass.** `vercel curl` trả HTTP 200 cho `/`, `/forgot-password`, `/auth/recovery`, `/reset-password`; ba route recovery có `Cache-Control: no-store` và `Referrer-Policy: no-referrer`. Asset thiếu trả 404. Vercel Authentication vẫn bật, nên smoke này không chứng minh truy cập công khai khi chưa đăng nhập Vercel.
- **BLOCKED · OTP email hosted.** Chưa đổi template Reset password trên Supabase production vì Docker local không chạy và chưa có staging/inbox được duyệt để xác minh provider. Thư production hiện vẫn dùng link V4; frontend V5.1 còn nhận link cũ. Gmail thật, mã OTP thật và ba vai trò trên hosted **NOT RUN**. Không có migration remote hoặc thay đổi RLS. [Báo cáo V5.1](V5_1_TEST_REPORT.md)

## 2026-12-15 · V5.1 U41–U47 · OTP và nền động

- **PASS · Chất lượng source.** `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test -- --pool=threads --maxWorkers=1 --reporter=dot` (175/175, 20 file), `npm run build` và `git diff --check` đều đạt. Chrome fixture đạt forgot 375/1440, OTP 320/390/768/1440, nền bật/tắt, reduced motion và pause khi tab ẩn.
- **PASS · Triển khai local.** Recovery form cùng tab gửi mã qua Supabase Auth, nhập/dán 6 chữ số, xác minh đúng email/UUID rồi mở form mật khẩu. Profile ba vai trò dùng cùng flow, còn link V4 được giữ. Template Reset password local chuyển sang `{{ .Token }}`; Confirm signup giữ nguyên.
- **PASS · Motion.** Switch theo UUID tác động ngay lên layer nền portal; CSS transform thay đổi thật khi bật, dừng khi tắt hoặc OS giảm chuyển động, pause khi tab ẩn. Chrome fixture xác nhận 4 viewport OTP không tràn; ảnh bố cục chỉ dùng synthetic response.
- **BLOCKED · Provider local.** Docker Desktop Linux Engine chưa chạy, nên Mailpit, mã thật, mật khẩu cũ/mới và RLS chưa kiểm tra. Template Supabase hosted chưa đổi; code vẫn xử lý thư link V4. [Ma trận F01–F35](V5_1_TEST_REPORT.md)

## 2026-12-15 · V5 production deployment

- **PASS · Đúng project và domain.** Source commit `08196f86c01e718c95d6bcdac99e12e48c9ce68d` đã được push lên `origin/main`. Vercel project `bin-b827/learn_hub` có Git repository `Yiben633/LearnHub`, production branch `main` và alias `learnhub-omega.vercel.app`. `vercel.json` vẫn tắt Git auto deploy cho `main`; phát hành này dùng Vercel CLI với archive sạch của commit.
- **FAIL → PASS · Deployment.** Lượt đầu `dpl_41frUg88sXdyxVGXJaFjbjyzVhcZ` thất bại do Vercel báo `Resource provisioning timed out` trước build. Lượt thử lại `dpl_6EJyrKF474tmPAcknT7GCn12efZe` đạt `Ready`, target `production`, và alias `learnhub-omega.vercel.app` cùng `learnhub-bin-b827.vercel.app` trỏ bản mới.
- **PASS · Smoke có giới hạn.** `vercel inspect` xác nhận alias và project; `vercel curl` qua protection bypass trả HTTP 200 cho `/`, `/courses`, `/auth/recovery`. Recovery có `Cache-Control: no-store` và `Referrer-Policy: no-referrer`; HTML trang chủ chứa giao diện V5 và asset mới.
- **NOT RUN · Nghiệm thu Auth/role hosted.** Deployment còn bật Vercel Authentication. Chưa thử Gmail thật, signup/recovery, RLS hoặc luồng Student/Instructor/Admin trên production. Không apply migration remote hay đổi Auth/SMTP. [Báo cáo V5](UI_V5_TEST_REPORT.md)

## 2026-12-15 · V5 U25–U40 · Nâng cấp giao diện đang thực hiện

- **PASS · Nguồn thiết kế.** Đã đọc brief V5, V3/V4 liên quan, hai Markdown và toàn bộ 38 HTML Stitch; đã render 38 mẫu thành ảnh trong `docs/ui-v5/visual/`.
- **PASS · Giao diện nền.** Token màu/font sáng tối, component chung, header/menu mobile, hero/catalog, đăng ký, sidebar và dashboard ba vai trò đã cập nhật. Mục yêu cầu quản trị không còn ở Admin UI; route cũ chuyển sang danh mục. Service/RLS/migration giữ nguyên.
- **PASS có giới hạn · Chrome.** 7 route công khai/dev preview chụp ở 1440/768/375 px, không tràn ngang; menu mobile hoạt động. Dev preview không thay cho bằng chứng role/backend thật.
- **PARTIAL · Nghiệm thu.** Lint, format, typecheck, build và toàn bộ 172/172 test đạt sau sửa assertion first-paint và luồng catalog; Chrome đạt 21 viewport app cùng 3 ảnh dark mode. Docker local chưa chạy, nên Gmail thật, role E2E, RLS và ảnh các route bảo vệ với dữ liệu thật chưa được kiểm thử. Xem [báo cáo V5](UI_V5_TEST_REPORT.md).

## 2026-12-12 · V4 production deployment

- **PASS · Vercel deployment.** Deployment `dpl_Hesuo31DS6PVZy7s9xeaL1qjjVyr` completed with status `Ready` for target `production`; build duration was 31 seconds.
- **PASS · Production aliases.** Vercel assigned `https://learnhub-omega.vercel.app` and `https://learnhub-bin-b827.vercel.app` to the deployment. `vercel curl` returned the LearnHub SPA shell for `/login`, `/auth/recovery` and `/reset-password`; the deployment also has Vercel Authentication protection enabled.
- **NOT RUN · Live Auth acceptance.** This deployment smoke does not prove Gmail delivery, Supabase hosted recovery, role isolation or a successful password reset. Those require an approved production test account and must be checked without exposing tokens or passwords.
- **NOTE · Untracked report assets.** `Learn365_V4_Auth_Admin_Upgrade_VI.md` and two screenshot files remain untracked and were not part of the deployment source commit.

## 2026-12-11 · Chuẩn bị phát hành V4

- **PASS · Đích Git/Vercel:** `origin/main` khớp HEAD trước commit. Vercel CLI xác nhận project `bin-b827/learn_hub`, production branch `main`, alias `learnhub-omega.vercel.app` và build Vite ra `dist`. `vercel.json` tắt auto deploy cho `main`, vì vậy push riêng sẽ không đổi domain.
- **BLOCKED · Phát hành domain:** Chưa có kiểm thử recovery/email V4 trên Supabase local hoặc staging, chưa xác nhận template Auth hosted, `VITE_AUTH_RECOVERY_ENABLED` thực tế, backup/restore và migration ledger của project đích. Không gọi việc push là bằng chứng production.
- **PASS · Commit/push:** `a2178fc9cec2c77d2befa33e8979fa6ff64cbb29` được push lên `origin/main`; remote và HEAD khớp. Brief V4 untracked và hai ảnh người dùng để sẵn không vào commit.
- **NOT RUN · Deploy:** Vercel CLI sau push không có deployment mới; alias `learnhub-omega.vercel.app` vẫn trỏ artifact cũ. Chưa promote, chỉnh Auth hosted hoặc apply migration remote.

## 2026-12-11 · V4 U18–U24 đang kiểm chứng

- Phạm vi: signup/email confirmation, forgot/profile recovery, form reset, ẩn menu yêu cầu Admin và cấu hình local/template. File ảnh triển khai do người dùng để sẵn và brief V4 untracked được giữ nguyên. Không commit, push, deploy hay apply migration remote.
- Hiện trạng và quyết định: [báo cáo V4](V4_AUTH_ADMIN_REPORT.md), [quyết định](DECISIONS.md#v4-u18u24--link-recovery-và-phiên-đa-tab). Origin hosted và SMTP thực chưa được xác minh.
- **NOT RUN hosted:** Gmail thật, staging, production, RLS và thông số Secure password change thực. Cần owner chỉ định đúng môi trường và hộp thư thử được phép trước khi chạy.
- **PASS · Repo:** `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd test` (172/172), `npm.cmd run build`, `git diff --check`. Hai ca profile recovery cũ được cập nhật cho link và có thêm ca callback recovery cần thao tác người dùng và direct URL bị chặn.
- **FAIL · Format toàn repo:** `npm.cmd run format:check` chỉ báo `Learn365_V4_Auth_Admin_Upgrade_VI.md` untracked do người dùng cung cấp. Các file source đã sửa được định dạng riêng; giữ nguyên brief.
- **BLOCKED · Backend local:** `docker info` không kết nối được Docker Desktop Linux Engine. Chưa chạy Supabase/Mailpit, browser 360/390/768/1440 hoặc kiểm thử role/RLS V4.


## 2026-12-06 · U17 đo lại LCP của trang đăng nhập

- **PASS local.** LCP trung vị giảm từ 3.569 xuống 937 ms. Cả ba lượt Lighthouse mobile sau sửa đều dưới 2,5 s, CLS 0. Chrome kiểm tra khung hiện trước JavaScript, giữ node mô tả và focus qua hydration, form báo lỗi hợp lệ và deep link catalog vẫn mở.
- **PASS · Kiểm tra repo.** Lint, format check, typecheck, build, `git diff --check` và Vitest đều thoát mã 0. Vitest đạt 172/172 ca trong 20 file.
- TBT trung vị tăng từ 850 lên 1.067 ms và bundle khởi động tăng 16,80 kB gzip. LCP hosted và INP thực địa chưa đo. [Số đo trước/sau](PERFORMANCE_REPORT.md#u17--đo-lại-lcp-sau-khi-sửa-trang-đăng-nhập)

## 2026-12-06 · V3 U17 tích hợp và bàn giao

- **PASS · Local.** Chuỗi 16 migrations, Mailpit, xác nhận đa tab, role Admin, OTP native, hồ sơ, avatar và Chrome E2E từ soạn khóa đến kết quả quiz. Vitest 169/169 trong 20 file. Nginx phục vụ production artifact, có header đúng cho callback và Service Worker trả trang offline khi dừng server.
- **FAIL trước sửa → PASS local · Khóa Admin được duyệt.** Guard cũ trả lỗi ngay cả khi người vận hành cần khóa một Admin được duyệt. Migration tiến tới cho phép thao tác Auth ban ở tài khoản đó và giữ bảo vệ root. JWT đã cấp của Admin bị khóa mất quyền RPC. [Migration](../supabase/migrations/20261206000100_allow_trusted_ban_for_delegated_admin.sql)
- **FAIL · Mốc tham khảo LCP 2,5 s trên login lab.** Hai mẫu V3 đạt 3,789 và 3,252 s, CLS 0. Field INP chưa đo. Build vẫn cảnh báo main chunk lớn. [Báo cáo hiệu năng](PERFORMANCE_REPORT.md#v3-u17--lighthouse-cho-trang-đăng-nhập)
- Đưa hai biến OTP hồ sơ vào Docker build, mở rộng Chrome runner hiện có cho fixture V3, cấu hình cổng và các kiểm tra viewport, màu, modal. Runbook nêu rõ trình tự migrations, Edge Function, Auth templates, Vercel và hoàn tác.
- **BLOCKED · Phát hành hosted.** Cần staging, sender/inbox thật được phép, MFA và bản sao DB/Storage đã restore để xét duyệt. [Ma trận và lệnh thực tế](V3_TEST_REPORT.md#u17--tích-hợp-và-sẵn-sàng-phát-hành) · [Runbook](DEPLOYMENT.md#phát-hành-v3-u17)

## 2026-12-06 · V3 U16 bảo mật mật khẩu và hồi quy

- Hộp thoại hồ sơ dùng Recovery OTP do Supabase Auth tạo và xác minh. Giữ link xác nhận tài khoản và Recovery PKCE trước đó. Không có migration dữ liệu. Cờ OTP hồ sơ mặc định tắt đến khi cấu hình môi trường đích được nghiệm thu. [Luồng Auth](V3_AUTH_FLOW.md#u16--bảo-mật-mật-khẩu)
- **PASS · Supabase local và Mailpit.** Đã đo nonce và OTP 6 chữ số, gọi trực tiếp API phiên mới/cũ, xác minh mật khẩu hiện tại, rate limit, mã hết hạn và dùng lại, thu hồi refresh sessions và tương thích với ba loại đăng ký. [Báo cáo](V3_TEST_REPORT.md#u16--đổi-mật-khẩu-và-hồi-quy)
- **PASS · Chrome local.** Học viên dùng mã Mailpit để đổi mật khẩu, đóng phiên và đăng nhập lại. Hộp thoại vừa khung tại 360, 390, 768 và 1440 px. [Báo cáo](V3_TEST_REPORT.md#u16--đổi-mật-khẩu-và-hồi-quy)
- **PASS · Repo.** Lint, format, typecheck, build và Vitest 169/169. Build có cảnh báo chunk trên 500 kB.
- **NOT RUN · Hosted và hiệu năng.** Chưa gửi SMTP ra ngoài, đổi cấu hình hosted, thử MFA với Admin trên hosting, hoặc đo trước/sau. Tích hợp và ma trận U17 đầy đủ vẫn đang chờ xác minh. [Báo cáo](V3_TEST_REPORT.md#u16--đổi-mật-khẩu-và-hồi-quy)

## 2026-12-06 · V3 U15 chỉnh sửa avatar

- Giao diện chọn JPEG/PNG/WebP, xem trước và cắt vuông bằng bàn phím. Lưu qua Edge Function kiểm tra ảnh thật, ảnh mới cập nhật ở hồ sơ, header và sidebar. Xóa ảnh đưa hồ sơ trở lại chữ cái đầu. [Thiết kế](V3_PROFILE_SCHEMA.md#u15--thao-tác-avatar)
- **PASS · Supabase local.** Migration U15 và Edge Function thử thành công cho ba vai trò, xác minh metadata, MIME giả, URL hết hạn, quyền truy cập chéo và thay/xóa ảnh an toàn. [Báo cáo U15](V3_TEST_REPORT.md#u15--tải-lên-và-chỉnh-sửa-avatar)
- **PASS · Chrome local.** PNG, WebP, JPEG, bàn phím, hủy trước khi lưu, giữ ảnh khi upload lỗi, thử lại, đồng bộ và tải lại trên ba portal. [Báo cáo U15](V3_TEST_REPORT.md#u15--tải-lên-và-chỉnh-sửa-avatar)
- **PASS · Repo.** Lint, format, typecheck, build và 168/168 test. Migration và Edge Function được xác minh local. Triển khai hosted chưa chạy.

## 2026-12-05 · V3 U14 hồ sơ theo vai trò

- Thêm `/student/profile`, `/instructor/profile`, `/admin/profile`; `/profile` thay lịch sử bằng route theo role đã xác minh. Student và Instructor có nhóm trường riêng, sửa/lưu/hủy, cảnh báo thay đổi chưa lưu và số liệu thật chỉ đọc. Admin có ảnh đại diện, email Auth chỉ đọc và cổng recovery khi đã bật. [Schema hồ sơ](V3_PROFILE_SCHEMA.md#u14--schema-và-ranh-giới-đã-triển-khai)
- **PASS · Migration và API local.** Hai migration U14 áp dụng vào Supabase Docker. Kiểm thử chéo chủ sở hữu, role tampering, lưu và xóa trường, số liệu thực, projection công khai, ảnh riêng và quyền Admin. Sinh kiểu TS từ schema public local và đối chiếu các chữ ký mới. [Báo cáo U14](V3_TEST_REPORT.md#u14--hồ-sơ-theo-vai-trò)
- **PASS · Chrome local.** Student lưu, tải lại, hủy chỉnh sửa, tải ảnh bìa và reflow. Instructor lưu hồ sơ và xác thực URL. Admin tải ảnh đại diện, giữ email chỉ đọc và mở recovery qua một lượt đăng xuất. [Báo cáo U14](V3_TEST_REPORT.md#u14--hồ-sơ-theo-vai-trò)
- **PASS · Kiểm tra repo.** Lint, format, typecheck, Vitest 164/164 và build đạt. Migration đã được diễn tập local.

## 2026-12-05 · V3 U13 nền động cho portal

- Ba vai trò dùng cùng component nền, có palette riêng và áp dụng trên hồ sơ, dashboard và màn hình học. Route con không remount layout khi điều hướng. Nền chuyển sang tĩnh trên màn hình nhỏ hoặc khi thiết bị yêu cầu giảm chuyển động. Nút topbar lưu bật/tắt theo tài khoản. [Quyết định](DECISIONS.md#v3-u13--nền-dùng-chung-cho-portal)
- Đối chiếu Fe_skill tại `3540e15924d7c653101ae8d4e47df546a7615491`. Dùng token theo layer, bề mặt học liệu/bảng đục, hiệu ứng tiết chế và hỗ trợ giảm chuyển động. Palette theo vai trò xuất phát từ yêu cầu U13. [Nguồn](V3_PLAN.md#nguồn-fe_skill-đã-đối-chiếu)
- **PASS · Chrome và kiểm tra repo.** Ba vai trò, bề mặt video/nền tối, thiết lập chuyển động, focus menu, lint, format, typecheck, Vitest 163/163 và build đạt. Lighthouse và hồ sơ render có số đo trước/sau trên dashboard local. [Kiểm thử](V3_TEST_REPORT.md#u13--nền-động-cho-portal) · [Hiệu năng](PERFORMANCE_REPORT.md#v3-u13--dashboard-đã-đăng-nhập)

## 2026-12-05 · V3 U12 xác nhận email và mở portal

- Mẫu signup tiếng Việt dùng token-hash ở fragment. Người dùng có thể mở bằng tab khác và xác nhận chủ động. AuthProvider kiểm tra phiên, UUID, Gmail và quyền từ server trước khi mở dashboard hoặc trang chờ duyệt. Callback PKCE giữ cho link cũ và khôi phục. [Luồng Auth](V3_AUTH_FLOW.md#u12--callback-và-định-tuyến)
- **PASS · Supabase local và Chrome.** Mailpit nhận đúng thư, link mở trước khi bấm chưa xác nhận email, Student/Instructor vào portal qua tab khác, Admin chờ duyệt vào đúng trang rồi mở portal sau quyết định của server. Link dùng lại, hết hạn hoặc không khớp Gmail bị từ chối cấp phiên. Tab đang đăng nhập giữ nguyên tài khoản. [Bằng chứng](V3_TEST_REPORT.md#u12--xác-nhận-email-và-mở-portal)
- **PASS · Kiểm tra repo.** Lint, format, typecheck, Vitest 162/162 và build đạt. Nginx Docker trả đúng SPA fallback và header callback.
- **NOT RUN · Gmail thật và hosted.** Chưa thay template trên production. Cần owner xác nhận origin, sender và hộp thư kiểm thử trước khi chuyển mẫu. [Thiết lập email](EMAIL_SETUP.md#u12--mẫu-thư-đăng-ký-v3)

## 2026-12-05 · V3 U11 đăng ký và duyệt Admin

- Đã thêm trang chọn đăng ký, ba form, trang trạng thái yêu cầu và hàng đợi duyệt của Admin. Login chung và xác nhận PKCE hiện tại tiếp tục hoạt động theo hợp đồng V2. [Luồng Auth](V3_AUTH_FLOW.md)
- **PASS · Supabase local.** Migration U11 áp dụng trên V2 với tài khoản đã tạo trước đó. Mailpit và các yêu cầu API kiểm tra Gmail đã xác minh, giữ role cũ, phân quyền chờ duyệt, quyết định và audit. [Bằng chứng](V3_TEST_REPORT.md#u11--đăng-ký-và-duyệt-admin)
- **PASS · Kiểm tra repo và browser.** Lint, format, typecheck, Vitest 148/148 và build đều đạt. Chrome kiểm tra form tại 375/768/1440 px và đăng nhập thật trên backend local cho Admin gốc, yêu cầu được duyệt và yêu cầu bị từ chối.
- **BLOCKED · Hosted.** U11 chưa áp dụng lên remote. Cần owner duyệt chuyển đổi frontend và backend, xác minh thủ công Admin gốc và cổng Instructor. Kiểm thử gửi Gmail thật và CAPTCHA ngoài phạm vi thử local.

## 2026-12-05 · Audit lại U10

- **PASS · Hồ sơ U10.** Đối chiếu lại source, Fe_skill và Supabase chỉ đọc. Bổ sung quy tắc rollback khi đã gửi link token-hash và xử lý brief trước khi chia sẻ công khai. Chưa có Admin active trên production. Giữ thay đổi trong phạm vi tài liệu và dừng ở U10. [Audit](V3_TEST_REPORT.md#audit-lại-u10)
- **PASS · Kiểm tra lại.** Lint, format mặc định, typecheck, build, 144/144 test và format riêng năm tài liệu V3 đều đạt. [Kết quả](V3_TEST_REPORT.md#audit-lại-u10)

## 2026-12-05 · Sửa format sau U10

- **PASS · `npm.cmd run format:check`.** Prettier giữ kiểu xuống dòng LF hoặc CRLF của working tree, tương thích Git for Windows. Bổ sung một dòng trống trước danh sách tài liệu tham khảo trong brief V3. [Kết quả](V3_TEST_REPORT.md#u10--sửa-format-toàn-repo)

## 2026-12-05 · V3 U10 audit và kế hoạch

- **PASS.** Kiểm tra route, SDK, Auth/PKCE, profile, RLS/Storage/PWA, source Fe_skill và production chỉ đọc. Lập kế hoạch tương thích dữ liệu và rollout U11–U17. U10 chỉ thay tài liệu. [Kế hoạch](V3_PLAN.md) · [Báo cáo U10](V3_TEST_REPORT.md)
- **Đối chiếu nghiệm thu.** Bổ sung bảng route V2 cần giữ, cặp khóa ngoại phải so sánh trước/sau migration, điều kiện dừng và rollback khi đã có nhiều Admin. Làm rõ bằng chứng owner cần duyệt cho Auth, SMTP, Storage và quyền root. [Auth](V3_AUTH_FLOW.md#hợp-đồng-route-v2-cần-giữ-khi-chuyển-đổi) · [Hồ sơ](V3_PROFILE_SCHEMA.md#điều-kiện-dừng-và-đối-soát-dữ-liệu) · [Bảo mật](V3_SECURITY.md)
- **PASS.** Lint, typecheck, build và 144/144 test đạt. **FAIL.** Format toàn repo báo xuống dòng Windows và định dạng brief V3 có sẵn. **NOT RUN.** Local Supabase, browser E2E và OTP thực tế. Dừng ở U10.

## 2026-12-05 · Mở đăng ký Học viên production

- **PASS · Supabase Auth.** Theo yêu cầu owner, bật `auth.enable_signup` trên production sau khi xác minh cấu hình dự trữ Admin và trạng thái email của identity dự trữ. Confirm email, Site URL và callback HTTPS vẫn được xác minh. Cờ Giảng viên vẫn tắt. Không cấp quyền Admin trong thao tác này.

## 2026-12-05 · Thiết lập Auth production

- **PASS · Cấu hình.** Gmail SMTP xác thực qua STARTTLS. Supabase chấp nhận custom SMTP, Site URL production, allowlist `/auth/callback` và hai mẫu thư tiếng Việt. Confirm email vẫn bật. Auth scope của browser vẫn đóng đăng ký công khai trong lúc xác minh.
- **BLOCKED · Xác nhận Admin.** Đã đặt địa chỉ dự trữ trong DB private, tạo identity chờ xác nhận đúng UUID đã cho phép và gửi một thư qua Supabase Auth. `confirmation_sent_at` đã có, `email_confirmed_at` chưa có ở lượt kiểm tra đầu tiên. Chờ chủ hộp thư xác nhận trước khi gọi bootstrap. [Hướng dẫn Auth](AUTH_V2.md)

## 2026-12-05 · V2 thay bản production trên Vercel

- **PASS · Vercel production.** Cập nhật hai biến Supabase công khai tại project `learn_hub` hiện có, build từ commit `16a4443` và kiểm tra trước khi promote. Domain `learnhub-omega.vercel.app` đã phục vụ V2 và trỏ đúng Supabase hosted. Trang chủ, catalog, deep link Instructor và callback trả HTTP 200. Auth callback giữ `no-store` và `no-referrer`. [Báo cáo](UPGRADE_V2_TEST_REPORT.md#v2-trên-vercel-production)
- **NOT RUN · Auth đầy đủ.** Signup vẫn đóng theo kế hoạch migration. Chưa bootstrap Admin, kiểm thử Gmail, media có URL ký hoặc E2E ba vai trò trên hosted.

## 2026-12-05 · Migration Supabase hosted

- **PASS · Supabase mới.** CI của `16a4443` đạt. Supabase CLI xác minh project ref đích, ledger trống, 0 Auth users, 0 bảng public và 0 object Storage. `db push --dry-run` liệt kê đủ 11 migration. Đã xuất schema public dạng declarative, tạm đóng signup qua Auth và áp dụng đủ 11 migration. `db dump` cần Docker nên không hoàn tất. Bản xuất schema là mốc trước migration, chưa thử restore.
- **PASS · Smoke chỉ đọc.** PostgreSQL ghi 11 migration và 13 bảng public bật RLS. API anonymous của catalog trả HTTP 200 và dữ liệu rỗng. Kiểm tra quyền cho thấy anonymous không đọc được quiz keys và client authenticated không gọi được RPC đổi role cũ. **BLOCKED · Phát hành đầy đủ.** Chờ bootstrap Admin, xác minh SMTP/callback trên domain đích và thêm nội dung đã publish. Chưa tạo deployment Vercel. [Báo cáo V2](UPGRADE_V2_TEST_REPORT.md#triển-khai-schema-supabase-hosted)

## 2026-12-04 · Audit sau U09

- **FAIL trước sửa, PASS sau sửa.** HTTP smoke trên Docker tái hiện `/assets` không trả 404. Nginx trả 404 cho prefix tĩnh trần, cả dạng có slash cuối, sau bản sửa. SPA, header Auth, log và danh sách precache vẫn đạt.
- **PASS · Audit tài liệu.** Cập nhật runbook để dùng Mailpit cách ly cho dữ liệu tổng hợp và ghi rõ khi nào có thể mở cờ Instructor để thử staging. **BLOCKED.** Chờ restore bản sao DB/Storage, xác minh Auth hosted và duyệt phát hành. [Báo cáo audit](UPGRADE_V2_TEST_REPORT.md#audit-sau-u09)
- **FAIL trước sửa, PASS sau sửa · Hồi quy.** Hai lượt đầu Vitest đạt 143/144. Đồng bộ bước tải route trong test alias `/register` và test Instructor mở editor. Sau sửa, 20/20 ca tập trung và 144/144 ca toàn suite đạt. Lint, format, typecheck và build thoát 0. Chrome E2E ba vai trò đạt, course editor vừa ở 320/375/768/1440 px. [Kết quả thực tế](UPGRADE_V2_TEST_REPORT.md#audit-sau-u09)

## 2026-12-04 · U09 release handoff

- **PASS · Chuẩn bị bàn giao.** Cập nhật README, hướng dẫn contributor, kế hoạch, quyết định, runbook, demo, Auth, email, quyền và traceability. Docker nhận thêm tùy chọn giao diện Gmail công khai để khớp Vite. Prompt V2 tham chiếu cấu hình riêng `ADMIN_EMAIL` để giữ địa chỉ thật ngoài tài liệu bàn giao. [Runbook](DEPLOYMENT.md) · [Báo cáo và lệnh kiểm tra](UPGRADE_V2_TEST_REPORT.md#u09--sẵn-sàng-phát-hành)
- **PASS · Diễn tập local.** Ba vai trò và dữ liệu học V1 được giữ sau ba migration V2 trong stack cách ly. Chrome chạy luồng Instructor tạo/gửi duyệt, Admin duyệt, Student ghi danh, lưu tiến độ và nhận kết quả quiz trên stack đã nâng cấp. Archive đọc được. Docker smoke và kiểm tra tĩnh Vercel/CI đạt. **NOT RUN.** Restore thử từ bản sao được phê duyệt, smoke hosted và workflow GitHub Actions của U09.
- **PASS (0) · Quality gates.** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd run build` và `npm.cmd test -- --maxWorkers=1 --reporter=dot` đều thoát 0. Vitest đạt 144/144 ca trong 19 file. Cảnh báo chunk lớn của Vite còn xuất hiện.
- **BLOCKED · Phát hành hosted.** Chờ owner duyệt môi trường và đối chiếu ledger DB, backup/restore và Storage, callback/SMTP thật, provision Admin theo đúng UUID, MFA nếu dùng và acceptance staging. [Checklist owner](DEPLOYMENT.md#checklist-owner-trước-phát-hành)

## 2026-12-04 · U08 audit

Fixed stale confirmation feedback when navigating to a new callback on the same pathname. Each router history entry validates and scrubs its parameters independently. The skip link moves focus without restarting the attempt. Chrome and Mailpit verified the fix, F5, Admin access denial and responsive behavior. Clean-database authorization, production PWA and the secret scan passed. Lint, formatting, typecheck, build and all 143 tests passed. Rechecked the four saved Lighthouse reports and widths of all 29 U08 screenshots. Hosted SMTP remains blocked. [Audit evidence](UPGRADE_V2_TEST_REPORT.md#audit-sau-u08) · [Traceability](REQUIREMENTS_TRACEABILITY.md#v2-u08)

The callback follow-up passed both targeted cases, including a delayed successful response from the previous entry arriving while the new invalid callback's error is visible. Lint, formatting, typecheck, build and all 144 tests passed. [Follow-up evidence](UPGRADE_V2_TEST_REPORT.md#audit-sau-u08)

## 2026-12-04 · U08 QA and performance

Hardened PKCE callback parsing and added two Vitest regressions. The project checks and all 142 tests passed. Chrome and isolated Supabase verified both signup roles, confirmation replay rejection, responsive layouts, the three-role workflow, authorization and production PWA cache behavior. Saved 29 screenshots and traced the applicable Fe_skill rules to the new evidence. Lighthouse reported 1.66 s median Home LCP in mobile lab. Staging SMTP remains blocked and field INP remains unmeasured. [U08 test evidence](UPGRADE_V2_TEST_REPORT.md#u08--qa-giao-diện-bảo-mật-và-hiệu-năng) · [Fe_skill comparison](FE_SKILL_AUDIT.md#đối-chiếu-u08)

## 2026-12-04 · U07 audit

Fixed lost keyboard focus after confirming an account block or unblock. The invoking row action remains focusable and rejects activation while the request is pending. Chrome verified the delayed RPC, responsive layouts and the three-role end-to-end workflow. Reapplied migrations on an isolated clean database and reran account authority tests. Lint, formatting, typecheck, build and 140/140 Vitest tests passed. Hosted verification remains blocked. [Audit evidence](UPGRADE_V2_TEST_REPORT.md#audit-sau-u07) · [Traceability](REQUIREMENTS_TRACEABILITY.md#v2-u07)

The follow-up passed five focused Admin runs of 9/9 tests and a full run of 140/140 tests. Both account actions now have delayed-response coverage for focus and repeated activation, and the Admin route tests share the same mount synchronization. [Follow-up results](UPGRADE_V2_TEST_REPORT.md#audit-sau-u07)

## 2026-12-03 · U07 portal workflows

Integrated account status into the Admin and Instructor-filtered user lists. Admin blocks or unblocks non-Admin accounts through the audited RPC. The U07 migration revokes client execution of the V1 role-change RPC. The Instructor course list sorts server-side before pagination and keeps the selected workspace when clearing filters. Chrome and isolated Supabase verified the workflow from authoring to moderation, catalog, enrollment, completion, graded quiz and Instructor reports. Clean local migration and API checks passed, along with lint, formatting, typecheck, build and 140 Vitest tests. Hosted verification remains pending. [Evidence](UPGRADE_V2_TEST_REPORT.md#u07--ba-portal-và-dữ-liệu) · [Traceability](REQUIREMENTS_TRACEABILITY.md#v2-u07)

## 2026-12-03 · U06 audit

Cleared account-private cache on a persisted browser history restore and kept the portal behind the authorization screen until a fresh profile response arrived. Chrome with isolated Supabase verified the simulated restore after a server block, all three portals, tab logout and viewport widths from 375 to 1440 CSS px. Lint, formatting, typecheck, build and all 138 Vitest tests passed. Hosted Vercel smoke remains blocked. [Audit evidence](UPGRADE_V2_TEST_REPORT.md#audit-sau-u06) · [Traceability](REQUIREMENTS_TRACEABILITY.md#v2-u06)

## 2026-12-03 · U06 authentication and session isolation

Separated session initialization, profile verification, blocked, unverified and expired states. Added account-scoped authorization refresh, stale request fences and logout isolation. Existing URLs now select the portal only after the role guard. Verified role transitions and independent tabs with Chrome on the isolated Supabase stack. All 138 Vitest tests passed. [Auth contract](AUTH_V2.md#u06--phiên-đăng-nhập-và-quyền) · [Test evidence](UPGRADE_V2_TEST_REPORT.md#u06--phiên-và-điều-hướng-theo-quyền)

## 2026-12-03 · U05 audit

Hardened the PKCE callback against mixed credential inputs and moved keyboard focus to its result. Guarded repeated password-reset submissions and tested retrying global sign-out without writing the password twice. Chrome and Mailpit verified the email flow and responsive states. Nginx verified callback cache and referrer headers, including trailing-slash routes. All 125 Vitest tests passed. [Audit evidence](UPGRADE_V2_TEST_REPORT.md#audit-sau-u05)

## 2026-12-03 · U05 email verification and recovery

Added Vietnamese confirmation and recovery templates, a masked check-email route with resend cooldown, and a PKCE callback that scrubs sensitive URL parameters. Chrome and Mailpit verified signup resend, callback replay rejection, password recovery and login with the new password. Local SDK tests verified Instructor mail, missing verifier and expiration. Hosted SMTP, live origin and Gmail delivery still need an authorized environment. [Evidence](UPGRADE_V2_TEST_REPORT.md#u05--xác-nhận-email-và-khôi-phục) · [Setup](EMAIL_SETUP.md)

## 2026-12-03 · U04 audit

Moved keyboard focus to the check-email message when it replaces the registration form. Added a regression test for the transition and an SDK test for an unexpected signup session. Reviewed the signup allowlist, duplicate response, tab-scoped session persistence and private-cache rules. [Audit evidence](UPGRADE_V2_TEST_REPORT.md#audit-sau-u04)

## 2026-12-03 · U04 registration

Implemented separate Student and Instructor signup routes, shared validation and check-email UX, public login with legacy email support, and tab-scoped Supabase Auth storage. The U04 Gmail migration and both Auth signup intents passed with Mailpit. Chrome verified all three forms and the Instructor PKCE callback, including a same-tab reload. Hosted configuration and Gmail SMTP delivery remain pending. [Test evidence](UPGRADE_V2_TEST_REPORT.md#u04--đăng-ký-và-đăng-nhập)

## 2026-12-03 · U03 audit

Hardened the role helpers and Admin guard for Auth soft deletion. The local authority suite passed on a new isolated stack, including the retained-token check. Chrome verified public login and Student-signup reflow at five widths, input labels and keyboard skip-link focus. Synchronized the shell regression test with the page title effect after lazy auth content resolves. [Audit evidence](UPGRADE_V2_TEST_REPORT.md#audit-sau-u03)

## 2026-12-03 · U03 account authority

Added a forward migration for the protected profile role and account status, verified identity checks, one-time signup intent, and trusted Admin provisioning. The isolated upgrade preserved seeded V1 profiles, course and enrollment. The preflight stopped on a separate fixture with multiple Admins. The local authority suite passed Auth, RLS, quiz grading and Storage checks. Frontend checks passed with 106/106 tests. Deployment, real Admin provisioning and live RLS remain pending. [Test evidence](UPGRADE_V2_TEST_REPORT.md#u03--nguồn-quyền-và-đăng-ký) · [Setup and rollback](AUTH_V2.md)

## 2026-12-03 · U02 audit

Reproduced a keyboard focus loss when crossing Public and Auth layouts. Moved pathname-driven main landmark focus into the router and kept query-only filter and tab changes outside that behavior. Chrome verified cross-layout focus, five-width reflow, drawer keyboard behavior and reduced motion. Vitest passed 106/106 after synchronizing the Admin guard test. Lint, format, typecheck, build, local API/RLS and the three-role Chrome workflow passed. [Audit evidence](UPGRADE_V2_TEST_REPORT.md#audit-sau-u02)

## 2026-12-03 · U02 design and portals

Added separate Public/Auth/Student/Instructor/Admin presentation using shared navigation, form and feedback primitives. Role layouts use the verified profile. Instructor task links reuse owned course and quiz routes. Chrome verified responsive layouts, drawer keyboard focus, reduced motion and local role flows. Vitest passed 105/105 after restoring the Student profile CTA. Instructor registration and blocked-account previews have no backend access. [Verification](UPGRADE_V2_TEST_REPORT.md#u02--design-system-và-ba-portal) · [Screenshots](ui-v2/README.md)

## 2026-12-03 · Local Gmail SMTP audit

The user confirmed receipt of the test message in Gmail. The running Auth container retained mandatory email confirmation. Local API/RLS and browser E2E passed, along with Login and Register reflow at 375/768/1440 CSS px. Vitest passed all 103 tests after synchronizing the Admin regression test. Browser PKCE traversal of a Gmail link remains untested. [Audit evidence](UPGRADE_V2_TEST_REPORT.md#audit-kích-hoạt-gmail-smtp-local)

## 2026-12-03 · Local Gmail SMTP activation

Normalized the 16-character app password in the ignored local environment, enabled Gmail SMTP and restarted Supabase without a database reset. The Auth container used `smtp.gmail.com:587`, health returned HTTP 200, and a new signup for an alias of the configured sender returned confirmation pending with no session. The user verified receipt during the subsequent audit. The local UI shortcut now targets Gmail. [Email setup](EMAIL_SETUP.md)

## 2026-12-03 · U01 verification fixes

Stabilized route test setup by preloading the real lazy screens and synchronizing affected renders with React `act`. The full Vitest suite passed 103/103. Lint, repository Prettier, typecheck and build passed. Gmail SMTP sender format passed, but the local app password was one character short. [Evidence](UPGRADE_V2_TEST_REPORT.md#sửa-lỗi-sau-audit)

## 2026-12-03 · Audit after V2 U01

Verified the documentation-only diff and Fe_skill evidence. Clarified the current V1 signup contract and required server authorization checks during rollback. Lint, typecheck, build, local DB/RLS and Chrome passed. The editor reflow check covered 320/375/768/1440 CSS px. Vitest passed 87/103, and repository format check still flags the supplied V2 brief. Gmail delivery remains blocked. [Audit evidence](UPGRADE_V2_TEST_REPORT.md#audit-sau-u01)

## 2026-12-03 · V2 U01 baseline

Follow-up confirmed the Fe_skill clone and added an explicit UI traceability matrix. Baseline rerun passed lint, typecheck and build. Vitest reported 93 passed and 10 failed. Repository formatting still flags the supplied V2 brief. [Rerun evidence](UPGRADE_V2_TEST_REPORT.md#phạm-vi-lần-đối-chiếu-u01)

Audited the current V1 working tree and pinned Fe_skill to commit `3540e15924d7c653101ae8d4e47df546a7615491`. Completed source evidence, route and screen inventory, auth/authorization and email design, migration and rollback plan. Runtime files were preserved. [Roadmap](UPGRADE_V2_PLAN.md) · [Design audit](FE_SKILL_AUDIT.md)

Baseline lint, typecheck and build passed. Formatting flagged the existing V2 brief. Vitest reported 98 passed and 5 failed. Local V1 database lint, RLS/API and three-role Chrome E2E passed. Real Gmail delivery remains blocked. [Evidence and exact commands](UPGRADE_V2_TEST_REPORT.md)

## 2026-12-03 · Signup confirmation recipient

The signup service passes the submitted address to Supabase Auth. The confirmation screen now shows that same address. The configured SMTP account determines the sender. Live Gmail delivery remains **BLOCKED** because the local SMTP values still fail the format check.

Lint, format check, typecheck, build and the focused recipient test passed. `npm.cmd test -- --maxWorkers=2 --testTimeout=15000` finished with 100 passed and three failed route and session assertions.

## 2026-12-02 · Gmail confirmation setup

**PASS · Gmail shortcut.** The focused login regression checks the Gmail link when an unconfirmed account signs in and the Gmail shortcut is enabled. Login and registration share the same inbox component.

**Checks.** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck` and `npm.cmd run build` passed. The production build reported a chunk size warning. `npm.cmd test -- --maxWorkers=1 --testTimeout=15000` exited 1 with 93 passed and 10 failed in the account and admin suites. The focused Gmail regression passed separately.

**BLOCKED · Live Gmail delivery.** The local Gmail SMTP template is ready. The supplied sender and app password did not pass the local format check, so activation and delivery verification are pending. The development default still uses Mailpit. [Gmail setup](../README.md#gửi-thư-xác-nhận-qua-gmail)

## 2026-12-02 · Local email-confirmation follow-up

**PASS · AUTH-01 signup confirmation.** Chrome created a synthetic Student through the local signup form. The attempted login before confirmation showed the confirmation message and the local Mailpit shortcut. Following the email link in the signup browser completed PKCE and opened the Student dashboard. The development app shows the shortcut when using local Supabase.

## 2026-12-01 · Phase 12 release audit and handoff

Audited the 11 Must stories, each declared route and role boundary, migrations and RPCs, private answer keys and media, logout cache, validation, API states, responsive layout, and keyboard evidence. The branch still has no tracked baseline. No critical product defect was reproduced in the verified scope. The phase changes documentation and browser evidence, with no application feature changes.

**P0 verification is 10/11 PASS, 0 FAIL, and 1 NOT RUN end to end in this phase.** AUTH-01 passed the login, role and logout/restore checks covered by local E2E or RTL. Fresh signup and confirmation through Mailpit were not rerun. Historical Phase 05 evidence remains available. See the [story and route audit](TEST_REPORT.md#phase-12--kiểm-chứng-bàn-giao).

**PASS · Supabase local.** `npx.cmd --offline --package=supabase supabase db lint --local --schema public,private --fail-on error`, `npm.cmd run test:backend:local` and `node supabase/scripts/local-browser-e2e.mjs` each exited 0. SQL lint reported warnings. The API suite checked RLS, ownership, role changes, quiz keys, grading/replay, signed media, expiry and archive. Chrome E2E with Vite dev verified authoring, approval, enrollment, progress at 50% after reload and a persisted quiz result.

**PASS · Production frontend smoke and evidence.** Chrome 158 checked a configured Vite artifact on loopback using synthetic public configuration. Public routes and 20 anonymous protected-route checks passed, including production exclusion of the dev UI kit. It checked 36 static cache entries, offline navigation, 320/375/768/1440 CSS px and keyboard focus. Three browser screenshots were checked visually. The Home screenshot intentionally shows the API failure state from the synthetic origin. [Production smoke and screenshots](TEST_REPORT.md#production-smoke-và-ảnh-chụp)

**PASS · Historical performance evidence.** Reopened six raw Lighthouse JSON files from the Phase 10 LCP follow-up and confirmed the recorded values, including 1,560 ms median LCP, zero lab CLS and 1,141 ms median TBT for the artifact measured there. Phase 12 did not collect new Lighthouse or field INP samples. [Performance report](PERFORMANCE_REPORT.md)

**PASS · Release quality gates.** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd run test -- --maxWorkers=1 --no-color` and `npm.cmd run build` each exited 0. The first format check flagged README and then passed after Prettier. The first Vitest run timed out on one dialog-focus test. A full rerun passed 101 tests in 18 files with no application or test changes. The existing Vite chunk warning remains. `git diff --check` exited 0 with no tracked baseline.

**Handoff.** Updated [README](../README.md), [user guide](USER_GUIDE.md), [seven-minute demo](DEMO_SCRIPT.md), [report outline with diagrams](FINAL_REPORT_OUTLINE.md), [test report](TEST_REPORT.md), [performance report](PERFORMANCE_REPORT.md), and [traceability](REQUIREMENTS_TRACEABILITY.md). Hosted CI/production and authenticated production smoke remain **NOT RUN**. Deployment and remote migrations remain **BLOCKED** pending approval and an environment. No commit, push, deployment or remote migration.

## 2026-12-01 · Phase 11 audit

Reviewed the MASTER PROMPT, PROMPT 11, the delivery configuration, worker lifecycle, query mutation defaults, route guards and account scoped cache. `git diff --stat`, `git diff --cached --stat` and `git ls-files` returned no entries on the unborn branch. A `git diff --no-index` comparison with the extracted worker from the archived Phase 11 build isolated the cache-read changes.

| Check | Status | Audit evidence |
| --- | --- | --- |
| Cache Storage read failure | FAIL → PASS | `npm.cmd run test -- src/test/service-worker.test.ts --maxWorkers=1 --no-color` reproduced two rejected responses. The [fix](../build/service-worker.js) uses the network for an allowlisted asset when the cache cannot be read and returns a public 503 message when both navigation and the cache fail. The worker and query-provider suites passed all 7 tests after the fix. |
| Installability, private cache boundary and update | PASS | Chrome 158 reported zero installability errors and 36 public entries. Synthetic quiz and signed-media calls went to the network. The protected quiz API request failed when the origin was disconnected and a navigation to `/student/results` displayed the public offline page. A second configured build waited for the old tab, then replaced only the LearnHub cache. |
| Existing route guard, responsive and accessibility | PASS | An anonymous direct navigation to `/profile` under worker control reached Login. Login fit at 375/768/1440 CSS px. The offline document fit at 320/375/768/1440 CSS px and exposed a Vietnamese document language, main heading, 44 px retry link and visible Tab focus. |
| CI and Vercel config | PASS | Node assertions checked push/PR triggers, read-only repository access, lockfile-based npm cache, all five quality commands, static-file precedence, SPA deep links and reserved-path 404 rules. Hosted behavior remains **NOT RUN**. |
| npm quality gates | PASS | `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd run test -- --maxWorkers=1 --no-color` and `npm.cmd run build` exited 0. Vitest passed 101 tests in 18 files. Vite reported the existing 550.46 kB entry chunk warning. |
| Docker rebuild/runtime and authenticated Supabase/E2E | NOT RUN | Execution approval was declined for the Docker image rebuild and for the backend/Chrome E2E commands. Supabase local started successfully. The original Docker smoke remains recorded below. The audit did not rerun live signup, ownership/RLS, grading, or Cache Storage inspection after account switching. |
| Installed standalone launch, screen reader and hosted smoke | NOT RUN | Chrome covered installability and keyboard focus. There was no native installed-app launch, screen-reader run, GitHub Actions run or hosted Vercel verification in this audit. |

The local Supabase startup diagnostic displayed some local-only Auth and Storage configuration in the command output. Those values are omitted here. No commit, push, deployment, remote migration or phase transition occurred. Deployment continues to require explicit approval and a target environment.

## 2026-12-01 · Phase 11 PWA and delivery

Implemented the web app manifest and original PNG icons, a Vite-generated Service Worker, a public offline shell, unprivileged Nginx Docker delivery, GitHub Actions validation and Vercel static-first routing. The worker versions an explicit public cache and leaves API traffic on the network. TanStack Query no longer defers writes until reconnect. See [D19](DECISIONS.md#d19-build-time-service-worker-and-delivery--adopted-in-phase-11) and the [deployment runbook](DEPLOYMENT.md).

| Check | Status | Local evidence |
| --- | --- | --- |
| Manifest and PWA eligibility | PASS | Chrome 158 reported zero installability errors and decoded the manifest. The PNGs decoded at 192×192, 512×512 and 512×512. |
| Offline shell and private cache boundary | PASS | Chrome saw 36 public entries in Cache Storage. A synthetic quiz request and a signed-media URL went to the local HTTP server and stayed out of Cache Storage. Disconnecting that origin made the protected request fail and displayed the offline shell at `/student/results`. The test used a synthetic public build configuration and did not sign in to Supabase. |
| Worker update | PASS | With two Vite builds on the same origin, the second worker reached waiting while the browser tab remained open. After closing the tab and waiting for activation, the new cache remained, the old LearnHub cache was removed and an unrelated cache was preserved. |
| Container | PASS | `docker build … -t learnhub:phase11-local .` and `docker run --rm … learnhub:phase11-local` succeeded with synthetic public arguments. Nginx ran as UID 101. It returned 200 for the course, result and Auth callback deep links, 404 for missing JS/icon and an API path, and the expected PWA MIME/cache headers. The callback query probe was absent from the access log. |
| GitHub Actions and Vercel configuration | PASS | Local `rhysd/actionlint` validated [ci.yml](../.github/workflows/ci.yml). Local assertions over [vercel.json](../vercel.json) confirmed static-file precedence, SPA fallback, and reserved-path 404 behavior. |
| npm quality gates | PASS | `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd run test -- --maxWorkers=1 --no-color` and `npm.cmd run build` exited 0 on Node 24.18.0. Vitest passed 99 tests in 18 files. |
| Installed app launch, hosted CI, and Vercel smoke | NOT RUN | Chrome checked eligibility through DevTools. Hosted Actions, native installed-app launch, and production Auth/RLS checks need their respective environments. |
| Deployment and remote migrations | BLOCKED | Awaiting explicit approval and the target environment. |

The initial browser probe applied offline emulation to a Chrome page target. The successful check disconnected the origin for both the page and the worker. For the update check, opening a new tab immediately delayed activation, so the final run observed the browser lifecycle after closing the original tab.

An initial concurrent Vitest run timed out waiting for the existing catalog enrollment button. The full rerun passed without a catalog change. Vite still reports an entry chunk larger than 500 kB. Docker's build linter flagged public keys and the recovery flag based on their argument names. The build accepts a publishable key, and the final stage receives only `dist`. The Phase 10 RLS and grading checks were not repeated in Phase 11. The branch has no tracked baseline, so `git diff --check` exited 0 without comparing the untracked files.

## 2026-12-01 · Audit of the Phase 10 LCP follow-up

Reviewed the MASTER PROMPT and PROMPT 10, the production HTML hook, browser startup, focus handoff, public route layout, guards and account cache. `git diff --`, `git diff --cached --stat` and `git ls-files` produced no entries because the branch has no tracked files. The audit inspected the working tree directly.

**FAIL → PASS · Build regression.** `npm.cmd run test -- src/test/home-first-paint.test.ts --no-color` initially exited 1 with two failing cases. Removing either insertion marker was accepted and removing the startup marker left no app launcher. The [HTML hook](../build/home-first-paint.ts) now requires exactly one occurrence of each marker before replacing the module entry. The [targeted suite](../src/test/home-first-paint.test.ts) then passed both cases.

**PASS · Archived Lighthouse evidence.** Reopened six raw runs from the LCP follow-up. The final build reported LCP 1,560 ms in all three runs, median CLS 0 and median TBT 1,141 ms. The paired comparison reported 3,313 ms, 0 and 793 ms respectively. Each home run requested one WebP and returned 200 from both catalog RPCs. No new Lighthouse sample was collected. [Performance report](PERFORMANCE_REPORT.md)

**PASS · Configured production artifact.** The new `vite build --outDir` output matched the measured HTML hash and referenced the same hashed JavaScript and CSS. An intermediate build exposed an unused CSS utility because Tailwind scanned a test identifier. Renaming the identifier and wording restored the measured output. The built JavaScript and HTML had no match for the scanned privileged-key, JWT or dev UI-kit patterns.

**PASS · Chrome production.** With the entry request held, the 375 CSS px home view painted the hero and preserved its bounds, source and CTA focus across startup. The CTA opened the catalog. A fresh anonymous `/profile` navigation reached Login without requesting the hero and Cache Storage was empty. With the WebP request held, the Home app still mounted. The extended smoke was rerun after correcting how its CDP check serialized a DOM element.

**PASS · Quality gates.** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd run test -- --maxWorkers=1`, `npm.cmd run build` and `git diff --check` exited 0. Vitest passed 94 tests in 16 files. Vite still warns about the 550.40 kB entry chunk in the default build.

**NOT RUN.** New Lighthouse samples, field LCP/INP, hosting and CSP enforcement, screen-reader testing, and the full backend RLS/grading suite. The browser rerun was scoped to the changed production startup. The earlier Phase 10 integration evidence remains linked below. No remote operations or phase transition.

## 2026-12-01 · Phase 10 LCP follow-up
## 2026-12-01 · Phase 10 LCP follow-up

- **PASS · LCP reference.** Repeated the mobile Lighthouse comparison against the saved Phase 10 production build on the same local environment. Median LCP was 3,313 → 1,560 ms, with all three follow-up samples at 1,560 ms. Median CLS stayed at 0 and TBT was 793 → 1,141 ms. The historical run in the previous Phase 10 entry remains part of the report. [Performance evidence](PERFORMANCE_REPORT.md#tối-ưu-tiếp-lcp-trang-chủ--2026-12-01)
- **Done.** The configured production build uses the shared public frame and hero for the first home paint. It prioritizes one responsive WebP and bounds the wait to launch the app. The Login deep link loaded its Auth chunk without fetching the hero. No deployment or phase transition.
- **PASS · Production handoff.** Chrome paused the entry bundle at 375 CSS px. The hero appeared before the bundle, the same image bounds and keyboard focus survived startup, and the CTA opened the catalog. Reserving the home scrollbar gutter removed the width change seen on the first smoke run.
- **PASS · Final checks.** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd run test -- --maxWorkers=1`, `npm.cmd run build` and `git diff --check` exited 0. Vitest reported 92 passed tests in 15 files on the isolated rerun after stopping the local benchmark services. Earlier runs hit RTL timeouts. The configured production HTML hash matched the measured build after the build-only plugin import was isolated. Vite still reports its chunk-size warning.

## 2026-12-01 · Phase 10 audit

Reviewed the MASTER PROMPT and PROMPT 10, lazy Auth routes and guards, public metadata, responsive hero, quiz state and submission, account-cache cleanup, and the Phase 10 test and performance evidence. `git diff --`, `git diff --cached --stat` and `git ls-files` produced no entries because the branch has no commits or tracked files. The audit inspected the working tree directly.

**FAIL → PASS · Quiz keyboard focus.** The targeted RTL command `npm.cmd run test -- src/features/lessons/learning-flow.test.tsx -t 'updated question heading' --no-color` exited 1 and captured `Câu 1/2` at the focus event after activating the next-question control. The [quiz page](../src/features/lessons/pages/quiz-page.tsx) now focuses the heading after its text is committed. The [regression test](../src/features/lessons/learning-flow.test.tsx) passed in the full suite.

**PASS · Supabase integration.** `npm.cmd run test:backend:local` exited 0. It verified public projection, Auth, RBAC and RLS, ownership, progress, signed Storage expiry and renewal, server grading and submission replay.

**PASS · Chrome E2E.** `node supabase/scripts/local-browser-e2e.mjs` exited 0. It rechecked Instructor authoring, Admin approval, Student enrollment, 50% progress after reload and a 100% quiz result after reload. Instructor editor reflow, keyboard skip link and all six selected axe rules on each of the lesson and quiz pages passed.

**PASS · Chrome public and Auth smoke.** Home, Login and Register fit 320/375/768/1440 CSS px. The hero selected the 480 px WebP at the first three widths and 768 px at 1440 CSS px with DPR 1. Auth route titles rendered, an anonymous profile deep link redirected to Login, and the isolated profile had no Cache Storage entries.

**PASS · Quality gates.** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd run test`, `npm.cmd run build` and `git diff --check` exited 0. Vitest passed 92 tests in 15 files. The default production build still warns about its 549.78 kB entry chunk.

**PASS · Phase 10 measurement evidence.** Reopened all six raw Lighthouse reports and checked the recorded LCP, CLS and TBT, the two successful public RPCs per navigation, and the 768 px WebP candidate in optimized runs. Median LCP 2,809 ms remains above the 2,500 ms reference. No new Lighthouse samples were collected during this audit. See [PERFORMANCE_REPORT.md](PERFORMANCE_REPORT.md).

**NOT RUN.** Field INP, React Profiler, hosted smoke, screen-reader testing and Service Worker. The local runs cannot provide those results.

## 2026-12-01 · Phase 10 Product verification and performance

- **Done.** Reviewed P0 scenarios T01–T11 against real flows and existing suites. Added quiz reducer, registration and recovery validation, catalog loading coverage and a reproducible Chrome E2E with optional axe checks. The local integration fixture now verifies 0% → 50% → 100% progress. See [TEST_REPORT.md](TEST_REPORT.md).
- **PASS · Chrome and Supabase local.** The browser verified Instructor authoring and submission, Admin approval, Student enrollment, progress saved across reload and a graded result saved across reload. Chrome tested editor reflow at 320/375/768/1440 CSS px and keyboard skip-link focus. The selected axe rules passed on lesson and quiz. Local integration passed for RLS, signed media expiry, grading and replay.
- **PASS · Quality gates.** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd run test` and `npm.cmd run build` exited 0. Vitest passed 91 tests in 15 files. `git diff --check` passed on the unchanged, untracked Git baseline.
- **Measured.** Three cold mobile Lighthouse runs per build gave median LCP 3,493 → 2,809 ms, CLS 0 → 0 and TBT 1,197.5 → 850.5 ms. The entry chunk remained above the Vite warning threshold even after splitting Auth forms. The mobile hero transferred 173,667 → 44,918 bytes. See [PERFORMANCE_REPORT.md](PERFORMANCE_REPORT.md).
- **NOT RUN.** Field INP p75, React Profiler, hosted smoke, screen reader, real video playback and Service Worker. No remote changes or deployment. Phase 11 requires an explicit request.

## 2026-12-01 · Phase 09 audit

Reviewed the MASTER PROMPT and PROMPT 09, the Admin routes, the Supabase service and RPC grants, account-scoped cache, category forms, review actions and media preview. `git diff --`, `git diff --cached --stat` and `git ls-files` returned no entries because the branch has no commits or tracked files. The audit inspected the working-tree files directly.

The first targeted Vitest run reproduced two defects. A collapsed lesson preview kept the video mounted. Starting a category edit left focus in the table. Closing the preview now detaches the player and its signed-media query observer. The category editor focuses the name field on open and restores focus to the edit button on cancel or save, with the heading as a fallback when the row has moved. The first isolated run also reached the default wait timeout on a cold lazy route. The Admin guard test now uses the same explicit wait as the other lazy Admin route tests.

**FAIL → PASS · Backend integration.** The new validation case initially failed because a reason with only tabs and line breaks was accepted by the review RPC. `npx.cmd --offline --package=supabase supabase migration up --local` applied [the fix](../supabase/migrations/20261201000100_trim_review_rejection_reason.sql) to the local database. `npm.cmd run test:backend:local` then exited 0. It verifies a blank reason returns `PT400`, a real reason is trimmed and saved, and the other role, RLS, publication, category, Storage, grading and archive checks still pass.

**PASS · SQL lint.** `npx.cmd --offline --package=supabase supabase db lint --local --schema public,private --fail-on error` exited 0. It reported existing warnings for role enum assignment, unused local variables and role-check helper volatility. The updated review RPC had no finding.

**PASS · Chrome local.** Checked approval and catalog visibility, rejection and reason history, Instructor grant/revoke, category CRUD, real dashboard totals and all five Admin views at 375, 768 and 1440 CSS px. Keyboard Enter opened category editing and moved focus to the name field. Cancel returned focus to the row. An Admin-to-Student sign-in switch left Cache Storage empty. Direct non-Admin URLs were denied, and the Student dashboard/results and Instructor dashboard/owned courses still opened.

**PASS · Quality gates.** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd run test`, `npm.cmd run build` and `git diff --check` exited 0. Vitest passed 86 tests in 13 files. Vite still warns about the 600.50 kB entry chunk (185.56 kB gzip). The production JavaScript scan found no dev UI-kit route or match for the scanned privileged-key and JWT patterns.

**NOT RUN.** Hosted smoke, screen-reader testing and Service Worker lifecycle. Hosted validation requires an authorized environment. The project has no Service Worker implementation in this phase.

Changed the [review preview](../src/features/admin/admin-review-page.tsx), [category editor](../src/features/admin/admin-lists.tsx), [Admin regressions](../src/features/admin/admin-flow.test.tsx) and [local backend suite](../supabase/scripts/local-demo.js). See the [requirement mappings](REQUIREMENTS_TRACEABILITY.md#phase-09-audit-evidence) and [decision log](DECISIONS.md#d17-admin-moderation-roles-and-aggregates--adopted-in-phase-09).

## 2026-12-01 · Phase 09 Admin portal

- **Done.** Added the Admin dashboard, user and role management, course moderation queue and preview, and category management. The [Admin routes](ROUTES.md#admin--dashboardlayout) use the existing role guard and Supabase RPCs. The dashboard reads five real totals and renders a lazy-loaded Recharts 3.11.3 chart. Category and moderation mutations invalidate the public catalog. See [D17](DECISIONS.md#d17-admin-moderation-roles-and-aggregates--adopted-in-phase-09).
- **PASS · Local backend.** `npm.cmd run test:backend:local` exited 0 on Docker/Supabase local. The [integration suite](../supabase/scripts/local-demo.js) exercised approval, rejection, stale rounds, catalog visibility, role grant/revoke and API denial, Admin account protection, case-insensitive duplicate categories, rename/delete, and rejection of referenced-category deletion.
- **PASS · Local browser.** Chrome headless exercised approval through the pending queue and verified public catalog visibility, rejection with a required reason, grant/revoke, category CRUD and duplicate feedback. All five dashboard totals matched the live local RPC and the chart rendered. Dashboard, users, courses, categories and review detail fit 375, 768 and 1440 CSS px, with wide tables scrolling within their own regions. Direct Student and Instructor URLs returned the 403 view.
- **PASS · Quality gates.** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd test` and `npm.cmd run build` exited 0. Vitest ran 84 tests in 13 files, including six new Admin cases. The first full test run timed out on the existing direct Admin route assertion. Loading the chart independently resolved it and Chrome reproduced the successful Admin workflow after the change.
- **Build observation.** Vite warned about the 600.50 kB entry chunk (185.56 kB gzip). The chart is a separate 411.14 kB lazy chunk (117.30 kB gzip).
- **NOT RUN · Hosted and assistive technology.** Verification used local Supabase and Chrome. Hosted workflows and screen-reader checks remain unverified.

## 2026-12-01 · Phase 08 audit

Reviewed the MASTER PROMPT and PROMPT 08, instructor routing and forms, owned RPCs, dashboard aggregation, quiz-key handling and cache behavior. `git diff --`, `git diff --cached --stat` and `git ls-files` were empty because the repository has no tracked files. The audit read the working-tree sources directly.

The initial targeted suite reproduced three failures. Two submissions during validation called draft creation twice, the editor lost a keyboard focus target on transition to pending review, and the editable-quiz read had no abort signal. The form now permits one save at a time and disables fields while saving. Successful submission focuses the live course status. The quiz query forwards cancellation to PostgREST when its tab is closed.

**FAIL → PASS · Targeted regressions.** `npm.cmd run test -- src/features/instructor/instructor-flow.test.tsx --no-color` passed all 5 cases after the fixes.

**PASS · Chrome and Supabase local.** Verified Instructor A’s draft validation, curriculum ordering, quiz edit and pending review transition with focus on the new status. Instructor B was denied on direct editor and learner URLs and in update and answer-key RPCs. The local owner dashboard count, learner grades and filtered list worked, and the editor fit at 375, 768 and 1440 CSS px. Rechecked profile, logout, Student dashboard, catalog and the dev UI kit. The isolated Chrome profile had no application Cache Storage entries after switching accounts.

**PASS · Backend integration.** `npm.cmd run test:backend:local` exited 0. It independently verified ownership, RLS, grading, archive, role changes and published projections.

**PASS · Quality checks.** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd run test`, `npm.cmd run build`, and `git diff --check` all exited 0. The first lint run flagged how the form registered its ref-based handler. Registration was moved into the submit event. Vitest passed 78 tests in 12 files. Vite warned about the 597.59 kB minified main chunk (184.78 kB gzip). The built JavaScript had no development UI-kit route or match for the scanned privileged-key and JWT patterns.

**NOT RUN.** Hosted smoke, screen-reader testing and Service Worker behavior. Hosted validation requires an authorized environment. Chrome layout, focus and cache findings are scoped to the local smoke.

Changed the [course form](../src/features/instructor/course-form.tsx), [editor](../src/features/instructor/course-editor-page.tsx), [authoring queries](../src/features/instructor/authoring-queries.ts), [authoring service](../src/features/courses/services/authoring-service.ts), and [Instructor tests](../src/features/instructor/instructor-flow.test.tsx). Updated [traceability](REQUIREMENTS_TRACEABILITY.md#phase-08-audit-evidence) and [D16](DECISIONS.md#d16-instructor-editor-and-ownership--adopted-in-phase-08). No Git history or remote environment was changed.

## 2026-12-01 · Phase 08 Instructor portal

**Implemented.** The guarded Instructor routes provide a dashboard, searchable and paginated owned courses, draft creation, the General/Curriculum/Quiz editor and per-course learner and result lists. React Hook Form and Zod validate course and lesson forms. The editor confirms draft deletion and review submission. It accepts public HTTPS thumbnail URLs and private course-scoped video and caption paths. Archive remains an Admin operation under BR-02.

**PASS · Migration and SQL lint.** `supabase migration up --local` applied `20261130000700_instructor_enrollment_count.sql` to the local database. `supabase db lint --local --schema public,private --fail-on error` exited 0 and reported nonblocking SQL warnings, including the existing role-check volatility warning on the dashboard function. The new enrollment total is scoped by course ownership. Hosted verification is **NOT RUN**.

**PASS · Chrome and Supabase local.** Instructor A signed in from the create deep link, saw the required-title and invalid-video-path errors, saved a draft and added two lessons. Reordering persisted. The quiz rejected a missing correct choice and saved the selected answer. Submitting changed the course to read-only pending review and anonymous detail stayed unavailable. Instructor B was denied in the editor, learner page and direct update and answer-key calls. A separately authenticated local Admin approved the fixture so a Student enrollment and scored attempt could be checked in A’s reports. Dashboard counts were 1 for A and 0 for B. The editor passed reflow checks at 375, 768 and 1440 CSS px.

**PASS · Backend integration.** `npm.cmd run test:backend:local` exited 0. Independent RPC/RLS checks covered owned totals and reports, draft deletion and foreign-owner denial, Admin-only archive, review transitions and the existing learning and grading regressions.

**PASS · Quality checks.** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd run test`, `npm.cmd run build` and `git diff --check` exited 0. Vitest passed 77 tests in 12 files. Earlier runs timed out. The affected draft test now fills the field in one event and allows ten seconds for the two lazy routes. Vite split the Instructor views into lazy chunks and warned about the 597.59 kB minified entry (184.78 kB gzip).

## 2026-12-01 · Phase 07 audit

Reviewed the MASTER PROMPT, PROMPT 07, learning routes and private queries, quiz replay behavior, and the SQL authorization boundary. `git diff --`, `git diff --cached --stat` and `git ls-files` were empty because the repository has no tracked files. The audit read the working-tree sources directly.

**Fixes.** Student deep links with a trailing slash now survive login. Renewing media now restarts the player even when Storage returns the same signed URL, and restores playback position where the player supports it. Completing a lesson moves focus to a persistent status region. Unobserved quiz mutations use zero cache retention while the mounted form keeps its retry snapshot.

**PASS · Local Supabase.** `npm.cmd run test:backend:local` exited 0. Independent checks covered the Student and anonymous permission boundaries, completion replay, quiz grading and replay, and public catalog access. A three-second signed WebVTT link worked initially, was denied after expiration, and a renewed link worked. The probes bypassed HTTP caches.

**PASS · Chrome and regression.** Student A completed the enrollment-to-result flow. The lesson loaded signed video and captions, renewed the player, and retained 50% progress after refresh. Completion left focus in the status region. The mobile curriculum navigated to the next lesson, and the Student screens passed the 375/768/1440 CSS px reflow smoke. Student B could not read A’s attempt or the unenrolled course’s lesson and quiz. Anonymous routes required login. The trailing-slash lesson restored after login, and profile, logout, catalog and the development UI kit still opened. Application Cache Storage had zero entries after account change.

**PASS · Quality checks.** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd run test`, `npm.cmd run build`, and `git diff --check` exited 0. Vitest passed 73 tests in 11 files. The initial audit tests exposed the deep-link and same-source renewal defects, and an early typecheck identified the wrong expiry type in the new test fixture. The final suite passed after correcting them. Vite still warned about the 584.35 kB minified main chunk (181.34 kB gzip). The build scan found no development UI-kit route or match for the checked privileged-key and JWT patterns.

**NOT RUN.** Hosted playback and auth, a screen reader, the full 120-second browser playback expiry scenario, and Service Worker behavior. The dedicated short-TTL backend check passed.

**Files.** Changed `learning-paths.ts`, `lesson-video.tsx`, the lesson and quiz pages, `learning-flow.test.tsx` and the [local integration runner](../supabase/scripts/local-demo.js). Updated [traceability](REQUIREMENTS_TRACEABILITY.md#phase-07-audit-evidence) and [D15](DECISIONS.md#d15-student-media-and-quiz-submission--adopted-in-phase-07).

## 2026-12-01 · Phase 07 Student learning

**Delivered.** The Student dashboard, enrolled library, lesson player, quiz and results use account-scoped Supabase RPCs. Public course detail now resumes the lesson chosen by the server. Enrollment and completion use the existing unique records and refresh related reads after persistence. Lesson routes are Student-only and check enrollment at the server. Text stays plain and the mobile curriculum uses a dialogue drawer.

**Quiz.** The form requires one selection per question and explicit confirmation. The first confirmation locks both the submission ID and answer list. The same payload is used for a retry. The server grades and saves the attempt, then the UI opens the selected result inside the Student’s history. See [D15](DECISIONS.md#d15-student-media-and-quiz-submission--adopted-in-phase-07).

**PASS · Local backend.** `npm.cmd run test:backend:local` exited 0. It checked anonymous lesson denial, cross-account learning and result denials, course-scoped storage signing, idempotent completion/enrollment, invalid quiz answers, transactional grading, and replays. Hosted verification is **NOT RUN**.

**PASS · Chrome with Supabase local.** Student A signed in from a course, enrolled, used a real signed WebM and WebVTT fixture, refreshed the media source and navigated the mobile drawer and previous-lesson link. Playing video left progress at 0%. Explicit completion changed progress to 50% and survived reload. Dashboard and the enrolled library showed the same learning state. The lesson fit at 375, 768 and 1440 CSS px. The quiz appeared in result history with the server grade after refresh. Student B could not open A’s lesson, quiz or attempt, and an anonymous lesson visit went to login. Playback after waiting out the full signed-URL TTL is **NOT RUN**.

**PASS · Quality checks.** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd run test`, `npm.cmd run build`, and `git diff --check` exited 0. Vitest passed 70 tests in 11 files. A first full run exposed the missing profile shortcut on the new dashboard. The shortcut was restored and the existing keyboard test passed. Vite emitted separate lazy chunks for the Student pages, lesson and quiz and warned about the 584.33 kB minified main chunk.

## 2026-12-01 · Phase 06 audit

Reviewed the MASTER PROMPT, PROMPT 06, catalog routes and query keys, the Auth handoff, and the published and enrollment RPCs. `git diff --`, `git diff --cached --stat` and `git ls-files` were empty because the repository has no tracked files. The audit read the working-tree sources directly.

- **FAIL → PASS · URL normalization, retry focus, and publication race.** Three regression cases failed before the fixes. Search now strips NUL and counts Unicode code points before constructing the RPC input. Retrying the catalog keeps keyboard focus on the results heading. A not-found enrollment response now invalidates public catalog reads, allowing an archived course to disappear from the detail and listing.
- **PASS · Chrome with Supabase local.** Rechecked home, catalog and detail at 375/768/1440 CSS px, including a long category label and failed thumbnail. Verified keyboard pagination, two server pages, filtered empty state, draft 404, direct detail refresh, course-specific Open Graph, public curriculum, login return and durable enrollment. Reproduced archive between detail load and enrollment and verified updated detail and catalog results. Rechecked the profile guard, logout, wrong-role 403, recovery page and dev UI kit.
- **PASS · Server permissions.** `npm.cmd run test:backend:local` exited 0. The focused assertions checked anonymous lookup/write denial, Instructor and Admin enrollment denial, Student A enrollment replay and lookup, and Student B isolation. Published-only projection and private lesson access checks still pass.
- **PASS · Static checks and tests.** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck` and `npm.cmd run test` exited 0. Vitest passed 64 tests in 10 files, including the old-account enrollment read cancellation and late-response checks.
- **PASS · Build and artifact inspection.** `npm.cmd run build` and `git diff --check` exited 0. The Vite warning remains for the 579.08 kB minified entry chunk (179.53 kB gzip). The built JavaScript had no development UI-kit route or match for the scanned privileged-key and JWT patterns.
- **NOT RUN · Hosted rewrite and social crawlers, screen reader, and Service Worker.** Local Vite served direct detail URLs. The [Vercel rewrite](../vercel.json) is prepared and still needs an authorized hosted smoke check. The responsive/keyboard smoke did not exercise a screen reader. Service Worker remains in Phase 11.

The audit changed the catalog filter hook, enrollment hook, catalog query keys, catalog and detail pages, Auth/catalog regression tests in `catalog-flow.test.tsx`, and the local integration runner. Updated [traceability](REQUIREMENTS_TRACEABILITY.md#phase-06-audit-evidence) and [D14](DECISIONS.md#d14-public-catalog-state-and-metadata--adopted-in-phase-06). No commit, push, remote migration, deployment or phase transition was performed.

## 2026-12-01 · Phase 06 public catalog

**Delivered.** The home page reads published categories and three latest courses. The catalog sends keyword, category, level, sort and page to the existing Supabase projection. Filters and page are shareable in the URL. Detail shows public course metadata and curriculum, and its enrollment action uses the existing Student RPC. Login preserves the detail destination. Enrolled Students can return to the curriculum from the detail page while the lesson player is pending in Phase 07.

**PASS · Chrome and local Supabase.** Verified home, catalog and detail at 375/768/1440 CSS px, cover fallback, filters, sorted server pagination (12 results then 1), keyboard focus after paging, empty results, draft 404 and direct published detail refresh. Verified course-specific Open Graph and curriculum without private lesson text. A local Student signed in from the detail CTA, returned to it, enrolled and still saw “Tiếp tục học” after refresh.

**PASS · Backend.** `npm.cmd run test:backend:local` verified case-insensitive search, level/category filtering, deterministic pagination with duplicate titles, an empty out-of-range page, draft 404, published lesson projection and the existing RLS suite.

**PASS · Frontend tests and static checks.** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck` and `npm.cmd run test` exited 0. Vitest passed 61 tests in 10 files, including eight catalog cases. Earlier full runs showed timeouts across old and new jsdom suites. Limiting Vitest to two concurrent workers preserved isolation and let the full suite pass.

**PASS · Build.** `npm.cmd run build` and `git diff --check` exited 0. Vite warned about the 578.81 kB main chunk (179.43 kB gzip). The generated hero is 173.51 kB as a separate JPEG asset.

**Hosting.** The [Vercel SPA rewrite](../vercel.json) is present. Direct refresh was verified with Vite. Deployed behavior is **NOT RUN**. Initial HTML serves base metadata and React updates the course-specific metadata after load. See the [SEO comparison](../README.md#url-trực-tiếp-và-seo).

## 2026-12-01 · Phase 05 audit

Reviewed the MASTER PROMPT and PROMPT 05, the auth flow, the protected and public layouts, and the profile grants and RPCs. The branch still has no tracked files. `git diff --`, `git diff --cached --stat` and `git ls-files` produced no tracked changes. The review used the working-tree sources directly.

- **FAIL → PASS · In-flight Auth state.** Three new regression cases initially failed. Background profile refresh removed an unsaved form, a slow save could overwrite a newer role, and entering recovery with the same identity retained private Query data. The fix retains the draft during same-role revalidation, rejects a save response from an earlier access state and evicts private cache on entry to recovery. Initial profile resolution still gates access.
- **PASS · Browser Auth and existing routes.** Chrome against local Supabase and Mailpit verified signup, email confirmation, login and logout, restore, display-name persistence, three role dashboards, 403 and 404, and password recovery. Home, catalog and the development UI kit still loaded. Phase 05 tests covered authorized return URLs and rejected external or unauthorized destinations.
- **PASS · Responsive and keyboard smoke.** Home, catalog, UI kit, login, signup, recovery request and the private profile had no horizontal page overflow at 375, 768 and 1440 CSS px. Chrome verified the skip link, focus and the associated error after submitting an empty login form, and focus on the main landmark after mobile menu navigation. RTL verified focus on desktop dashboard-to-profile navigation.
- **PASS · Local authorization.** `npm.cmd run test:backend:local` exited 0. The separate Supabase test verified profile read/write permissions, cross-account isolation, direct role-write denial and server authorization after role changes.
- **PASS · Configuration and bundle inspection.** A direct callback now shows the missing-config state when Auth is unavailable. The built files contained no development UI-kit route or secret-key-shaped value. The inspected Auth source contained no credential logging, unsafe HTML injection, or application Cache Storage calls.
- **PASS · Quality gates.** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd run test`, `npm.cmd run build` and `git diff --check` exited 0. Vitest passed 53 tests in 9 files, including 23 Auth cases. Vite reported a size warning for the 532.64 kB minified main chunk (166.96 kB gzip).
- **NOT RUN · Hosted Auth, deployed CSP, and Service Worker.** Hosted email, redirects and CSP require an authorized environment. Service Worker verification belongs to Phase 11. The accessibility smoke did not exercise a screen reader or perform a conformance audit. No remote migrations, deployment or Git history changes were made.

Changed `src/features/auth/auth-provider.tsx`, `src/features/auth/pages/auth-callback-page.tsx`, `src/features/auth/auth-flow.test.tsx`, `src/layouts/dashboard-layout.tsx` and `src/layouts/topbar.tsx`, alongside this log, [traceability](REQUIREMENTS_TRACEABILITY.md) and [D13](DECISIONS.md#d13-pkce-and-account-scoped-state--adopted-in-phase-05).

## 2026-12-01 · Phase 05 Auth and role routes

**Scope.** Connected the Vietnamese login, registration, profile and password recovery screens to Supabase Auth. Added nested route guards and role-specific dashboards, backed by the server profile. Signup sends the display name and the database assigns Student. The profile form edits the display name through the existing RPC. The protected layout remounts by account and role, and the Auth provider evicts account-scoped Query data when access changes.

**Local browser · PASS.** Chrome headless with Vite at `127.0.0.1:5173`, Supabase Auth/PostgREST and Mailpit verified signup without a session, email confirmation, Student dashboard, session restore on refresh, display name edit and persistence, wrong-role 403, unknown-route 404, and logout. Password login surfaced invalid credentials and preserved the authorized `/profile?phase=05` destination. A real recovery email opened the reset screen, stayed in the recovery flow on reload, and allowed login with the new password after logout. Local Instructor and Admin accounts each signed in to their own dashboard.

**Responsive browser smoke · PASS.** Login, registration, recovery request and the authenticated profile had no page-level horizontal overflow at 375, 768 and 1440 CSS px in Chrome.

**Local server authorization · PASS.** `npm.cmd run test:backend:local` exited 0. New assertions verified that anonymous callers cannot read or edit a profile and Student A cannot read Student B’s profile. The read and update RPCs retained the caller’s role, and the update RPC rejected a blank name. The suite also verified direct role-write denials, public projection, RLS, ownership, Storage, server grading and replay, role changes, and archive.

**Frontend checks.** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd run test`, and `npm.cmd run build` all passed. Vitest passed 48 tests in 9 files, including 18 Auth cases. Vite emitted a size warning for the 532.22 kB minified entry chunk (166.85 kB gzip). Route splitting remains part of the planned performance work.

**Hosted Auth · NOT RUN.** Email delivery, hosted redirect configuration, and hosted sessions await an authorized environment. Recovery is opt-in via `VITE_AUTH_RECOVERY_ENABLED`. See the [local and hosted setup](../README.md#xác-nhận-email-và-đặt-lại-mật-khẩu). No remote migrations or releases were performed.

## 2026-11-30 · Phase 04 audit

**Scope.** Reviewed the Phase 04 schema, RPCs, TypeScript services and build configuration against the MASTER PROMPT. `git diff --` and `git ls-files` were empty on the uncommitted branch. Reviewed the working-tree files directly. `git diff --check` passed.

| Criterion | Status | Observed result |
| --- | --- | --- |
| Existing shell, responsive layout and keyboard smoke | PASS | Chrome rendered six existing routes. UI kit had no page overflow at 375/768/1440 px and the keyboard skip link received focus. |
| Malformed course patches | FAIL → PASS | Local PostgREST initially accepted a numeric title. After the correction, the API rejected numeric and object field values and attempts to patch server-managed status with PT400. The course remained unchanged. |
| Migration and SQL checks | PASS | `supabase migration up --local` applied the audit migration at 127.0.0.1:54322 without reset. `supabase db lint --local --schema public,private --fail-on error` exited 0 and reported existing non-blocking warnings for volatility, an enum cast and unused authorization locals. |
| RLS, grading and Storage | PASS | `npm.cmd run test:backend:local` passed for the six actor contexts. Verified direct write denial, role revocation, concurrent quiz replay, private media signing for the intended user and denial from the unsigned public object URL. |
| TypeScript runtime, secrets and production isolation | PASS | Catalog, profile and learning services reached local PostgREST, normalized errors and reported missing configuration. The workspace credential scan found no matches. The configured production build excluded the UI kit, image atlas and Axios lab fixture. Clean Chrome had no app Cache Storage entries. |
| `npm.cmd run lint` | PASS | Exit 0. |
| `npm.cmd run format:check` | PASS | Exit 0. |
| `npm.cmd run typecheck` | PASS | Exit 0. |
| `npm.cmd test` | PASS | Exit 0, 30 tests across eight files. |
| `npm.cmd run build` | PASS | Exit 0. |
| Browser Auth, private-cache invalidation, Service Worker and signed URL expiry | NOT RUN | The product UI has no authenticated route or Service Worker yet. The media test checked access and signing scope. |
| Remote deployment, player and full accessibility audit | NOT RUN | Local-only audit. Browser coverage was limited to shell layout and keyboard smoke. |

**Files changed.** [Audit migration](../supabase/migrations/20261130000600_learnhub_audit_hardening.sql) validates course patch field types and forces the lesson bucket to remain private if already present. [Authoring service](../src/features/courses/services/authoring-service.ts) aligns the patch type with the API, and [local integration tests](../supabase/scripts/local-demo.js) cover the rejected payloads and unsigned media access. Updated this log and [traceability](REQUIREMENTS_TRACEABILITY.md).

**Blockers and next step.** No Phase 04 blocker remains. Browser Auth and account-cache invalidation await Phase 05, which requires a separate request. The audit made no remote database changes.

## 2026-11-30 · Phase 04 Supabase backend and API

- **Done.** Added five [versioned migrations](../supabase/migrations) for the application schema, grants and RLS, private media, authoring and moderation, learning and grading, and portal data. Foreign keys preserve learning history and reject cross-resource references. Direct writes are denied. The published catalog uses a dedicated public projection and only authorized editable-course authors can request answer keys.
- **Done.** Added the typed [Supabase client](../src/services/supabase-client.ts), [generated types](../src/types/database.types.ts), feature services and account-scoped query keys. The RPC boundary validates response shapes and maps errors to `AppError`. SDK configuration fails explicitly when unavailable. The [Axios lab](../labs/axios-rest/client.ts) is isolated from production.
- **PASS · Database.** Supabase CLI and Docker Desktop ran PostgreSQL 17.12 locally. `supabase db reset --local` reapplied all five migrations on the test stack. `supabase gen types typescript --local --schema public` generated the public types. No remote database was accessed.
- **PASS · Backend integration.** `npm.cmd run test:backend:local` used local Auth, PostgREST and Storage with anon, Student A/B, Instructor A/B and Admin. It verified published-only responses, denied direct writes and cross-actor reads, editable ownership, media signing scope, enrollment and completion replay, quiz grading and concurrent replay, stale role denial, review-round conflicts, and preserved records after archive. Media checks covered signed access and denial, not video playback or expiry.
- **PASS · Seed.** `npm.cmd run seed:local` created five synthetic accounts, a published text course, a separate draft, and learner progress. Keys and the supplied password stayed in the local process. See the [README](../README.md) for setup and role bootstrap.
- **PASS · Quality gates.** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd test` and `npm.cmd run build` exited 0. Vitest passed 30 tests across eight files. The first concurrent run exposed a script lint issue and UI-test timeouts while the stack was resetting. A formatted, sequential rerun passed.
- **Versions.** Supabase JavaScript SDK 2.119.2 and Axios 1.21.1. Axios is installed as a development dependency.
- **Pending.** Browser Auth and product screens remain for later phases. Remote migrations, hosted environment and product-wide acceptance were **NOT RUN**. Local backend verification had no missing URL, key or backend blocker.

## 2026-11-30 · Phase 03 audit

**Scope.** Reviewed Phase 03 against the MASTER PROMPT and UI acceptance criteria. `git diff --check` exited 0. `git diff --` and `git ls-files` were empty because the branch has no commits and the project files are untracked. Reviewed the working tree directly.

| Criterion | Status | Result |
| --- | --- | --- |
| Previous application shell | PASS | Chrome rendered all six existing routes with the expected titles. |
| Phase 03 components, demo states and responsive layout | PASS | Chrome showed 1/2/3 course columns at 375/768/1440 CSS px. The page had no horizontal overflow. The labelled table region scrolled horizontally at 375 px. The suite exercised form validation, toast, recovery, search and pagination. |
| Keyboard and focus | PASS | Chrome verified drawer and dialog focus, tabs, accordion, pagination boundary, recovery state changes and focus when a drawer closes on transition to desktop. |
| Production isolation and preview storage | PASS | A configured production build with `NODE_ENV=development` rendered the 404 view at the demo URL. The artifact omitted the route, fixture data and image atlas. Switching preview role created no localStorage, sessionStorage or Cache Storage entries in the clean Chrome profile. |
| `npm.cmd run lint` | PASS | Exit 0 with ESLint configured to reject warnings. |
| `npm.cmd run format:check` | PASS | Exit 0. All matched files passed Prettier. |
| `npm.cmd run typecheck` | PASS | Exit 0 under strict TypeScript. |
| `npm.cmd test` | PASS | Initially 2 regression tests failed on the old implementation. Final run passed 24/24 across six files. |
| `npm.cmd run build` | PASS | Exit 0 on Node 24.18.0 and Vite 8.4.0. |
| Auth, server authorization, private cache and Service Worker | NOT RUN | Preview roles are local UI state. Product auth, RLS, private data paths and PWA are pending. |
| Product acceptance and screen-reader verification | NOT RUN | T01–T19 and screen-reader sessions are outside this preview audit. |

**Changes.** [Pagination](../src/components/common/pagination.tsx) keeps the boundary button focusable and suppresses its action. [State preview](../src/features/dev-ui/component-showcase.tsx) keeps focus in the recovery region when its action changes. [Topbar](../src/layouts/topbar.tsx) restores focus to main when the mobile trigger becomes hidden at the desktop breakpoint. Updated [catalog](../src/features/dev-ui/course-browser.test.tsx) and [UI kit](../src/features/dev-ui/ui-kit-page.test.tsx) regressions plus [traceability](REQUIREMENTS_TRACEABILITY.md).

**Blockers and next step.** No Phase 03 blocker remains. Product security and cache checks await implementation. Phase 04 requires an explicit request.

## 2026-11-30 · Phase 03 Design system

- **Done.** Added CSS tokens, typography, semantic colors, corner radii and focus states. Expanded PublicLayout and added DashboardLayout, Sidebar, Topbar and Breadcrumb. The [UI specification](UI_SPEC.md) links the component inventory and its responsive rules.
- **Done.** Added shared inputs, select and field errors, dialog and confirmation, tabs, accordion, badges, skeletons, toast, course cards with native progress, search, pagination, empty/error states and a generic table. The [UI kit](../src/features/dev-ui/ui-kit-page.tsx) uses local [fictional fixtures](../src/features/dev-ui/fixtures.ts) and a sample role selector. It runs at `/dev/ui-kit` under the dev server. The [implementation decision](DECISIONS.md) records the preview isolation and generated cover prompt.
- **PASS · Dependencies.** `npm.cmd install --offline=false --fetch-retries=0 --fetch-timeout=30000` added the five requested primitives from Radix to the existing component stack and reported zero vulnerabilities during installation. Accordion 1.3.1, Alert Dialog 1.2.1, Dialog 1.3.1, Tabs 1.2.1 and Toast 1.3.1.
- **PASS · Quality gates.** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd test` and `npm.cmd run build` exited 0 on Node 24.18.0 and npm 11.16.0. Vitest passed 24 tests across 6 files. One early parallel run timed out waiting for the lazy preview import. The test now explicitly allows the initial import to finish.
- **PASS · Chrome headless.** The dev kit displayed 1, 2 and 3 course columns at 375, 768 and 1440 CSS px respectively. The document had no horizontal overflow. The table scrolled inside its labelled region at 375 px. Keyboard checks covered entering and leaving the mobile drawer, focus on the linked section, course dialog Escape and focus return, tabs and accordion. Search, pagination and all cover images were exercised. Visually inspected desktop and mobile screenshots.
- **PASS · Preview isolation.** A production build made with `NODE_ENV=development` and synthetic Supabase settings showed the SPA 404 on a direct visit to `/dev/ui-kit`. Its JavaScript and assets contained neither the route, sample course data nor cover atlas.
- **Pending.** No Phase 03 blocker remains. Real authentication, authorization, server data and product acceptance T01–T19 remain unverified. Phase 04 awaits an explicit request.

## 2026-11-30 · Phase 02 audit

**Scope.** Reviewed the Phase 02 scaffold against the MASTER PROMPT. `git status` showed an unborn branch with untracked files. `git diff --` and `git ls-files` were empty, so the review read the working-tree code directly. Phase 01 had no running application flows.

| Criterion | Status | Result |
| --- | --- | --- |
| Required scaffold, routes and development startup | PASS | Chrome loaded all six routes without Supabase configuration under Vite dev. React Router, Query provider, root boundary and configured tooling are present. |
| `npm.cmd run lint` and `npm.cmd run format:check` | PASS | Both exited 0. ESLint reported no warnings and Prettier accepted all matched files. |
| `npm.cmd run typecheck` | PASS | Exited 0 with strict TypeScript enabled. Manifest and lockfile Node ranges match the installed tooling. The checks ran on Node 24.18.0. |
| `npm.cmd test` | PASS | 15/15 tests in 2 files passed. The first run with strengthened shell assertions exposed 9 failing cases before the fixes. |
| `npm.cmd run build` | PASS | Exited 0. Vite generated the static artifact. |
| Production configuration and secret handling | PASS | Chrome rendered the missing-config screen on a preview deep link. jsdom smoke checks opened the route with valid synthetic settings and blocked a private-key-shaped test input. Neither supplied value appeared in the entry chunk. The workspace credential-pattern scan found no matches. |
| Responsive and keyboard accessibility | PASS | Chrome rendered all six routes without horizontal overflow at 320, 375, 768 and 1440 CSS px. Tested keyboard activation of the skip link and focus after route navigation. The production configuration screen also fit 320 px and retained the main landmark. |
| Husky and lint-staged | PASS | `git hook run pre-commit` in an isolated Git repository ran ESLint and Prettier on a staged fixture. The fixture was formatted in the index. |
| Auth, role enforcement, RLS, private cache, Service Worker | NOT RUN | Phase 02 ships a public shell and an in-memory Query provider. The production data service, role checks, private data paths and PWA are pending. |
| Product acceptance and screen-reader audit | NOT RUN | T01–T19 remain planned. The shell checks covered Chrome layout and keyboard behavior. |

**Changes.** [PageIntro](../src/components/common/page-intro.tsx) supplies the active page title, and [PublicLayout](../src/layouts/public-layout.tsx) moves focus to main when the path changes. The [configuration screen](../src/app/app.tsx) and [error boundary](../src/app/app-error-boundary.tsx) retain the main landmark and announce errors within it. [Tests](../src/app/app.test.tsx) cover these changes. [Manifest](../package.json), [lockfile](../package-lock.json) and [README](../README.md) align the Node range with Vitest. Updated [traceability](REQUIREMENTS_TRACEABILITY.md).

**Blockers and next step.** No Phase 02 blocker remains. Authorization and cache checks need the corresponding product implementation. Proceed with Phase 03 only after an explicit request.

## 2026-11-30 · Phase 02 Project setup

- **Done.** Reviewed Phase 01 and added the first application scaffold. [README](../README.md), [package manifest](../package.json), and [npm lockfile](../package-lock.json) document setup and installation. Strict TypeScript and the `@/` alias cover the React/Vite app and tooling.
- **Done.** Added the Vietnamese [public layout](../src/layouts/public-layout.tsx) and [route shell](../src/app/router/app-routes.tsx) for `/`, `/courses`, `/login`, `/register`, `/403` and the catch-all. Set up Tailwind and a shadcn-style Button, QueryClientProvider and a root error boundary. Zustand, React Hook Form and its Zod resolver are installed for later feature work. Auth and catalog screens announce their current implementation status.
- **Done.** Added [environment validation](../src/config/environment.ts), a blank [.env.example](../.env.example), Git ignore rules, ESLint, Prettier, Vitest/RTL and Husky with lint-staged. The [configuration decision](DECISIONS.md) explains why Vite passes diagnostics to the client instead of environment values in this phase.
- **PASS · Install.** `npm.cmd install --offline=false --fetch-retries=0 --fetch-timeout=30000` installed dependencies, configured Husky and reported zero vulnerabilities at install time. `npm.cmd ci --offline --no-audit --logs-max=0` reproduced the install from the lockfile with `HUSKY=0`. `git config --local --get core.hooksPath` returned `.husky/_`. `npm.cmd run lint:staged` exited 0 with no staged files. No files were staged to exercise the hook.
- **PASS · Quality gates.** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd test` and `npm.cmd run build` exited 0. Vitest ran 15 tests in 2 files. The first sandboxed test and lint-staged runs returned `spawn EPERM` before their workers or Git could start. Vitest now uses its thread pool for the jsdom suite and passes inside the sandbox. lint-staged passed on rerun with the process permission needed to invoke Git.
- **PASS · Runtime smoke.** `npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort` started without Supabase credentials. HTTP requests returned 200 for the app shell at all six routes. A separate Node smoke used Vite preview and jsdom to render the built missing-config screen on a deep link, then checked in-memory production builds for valid and invalid synthetic settings. Both builds kept the supplied values out of the entry chunk.
- **Versions.** Node 24.18.0 and npm 11.16.0. React and React DOM 19.3.1, Vite 8.4.0, Vite React plugin 6.3.0, TypeScript 6.0.3, Tailwind and its Vite plugin 4.3.5, React Router 7.18.7, TanStack Query 5.108.4, Zustand 5.1.0, React Hook Form 7.92.0, Hook Form resolvers 5.9.2, Zod 4.6.7, Lucide React 0.577.0, Vitest 5.1.2, RTL 16.3.3, jsdom 29.1.1, ESLint 10.16.0, typescript-eslint 8.74.0, Prettier 3.10.1, Husky 9.1.7, and lint-staged 16.4.0. The lockfile records exact versions for all packages.
- **Pending.** No active phase or Phase 02 blocker. Real Auth, database and primary product scenarios T01–T19 remain **NOT RUN**. Phase 03 awaits an explicit request. Product assumptions D05, D06 and D08 remain pending approval.

## 2026-11-30 · Phase 01 audit

**Scope.** Reviewed the Phase 01 documents against the MASTER PROMPT and the acceptance criteria. `git status --short --branch --untracked-files=all` showed an unborn branch and untracked files. `git ls-files` and `git diff --` returned no entries. `git diff --check` exited 0 and covered no tracked changes. The audit inspected the working-tree Markdown directly.

| Criterion | Status | Evidence |
| --- | --- | --- |
| Phase 01 deliverables, backlog and story coverage | PASS | Six Phase 01 documents. All 11 P0 stories map to an actor, flow, screen, data, permission, Given/When/Then criteria and a planned test. Archive cases stay in Should. |
| Design consistency for security, permissions and cache | PASS | Compared auth, role and ownership rules, published content, media, grading, session changes and Service Worker cache exclusions across the documents. Closed the media overwrite gap in the specification. |
| Responsive and accessibility specification | PASS | Added a 320 CSS px reflow check and focus visibility under fixed headers to the existing viewport and keyboard scenarios. |
| Test plan and ERD structure | PASS | Rechecked T01–T19 mappings and ERD entity and relationship references. |
| `npm run lint` | NOT RUN | npm returned `ENOENT`, exit `-4058`, while opening `package.json`. The lint script did not start. |
| `npm run format:check` | NOT RUN | npm returned `ENOENT`, exit `-4058`. The format check did not start. |
| `npm run typecheck` | NOT RUN | npm returned `ENOENT`, exit `-4058`. TypeScript did not run. |
| `npm test` | NOT RUN | npm returned `ENOENT`, exit `-4058`. The test runner did not start. |
| `npm run build` | NOT RUN | npm returned `ENOENT`, exit `-4058`. The build did not start. |
| Runtime regression, Supabase permissions and browser checks | NOT RUN | The repo has no application, database implementation or Service Worker to exercise. T01–T19 remain planned. |
| Mermaid rendering | NOT RUN | The Mermaid CLI is unavailable. ERD checks covered the text structure and references. |

**Fixes.** [SRS](SRS.md) and [test plan](TEST_PLAN.md) isolate archive scenarios from P0. The [API contract](API_CONTRACT.md), [ERD](ERD.md) and [decisions](DECISIONS.md) require versioned media paths and preservation of files under review or already published. The API, SRS, [UI specification](UI_SPEC.md) and test plan clarify quiz retry and verify protection against a late private response after switching accounts.

**Blockers and next step.** The documentation audit has no outstanding blocker. npm checks need the app scaffold and scripts. Runtime evidence requires implementation in the relevant phases. D05, D06 and D08 remain pending approval. Phase 02 requires an explicit request.

## 2026-11-30 · Phase 01 Requirements and design

- **Done.** Specified the role matrix, business rules, 11 Must stories with Given/When/Then, and the Must/Should/Could backlog in [SRS.md](SRS.md).
- **Done.** Created [ROUTES.md](ROUTES.md), [UI_SPEC.md](UI_SPEC.md), [API_CONTRACT.md](API_CONTRACT.md), [ERD.md](ERD.md), and [TEST_PLAN.md](TEST_PLAN.md). Updated the project plan, decision log and traceability. T01–T19 are planned scenarios.
- **In progress.** No phase is active. Phase 02 awaits an explicit request.
- **Pending approval.** D05 defines how edits and archive affect published courses, D06 defines quiz and role-change behavior, and D08 defines profile and media scope. These are working assumptions for the specification.
- **PASS.** A static PowerShell check verified 11 Markdown files, 40 relative links, the 11 Must story mappings to API, traceability and test cases, all 19 test IDs, and cross-references among the ERD’s 15 entities and 21 relationships.
- **NOT RUN.** Lint, format check, typecheck, tests and build have no runnable scripts. Database, browser and product acceptance tests require later implementation. Mermaid CLI rendering was not run because the CLI is unavailable.

## 2026-11-30 · Repository assessment and planning

- **Done.** Inspected the workspace, Git status and history, and `LearnHub_Vibe_Coding_Prompts.md`. The `master` branch has no commits and the existing prompt file was untracked. There is no app, dependency manifest, test suite, Supabase migration, or delivery configuration.
- **Done.** Established repository instructions, the architecture and phase roadmap, technical decisions, and requirement-to-evidence mappings. The original prompt file was preserved.
- **In progress.** No phase is active.
- **Pending at the planning baseline.** Phase 01 was the first numbered phase. The entry above records the resulting requirements and designs.
- **Blockers.** None for planning or Phase 01. Later environment-dependent work needs a local Supabase runtime for database/API evidence, a browser for responsive and PWA checks, Docker for container verification, and an authorized target for live deployment.

## Verification

- `git status --short --branch` and `git status --porcelain=v1 --untracked-files=all` ran successfully. `git log -5 --oneline` reported an unborn branch with no commits.
- **PASS.** A PowerShell documentation check verified the five Markdown files, their relative links, ordered phases 01–12, and 32 unique traceability IDs.
- `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`, and `npm run build` are **NOT RUN** because `package.json` and the app do not exist. Backend, browser, performance, and deployment checks are also **NOT RUN** and have no implementation to verify.
- No application requirement has implementation or passing runtime evidence. See [REQUIREMENTS_TRACEABILITY.md](REQUIREMENTS_TRACEABILITY.md).

## 2026-12-06 - U17 production cutover (owner-approved)

- **PASS - Preflight.** An encrypted current-user DPAPI logical backup of Auth/public/private/storage metadata and Auth configuration was written under `%LOCALAPPDATA%\\LearnHub\\Backups\\v3-preflight-20261206-083351`. Supabase reported no physical backup/PITR artifact; Storage object count was zero. The isolated Docker restore rehearsal did not produce a final PASS artifact because the Docker session ended, so recovery remains a limitation.
- **PASS - Supabase migration.** `npx --yes supabase@latest db push --dry-run --remote=goerbklmywzxizqyvann` listed exactly five pending migrations. The approved push applied all five; `migration list` now matches local through `20261206000100`.
- **PASS - Trusted Admin bootstrap.** The trusted `private.bootstrap_admin` call returned `true`. A read-only check returned 2 Auth users, 2 profiles, 1 active Admin, 1 reserved binding and 1 private `avatars` bucket. No identity or secret was printed.
- **PASS - Avatar worker.** `profile-avatar` was deployed to the approved Supabase production project with the CLI; runtime secrets were not exposed.
- **PASS - Auth redirects.** A minimal config push changed only the production allowlist to include `/auth/callback`, `/auth/confirm` and `/reset-password`; the existing Confirm email and SMTP properties were left unchanged.
- **PASS - Vercel cutover.** Deployment `dpl_FsSXF795PKZ3dS3hdSBXpqSA3rS4` was promoted. Alias listing confirms `learnhub-omega.vercel.app` points to the V3 deployment. `vercel curl` returned HTTP 200 for `/login` with security headers and V3 assets. Deployment Protection means this bypass smoke does not prove unauthenticated public access.
- **NOT RUN / BLOCKED - Hosted acceptance.** Real Gmail signup, production RLS A/B, quiz, avatar, MFA and full browser E2E were not run. SMTP delivery and owner smoke tests remain outstanding. The logical backup is encrypted but is not a substitute for provider snapshot/PITR or Storage object backup.

## Phase log format

## 2026-12-17 - V5.2 white-purple UI redesign

- **PASS - Scope.** Applied the V5.2 presentation-only palette to the shared token layer, public frame, authenticated ambient background, portal rails, and event preview. Business logic, routes, auth, permissions, Supabase schema/RLS, queries and event provider state were not changed.
- **PASS - Quality.** `npm.cmd run lint` and `npm.cmd run typecheck` exited 0. `npm.cmd run test -- --run` exited 0 with 22 files and 189 tests passing. `npm.cmd run build` exited 0 and produced the Vite production artifact. `npm.cmd run format:check` reports only the supplied brief `LearnHub_V5_2_White_Purple_UI_Redesign_VI.md` as not formatted; changed source files are formatted.
- **NOT RUN.** Browser screenshots, Lighthouse and live Supabase flows were not re-run in this UI-only change. Dark-mode rendering is neutralized through the light token scheme; responsive and reduced-motion CSS paths remain covered by existing layout rules but need browser evidence.
- **PASS - Deployment.** Vercel deployment `dpl_3FkGqySHYdvB33HV5dZamqEnPsjz` reached `READY` and was aliased to `https://learnhub-omega.vercel.app`. `npx --yes vercel@latest curl https://learnhub-omega.vercel.app/login` returned the production SPA shell with the light token stylesheet. Deployment Protection remains enabled, so this is an artifact/alias smoke check rather than an anonymous browser acceptance test. No remote database or auth configuration was changed.

## 2026-12-06 - Public registration flag

- **PASS - Server configuration.** The trusted `private.configure_registration` call enabled `instructor_signup_enabled` using the existing reserved Admin setting without exposing the mailbox or changing Admin authority. A read-only query confirmed `instructor_signup_enabled=true`, terms enforcement remains enabled, and exactly one active Admin remains.
- **NEXT CHECK.** Refresh the deployed registration page and retry `/register/instructor`. A new signup should use a real test Gmail approved for verification; do not reuse the reserved Admin mailbox. Admin registration remains request/pending approval and does not grant Admin immediately.

Record the phase and date, completed work, items in progress, blockers, changed files, and decisions. Include exact verification commands, relevant environment conditions, and `PASS`, `FAIL`, `NOT RUN`, or `BLOCKED` outcomes with reasons. Link concrete evidence by requirement ID and count acceptance scenarios only after they have been defined and executed.
