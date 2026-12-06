# LearnHub V3 · Báo cáo kiểm thử

## U17 · Tích hợp và sẵn sàng phát hành

Stack Supabase Docker biệt lập, PostgreSQL trên loopback, Mailpit giữ email hư cấu và không dùng SMTP gửi ra ngoài. Chạy trên Windows, Node 24.18.0 và SDK Supabase 2.119.2. Kịch bản Chrome dùng Vite local để gọi Supabase thật. Kiểm tra PWA và Lighthouse dùng production artifact.

### Lệnh và kết quả

| Lệnh | Kết quả |
| ---- | ------- |
| `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `git diff --check` | PASS, mã 0 |
| `npm.cmd test -- --reporter=dot` | PASS, 169/169 ca trong 20 file, 302,99 giây, cấu hình Supabase hosted bị loại khỏi tiến trình |
| `npm.cmd run build` | PASS với cấu hình HTTPS tổng hợp và tính năng OTP bật. Main V3 807,47 kB, gzip 237,08 kB. Vite cảnh báo chunk lớn hơn 500 kB |
| `supabase migration up --local`, `supabase migration list --local`, `supabase db lint --local --schema public,private --fail-on error` | PASS, stack cô lập nhận migration U17, ledger có đủ 16 version, lint thoát 0 với 22 routine có cảnh báo về volatility, biến chưa đọc hoặc ép kiểu |
| `npm.cmd run test:password:local` | PASS, nonce/OTP native, Recovery PKCE và ba loại link đăng ký |
| `node supabase/scripts/admin-registration-local.mjs prepare-v3` rồi `verify-u11` | PASS, bootstrap fixture đã xác nhận, quyền theo vai trò và audit trước/sau duyệt |
| `node supabase/scripts/admin-registration-local.mjs verify-approved-ban` | FAIL trước sửa, PASS sau migration. Auth Admin API từng trả 500 do guard áp bảo vệ root cho mọi Admin. Sau sửa, lệnh ban chỉ có hiệu lực với Admin được duyệt và các JWT đã phát hành của tài khoản đó bị từ chối khi gọi RPC quản trị |
| `node supabase/scripts/private-profile-local.mjs` và `node supabase/scripts/avatar-authority-local.mjs` | PASS. Lượt đầu avatar dùng ảnh fixture hợp lệ về định dạng nhưng sai kích thước. Chạy lại với ảnh 320×320 đúng hợp đồng đạt |
| `npm.cmd run test:e2e:local` với Chrome CDP và axe | PASS, tạo và duyệt khóa, học và làm quiz. Axe không báo violation trên lesson và quiz, đánh dấu kiểm tra contrast cần đánh giá thêm |
| Probe callback Chrome/CDP của U12, chạy lại trên U17 | PASS, form Student thật, chia tab, link cũ/hết hạn, replay, sai tài khoản, gửi lại và Recovery PKCE |
| Production artifact V3 trong container Nginx local, Chrome headless | PASS, deep-link/login, header callback, cài Service Worker và fallback ngoại tuyến khi dừng server. Ca offline đầu tiên giả định mọi fallback trả 503. Worker trả tài liệu đã cache với HTTP 200 và chỉ dùng 503 khi cache cũng thiếu |
| Lighthouse 13.6.0, 2 mẫu mỗi build | FAIL ở phép đo ban đầu. Sau sửa, 3/3 mẫu mobile tại `/login` đạt mục tiêu 2,5 s, LCP 789–1.073 ms và CLS 0. INP field NOT RUN. [Số đo lại](PERFORMANCE_REPORT.md#u17--đo-lại-lcp-sau-khi-sửa-trang-đăng-nhập) |

`test:backend:local` của V1 và `test:authority:local` của V2 thuộc các checkout/schema cũ, NOT RUN trong U17. Các script local ở trên kiểm tra schema V3 hiện hành.

### Ma trận nghiệm thu và phần còn thiếu

| Hạng mục | Trạng thái | Bằng chứng |
| -------- | ---------- | ---------- |
| Signup Student/Instructor/Admin, reserved Gmail, duplicate, điều khoản, metadata | PASS local | Chrome kiểm tra form không có role picker. Mailpit/SDK xác nhận ba loại đăng ký và test RPC chặn client sửa quyền, giữ vai trò cũ khi đăng ký trùng |
| Admin chờ, duyệt, từ chối và trạng thái khóa | PASS local | Request pending không mở Admin, approved/rejected đúng trạng thái, audit một lần. JWT Student cũ bị chặn sau khi khóa. Auth ban Admin được duyệt chặn đăng nhập và các RPC của phiên đã cấp. Root vẫn đăng nhập và giữ quyền sau lệnh ban bị từ chối |
| Xác nhận và phiên | PASS local | Link preview không cấp phiên, tab mới, refresh, link hết hạn và dùng lại, token recovery không dùng được làm signup, sai Gmail và phiên của người khác không mở portal. Logout và cache theo UUID được kiểm thêm trong RTL |
| Hồ sơ và phạm vi giảng viên | PASS local API/RTL | A/B không đọc hoặc ghi chéo, quyền trường Admin, cập nhật bền, hủy chỉnh sửa, hết phiên, projection catalog tối thiểu. CRUD và danh sách học viên theo course trong Chrome |
| Avatar | PASS local API | JPEG bỏ metadata, MIME giả, SVG, quá dung lượng, ảnh hỏng, kích thước, URL ký hết hạn, ghi chéo bị từ chối, lỗi giữ tham chiếu cũ và thay/xóa an toàn |
| Mật khẩu | PASS local Auth/RTL | Mã recovery và nonce 6 chữ số, mã có số 0 đầu và dán, sai/hết hạn/replay, resend/rate limit, phiên mới/cũ, mật khẩu hiện tại, cũ/mới và revoke refresh. MFA hosted và các biến thể lỗi SMTP thật NOT RUN |
| Responsive, bàn phím, reduced motion và màu | PASS phạm vi đã chạy | Viewport 360/390/768/1440, skip link, mobile nav, lớp hộp thoại duyệt, portal sáng/tối và reduced motion. Axe rule contrast incomplete, chưa chứng nhận WCAG AA toàn app. Browser runner không thấy exception |
| Nghiệp vụ LMS | PASS local E2E | Instructor tạo course/section/lesson/quiz, gửi duyệt, Admin xuất bản, Student ghi danh, lưu tiến độ 50% qua refresh, nộp quiz do server chấm, kết quả lưu, Instructor xem thống kê sở hữu |
| Service Worker và riêng tư | PASS local trong phạm vi thử | Cache Storage chỉ chứa tài nguyên công khai, deep link riêng nhận trang offline khi server dừng. Vitest kiểm tra API/Auth/Storage/URL ký nằm ngoài cache, dọn cache phiên bản cũ và fallback 503 khi Cache Storage lỗi |
| Staging/production và khôi phục bản sao thật | BLOCKED | Cần owner chỉ định môi trường, ref, inbox/Sender được phép, khóa MFA và snapshot/Storage restore. SMTP ngoài, Vercel hosted, restore và cutover đều NOT RUN |

Không có ảnh chụp mới. Không dùng bằng chứng local để đánh dấu đạt cho phát hành hosted. [Runbook staging và hoàn tác](DEPLOYMENT.md#phát-hành-v3-u17)

### Hồi quy sau tối ưu LCP của trang đăng nhập

- **PASS (0).** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd run build` và `git diff --check`.
- **PASS (0).** `npm.cmd test -- --reporter=dot` đạt 172/172 ca trong 20 file, 96,35 giây. Bổ sung kiểm thử khung HTML với recovery bật/tắt và xác nhận React giữ phần mô tả khi phiên chuyển từ đang kiểm tra sang chưa đăng nhập.
- **PASS local.** Chrome production preview kiểm HTML trước JavaScript, hydration, focus, form validation và deep link catalog ở 360/390/768/1440 px. Ba cặp Lighthouse cho LCP trung vị 3.569 → 937 ms và CLS bằng 0. [Hiệu năng](PERFORMANCE_REPORT.md#u17--đo-lại-lcp-sau-khi-sửa-trang-đăng-nhập)
- **BLOCKED · Chạy lại E2E với backend thật.** Supabase CLI không khởi động được stack U17 vì Docker Desktop Linux Engine không khả dụng. Ca phân quyền trong Vitest và kết quả Chrome production preview ở trên đã được chạy lại. Bằng chứng E2E Supabase của lần tích hợp U17 vẫn được ghi ở phần trước.

## U16 · Đổi mật khẩu và hồi quy

Môi trường Windows/PowerShell, Node 24.18.0, Supabase SDK và Auth SDK 2.119.2. Stack Docker biệt lập trên loopback. Supabase CLI tải migration và template từ bản sao local, Mailpit nhận thư cho tài khoản hư cấu. OTP email cấu hình 6 chữ số, 600 giây, khoảng gửi lại 60 giây, Secure password change và Require current password bật.

- **PASS (0) · `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd test -- --reporter=dot`, `npm.cmd run build` và `git diff --check`.** Vitest 169/169 trong 20 file. RTL xác minh nhập/dán mã có số 0 đầu, focus, gửi lại bị khóa trong thời gian chờ và chuyển về login sau khi đóng phiên portal. Chunk chính 577,62 kB, gzip 177,23 kB ở build smoke không dùng backend hosted. Cảnh báo chunk trên 500 kB vẫn xuất hiện.
- **PASS (0) · `node supabase/scripts/password-authority-local.mjs`.** Phiên mới yêu cầu mật khẩu hiện tại, bỏ qua nonce thiếu hoặc sai. Phiên 25 giờ từ chối nonce thiếu/sai, nhận nonce 6 chữ số qua Mailpit và chỉ chấp nhận mã đúng. Recovery email độc lập dùng 6 chữ số. Native Auth từ chối mã sai, dùng lại, gửi lại ngay và mã quá 600 giây. Ca hết hạn dùng timestamp lùi 11 phút trong DB biệt lập. Sau gửi lại thành công, mật khẩu cũ bị từ chối và mật khẩu mới đăng nhập được.
- **FAIL trước sửa, PASS khi chạy lại · Thu hồi refresh session.** Phiên portal cũ trả thành công cho lệnh đăng xuất nhưng token refresh ở phiên khác vẫn dùng được. Gọi global signout từ phiên recovery đã xác minh thu hồi được token đó. App dùng AuthProvider để đóng thêm phiên portal và dọn cache. Trường hợp chưa xác nhận được thu hồi từ provider được thông báo riêng.
- **PASS · Hai template và hồi quy xác nhận.** Recovery PKCE qua link mở đúng callback và đổi được mật khẩu. Link signup tạo session đúng UUID cho Student, Instructor và yêu cầu Admin. Admin chờ duyệt bị từ chối ở API quản trị. Dùng lại link signup bị từ chối. Đích portal theo từng vai trò đã được kiểm trong Vitest.
- **PASS · Chrome headless với Puppeteer và Vite local.** Student đăng nhập, gửi mã thật đến Mailpit, nhận focus ở ô mã, đổi kích thước 360/390/768/1440 px, thấy lỗi khi nhập thiếu ký tự, thay mã bằng phím Ctrl+A, đổi mật khẩu, về login và đăng nhập được bằng mật khẩu mới. Không thấy lỗi JavaScript ở lượt đạt. Hai lượt đầu cho thấy script cần đợi input login xuất hiện và chọn rõ toàn bộ mã trước khi thay giá trị.
- **NOT RUN · Hosted, hiệu năng và ma trận phát hành đầy đủ.** SMTP ra Gmail thật, AAL2 Admin hosted, expiry của lời mời và đổi email, rollout staging/production, Lighthouse trước/sau, hồi quy browser E2E toàn bộ nghiệp vụ và các kiểm tra responsive toàn V3 chưa chạy ở lượt này. Evidence của các phase trước vẫn ghi ở các phần bên dưới. Không có ảnh chụp mới.

## U15 · Tải lên và chỉnh sửa avatar

- **PASS (0) · Supabase local.** `supabase migration up --local` áp dụng `20261205000400` trên PostgreSQL loopback. `supabase functions serve profile-avatar` chạy Edge Runtime 1.80.0. `node supabase/scripts/avatar-authority-local.mjs` xác nhận ảnh JPEG đã bỏ metadata, từ chối MIME giả, SVG giả dạng, tải quá 1 MiB, ảnh hỏng và kích thước sai. Kiểm tra ảnh cũ vẫn đọc được sau lỗi, Admin và Instructor không ký được file của Student, direct upload/commit bị chặn, signed URL ngắn hết hạn, và ảnh cũ được dọn sau khi lưu thành công. Student, Instructor và Admin lưu được ảnh của chính mình.
- **FAIL trước sửa → PASS local.** Bộ mã hóa JPEG có thể chép comment từ object decode. Sau khi chỉ truyền mảng pixel và kích thước, ca chứa comment chạy lại đạt.
- **FAIL trước sửa → PASS API local.** Lượt Chrome trùng lúc chạy suite và build tái hiện Edge Runtime chạm giới hạn CPU với ảnh 512×512. Giảm vùng lưu xuống 320×320 và kiểm tra kích thước JPEG trước khi giải mã. Bộ thử API và quyền ảnh bìa U14 chạy lại đạt trên bản 320×320.
- **PASS (0) · Chrome Headless + Supabase local.** Student tải PNG, dùng phím mũi tên chỉnh vùng cắt và Escape để hủy, từ chối SVG mang tên `.png`, giữ nguyên avatar cũ khi hủy một request upload, rồi thử lại thành công. Instructor tải WebP và Admin tải JPEG. Ảnh 320×320 đồng bộ ở hồ sơ, header và sidebar, vẫn hiện sau reload cả ba vai trò. Xóa avatar Admin đưa giao diện về chữ cái đầu. Student không bị tràn ngang tại 390 px sau khi cập nhật.
- **PASS (0) · Repo.** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck` và `npm.cmd run build` đều thành công. `npm.cmd test -- --maxWorkers=1 --reporter=dot` đạt 168/168 ca trong 20 file, 142,76 giây. Hồi quy kiểm tra dịch vụ xác thực, nhận dạng chữ ký WebP, crop, và Service Worker bỏ qua upload cùng URL avatar đã ký. Build còn cảnh báo chunk chính lớn hơn 500 kB.
- **NOT RUN · Hosted.** Edge Function và migration mới chạy trong stack cô lập; chưa phát hành hoặc kiểm tra môi trường production.

## U14 · Hồ sơ theo vai trò

- **PASS (0) · Migration và API.** `supabase migration up --local` áp dụng `20261205000200` và `20261205000300` vào stack Supabase Docker `127.0.0.1:64322`. `node supabase/scripts/private-profile-local.mjs` kiểm tra vai trò, hồ sơ lưu qua phiên đăng nhập mới, xóa giá trị, số liệu từ enrollment và tiến độ thật, dữ liệu catalog tối thiểu, từ chối truy cập chéo và ghi role, cùng Storage ảnh theo chủ sở hữu. `supabase gen types typescript --local --schema public` đối chiếu hai cột mới và ba chữ ký RPC.
- **PASS (0) · Kiểm tra tĩnh và build.** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd run build` và kiểm tra diff. Vite vẫn báo chunk chính vượt 500 kB.
- **PASS (0) · Toàn bộ Vitest.** `npm.cmd test -- --maxWorkers=1 --reporter=dot` đạt 164/164 ca trong 19 file, 98,89 giây sau khi sửa điều hướng recovery. Biến browser Supabase đặt trống trong tiến trình Vitest để tách với backend hosted.
- **PASS (0) · Chrome và Supabase local.** Student lưu trường/mã sinh viên, tải lại vẫn có dữ liệu, hủy qua hộp xác nhận, lưu và hiển thị ảnh bìa riêng tư, truy cập nhầm `/admin/profile` được chuyển đến 403. Student không tràn ngang ở 390/768/1440 px. Instructor bị chặn URL HTTP, lưu URL HTTPS và đơn vị rồi tải lại. Admin chỉ có ảnh đại diện, email chỉ đọc và thao tác bảo mật; kiểm tra ảnh ký hiển thị lại sau reload và mở recovery sau khi phiên cũ đã đăng xuất. Lượt Chrome đầu tái hiện điều hướng recovery bị guard chuyển về login; đã sửa để thực hiện đăng xuất trong route recovery và chạy lại thành công.
- **NOT RUN · Hosted.** U14 được thử trên Supabase local bằng tài khoản tổng hợp. Chưa áp migration lên dự án remote.

## U13 · Nền động cho portal

- **PASS (0) · Trọng tâm Auth/Route.** `npm.cmd test -- src/features/auth/auth-flow.test.tsx --maxWorkers=1 --reporter=dot` đạt 64/64. Kiểm thử portal giữ cùng node nền khi mở hồ sơ, công tắc lưu `off` theo tài khoản và nền rời DOM khi đăng xuất.
- **PASS · Nguồn thiết kế.** Đọc lại `linear-change-interface-system-ui/SKILL.md` cho token layer và reduced motion, `superhi-learning-platform-ui/SKILL.md` cho panel và contrast, `plainadmin-analytics-dashboard-ui/SKILL.md` cho nền mát và bề mặt bảng đục. Bản clone Fe_skill ở `3540e15924d7c653101ae8d4e47df546a7615491`. [Nguồn tại commit](https://github.com/Yiben633/Fe_skill/tree/3540e15924d7c653101ae8d4e47df546a7615491)
- **PASS (0) · Build và kiểm tra tĩnh.** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck` và `npm.cmd run build` đều đạt. Vite giữ cảnh báo chunk chính vượt 500 kB.
- **PASS (0) · Toàn bộ Vitest.** `npm.cmd test -- --maxWorkers=1 --reporter=dot` đạt 163/163 ca, 19 file, 107,20 giây. Dùng biến browser Supabase trống riêng cho tiến trình test.
- **PASS (0) · Chrome với Supabase local.** Student mở dashboard, hồ sơ và bài học có video WebM thử nghiệm trong bucket private. Giữ cùng node nền và cùng đối tượng CSS animation khi chuyển sang hồ sơ. Kiểm tra bật/tắt, tải lại giữ thiết lập, reduced motion, mô phỏng `visibilitychange`, pointer và nền video đục. Viewport Student 360/390/768/1440 px không xuất hiện cuộn ngang của trang. Menu di động đóng bằng Escape và trả focus. Chrome kiểm tra thêm nền theo đúng vai trò trên danh sách khóa Instructor và bảng danh mục Admin ở desktop và 390 px. Tương phản thấp nhất trong các cặp token nền tối và chữ của banner/panel kiểm tra đạt 9,74:1. Trang chủ công khai rời khung nền và theme portal.
- **PASS · Lighthouse và CDP local.** Đo `/student/dashboard` đã đăng nhập trên Chrome Headless 158.0.0.0 và Lighthouse 13.6.0. Hai mẫu cho mỗi build. CLS bằng 0 cả bốn lần. CDP không ghi nhận layout hay thời gian JavaScript trong mẫu idle 5 giây. Không suy luận tốc độ production từ mẫu lab. [Số đo trước/sau](PERFORMANCE_REPORT.md#v3-u13--dashboard-đã-đăng-nhập)

## U12 · Xác nhận email và mở portal

- **PASS (0) · Kiểm tra repo.** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck` và `npm.cmd run build` đều đạt. `npm.cmd test -- --maxWorkers=1 --reporter=dot` đạt 162/162 ca trong 19 file, 240,55 giây. Chạy thêm `npm.cmd test -- src/features/auth/auth-flow.test.tsx --maxWorkers=1 --reporter=dot` sau khi tách bundle callback đạt 63/63. Build production vẫn cảnh báo chunk chính lớn hơn 500 kB.
- **PASS (0) · Chrome và Mailpit local.** Vite `127.0.0.1:5182`, Supabase `127.0.0.1:64321`, Mailpit `127.0.0.1:64324` trong stack riêng trên Windows. Form Student tạo email tiếng Việt đúng người nhận và chưa tạo phiên. Truy cập link mà chưa bấm xác nhận giữ email chưa xác minh. Sau khi bấm ở tab khác, Student vào dashboard và reload vẫn có phiên. Instructor vào đúng dashboard. Admin mới vào trang chờ, quyết định thật qua RPC và làm mới đưa người được duyệt vào portal. Link dùng lại và link quá hạn bị từ chối. Gmail không khớp không cài phiên vào tab và URL bảo vệ dẫn về login. Tab có tài khoản cũ không dùng token của người khác.
- **PASS (0) · Gửi lại và phân tách recovery.** Từ tab mới, nhập Gmail tại `/auth/check-email`, nhận link Mailpit mới sau khi link cũ hết hạn và vào được portal. Đưa token recovery thật vào handler signup bị từ chối. Link recovery gốc mở `/reset-password` trong tab đã gửi yêu cầu qua PKCE. Thao tác đổi mật khẩu của phiên recovery được kiểm thử bằng Vitest, chưa đổi mật khẩu trong lượt Chrome này.
- **PASS (0) · Docker và routing.** `GET /auth/confirm` trên Nginx Docker trả SPA HTTP 200 với `Referrer-Policy: no-referrer` và `Cache-Control: no-store`. Quy tắc Vercel khớp route khi đọc cấu hình tĩnh. Vercel hosted chưa được kiểm thử trong U12.
- **FAIL trước sửa → PASS local · Dọn fragment khi mở lại link.** Chrome tái hiện một lần mở link mới trên cùng trang vẫn giữ fragment vì native hash navigation có thể tái dùng history key. Callback hiện bắt `hashchange` và thay lượt xác nhận. Lượt Chrome sau sửa dọn được fragment ở cả hai lần mở. Tác vụ lint cũng đã sửa cách đăng ký xử lý form để tránh đọc ref trong render.
- **NOT RUN · Hosted.** Chưa gửi Gmail thật, kiểm tra theo dõi link của nhà gửi, scanner thực tế hay nhiều thiết bị vật lý. Hai tab độc lập đã được thử local. SMTP, template và URL production chưa bị thay đổi.

## U11 · Đăng ký và duyệt Admin

- **PASS (0) · Vitest chọn lọc.** `npx.cmd --no-install vitest run src/app/app.test.tsx src/features/auth/auth-flow.test.tsx --maxWorkers=1 --reporter=dot` đạt 64/64 ca, 2 file. Gồm ba form, gửi lặp, lỗi theo field, pending refresh và từ chối/đăng xuất.
- **PASS (0) · Kiểm tra repo.** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck` và `npm.cmd run build` đều thoát 0. Vite vẫn cảnh báo chunk chính vượt 500 kB sau minify.
- **PASS (0) · Toàn bộ Vitest.** `npm.cmd test -- --maxWorkers=1 --reporter=dot` đạt 148/148 ca, 19 file, 237,74 giây. Hai biến browser Supabase được đặt trống trong tiến trình test để tách khỏi backend hosted.
- **PASS (0) · Migration và tích hợp.** Supabase CLI 3.5.0 và Docker 29.6.2 trên Windows. Trên stack cô lập có V2 và Mailpit, chạy `node supabase/scripts/admin-registration-local.mjs prepare-v2`, `supabase migration up --local` và `node supabase/scripts/admin-registration-local.mjs verify-u11`. Migration `20261205000100` được áp vào PostgreSQL local `127.0.0.1:63322`. Các ca đạt gồm xác minh thư local, duy trì UUID và vai trò của Admin gốc, Student và Instructor, từ chối domain sai, thiếu điều khoản và bí danh Gmail dành riêng, signup trùng giữ quyền cũ, chặn tài khoản chưa xác minh, anon/Student/Instructor/applicant bị từ chối RPC, PATCH và metadata không nâng quyền, từ chối phiên Admin quá cũ, duyệt/từ chối và audit một lần.
- **PASS (0) · Chrome headless qua CDP.** `/register`, ba form đăng ký và `/login` hiển thị tại 375/768/1440 px. Kiểm tra chiều rộng document, liên kết vào ba form, label, không có role picker và Tab chuyển từ Gmail sang mật khẩu. Chạy thêm Vite với Supabase local. Qua form login thật, Admin gốc và người được duyệt mở được hàng đợi với trạng thái rỗng sau xử lý. Người bị từ chối vào đúng trang trạng thái và không được đưa vào dashboard Admin.
- **BLOCKED · Hosted.** Chưa áp U11 lên remote, chưa kiểm thử Gmail thật, phiên Admin AAL2 hoặc CAPTCHA trên môi trường phát hành. Cần owner kiểm tra SMTP, trạng thái Admin gốc, cờ Instructor và rate limits của project đích. `prepare-v2` chỉ được chạy trên stack test cô lập, với mail catcher local.

## Audit lại U10

- **PASS (0) · Kiểm tra repo.** `npm.cmd run lint`, `npm.cmd run format:check`, `npm.cmd run typecheck`, `npm.cmd run build` và `npm.cmd test -- --maxWorkers=1 --reporter=dot` đều thoát 0. Vitest đạt 144/144 ca trong 19 file, 115,17 giây. Vite còn cảnh báo chunk vượt 500 kB.
- **PASS · Phạm vi và nguồn.** Đối chiếu brief U10, diff, Router, hồ sơ, Auth SDK `2.119.2`, source PKCE, RLS, Storage và PWA. Fe_skill bản clone và GitHub `main` khớp `3540e15924d7c653101ae8d4e47df546a7615491`. Đã kiểm tra 44 liên kết tương đối và 3 anchor trong 5 tài liệu V3.
- **PASS sau sửa · Kế hoạch rollback.** Bổ sung chuyển ngược template sau cutover token-hash. Giữ handler tương thích đến khi hết TTL của link đã gửi hoặc dùng quy trình resend nếu handler phải tắt vì lỗi. Ghi rõ cách bảo vệ định danh Admin khi đưa brief riêng tư vào repo công khai. [Luồng Auth](V3_AUTH_FLOW.md#u12--callback-và-định-tuyến) · [Bảo mật](V3_SECURITY.md)
- **FAIL trước sửa → PASS · Format tài liệu V3.** Kiểm tra toàn repo bỏ qua `docs/` theo `.prettierignore`, nên lần audit này dùng `prettier --check --ignore-path <file-rỗng>` và phát hiện lỗi định dạng trong cả năm tài liệu V3. Đã định dạng riêng năm file này và kiểm tra lại đạt. Cùng lệnh vẫn thấy khác biệt ở các mục lịch sử ngoài U10 trong `PROGRESS.md`; không định dạng lại các mục đó.
- **PASS · Hosted chỉ đọc.** Kiểm tra lại 11 migration, identity dành riêng đã xác minh, 0 Admin active, 0 bucket avatar và đăng ký Instructor đóng. Endpoint Auth Settings trả 200, signup toàn cục đang bật. Không đổi dữ liệu hay cấu hình hosted.
- **NOT RUN · Nghiệm thu U11–U17.** Audit U10 kiểm tra kế hoạch và baseline. Chưa diễn tập migration V3, tạo phiên token-hash, gửi OTP hoặc chạy E2E V3. Production chưa có Admin active để duyệt yêu cầu Admin công khai khi tới U11.

## U10 · Sửa format toàn repo

- **PASS (0) · `npm.cmd run format:check`.** Git for Windows đang dùng `core.autocrlf=true` ở cấp hệ thống. Prettier dùng mặc định LF, nên checkout CRLF làm báo lỗi hàng loạt. Đặt `endOfLine: "auto"` trong `.prettierrc.json` và bổ sung đúng một dòng trống trong brief V3. Prettier kiểm tra cùng nội dung mẫu `package.json` ở cả dạng LF lẫn CRLF đều đạt. Nội dung brief giữ nguyên.
- **PASS (0) · Hồi quy.** `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build` và `npm.cmd test -- --maxWorkers=1 --reporter=dot` đều thoát 0. Vitest đạt 144/144 ca trong 19 file, 86,66 giây. Build giữ cảnh báo chunk vượt 500 kB.

## 2026-12-05 · U10 baseline

Windows/PowerShell, branch `main`, HEAD `16a4443`. Bảo toàn thay đổi tài liệu V2 và brief V3 do workspace có sẵn. Baseline chạy khi chưa sửa source runtime. Test đặt hai biến browser Supabase trống riêng cho tiến trình test để không dùng production và không gửi thư thật.

- **PASS (0) · Baseline.** `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build` đạt. Vite tiếp tục báo có chunk vượt ngưỡng 500 kB.
- **PASS (0) · Vitest.** `npm.cmd test -- --maxWorkers=1 --reporter=dot` đạt 144/144 ca trong 19 file, 76,78 giây.
- **FAIL (1) · Format toàn repo.** `npm.cmd run format:check` báo 85 file lúc baseline. Khi dùng `--end-of-line auto`, chỉ còn `LearnHub_V3_Upgrade_Prompts_Final_VI.md`, file brief chưa tracked có sẵn. Giữ tài liệu nguồn như lúc nhận. Kiểm tra riêng tài liệu U10 ở bên dưới.
- **PASS (0) · Tài liệu U10.** Prettier với `--end-of-line auto` đạt cho tám file tài liệu mới hoặc cập nhật. Kiểm tra 41 liên kết tương đối trong năm tài liệu V3, `git diff --check` và diff phạm vi đều đạt.
- **PASS · Nguồn Fe_skill.** Bản clone và GitHub API trùng SHA `3540e15924d7c653101ae8d4e47df546a7615491`. Đã đọc các phần liên quan trong `SKILL.md` cho form, motion, dashboard, lớp nội dung học và trạng thái tương tác. Path và ánh xạ nằm trong kế hoạch. [Kế hoạch](V3_PLAN.md#nguồn-fe_skill-đã-đối-chiếu)
- **PASS · Auth production chỉ đọc.** Supabase CLI đối chiếu 11 migration, 1 identity xác minh trong cấu hình dự trữ, 0 Admin active, cờ Instructor đóng và 0 bucket avatar. Auth giữ Confirm email, URL/redirect production và custom SMTP. Email OTP hiện 8 chữ số; secure password change và yêu cầu mật khẩu hiện tại đều tắt. Chưa đo độ dài nonce thật hoặc hành vi phiên mới/cũ.
- **NOT RUN · Local/staging, browser và OTP.** Docker daemon không khả dụng cho local Supabase. Không chạy tích hợp ghi dữ liệu, Mailpit E2E, reset/reauth, staging SMTP, responsive hoặc hiệu năng mới vì U10 là audit/kế hoạch và chưa có stack thử V3. Production chỉ được đọc.

## U10 · Đối chiếu tiêu chí nghiệm thu

- **PASS · Phạm vi.** Bảng route V2, điều kiện dừng/đối soát migration và checklist production đối chiếu với source. Thay đổi nằm trong tài liệu. Kiểm tra 44 liên kết tương đối trong năm tài liệu V3.
- **PASS (0) · Chạy lại.** `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build`, Prettier cho năm tài liệu V3 và `git diff --check`. Vitest `npm.cmd test -- --maxWorkers=1 --reporter=dot` đạt 144/144 ca trong 19 file, 70,77 giây.
- **FAIL (1) · Format toàn repo.** `npm.cmd run format:check` vẫn báo 85 file baseline. Giữ brief V3 và kiểu xuống dòng của các file ngoài phạm vi.

## Ma trận theo phase

| Phase | Kiểm thử cần chạy                                                                                         | Hiện trạng                       |
| ----- | --------------------------------------------------------------------------------------------------------- | -------------------------------- |
| U10   | Baseline, invariant dữ liệu, auth inventory, nguồn Fe_skill, tài liệu tương thích                         | Đã thực hiện, có giới hạn ở trên |
| U11   | Ba vai trò, signup trùng, reserved identity, request pending/denied/approved, role tamper, RLS            | PASS local, hosted BLOCKED       |
| U12   | Native session, route theo role, token/link cũ, thiếu verifier, tab mới, scanner, URL sạch, nhầm identity | PASS local, hosted NOT RUN        |
| U13   | Khung portal, lesson/quiz, 360/390/768/1440, keyboard, motion, menu/modal, hiệu năng                      | PASS local, có giới hạn đo       |
| U14   | Profile từng role, sửa/xóa/refresh, A/B, Admin hạn chế trường, không lộ PII qua catalog                   | PASS local                       |
| U15   | Avatar owner, MIME/size/crop, stale signed URL, thay ảnh lỗi, PWA/logout                                  | PASS local                       |
| U16   | Nonce/email OTP, số 0 đầu, direct API phiên mới/cũ, mật khẩu hiện tại, recovery, rate limit               | PASS local, hosted NOT RUN        |
| U17   | Tích hợp E2E V1/V2/V3, đo trước/sau, offline và release/rollback rehearsal                                | Tích hợp local PASS, hosted BLOCKED |
## U17 hosted cutover evidence (2026-12-06)

| Check | Status | Evidence |
| --- | --- | --- |
| Five V3 migrations | PASS | Supabase CLI dry-run listed the five pending versions; approved push applied all five and migration ledger matched local through `20261206000100`. |
| Trusted root Admin bootstrap | PASS | `private.bootstrap_admin` returned `true`; read-only counts were 2 Auth users, 2 profiles, 1 active Admin, 1 reserved binding and 1 private avatar bucket. |
| Avatar Edge Function | PASS | `profile-avatar` deployed to the approved production project; no secret values were emitted. |
| Auth redirect allowlist | PASS | Only `/auth/callback`, `/auth/confirm` and `/reset-password` were added; undeclared SMTP/confirmation settings were left unchanged. |
| Vercel primary alias | PASS | `vercel promote` succeeded for the V3 deployment; alias listing maps `learnhub-omega.vercel.app` to that deployment. `vercel curl` returned HTTP 200 and security headers. |
| Real mailbox and production business flows | NOT RUN | No Gmail signup, production RLS A/B, avatar upload, quiz, MFA or full browser E2E was executed. Deployment Protection also limits direct public smoke evidence. |
| Backup/restore readiness | BLOCKED | Provider reported no physical backup/PITR artifact. Encrypted logical metadata backup exists; Storage object bytes and a completed isolated restore rehearsal remain unverified. |
