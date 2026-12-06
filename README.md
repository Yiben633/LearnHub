# LearnHub

LearnHub là nền tảng học trực tuyến bằng tiếng Việt. Instructor soạn khóa và gửi duyệt. Admin kiểm duyệt nội dung. Student ghi danh khóa miễn phí đã xuất bản, học, ghi tiến độ và nhận kết quả quiz do server chấm.

[Hướng dẫn ba vai trò](docs/USER_GUIDE.md) · [Demo 7 phút](docs/DEMO_SCRIPT.md) · [Kiểm thử](docs/TEST_REPORT.md) · [Triển khai và rollback](docs/DEPLOYMENT.md) · [Đề cương báo cáo](docs/FINAL_REPORT_OUTLINE.md)

**V2 · Bàn giao U09.** Có hướng dẫn chạy local và demo ba vai trò với dữ liệu tổng hợp. Phát hành hosted đang **BLOCKED** trong khi chờ owner duyệt môi trường, restore thử bản sao và xác nhận Gmail staging. [Release readiness](docs/UPGRADE_V2_TEST_REPORT.md#u09--sẵn-sàng-phát-hành) · [Checklist owner](docs/DEPLOYMENT.md#checklist-owner-trước-phát-hành) · [Nguồn thiết kế](docs/FE_SKILL_AUDIT.md)

## Chạy local

Yêu cầu npm và Node.js 22.13 trở lên trong nhánh 22, Node.js 24.x hoặc Node.js 26 trở lên. Docker và Supabase CLI cần cho backend local. Dùng Node 24 để khớp GitHub Actions và Docker. Chạy các lệnh ở thư mục gốc của repository.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Mở URL Vite in ra. Catalog dùng `/courses` và chi tiết dùng `/courses/:courseId`. Chuẩn bị bộ dữ liệu và ba tài khoản tổng hợp theo [kịch bản demo V2](docs/DEMO_SCRIPT.md). Đăng nhập bằng Student, ghi danh hoặc mở **Khóa học của tôi**, rồi chọn **Tiếp tục học** để học, ghi hoàn thành và mở quiz. Điểm và lịch sử nằm ở **Kết quả học tập**. Trên PowerShell chặn script, dùng `npm.cmd` thay cho `npm`.

### Cấu hình môi trường

Dev mở được shell khi cả hai biến Supabase để trống. Để chạy nghiệp vụ thật, sao chép `.env.example` thành `.env.local` ở thư mục gốc rồi điền các giá trị sau.

| Biến                            | Local                                    | Production                                                |
| ------------------------------- | ---------------------------------------- | --------------------------------------------------------- |
| `VITE_SUPABASE_URL`             | `http://127.0.0.1:54321`                 | Origin HTTPS của Supabase, không kèm path                 |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Giá trị `PUBLISHABLE_KEY` từ stack local | Publishable key của dự án, bắt đầu bằng `sb_publishable_` |
| `VITE_AUTH_RECOVERY_ENABLED`    | `true` khi thử quy trình với Mailpit     | Mặc định `false`. Bật sau khi xác minh email và redirect  |
| `VITE_AUTH_EMAIL_INBOX`         | Để trống hoặc `gmail` cho lối tắt Gmail  | Chỉ điều khiển lối tắt giao diện, độc lập với SMTP        |

Khởi động lại Vite sau khi sửa env. Khi tạo bản production, đặt các biến trước lúc build. Giữ secret key, service role, mật khẩu và SMTP credential phía vận hành.

### Xác nhận email và đặt lại mật khẩu

- Khi Supabase local dùng Mailpit, thư xác nhận đến `http://127.0.0.1:54324`. Khi bật Gmail SMTP, thư gửi đến địa chỉ người học nhập. Mở link đăng ký mới, nhập Gmail nhận thư rồi bấm xác nhận để LearnHub mở portal. Có thể dùng tab khác. Nếu tab đang có phiên, dùng cửa sổ riêng tư hoặc đăng xuất trước khi mở lại link gốc. Cấu hình local giữ xác nhận email và mật khẩu tối thiểu 8 ký tự. [Thiết lập email V3](docs/EMAIL_SETUP.md#u12--mẫu-thư-đăng-ký-v3)
- Với Supabase hosted, cấu hình Site URL, thêm chính xác URL của ứng dụng kèm `/auth/callback` vào Redirect URLs, rồi xác minh gửi thư. Giữ mẫu thư dùng liên kết xác nhận do Supabase cấp.
- Sau khi cấu hình email, đặt `VITE_AUTH_RECOVERY_ENABLED=true` và khởi động lại Vite hoặc build lại. Với PKCE, mở liên kết email ở tab và origin đã gửi yêu cầu. [Supabase Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls)

#### Gửi thư xác nhận qua Gmail

Supabase gửi thư đến địa chỉ người học nhập khi đăng ký. Một tài khoản Gmail của LearnHub dùng để gửi thư xác nhận cho nhiều người học. Người học chỉ cần truy cập hộp thư của mình để xác nhận.

1. Trên tài khoản Gmail dùng để gửi thư, bật Xác minh 2 bước và tạo Mật khẩu ứng dụng. Điền địa chỉ Gmail đầy đủ vào `LEARNHUB_GMAIL_SMTP_USER` và Mật khẩu ứng dụng 16 ký tự, bỏ khoảng trắng, vào `LEARNHUB_GMAIL_SMTP_APP_PASSWORD` trong file `.env` ở thư mục gốc. Git và Docker build đã loại trừ file này. [Hướng dẫn Mật khẩu ứng dụng của Google](https://support.google.com/mail/answer/185833)
2. Bật `enabled = true` trong khối `[auth.email.smtp]` của `supabase/config.toml` và khởi động lại Supabase local bằng `supabase stop` rồi `supabase start`. Gmail dùng `smtp.gmail.com` cổng 587. Để dùng lại Mailpit ở máy chưa cấu hình Gmail, đặt `enabled = false` hoặc bỏ khối SMTP Gmail rồi khởi động lại. Thư đã đến Mailpit trước khi đổi cấu hình sẽ vẫn ở Mailpit. [Cấu hình Supabase CLI](https://supabase.com/docs/guides/local-development/managing-config) · [Cấu hình SMTP của Gmail](https://support.google.com/a/answer/176600)
3. Sau khi nhận được một thư xác nhận mới ở Gmail, đặt `VITE_AUTH_EMAIL_INBOX=gmail` trong `.env.local` và khởi động lại Vite. Trang đăng nhập và đăng ký sẽ có liên kết mở Gmail ở bước xác nhận.

Với Supabase hosted, nhập cấu hình SMTP trong dashboard của dự án và đặt biến giao diện lúc build. [Supabase Custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp)

Production build có thể tạo artifact để CI kiểm tra. Khi thiếu cấu hình hoặc cấu hình không hợp lệ, app hiện thông báo trước khi mở route và service trả lỗi `CONFIGURATION`. Vite chỉ cấp phép URL và publishable key hợp lệ; key bí mật và key quản trị dùng phía server. Sau khi sửa cấu hình, tạo lại build. [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys)

### Supabase local và dữ liệu demo

Bản migration U03 yêu cầu người vận hành cấu hình `ADMIN_EMAIL` trước khi mở signup. Dùng stack thử nghiệm tách riêng để kiểm tra xác nhận email, bootstrap và RLS. Script demo V1 tạo nhiều Admin tổng hợp, nên chỉ dùng với stack V1 và fixture tương ứng. [Hướng dẫn cấu hình và kiểm thử U03](docs/AUTH_V2.md)

Bật Docker Desktop. Với stack U03 mới, chạy `supabase start`, thực hiện bước cấu hình đăng ký trong runbook, rồi lấy URL và publishable key để điền `.env.local`. Nếu stack đang có dữ liệu V1, kiểm tra danh sách Admin và sao lưu trước khi áp dụng migration. Dùng `npm.cmd run test:authority:local` cho stack U03 tách riêng đã cấu hình theo runbook.

Các lệnh dưới đây dành cho stack demo giữ schema V1. Chạy từ checkout dùng migration V1. Lệnh PowerShell chỉ lấy khóa vào biến môi trường của phiên lệnh.

```powershell
$startup = @(npx.cmd --yes --package=supabase supabase start 2>&1)
if ($LASTEXITCODE -ne 0) { throw 'Supabase local chưa khởi động được.' }
$settings = @{}
npx.cmd --package=supabase supabase status -o env 2>$null | ForEach-Object {
  if ($_ -match '^([A-Z_]+)=(.*)$') {
    $settings[$Matches[1]] = $Matches[2].Trim('"')
  }
}
$env:LEARNHUB_LOCAL_SUPABASE_PUBLISHABLE_KEY = $settings['PUBLISHABLE_KEY']
$env:LEARNHUB_LOCAL_SUPABASE_SECRET_KEY = $settings['SECRET_KEY']
npm.cmd run test:backend:local
```

Nếu CLI chỉ xuất tên cũ, dùng `ANON_KEY` và `SERVICE_ROLE_KEY` cho hai biến dành riêng cho script local. Frontend vẫn cần publishable key. `test:backend:local` tạo mật khẩu ngẫu nhiên trong tiến trình. Để đăng nhập thủ công, đặt mật khẩu demo riêng trong biến môi trường `LEARNHUB_DEMO_PASSWORD` rồi chạy `npm run seed:local` trong phiên shell đã nạp cấu hình script. Dùng các email hư cấu in theo vai trò. Script tạo tài khoản mới mỗi lượt và chỉ kết nối `http://127.0.0.1:54321`.

| Tài khoản demo | Thao tác bắt đầu                                                     |
| -------------- | -------------------------------------------------------------------- |
| Student        | Vào `/courses`, mở một khóa published và chọn **Ghi danh miễn phí**. |
| Instructor     | Vào `/instructor/courses`, mở bản nháp sở hữu hoặc tạo bản mới.      |
| Admin          | Vào `/admin/courses`, mở bản gửi duyệt do Instructor tạo.            |

Để chạy E2E với ba vai trò trên Chrome local, dùng stack thử nghiệm V2 đã áp dụng U07 và bật đăng ký Instructor. Nạp hai khóa local như trên, đặt `LEARNHUB_LOCAL_SUPABASE_URL` nếu API dùng cổng khác 54321 và đặt `LEARNHUB_LOCAL_ADMIN_EMAIL` bằng email của Admin tổng hợp đã xác nhận và bootstrap trên stack đó. Chạy `node supabase/scripts/local-browser-e2e.mjs`. Script xác minh một phiên Admin qua SDK local, không gửi thư. Script tự mở Vite ở cổng 5173. Nếu Chrome cài ở vị trí khác, đặt `LEARNHUB_CHROME` theo đường dẫn executable.

Signup V2 tạo Student hoặc Instructor theo luồng đã chọn. Admin được bootstrap trong môi trường vận hành tin cậy. Portal Admin quản lý trạng thái khóa/mở khóa của tài khoản ngoài Admin. [Runbook bootstrap](docs/AUTH_V2.md#bootstrap-admin-từ-môi-trường-vận-hành)

Tạo lại types sau khi migration local thay đổi bằng `supabase gen types typescript --local --schema public`, lưu đầu ra vào `src/types/database.types.ts` rồi định dạng bằng Prettier. [Hợp đồng API](docs/API_CONTRACT.md) mô tả quyền và signed media.

### URL trực tiếp và SEO

`vercel.json` chuẩn bị SPA rewrite về `index.html` để mở hoặc tải lại `/courses/:courseId` trực tiếp trên Vercel. Metadata mặc định có trong HTML tĩnh. Tiêu đề, mô tả và Open Graph theo khóa học chỉ xuất hiện sau khi JavaScript chạy và tải dữ liệu. Các trình chia sẻ chỉ đọc HTML ban đầu sẽ dùng metadata mặc định. Trang 404 dùng giao diện client và không đổi mã HTTP của SPA rewrite.

SSR có thể trả HTML theo khóa học và mã HTTP theo mỗi yêu cầu nhưng cần runtime máy chủ. SSG tạo sẵn HTML và metadata để CDN phục vụ, đồng thời cần làm mới HTML khi xuất bản hoặc lưu trữ khóa học. Phase 06 dùng SPA và chưa triển khai lên Vercel. [Vite trên Vercel](https://vercel.com/docs/frameworks/frontend/vite) · [Google Search Central về JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)

## Kiểm tra và build

```sh
npm run lint
npm run format:check
npm run typecheck
npm test
npm run build
npm run preview
```

`npm run test:watch` chạy Vitest ở chế độ theo dõi. Trên máy ít tài nguyên có thể dùng `npm run test -- --maxWorkers=1`. Bản build nằm trong `dist/`. `npm run preview` phục vụ artifact đó để kiểm tra tại local. Muốn xác minh nghiệp vụ trên production build cần origin Supabase HTTPS hợp lệ. Husky dùng `prepare` để đăng ký hook và chạy `lint-staged` trước commit. CI chạy các lệnh kiểm tra từ lockfile.

## Cấu trúc

- `src/app` chứa router, provider và error boundary.
- `src/features` sở hữu màn hình theo nghiệp vụ.
- `src/layouts` và `src/components` chứa layout và UI dùng chung.
- `src/config` chứa kiểm tra cấu hình; `src/test` thiết lập môi trường kiểm thử.
- `src/services` và `supabase/migrations` chứa lớp transport, schema, RLS và RPC. TanStack Query giữ dữ liệu server theo phiên, Zustand giữ trạng thái UI, còn React Hook Form và Zod kiểm tra input.
- `build` và `public` chứa công cụ tạo production HTML, Service Worker, manifest và trang ngoại tuyến. `labs/axios-rest` là bài lab riêng. `/dev/ui-kit` chỉ có trong Vite dev.

## Đổi mật khẩu trong hồ sơ U16

Supabase Auth gửi và xác minh mã. Cấu hình local trong [config.toml](supabase/config.toml) dùng OTP email 6 chữ số, thời hạn 600 giây, gửi lại sau tối thiểu 60 giây, Secure password change và yêu cầu mật khẩu hiện tại ở API cập nhật trực tiếp.

1. Trên Supabase **được phép kiểm thử**, bật Email provider và Confirm email. Đặt Site URL chính xác, không có dấu gạch chéo cuối. Allowlist URL tuyệt đối `/auth/callback` và `/reset-password` của cùng origin. Production dùng HTTPS.
2. Cấu hình Custom SMTP với người gửi đã xác minh và giới hạn gửi của provider. Dán template [Reset Password](supabase/templates/recovery.html) và [Reauthentication](supabase/templates/reauthentication.html) vào đúng mục Email Templates. Giữ nguyên [Confirm Signup](supabase/templates/confirmation.html). Kiểm tra chính sách mật khẩu, thông báo đổi mật khẩu và MFA trong Auth. Admin cần phiên `aal2` cho thao tác đổi trong hồ sơ.
3. Xác minh cả hai nhánh bằng Mailpit hoặc Gmail thử nghiệm được phép. Kiểm tra ảnh hưởng của TTL chung tới xác nhận đăng ký, lời mời và đổi email. Cho build staging đặt `VITE_AUTH_RECOVERY_ENABLED`, `VITE_AUTH_PROFILE_CODE_ENABLED` và `VITE_AUTH_EMAIL_OTP_LENGTH` theo cấu hình đã thử. OTP chỉ được bật khi hai cờ cùng bật và độ dài hợp lệ từ 6 đến 10.
4. Khi được duyệt phát hành, dùng artifact build cho đúng origin và cấu hình đã đối chiếu. Khi hoàn tác, tắt `VITE_AUTH_PROFILE_CODE_ENABLED` rồi build lại. Giữ URL callback của bản trước và khôi phục template Recovery chỉ dùng link nếu cần. U16 không có migration dữ liệu.

Để chạy `node supabase/scripts/password-authority-local.mjs`, dùng bản sao cấu hình CLI với project ID biệt lập bắt đầu bằng `learnhub-u16-`, cổng loopback riêng, đủ migrations/templates và Custom SMTP tắt để Mailpit giữ mọi thư. Chạy `supabase --workdir <THƯ_MỤC_LOCAL> start`, rồi dùng `supabase --workdir <THƯ_MỤC_LOCAL> status -o json` trong môi trường tin cậy để điền `LEARNHUB_U16_URL`, `LEARNHUB_U16_SITE`, `LEARNHUB_U16_MAILBOX`, `LEARNHUB_U16_DB_CONTAINER`, `LEARNHUB_U16_PUBLISHABLE_KEY` và `LEARNHUB_U16_SECRET_KEY`. Secret của stack chỉ phục vụ tạo/xóa tài khoản thử, giữ ngoài các biến `VITE_*`.

[Thiết lập email](docs/EMAIL_SETUP.md) · [Luồng xác thực](docs/V3_AUTH_FLOW.md#u16--bảo-mật-mật-khẩu) · [Báo cáo kiểm thử](docs/V3_TEST_REPORT.md)

## Kiểm thử tích hợp V3

Chạy `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test` và `npm run build`. Dùng `npm run test:password:local` để kiểm tra OTP và `npm run test:e2e:local` để thử luồng LMS trên Chrome. Browser runner dùng `LEARNHUB_LOCAL_SUPABASE_URL`, `LEARNHUB_LOCAL_SUPABASE_PUBLISHABLE_KEY`, `LEARNHUB_LOCAL_SUPABASE_SECRET_KEY` và `LEARNHUB_LOCAL_ADMIN_EMAIL` của stack test. Có thể đặt `LEARNHUB_CHROME`, `LEARNHUB_E2E_PORT` và `LEARNHUB_AXE` để chọn Chrome, cổng hoặc axe. Giữ mail catcher local và tắt SMTP gửi ra ngoài khi chạy fixture.

Thứ tự migration, cấu hình SMTP, Edge Function, kiểm tra trên Vercel và hoàn tác nằm trong [runbook V3](docs/DEPLOYMENT.md#phát-hành-v3-u17). [Ma trận U17](docs/V3_TEST_REPORT.md#u17--tích-hợp-và-sẵn-sàng-phát-hành)

## Xử lý sự cố

| Triệu chứng                          | Kiểm tra                                                                                                                    |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Trang báo lỗi cấu hình               | Kiểm tra tên biến, URL gốc, loại key rồi khởi động lại dev hoặc build lại.                                                  |
| Catalog rỗng                         | Dọn bộ lọc và chạy seed local. Draft và pending không vào catalog công khai.                                                |
| Login chuyển sang 403                | Kiểm tra dashboard theo vai trò hiện hành. Quyền Instructor/Admin được cấp qua quy trình quản trị.                          |
| Không thấy thư xác nhận              | Mở Mailpit, kiểm tra cùng origin `127.0.0.1:5173` và mở liên kết bằng browser đã gửi yêu cầu.                               |
| Backend báo cổng đang dùng           | Kiểm tra Docker và tiến trình đang dùng 54321 hoặc 5173 trước khi chạy lại stack hay browser E2E.                           |
| Video hết hạn hoặc trang báo offline | Kết nối lại và dùng thao tác tải nguồn mới trên bài học. Các thao tác ghi cần backend phản hồi.                             |
| Chuẩn bị phát hành                   | Đọc trạng thái PASS/FAIL/NOT RUN trong báo cáo và dùng hướng dẫn triển khai cho env, redirect, migrations, RLS và rollback. |

[SRS](docs/SRS.md) · [Kiến trúc và luồng chính](docs/FINAL_REPORT_OUTLINE.md#kiến-trúc-và-dữ-liệu) · [Route và quyền](docs/ROUTES.md) · [Kế hoạch](docs/PROJECT_PLAN.md) · [Tiến độ](docs/PROGRESS.md)
