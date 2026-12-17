# Triển khai LearnHub

## V5.1.5 · Giao diện sự kiện

Migration `20261217000100_event_themes.sql` phụ thuộc migration V5.1.4 trước đó trong ledger. Trước khi áp dụng trên staging/hosted, xác nhận đúng project ref, trạng thái backup/restore, và bản migration đã chạy. Migration thêm bảng singleton `public.event_theme_settings`, audit private, RPC Admin `set_event_theme` và thêm bảng vào publication `supabase_realtime` nếu chưa có; không xóa/recreate publication. Kiểm tra RLS: Student/Instructor đọc được cấu hình nhưng không cập nhật trực tiếp hay gọi RPC thành công; Admin đổi theme bằng version hiện hành, version cũ bị từ chối. Từ ba phiên trình duyệt riêng, đo đổi theme trên Student/Instructor khi Realtime kết nối và khi fallback 30 giây; thử default, bốn chủ đề, quiz, dark/light và reduced motion. Đặt theme về `default` bằng RPC Admin nếu cần hoàn tác phần hiển thị. Frontend cũ bỏ qua bảng mới; giữ schema và audit khi rollback artifact. Chưa áp dụng migration hoặc deploy trong lượt triển khai source này. [Báo cáo](V5_1_5_TEST_REPORT.md)

Phase 11 chuẩn bị artifact Vite, Docker, GitHub Actions và Vercel. U09 chuẩn bị bàn giao V2. **Trạng thái phát hành hosted: BLOCKED.** Chưa có project đích, bản sao lưu của DB hiện tại đã restore, hoặc bằng chứng Gmail nhận và hoàn tất PKCE trên staging được phê duyệt. Phần hosted dưới đây là runbook để owner duyệt. Mỗi lần apply remote, deploy hay restore cần phê duyệt cho đúng môi trường.

## Cấu hình build

| Biến | Giá trị |
| --- | --- |
| `VITE_SUPABASE_URL` | Origin HTTPS của dự án Supabase, không có path hoặc query. |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Publishable key của cùng dự án, bắt đầu bằng `sb_publishable_`. |
| `VITE_AUTH_RECOVERY_ENABLED` | Mặc định `false`. Đặt `true` sau khi thử quy trình gửi email và reset password trên môi trường đích. |
| `VITE_AUTH_PROFILE_CODE_ENABLED` | Cờ build cho hộp thoại dùng mã khôi phục từ hồ sơ. Bật sau khi kiểm tra nhánh thư Recovery trên môi trường đích. |
| `VITE_AUTH_EMAIL_OTP_LENGTH` | Độ dài mã mà giao diện dùng khi cờ OTP hồ sơ bật. Đối chiếu với thiết lập Email OTP của Supabase. |
| `VITE_AUTH_EMAIL_INBOX` | Tùy chọn giao diện công khai. `gmail` hiện lối tắt Gmail, còn để trống dùng hành vi mặc định. Biến này không cấu hình SMTP. |

