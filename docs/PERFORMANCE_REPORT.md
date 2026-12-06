# LearnHub · Báo cáo hiệu năng

## V3 U13 · Dashboard đã đăng nhập

Dùng Chrome headless trên Windows, Lighthouse 13.6.0 và hai production build từ trước/sau U13. Lighthouse User Flow chạy trên `/student/dashboard` với session Supabase local trong tab. Cả hai build dùng HTTPS loopback, viewport 1440×900, browser context tách biệt cho từng lượt và `throttlingMethod: provided`. Đăng nhập trước mỗi lượt và giữ storage để duy trì phiên, nên đây là navigation sau đăng nhập. Mỗi bản có hai mẫu. Phép đo chỉ áp dụng cho dữ liệu tổng hợp tại máy này.

Qua CDP `Performance.getMetrics`, lấy chênh lệch `LayoutCount`, `RecalcStyleCount` và `ScriptDuration` trong cửa sổ idle 5 giây sau khi dashboard đã ổn định. Đây là hồ sơ render của trình duyệt. React DevTools Profiler, field INP và mức tiêu thụ pin trên thiết bị thật chưa được đo. Kết quả JSON nằm trong thư mục local `%TEMP%\learnhub-u13-qa-20261205`.

- **LCP** trung vị 1.804 → 443 ms. Hai mẫu trước 2.467 và 1.141 ms, hai mẫu sau 600 và 285 ms.
- **TBT** trung vị 56 → 0 ms. **CLS** bằng 0 ở cả bốn lượt. Audit Lighthouse về tương phản đạt ở cả bốn lượt.
- **Hồ sơ render idle** có 0 layout và 0 ms JavaScript ở cả hai bản. Bản sau có hai CSS animation và hai lần tính lại style, tổng 0,74 ms. Tổng task trình duyệt quan sát được là 12,48 → 34,11 ms trong cửa sổ 5 giây.
- **Bundle chính** tăng từ 794,61 lên 796,35 kB, hoặc 233,40 lên 233,92 kB gzip. CSS tăng từ 8,91 lên 9,70 kB gzip. Cảnh báo chunk vượt 500 kB vẫn xuất hiện.

Các mẫu Lighthouse ít và dao động giữa các lượt. Mức giảm LCP quan sát được chưa đủ để quy cho nền U13 hoặc dự báo hiệu năng trên production.

## U08 · Lighthouse production local · 2026-12-04

Lighthouse 13.6.0 và Chrome Headless 158.0.0.0 chạy trên production build phục vụ qua HTTPS loopback, gzip cho mã tĩnh và Supabase local qua proxy. Profile mobile mô phỏng có RTT 150 ms và CPU chậm 4 lần. Mỗi lượt là một cold navigation. Ba lượt Home chạy qua hai phiên kiểm thử trên cùng máy với cùng artifact và cấu hình lab. Hai RPC public và ảnh WebP hero trả HTTP 200 ở cả ba lượt.

