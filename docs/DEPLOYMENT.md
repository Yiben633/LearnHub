# Triển khai LearnHub

Phase 11 chuẩn bị artifact Vite, Docker, GitHub Actions và Vercel. Việc triển khai cần phê duyệt và môi trường Supabase/Vercel được chỉ định.

## Cấu hình build

| Biến | Giá trị |
| --- | --- |
| `VITE_SUPABASE_URL` | Origin HTTPS của dự án Supabase, không có path hoặc query. |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Publishable key của cùng dự án, bắt đầu bằng `sb_publishable_`. |
| `VITE_AUTH_RECOVERY_ENABLED` | Mặc định `false`. Đặt `true` sau khi thử quy trình gửi email và reset password trên môi trường đích. |

Vite đọc các giá trị lúc build. Dùng `.env.local` cho máy phát triển và Environment Variables phù hợp từng môi trường trên Vercel. Chỉ các giá trị công khai ở bảng trên được đưa vào browser bundle hoặc Docker build args. Giữ service role key, mật khẩu database, SMTP credential và access token ở phía vận hành. Khi đổi biến, tạo artifact mới. [Vite env](https://vite.dev/guide/env-and-mode) · [Supabase API keys](https://supabase.com/docs/guides/api/api-keys)

## Supabase Auth và database

1. Đặt **Site URL** bằng origin HTTPS của app. Thêm chính xác `<app-origin>/auth/callback` vào Redirect URLs của từng môi trường. Preview cần origin được duyệt và backend tương ứng. Mở link email trên cùng browser đã bắt đầu luồng PKCE. Xác nhận signup, login, callback và reset password với email thực của môi trường thử nghiệm. [Supabase Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls)
2. Trên local, chạy `supabase start`, `supabase migration up --local` và `supabase db lint --local --schema public,private --fail-on error`. Chạy `npm run test:backend:local` và khởi tạo Admin/Instructor theo [hướng dẫn backend](../README.md#supabase-local-và-dữ-liệu-demo). Signup công khai tạo Student.
3. Trước lần đưa migration lên môi trường đích, xác nhận project ref và bản sao lưu có thể phục hồi. Thử staging với account đại diện. Sau khi được phép truy cập môi trường, dùng `supabase link --project-ref <project-ref>` và `supabase db push --dry-run` để xem các migration chờ. Chạy `supabase db push` chỉ sau khi được phê duyệt cho môi trường đó. [Supabase môi trường triển khai](https://supabase.com/docs/guides/deployment/managing-environments)
4. Kiểm tra RLS bằng publishable key và phiên tương ứng. Anonymous chỉ đọc danh mục đã publish. Student B bị từ chối khi đọc tiến độ, kết quả hoặc media của Student A. Instructor B bị từ chối sửa course của Instructor A và Student/Instructor bị từ chối gọi RPC quản trị. Quiz dùng điểm từ server và giữ answer key ngoài payload học viên. Kiểm tra qua SDK/API cùng với kiểm tra giao diện.

## Vercel

Khi được phê duyệt, kết nối repository với dự án được chỉ định. Chọn Vite, Node 24, Install Command `npm ci`, Build Command `npm run build` và Output Directory `dist`. Cấu hình env cho đúng scope Production/Preview trước khi build. [Cấu hình Vercel](../vercel.json) ưu tiên tệp tĩnh, sử dụng SPA fallback cho đường dẫn app và yêu cầu revalidate HTML, manifest và worker. [Vite trên Vercel](https://vercel.com/docs/frameworks/frontend/vite)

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

Khôi phục artifact đã xác nhận tương thích với schema hiện tại bằng rollback của Vercel hoặc immutable Docker tag/digest trước đó. Sau rollback, mở lại tab, xác nhận worker mới điều khiển trang rồi lặp lại smoke Auth, deep link và RLS. Nếu schema không tương thích với artifact cũ, ưu tiên migration sửa tiếp có review. Chỉ phục hồi database từ backup trong một đợt vận hành có phê duyệt, với kế hoạch xử lý dữ liệu ghi sau backup. [Vercel rollback](https://vercel.com/docs/deployments/instant-rollback)

Trạng thái triển khai thực tế là **BLOCKED** cho tới khi có yêu cầu triển khai và môi trường đích được chỉ định. Xem [nhật ký Phase 11](PROGRESS.md#2026-12-01--phase-11-pwa-and-delivery) để biết các kiểm tra local đã chạy.