Vite đọc các giá trị lúc build. Dùng `.env.local` cho máy phát triển và Environment Variables phù hợp từng môi trường trên Vercel. Chỉ các giá trị công khai ở bảng trên được đưa vào browser bundle hoặc Docker build args. Giữ service role key, mật khẩu database, SMTP credential và access token ở phía vận hành. Khi đổi biến, tạo artifact mới. [Vite env](https://vite.dev/guide/env-and-mode) · [Supabase API keys](https://supabase.com/docs/guides/api/api-keys)

- **Local** dùng Supabase và Mailpit trên stack cách ly cho demo và kiểm thử. Cấu hình hiện tại có thể bật Gmail SMTP. Trước khi chạy fixture, đặt `[auth.email.smtp].enabled = false` trong bản sao config của stack thử, giữ `[auth.email].enable_confirmations = true` và xác nhận thư thử xuất hiện trong Mailpit. Với Vite dev, dùng origin thống nhất `http://127.0.0.1:5173` hoặc `http://localhost:5173`. Production build và Docker yêu cầu Supabase origin HTTPS.
- **Staging** dùng project Supabase độc lập, dữ liệu tổng hợp hoặc bản sao đã được duyệt và xử lý riêng tư. Gán env Preview cho branch/origin được chỉ định. Site URL là origin staging cố định, chỉ allowlist callback chính xác.
- **Production** dùng project, publishable key, domain HTTPS và Site URL riêng. Đối chiếu tên project ở cả Vercel và Supabase để tránh nối nhầm backend. Giữ secret ngoài các biến `VITE_*`, Docker build args, Git và ảnh demo. Hai giá trị Supabase duy nhất cho browser là URL và publishable key.

## Supabase Auth và database

1. Đặt **Site URL** bằng origin HTTPS của app. Thêm chính xác `<app-origin>/auth/callback` vào Redirect URLs của từng môi trường. Preview cần origin được duyệt và backend tương ứng. Mở link email trên cùng browser đã bắt đầu luồng PKCE. Xác nhận signup, login, callback và reset password với email thực của môi trường thử nghiệm. [Supabase Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls)
2. Trên stack local cách ly, chạy `supabase start`, `supabase migration list --local`, `supabase migration up --local` nếu có migration mới và `supabase db lint --local --schema public,private --fail-on error`. Dùng `npm run test:authority:local` trên stack V2 sạch theo [hướng dẫn](AUTH_V2.md#chạy-kiểm-thử-u03-local). Script cần bootstrap Admin hư cấu của riêng nó. Giữ `test:backend:local` cho checkout và schema V1. Signup V2 có flow Student và Instructor tách biệt. Instructor chỉ mở khi cờ server được bật.
3. Owner đối chiếu Confirm email, SMTP, tên miền gửi đã xác minh, template xác nhận/reset và chống viết lại link ở [hướng dẫn email](EMAIL_SETUP.md). Chạy một lần xác nhận PKCE Gmail được phép trên staging cho mỗi loại đăng ký. Kết quả Mailpit và Gmail local được ghi riêng.
4. Kiểm tra RLS bằng publishable key và phiên tương ứng. Anonymous chỉ đọc danh mục đã publish. Student B bị từ chối khi đọc tiến độ, kết quả hoặc media của Student A. Instructor B bị từ chối sửa khóa của Instructor A. Student và Instructor bị từ chối gọi RPC quản trị. Quiz dùng điểm từ server, giữ answer key ngoài payload học viên. Kiểm tra JWT cũ khi tài khoản bị khóa. [Quyền truy cập](ROLE_PERMISSIONS.md)

## Kế hoạch migration và bản sao lưu U09

### Kiểm tra trước khi chọn thời điểm triển khai

1. Owner chỉ định đúng project ref cho từng môi trường, quyền thao tác, người duyệt, thời hạn bảo trì và đầu mối rollback. Trong quyền đọc đã duyệt, chụp danh sách versions ứng dụng và remote, xác định lệch schema. Nếu lịch sử lệch hoặc đã có migration được áp ngoài repo, dừng để giải quyết nguyên nhân trước khi lên lịch chạy.
2. Ghi số Auth identities, profile theo role, đối chiếu profile thiếu và số khóa sở hữu, ghi danh, tiến độ, attempt và review. Xác nhận chính xác một Admin hoặc kế hoạch bootstrap nếu hiện có 0. Nhiều Admin dừng migration U03 nguyên tử. Duyệt UUID và mailbox đã xác minh trong kênh vận hành riêng. Kiểm kê client cũ còn gọi RPC đổi quyền Instructor.
3. Chọn snapshot/PITR theo khả năng project. Ghi timestamp UTC, mức mất dữ liệu chấp nhận và thời gian khôi phục mục tiêu. Giữ backup có mã hóa và truy cập hạn chế. Bao gồm dữ liệu Auth, LMS, schema chính sách/quyền, migration ledger, Auth URL/template/flags và danh mục tham chiếu secret để cấu hình lại. Bản sao DB chỉ chứa metadata Storage, cần sao lưu/xác minh khả năng restore object bytes của bucket `lesson-media` riêng.
4. Khôi phục bản sao vào project cách ly trước khi chọn cửa sổ phát hành. Tắt gửi mail ra ngoài và integrations ngoài mục tiêu. Xác minh profile UUID, role, quyền sở hữu, số bản ghi và media; kiểm tra tải object riêng qua quyền ký URL. Lưu artifact Vercel đã duyệt hoặc Docker digest tương thích để có thể quay lại. [Supabase Backups/PITR](https://supabase.com/docs/guides/platform/backups) · [Khôi phục sang project mới](https://supabase.com/docs/guides/platform/clone-project)

`supabase db dump` mặc định bỏ schema do Supabase quản lý, gồm Auth và Storage. Nếu dùng backup logic, theo đúng hướng dẫn backup/restore cho role, schema, dữ liệu, migration ledger và thành phần managed. Không xem một file dump public là backup đầy đủ. [Supabase CLI](https://supabase.com/docs/reference/cli/introduction) · [Backup logic và restore](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore)

### Trình tự dự kiến, chờ duyệt trên từng môi trường

1. Dùng checkout bất biến đã qua CI. Sau khi owner cấp quyền kiểm tra project đích, dùng `supabase link --project-ref <APPROVED_PROJECT_REF>`, `supabase migration list` và `supabase db push --dry-run`. Đối chiếu ref, baseline và đúng versions. Với V1 đã đủ schema, thứ tự dự kiến là `20261203000100` nguồn quyền và singleton Admin, `20261203000200` Gmail cho signup mới và `20261203000300` quyền portal và thu hồi RPC đổi role. Database trống cần toàn bộ chuỗi migrations. Không sửa file đã áp dụng hoặc sửa migration history như cách xử lý drift mặc định. [Supabase CLI migration](https://supabase.com/docs/reference/cli/supabase-db-push)
2. Chỉ trong cửa sổ đã duyệt và sau khi đối chiếu backup, tạm dừng signup ở Auth. Lệnh áp dụng dự kiến là `supabase db push` trên project ref đã xác minh. Configure reservation bằng `ADMIN_EMAIL` trong session PostgreSQL tin cậy. U03 từ chối signup khi thiếu cấu hình reservation. Giữ `instructor_signup_enabled=false` cho tới khi frontend V2 và email đạt kiểm thử. Verify Admin đã xác minh bằng UUID chính xác, không auto-confirm hay gán role qua metadata. [Bootstrap Admin](AUTH_V2.md#bootstrap-admin-từ-môi-trường-vận-hành)
3. So sánh lại ledger, số đếm và UUID, chạy smoke Auth/RLS và xác nhận signed media. Chỉ dùng artifact tương ứng đã duyệt. Trên staging đã được duyệt, mở signup Student và bật cờ Instructor trong cửa sổ thử để kiểm tra hai luồng Gmail PKCE, sau đó trả các cờ về trạng thái đã duyệt. Production giữ Instructor đóng đến khi kết quả staging đạt và owner phê duyệt. Mở signup trên production theo quyết định riêng của owner sau smoke.

## Phát hành V3 U17

1. Owner xác nhận project ref staging, origin HTTPS, quyền thao tác, người duyệt và thời điểm cutover. Lưu artifact cũ và template Auth hiện hành. Tạo snapshot/PITR và bản sao object của `lesson-media` và `avatars` nếu có. Restore sang project cách ly, tắt các tích hợp gửi ra ngoài và đối chiếu Auth UUID, profile/role, enrollment, quiz, moderation, audit và object bytes.
2. Trên checkout được duyệt, chạy `supabase link --project-ref <APPROVED_PROJECT_REF>`, `supabase migration list` và `supabase db push --dry-run --remote`. Kiểm tra admin root đã xác minh có đúng UUID và audit bootstrap. Nếu hệ V2 có Admin nhưng chưa chứng minh được nguồn quyền root, dừng tại đây. Nếu có schema drift, giải quyết drift trước khi áp dụng. [CLI Supabase](https://supabase.com/docs/reference/cli/introduction)
3. Trong cửa sổ được duyệt, tạm đóng signup và chạy `supabase db push --remote`. Trên nền V2 đủ schema, đối chiếu lần lượt `20261205000100` yêu cầu Admin, `20261205000200` hồ sơ riêng, `20261205000300` projection catalog, `20261205000400` upload avatar và `20261206000100` khóa Admin được ủy quyền qua Auth. Database mới cần toàn bộ chuỗi. Đối chiếu ledger và số đếm sau migration, rồi chạy `supabase functions deploy profile-avatar --project-ref <APPROVED_PROJECT_REF>`. Kiểm tra quyền UUID, xác minh JWT và bucket private trước khi dùng form upload. Các biến runtime `SUPABASE_URL`, `SUPABASE_ANON_KEY` và `SUPABASE_SERVICE_ROLE_KEY` thuộc Edge Runtime. Giá trị secret giữ ở Supabase. [Cấu hình function](../supabase/config.toml)
4. Trong Dashboard, vào Authentication → URL Configuration để đặt Site URL đúng HTTPS origin staging/production và thêm chính xác `/auth/callback`, `/auth/confirm`, `/reset-password`. Giữ callback V2 trong cửa sổ chuyển tiếp. Trong Sign In / Providers kiểm tra Email và Confirm email. Ở Emails cấu hình Custom SMTP với sender đã xác minh và template Confirm Signup/Recovery/Reauthentication từ repo. Thử gửi từ provider tới inbox staging được duyệt, kiểm tra link và mã riêng. Giữ bí mật sender trong Dashboard hoặc môi trường vận hành; `LEARNHUB_GMAIL_SMTP_USER` và `LEARNHUB_GMAIL_SMTP_APP_PASSWORD` chỉ dành cho cấu hình CLI local sử dụng Gmail, còn `ADMIN_EMAIL` thuộc quy trình bootstrap tin cậy. [URL Auth](https://supabase.com/docs/guides/auth/redirect-urls) · [SMTP](https://supabase.com/docs/guides/auth/auth-smtp) · [Template](https://supabase.com/docs/guides/auth/auth-email-templates)
5. Trên Vercel, build staging với đúng scope env, dùng `npm ci`, `npm run build` và output `dist`. Đặt cờ OTP hồ sơ tắt cho rollout đầu nếu cấu hình email chưa nghiệm thu. Mỗi lần đổi biến build phải tạo artifact mới. Kiểm tra headers ở deep links, ba luồng xác nhận, Admin pending/approved, MFA đã duyệt, reset/OTP, RLS, avatar và Cache Storage. Mở signup theo phạm vi được owner duyệt. Production chỉ làm lại cùng checklist sau khi staging đạt và owner duyệt riêng. Preview kết nối Supabase staging cần build lại với env production trước khi chuyển traffic. [Vercel](https://vercel.com/docs/frameworks/frontend/vite)
6. Nếu cần rollback, đóng signup và tắt cờ OTP bằng artifact tương thích. Quay lại artifact đã duyệt cùng template tương thích với callback của artifact đó. Giữ nguyên DB và audit khi xử lý lỗi UI/SMTP. Với lỗi dữ liệu, dùng migration bù đã thử hoặc restore bản sao sang project cách ly, xác định bản ghi mới phát sinh rồi mới cutover. Xác minh worker và callback sau rollback. U17 chỉ thay guard qua migration tiến tới, giữ nguyên các bản ghi và ledger. Nếu phải hoàn tác guard, dùng migration bù đã review và kiểm tra ảnh hưởng lên các Admin đang bị khóa trước khi áp dụng. [Rollback Vercel](https://vercel.com/docs/instant-rollback)

## Phát hành V4 U18–U24

V4 thay OTP trong hồ sơ bằng recovery link. Trước khi cho phép build mới, owner cần xác nhận project ref, origin HTTPS thực, migration history, backup/restore và alias Vercel. Giữ cùng quyền RLS/backend V3; V4 không có migration. Cập nhật Supabase Auth Site URL và allowlist `/auth/confirm`, `/auth/recovery`, `/auth/callback` cho link cũ. Dùng template Confirm Signup và Recovery từ repo, bật Confirm email, kiểm tra SMTP/sender, Secure password change, Auth Logs và link tracking trên staging được duyệt. Build với `VITE_AUTH_RECOVERY_ENABLED=true` chỉ sau khi kiểm thử Mailpit và staging đạt. Kiểm tra deep link, `no-store`/`no-referrer`, recovery từng vai trò và sign out trước khi đổi traffic. Rollback dùng artifact và template tương thích; không chỉnh hosted Auth hay deploy khi chưa được owner duyệt. [Báo cáo V4](V4_AUTH_ADMIN_REPORT.md)

## Phát hành V5.1 · Recovery OTP

V5.1.1: đối chiếu [báo cáo và hướng dẫn đồng bộ Reset Password hosted](V5_1_1_TEST_REPORT.md). Project đích `goerbklmywzxizqyvann` hiện cấu hình mã 8 chữ số; chỉ thay body template recovery sau khi sao lưu và có inbox thử được phép. Không đẩy toàn bộ `config.toml` local lên hosted.

Frontend V5.1 nhận cả mã nhập trong cùng tab và link recovery V4 còn hạn. Trước khi đổi template hosted, lưu subject/body Reset password hiện hành và xác minh đúng project Supabase, `otp_length`, expiry, resend limit, SMTP, Secure password change và alias Vercel. Trên local Docker/Mailpit hoặc staging được duyệt, thay riêng Reset password bằng [template OTP](../supabase/templates/recovery.html), gửi mã tới tài khoản thử, kiểm tra verify, đổi mật khẩu, đăng nhập lại và các trường hợp mã sai/dùng lại. Confirm signup, Magic link và Reauthentication không đổi.

Chỉ sau khi có bằng chứng provider, cập nhật subject/body Reset password hosted và smoke với inbox thử được phép. Nếu thất bại, phục hồi template link V4 đã lưu và promote artifact V5 tương thích; không đổi migration hay RLS. Đừng xem screenshot/response fixture là bằng chứng mail thật. [Báo cáo V5.1](V5_1_TEST_REPORT.md)

## V5.1.4 · Nội dung bài học

Trước khi phát hành, xác minh project ref, domain HTTPS, migration ledger đến `20261206000100`, backup/restore và các bucket hiện có theo checklist bên dưới. Chạy migration `20261216000100_lesson_content.sql` trên local hoặc staging được duyệt; kiểm tra dữ liệu bài học cũ, hai RPC `save_lesson` và `save_lesson_content`, bucket `lesson-files` riêng tư, và chính sách Storage với Instructor A/B, Student đã/chưa ghi danh và Admin reviewer. Kiểm tra tệp PDF/PPTX/DOCX hợp lệ, giới hạn 20 MB và từ chối MIME khác. Sau khi nghiệm thu và owner duyệt, áp migration trên project ref đã xác minh trước khi đưa frontend V5.1.4 lên Vercel. Không đổi Auth/OTP hoặc đẩy toàn bộ `supabase/config.toml` trong đợt này.

Nếu frontend lỗi trước khi có bài học kiểu mới, có thể quay về artifact cũ để đọc bài văn bản/video cũ; không xóa cột hoặc object mới để tránh mất dữ liệu. Sau khi đã có bài chỉ dùng YouTube/tài liệu, artifact cũ không hiển thị đủ nội dung; cần tạm dừng xuất bản và sửa tiến thay vì xem rollback giao diện cũ là đủ. Nếu Storage/RLS lỗi, dừng phát hành và dùng migration bù đã thử trên bản sao. Kiểm tra lại bài học văn bản, video riêng, YouTube, tài liệu, tệp đính kèm, hoàn thành bài và quiz sau khắc phục. [Báo cáo V5.1.4](V5_1_4_TEST_REPORT.md)

## Vercel

Sau khi được phê duyệt, dùng Dashboard **Settings → Build and Deployment**, **Environment Variables** và **Domains** của đúng dự án. Chọn Vite, Node 24, Install Command `npm ci`, Build Command `npm run build` và Output Directory `dist`. Xác minh domain, TLS và scope Production/Preview, rồi đối chiếu origin với Auth. Kiểm tra quy tắc deploy tự động của tích hợp Git trước khi kết nối repo hoặc push. [Vite trên Vercel](https://vercel.com/docs/frameworks/frontend/vite) · [Vercel env](https://vercel.com/docs/environment-variables)

[Cấu hình Vercel](../vercel.json) ưu tiên tệp tĩnh, chặn fallback cho asset/API thiếu và dùng SPA fallback cho các route app. Callback và route recovery có `no-store` / `no-referrer`, kể cả dạng có slash cuối. Hosted smoke phải kiểm tra thực tế các header, deep links, callback với tham số tổng hợp và việc không thu URL thô chứa code vào log/analytics.

GitHub Actions chỉ chạy kiểm tra quality trên push và pull request. Job dùng Node 24, npm lockfile và cache tải dependency của npm. Job không cần cấu hình Supabase. Build CI kiểm tra artifact, gồm trạng thái lỗi cấu hình khi thiếu env. Trước khi đưa lên môi trường thật, xác nhận bản build được cấu hình đầy đủ mở được trang chủ và gọi được Supabase.

## Docker

```sh
docker build --build-arg VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co --build-arg VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_PUBLIC_KEY -t learnhub:local .
docker run --rm -p 127.0.0.1:8080:8080 learnhub:local
```

Thay các placeholder bằng cấu hình công khai của môi trường được duyệt. Stage cuối chỉ đọc artifact `dist` qua Nginx, chạy bằng user `nginx` trên cổng 8080. Nginx revalidate shell và worker, cache lâu các tệp có hash dưới `/assets/`, trả 404 cho static asset không tồn tại và rewrite đường dẫn app về `index.html`. Access log bỏ query string và Referer để tránh ghi mã Auth callback. Khi phục vụ ngoài máy local, đặt HTTPS ở reverse proxy hoặc ingress để Service Worker hoạt động.

## PWA và kiểm tra sau triển khai

1. Kiểm tra tải trực tiếp và refresh tại `/courses`, một route riêng, `/auth/callback` và một route không có trong app. Xác nhận thiếu JS/icon trả 404, manifest được Chrome đọc và `/sw.js` là JavaScript với cache revalidation.
2. Dùng các account thử nghiệm được duyệt để kiểm tra đăng nhập, đăng xuất, URL bị giới hạn theo role, Instructor gửi review, Admin duyệt và Student enroll, hoàn thành lesson, nộp quiz. Kiểm tra kết quả sau refresh và thử truy cập chéo tài khoản như trên.
3. Chrome DevTools → Application. Xác nhận worker điều khiển trang và Cache Storage chỉ có tệp build công khai. Login, mở media riêng, nộp quiz rồi đổi tài khoản. Kiểm tra Cache Storage sau các thao tác và xác nhận không có endpoint Auth, RPC, URL ký, payload quiz hoặc tiến độ học.
4. Đặt browser offline sau khi worker đã điều khiển. Refresh đường dẫn bài học hoặc kết quả. Màn hình ngoại tuyến hiển thị hướng dẫn kết nối lại. Backend, media và các thao tác ghi cần mạng. Một tab đang mở có thể giữ dữ liệu trong bộ nhớ của tab; Service Worker không lưu nó vào Cache Storage hoặc xếp hàng thao tác.
5. Đưa artifact mới lên môi trường thử nghiệm, để Chrome kiểm tra update. Bản mới chờ khi tab còn chạy bản cũ. Đóng các tab đang dùng worker rồi mở lại. Kiểm tra chỉ cache tĩnh của phiên bản đang phục vụ còn lại. [Vòng đời Service Worker](https://web.dev/articles/service-worker-lifecycle)

Worker precache tải tệp tĩnh công khai bằng request không gửi thông tin xác thực. Preview có Deployment Protection có thể chặn bước này. Dùng môi trường thử nghiệm được phê duyệt có thể phục vụ các tệp tĩnh công khai khi xác minh PWA.

## Rollback

1. Dừng rollout nếu sai môi trường, lệch UUID/dữ liệu, RLS fail, lỗi callback, mail không tới hoặc user sai quyền. Owner có thể tạm đóng signup trong Auth và giữ cờ Instructor tắt trong quy trình vận hành đã duyệt. Lưu mốc lỗi và dữ liệu phát sinh, bỏ thông tin nhận diện và mã.
2. Với lỗi frontend, trở về artifact Vercel hoặc Docker digest đã xác minh tương thích với schema mới. V1 vẫn đọc khóa, ghi danh và quiz hiện có. RPC đổi role của V1 bị từ chối có chủ đích sau U07. Giữ điều kiện verified/active, tài khoản blocked, singleton Admin, bảo vệ đáp án và tiến độ. Vercel rollback dùng env của artifact trước, vì vậy phải đối chiếu lại project ref và origin. Sau rollback thử Auth, deep links, RLS và vòng đời worker trong tab mới. [Vercel Instant Rollback](https://vercel.com/docs/instant-rollback)
3. Với lỗi SQL, ưu tiên migration bù đã review và diễn tập trên bản sao. Giữ UUID, dữ liệu, audit log và migration ledger. Nếu cần restore DB, owner duyệt điểm khôi phục và khả năng đối soát bản ghi mới hơn snapshot. Đóng luồng ghi trong cửa sổ bảo trì. Khôi phục thử trên project khác, đối chiếu database và media bytes, rồi mới quyết định cutover. Không dùng reset, drop hoặc restore đè production như thao tác rollback mặc định.

## Checklist owner trước phát hành

- [ ] Chốt project Supabase và domain Vercel HTTPS cho từng môi trường. Kiểm tra preview, origin, env và quy tắc auto-deploy.
- [ ] Duyệt backup/PITR, bản sao object Storage, lần restore thử và artifact rollback đã xác minh tương thích. Đối chiếu migration history và kế hoạch bảo toàn dữ liệu ghi mới.
- [ ] Xác minh đúng UUID, vai trò Admin duy nhất và mailbox đã xác nhận. Nếu môi trường yêu cầu MFA, kiểm tra enrollment/challenge và chặn phiên thiếu cấp xác thực trước khi dùng quyền Admin.
- [ ] Bật Confirm email, xác minh sender và nhập custom SMTP trong Dashboard. Thử cả hai flow Gmail qua PKCE và kiểm tra recovery nếu bật trên artifact.
- [ ] Duyệt bằng chứng CI, smoke hosted của ba vai trò, token không lọt vào log, kiểm tra RLS A/B và cache PWA. Ghi quyết định phát hành và người duyệt.

[Báo cáo U09](UPGRADE_V2_TEST_REPORT.md#u09--sẵn-sàng-phát-hành) · [Lộ trình](UPGRADE_V2_PLAN.md) · [Demo ba vai trò](DEMO_SCRIPT.md)
