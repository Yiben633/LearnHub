# LearnHub

LearnHub là nền tảng học trực tuyến bằng tiếng Việt. Instructor soạn khóa và gửi duyệt. Admin kiểm duyệt nội dung. Student ghi danh khóa miễn phí đã xuất bản, học, ghi tiến độ và nhận kết quả quiz do server chấm.

[Hướng dẫn ba vai trò](docs/USER_GUIDE.md) · [Demo 7 phút](docs/DEMO_SCRIPT.md) · [Kiểm thử](docs/TEST_REPORT.md) · [Triển khai và rollback](docs/DEPLOYMENT.md) · [Đề cương báo cáo](docs/FINAL_REPORT_OUTLINE.md)

## Chạy local

Yêu cầu npm và Node.js 22.13 trở lên trong nhánh 22, Node.js 24.x hoặc Node.js 26 trở lên. Docker và Supabase CLI cần cho backend local. Dùng Node 24 để khớp GitHub Actions và Docker. Chạy các lệnh ở thư mục gốc của repository.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Mở URL Vite in ra. Catalog dùng `/courses` và chi tiết dùng `/courses/:courseId`. Chạy seed local bên dưới để có khóa đã xuất bản và một bản nháp phục vụ kiểm tra. Đăng nhập bằng Student, ghi danh hoặc mở **Khóa học của tôi**, rồi chọn **Tiếp tục học** để học, ghi hoàn thành và mở quiz. Điểm và lịch sử nằm ở **Kết quả học tập**. Trên PowerShell chặn script, dùng `npm.cmd` thay cho `npm`.

### Cấu hình môi trường

Dev mở được shell khi cả hai biến Supabase để trống. Để chạy nghiệp vụ thật, sao chép `.env.example` thành `.env.local` ở thư mục gốc rồi điền các giá trị sau.

| Biến                            | Local                                    | Production                                                |
| ------------------------------- | ---------------------------------------- | --------------------------------------------------------- |
| `VITE_SUPABASE_URL`             | `http://127.0.0.1:54321`                 | Origin HTTPS của Supabase, không kèm path                 |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Giá trị `PUBLISHABLE_KEY` từ stack local | Publishable key của dự án, bắt đầu bằng `sb_publishable_` |
| `VITE_AUTH_RECOVERY_ENABLED`    | `true` khi thử quy trình với Mailpit     | Mặc định `false`. Bật sau khi xác minh email và redirect  |

Khởi động lại Vite sau khi sửa env. Khi tạo bản production, đặt các biến trước lúc build. Giữ secret key, service role, mật khẩu và SMTP credential phía vận hành.

### Xác nhận email và đặt lại mật khẩu

- Với Supabase local, mở ứng dụng ở `http://127.0.0.1:5173` và Mailpit ở `http://127.0.0.1:54324`. Cấu hình local bật xác nhận email và yêu cầu mật khẩu mới dài tối thiểu 8 ký tự.
- Với Supabase hosted, cấu hình Site URL, thêm chính xác URL của ứng dụng kèm `/auth/callback` vào Redirect URLs, rồi xác minh gửi thư. Giữ mẫu thư dùng liên kết xác nhận do Supabase cấp.
- Sau khi cấu hình email, đặt `VITE_AUTH_RECOVERY_ENABLED=true` và khởi động lại Vite hoặc build lại. Với PKCE, mở liên kết email trong cùng trình duyệt và cùng origin đã gửi yêu cầu. [Supabase Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls)

Production build có thể tạo artifact để CI kiểm tra. Khi thiếu cấu hình hoặc cấu hình không hợp lệ, app hiện thông báo trước khi mở route và service trả lỗi `CONFIGURATION`. Vite chỉ cấp phép URL và publishable key hợp lệ; key bí mật và key quản trị dùng phía server. Sau khi sửa cấu hình, tạo lại build. [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys)

### Supabase local và dữ liệu demo

Bật Docker Desktop rồi chạy các lệnh từ thư mục repo. Supabase CLI áp dụng migrations cho stack local. Lệnh PowerShell dưới đây lấy khóa vào biến môi trường của phiên lệnh.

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

Để chạy E2E với ba vai trò trên Chrome local, giữ hai biến dành cho script rồi chạy `node supabase/scripts/local-browser-e2e.mjs`. Script tự khởi động Vite trên cổng 5173, vì vậy dừng phiên Vite thủ công trên cổng đó trước. Khi Chrome cài ở vị trí khác, đặt `LEARNHUB_CHROME` thành đường dẫn executable.

Public signup luôn tạo Student. Để bootstrap Admin đầu tiên, tạo tài khoản qua Auth, xác nhận UUID bằng công cụ vận hành, rồi dùng quyền database quản trị trong môi trường đã được ủy quyền để chạy `update public.profiles set role = 'admin' where id = '<UUID>'; `. Admin cấp Instructor qua RPC `set_instructor_access`. Script local tự cấp role demo qua container PostgreSQL của dự án. API ứng dụng chỉ cho phép chuyển Student ↔ Instructor.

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