- **Home, ba lượt.** LCP lần lượt **1.746,00 ms**, **1.657,22 ms**, **1.660,33 ms**. CLS **0** ở cả ba. TBT **4.168,00 ms**, **829,00 ms**, **1.435,50 ms** tương ứng.
- **Home, trung vị.** LCP **1.660,33 ms**, đạt mốc tham khảo 2,5 giây trong lab này. CLS **0** và TBT **1.435,50 ms**. TBT biến động đáng kể giữa các lượt.
- **Đăng ký học viên, một lượt.** LCP **3.587,26 ms**, CLS **0**, TBT **563,91 ms**. Một lượt chưa đủ để suy ra xu hướng.
- **Build.** Artifact U08 phục vụ Lighthouse có entry JS **787,16 kB minified**, đo từ file đã lưu. Build mặc định chưa cấp cấu hình Supabase báo **563,96 kB minified / 173,39 kB gzip**. Build HTTPS có cấu hình Supabase trong lần audit báo **787,37 kB / 231,29 kB**. Chunk biểu đồ **411,14 kB / 117,30 kB** và tải theo nhu cầu. Router tách các màn Auth, Student, Instructor và Admin qua lazy imports. App có ErrorBoundary. Ảnh hero có kích thước nội tại, `srcSet` và ưu tiên tải. Card khóa học giữ tỷ lệ khung và dùng tải lười cho ảnh ngoài nhóm ưu tiên.
- **NOT RUN.** React DevTools Profiler trước/sau và INP field. U08 giữ nguyên chiến lược chia chunk và ảnh. Số đo khác môi trường Phase 10 về fixture và tải máy, vì vậy chưa đủ để kết luận thay đổi hiệu năng qua hai phase. TBT là tín hiệu lab cho mức bận của main thread. [Đo Web Vitals](https://web.dev/articles/vitals-measurement-getting-started)

Báo cáo JSON local ở `%TEMP%\learnhub-u08-lighthouse-20261204\u08-home-{1,2,3}.json` và `u08-signup-1.json`. Dùng lệnh Lighthouse như mục điều kiện đo bên dưới, thay URL route tương ứng.

## Phase 12 · Đối chiếu bàn giao

Đối chiếu sáu JSON Lighthouse lịch sử với bảng bên dưới. Lighthouse 13.6.0 ghi LCP của đối chứng là 3.399/3.313/3.213 ms và của bản tối ưu là 1.560/1.560/1.560 ms. CLS bằng 0 ở cả sáu mẫu. TBT trung vị tăng từ 793 lên 1.141 ms. Mốc LCP ≤ 2,5 s đạt ở bản đo Phase 10. Tình trạng này chỉ áp dụng cho lab và artifact đã đo.

Build Phase 12 không có env Supabase in chunk vào 550,46 kB (gzip 169,13 kB), chunk biểu đồ 411,14 kB (gzip 117,30 kB) và Service Worker 3,31 kB. Đây là kích thước Vite của bản kiểm tra cấu hình, khác cấu hình dùng cho Lighthouse ở dưới. Chrome production smoke xác nhận ảnh hero tải trên trang chủ và PWA mở được shell ngoại tuyến. Smoke không đo Web Vitals.

**NOT RUN Phase 12** đối với Lighthouse mới, React DevTools Profiler, field LCP/INP p75, Lighthouse trên hosting và route có phiên. Chưa có cơ sở kết luận số đo thay đổi do Service Worker hoặc máy người dùng thật. [Production smoke](TEST_REPORT.md#production-smoke-và-ảnh-chụp)

## Phase 10 · Số đo Lighthouse

## Điều kiện đo

Ngày 2026-12-01 theo giờ Việt Nam. Dùng Windows, Node 24.18.0, Vite 8.4.0, Lighthouse 13.6.0 và Chrome headless 158.0.0.0. Đo trang chủ `/` ở phiên khách trên hai production build có cấu hình Supabase local. Cả hai dùng cùng dữ liệu, web server HTTPS loopback `https://localhost:54443/`, proxy tới Supabase local và gzip cho JS/CSS. Chrome bỏ qua xác thực chứng chỉ tự ký chỉ trong môi trường đo. App vẫn yêu cầu HTTPS trong production.

Chạy ba lượt Lighthouse cold-navigation mỗi bản, lấy trung vị. Cấu hình mobile mặc định dùng viewport 412×823, DPR 1,75, RTT mô phỏng 150 ms, thông lượng 1.638,4 Kbps và CPU chậm 4 lần. Kiểm tra HTTP 200 cho ảnh hero và RPC catalog thật để tránh đo màn hình cấu hình lỗi. Hai bản đều gửi đúng một RPC danh mục và một RPC khóa học nổi bật mỗi lượt.

```powershell
npm.cmd run build -- --outDir $outDir
node $lighthouseCli https://localhost:54443/ --quiet --output=json --output-path=$reportPath --only-categories=performance,accessibility,seo '--chrome-flags=--headless=new --disable-gpu --ignore-certificate-errors --disable-extensions'
```

Đặt `VITE_SUPABASE_URL=https://localhost:54443` và `VITE_SUPABASE_PUBLISHABLE_KEY` từ Supabase local trước mỗi build. Phục vụ thư mục build trên HTTPS loopback, chuyển tiếp `/rest/v1/` đến `http://127.0.0.1:54321` và dùng Chrome local qua `CHROME_PATH`. Các LHR JSON được lưu ngoài repo tại `%TEMP%\learnhub-phase10-baseline-1.json` đến `-3.json` và `%TEMP%\learnhub-phase10-optimized-1.json` đến `-3.json`.

## Kết quả production

| Chỉ số                                   | Trước              | Sau                | Kết quả                                         |
| ---------------------------------------- | ------------------ | ------------------ | ----------------------------------------------- |
| LCP trung vị                             | 3.493 ms           | 2.809 ms           | Giảm 19,6%. Chưa đạt mức tham khảo 2.500 ms.    |
| CLS trung vị                             | 0                  | 0                  | Đạt mức tham khảo tối đa 0,1 trong lab.         |
| TBT trung vị                             | 1.197,5 ms         | 850,5 ms           | Giảm 29,0%.                                     |
| JavaScript truyền trên trang chủ         | 240.523 B          | 223.914 B          | Giảm 6,9%. Số liệu từ Lighthouse.               |
| Ảnh hero truyền trên trang chủ           | 173.667 B          | 44.918 B           | Giảm 74,1%. Chrome chọn WebP rộng 768 px.       |
| Chunk vào, minified / gzip theo Vite     | 821,16 / 242,54 kB | 770,43 / 225,83 kB | Chunk vẫn vượt ngưỡng cảnh báo 500 kB của Vite. |
| Chunk biểu đồ, minified / gzip theo Vite | 411,14 / 117,30 kB | 411,14 / 117,30 kB | Tải theo nhu cầu trong Admin dashboard.         |

| Lượt | LCP trước | LCP sau  | TBT trước  | TBT sau    | CLS trước / sau |
| ---- | --------- | -------- | ---------- | ---------- | --------------- |
| 1    | 3.493 ms  | 2.729 ms | 1.039 ms   | 692,5 ms   | 0 / 0           |
| 2    | 3.522 ms  | 3.333 ms | 1.197,5 ms | 850,5 ms   | 0 / 0           |
| 3    | 3.371 ms  | 2.809 ms | 1.821,5 ms | 1.309,5 ms | 0 / 0           |

## Thay đổi

- Tách đăng nhập, đăng ký, khôi phục và hồ sơ thành route tải theo nhu cầu. Suspense báo trạng thái trong layout. Giữ trang chủ tải ngay và giữ nguyên thứ tự kiểm tra phiên, vai trò và dữ liệu cá nhân. [Route](../src/app/router/app-routes.tsx)
- Mã hóa ảnh đã có sang WebP ở 480, 768 và 1120 px, chất lượng 80. Dùng `srcset`, `sizes`, kích thước cố định và ưu tiên cao cho ảnh hero. Giữ JPEG làm metadata chia sẻ và giữ lazy loading cho ảnh khóa học bên dưới. [Trang chủ](../src/features/courses/pages/home-page.tsx)
- Thêm `robots.txt`. Lighthouse SEO hết lỗi `robots-txt` trên web server local. HTML tĩnh có ngôn ngữ, title và description mặc định. Route cập nhật metadata sau khi JavaScript chạy. Bot chỉ đọc HTML ban đầu nhận metadata chung. SSR/SSG, index thực tế và preview chia sẻ trên hosting chưa được xác minh. [HTML](../index.html) · [robots.txt](../public/robots.txt)

## Giới hạn

**NOT RUN** với React DevTools Profiler, field INP p75, Lighthouse trên hosting và các route đã đăng nhập. Mỗi bản chỉ có ba mẫu Lighthouse trên một máy và TBT dao động giữa các lượt. TBT đo chặn luồng chính trong lab. INP p75 cần dữ liệu người dùng thực và chưa có số liệu. Không thu telemetry hoặc dữ liệu cá nhân trong đợt đo này. [Lighthouse và mô phỏng throttling](https://developer.chrome.com/docs/devtools/lighthouse/) · [Total Blocking Time](https://developer.chrome.com/docs/lighthouse/performance/lighthouse-total-blocking-time)

## Tối ưu tiếp LCP trang chủ · 2026-12-01

**PASS · Mốc LCP ≤ 2,5 giây.** Trung vị của bản mới là **1.560 ms**, giảm **52,9%** so với **3.313 ms** của bản đối chứng chạy lại trong đợt này. Mốc lịch sử **2.809 ms** trong bảng phía trên là kết quả của phiên đo Phase 10 trước đó. Đợt này dùng lại artifact đó làm đối chứng và đo cả hai trên cùng máy, Lighthouse 13.6.0, profile mobile mô phỏng, HTTPS loopback và Supabase local. Mỗi bản có ba lượt cold-navigation riêng.

| Lượt     | LCP đối chứng | LCP bản mới | TBT đối chứng | TBT bản mới | CLS hai bản |
| -------- | ------------- | ----------- | ------------- | ----------- | ----------- |
| 1        | 3.399 ms      | 1.560 ms    | 979,5 ms      | 758,5 ms    | 0 / 0       |
| 2        | 3.313 ms      | 1.560 ms    | 793 ms        | 1.291 ms    | 0 / 0       |
| 3        | 3.213 ms      | 1.560 ms    | 673 ms        | 1.141 ms    | 0 / 0       |
| Trung vị | 3.313 ms      | 1.560 ms    | 793 ms        | 1.141 ms    | 0 / 0       |

Waterfall cũ chỉ phát hiện ảnh hero sau JavaScript. Preload độc lập giúp phát hiện ảnh sớm nhưng trung vị LCP vẫn 3.485 ms. Dựng sẵn hero cùng lịch khởi động cũ cũng chưa đạt, với trung vị 3.120,5 ms. Bản cuối dựng sẵn phần giao diện khách bằng các component `HomeHero` và `PublicFrame`, ưu tiên ảnh responsive rồi khởi động ứng dụng sau khi ảnh sẵn sàng và trình duyệt có cơ hội vẽ. Bộ hẹn giờ 400 ms cho phép khởi động nếu ảnh chậm. Deep link khởi động trực tiếp. [LCP request discovery](https://developer.chrome.com/docs/performance/insights/lcp-discovery) · [Plugin Vite](../build/home-first-paint.ts)

Ba lượt bản cuối đều tải một ảnh WebP 768 px và hai RPC catalog thành công. Một lượt production tại `/login` xác nhận tải chunk Auth và không yêu cầu ảnh hero. Chrome giữ bundle tại viewport 375 px để kiểm tra ảnh, kích thước và focus qua lúc khởi động. Trang chủ giữ sẵn chỗ cho thanh cuộn để tránh đổi chiều rộng. HTML production tăng từ 0,83 kB lên 6,80 kB trước gzip, tương ứng 0,40 lên 2,35 kB theo gzip của Vite. Chunk vào có cấu hình local tăng từ 770,43 lên 771,05 kB trước gzip. TBT trung vị tăng 348 ms trong đợt này. Field LCP, INP và truy cập trên hosting chưa chạy.

Các file Lighthouse JSON của đợt này nằm ngoài repo ở `%TEMP%\learnhub-lcp-followup-before-1.json` đến `-3.json` và `%TEMP%\learnhub-lcp-final-after-1.json` đến `-3.json`. Lượt kiểm tra Login nằm ở `%TEMP%\learnhub-lcp-final-login-1.json`.

## V3 U17 · Lighthouse cho trang đăng nhập

Đo production build V2 tại `16a4443` và V3 workspace trên cùng máy, cùng trình duyệt Chrome headless, Lighthouse 13.6.0 và profile mobile mặc định. Cả hai build dùng cùng cấu hình HTTPS tổng hợp trên loopback. Route đo là `/login` ở trạng thái chưa đăng nhập. Chạy xen kẽ hai mẫu cho mỗi build qua Vite Preview. Mỗi mẫu dùng Chrome mới. Phép đo không bao gồm backend thật, dữ liệu portal hoặc SMTP.

| Build | Mẫu | LCP (s) | CLS | TBT (ms) |
| ----- | --- | ------- | --- | -------- |
| V2    | 1   | 3,815   | 0   | 1.431    |
| V2    | 2   | 3,448   | 0   | 866      |
| V3    | 1   | 3,789   | 0   | 1.249    |
| V3    | 2   | 3,252   | 0   | 351      |

LCP trung bình của hai mẫu là 3,632 s ở V2 và 3,521 s ở V3. Cả hai mẫu V3 đều vượt mốc tham khảo 2,5 s. Độ dao động giữa lượt đo lớn hơn chênh lệch trung bình LCP giữa hai bản. Chunk chính của V2 là 787,05 kB, gzip 231,17 kB. Chunk chính của V3 là 807,47 kB, gzip 237,08 kB. V3 bật code recovery trong bản đo. **NOT RUN** cho INP field/p75 và phép đo performance toàn portal ở U17.

Artifact Lighthouse JSON lần chạy nằm ngoài repo trong `%TEMP%\learnhub-u17-perf-20261206`.

## U17 · Đo lại LCP sau khi sửa trang đăng nhập

**PASS local.** Trung vị LCP của `/login` giảm từ **3.569 ms** xuống **937 ms**, tương đương **73,7%**. Cả ba mẫu bản sửa đều dưới 2.500 ms. Đo xen kẽ trên production artifacts trước/sau của V3, Vite Preview, Chrome headless mới ở mỗi lượt và Lighthouse 13.6.0 mobile mô phỏng. Hai artifact dùng cùng cấu hình Supabase HTTPS tổng hợp trên loopback. [Phương pháp phân tích LCP](https://web.dev/articles/optimize-lcp/)

| Lượt | LCP trước (ms) | LCP sau (ms) | TBT trước (ms) | TBT sau (ms) | CLS trước/sau |
| ---- | -------------- | ------------ | -------------- | ------------ | ------------- |
| 1    | 3.757          | 937          | 1.183          | 1.067        | 0 / 0         |
| 2    | 3.569          | 789          | 850            | 1.006        | 0 / 0         |
| 3    | 3.485          | 1.073        | 678            | 1.485        | 0 / 0         |

Phần tử LCP là đoạn mô tả của trang đăng nhập. Bản trước cần JavaScript và chunk route để tạo phần tử này. Bản sửa dựng khung HTML công khai tại build và hydrate lại cùng DOM. Chrome xác nhận đoạn mô tả giữ nguyên node khi biểu mẫu xuất hiện, focus giữ ở liên kết đang dùng và form báo lỗi với đầu vào không hợp lệ. Đã thử ở 360, 390, 768 và 1440 px, gồm đường dẫn `/login/`. Biểu mẫu chỉ có mặt sau khi Auth kiểm tra phiên. [Build hook](../build/home-first-paint.ts) · [Điểm khởi chạy React](../src/main.tsx)

TBT trung vị tăng từ 850 lên 1.067 ms trong ba mẫu. Bundle chính tăng từ 237,08 lên 253,88 kB gzip khi đưa route đăng nhập vào bundle khởi động. Số đo xác nhận cải thiện LCP, còn INP thực địa và LCP trên Vercel chưa đo. Artifact JSON của lần chạy cuối nằm tại `%TEMP%\learnhub-login-lcp-20261206` với tiền tố `baseline-final-` và `current-final-`.
