# LearnHub · Định tuyến

## V2 U06 · Phiên và quyền

- Route Student, Instructor và Admin kiểm tra đúng role trước khi mở layout. `/profile` dùng layout theo profile server. `/learn/:courseId/:lessonId` và `/quiz/:quizId` giữ URL cũ cùng guard Student và kiểm tra ghi danh phía server.
- `/403` có nút về dashboard của role đã xác minh. `/404` và đường dẫn chưa khai báo hiện trang không tìm thấy. `/account-blocked` hiển thị tài khoản bị khóa và cho đăng xuất. Khi chưa đăng nhập, chỉ giữ đích nội bộ hợp lệ cho role sau đăng nhập.

## V2 U02 · Bố cục và đường dẫn tương thích

- `/register` chuyển đến `/register/student`. Hai form Student và Instructor gửi intent cố định. `/login` dùng chung và liên kết đến cả hai trang. `/auth/check-email` hiển thị địa chỉ đã che và cho gửi lại. Callback và recovery dùng AuthLayout. `/dev/portals/:role` chỉ dùng xem trước, gồm biến thể `blocked`.
- Các URL học, soạn bài và quản trị cũ vẫn dùng được. Instructor có `/instructor/courses?view=lessons|quizzes|learners`, khóa được chọn dẫn đến tab tương ứng hoặc danh sách học viên. Editor nhận `?tab=curriculum|quiz`. Instructor và Admin có `?view=stats` trên dashboard. Admin dùng `/admin/users?role=instructor` để lọc giảng viên.
- Hồ sơ hiển thị trong StudentLayout, InstructorLayout hoặc AdminLayout theo role từ profile server. Route guards và RLS kiểm tra quyền như V1. [Đặc tả UI](UI_SPEC.md#v2-u02--các-khu-vực-learnhub)

Quyền và ưu tiên đến từ [SRS](SRS.md). Mỗi nhóm dùng layout lồng nhau. Điều hướng theo vai trò đọc profile đã xác minh. Trang và menu dùng tiếng Việt, URL dùng tên tiếng Anh.

## Công khai · PublicLayout

Phase 05 cung cấp Auth và hồ sơ. Phase 06 kết nối catalog và ghi danh từ trang chi tiết. Phase 07 kết nối khu vực Student. Phase 08 kết nối khu vực Instructor. Phase 09 kết nối khu vực Admin.

- `/` — Trang chủ, dẫn đến catalog và danh mục có khóa xuất bản. PUB-01.
- `/courses` — Catalog. Tham số `q`, `category`, `level`, `sort`, `page`; đổi bộ lọc về trang 1 và giữ các trường còn lại. PUB-01.
- `/courses/:courseId` — Chi tiết published, đề cương công khai và CTA. Student chưa ghi danh có thể ghi danh, khách quay lại chi tiết sau khi đăng nhập, vai trò khác xem thông tin. “Tiếp tục học” mở bài do API xác định. Nếu khóa chưa có bài, CTA mở “Khóa học của tôi”. PUB-02, STU-01.
- `/login`, `/register`, `/auth/callback` — Đăng nhập, đăng ký, hoàn tất xác nhận email. Route callback dùng đích cấu hình cố định. Khi đã có session và profile, đưa về đích nội bộ được phép hoặc dashboard. AUTH-01.
- `/forgot-password`, `/reset-password` — Gửi email và đặt mật khẩu sau khi callback xác nhận phiên khôi phục. Bật qua `VITE_AUTH_RECOVERY_ENABLED=true` sau khi cấu hình redirect và email. Phiên khôi phục mở màn hình đặt lại mật khẩu trước khi được vào các route riêng. AUTH-01.
- `/403`, `*` — Trang từ chối quyền và trang 404, có đường về khu vực phù hợp.

## Có phiên · AccountLayout

- `/profile` — Hồ sơ của người hiện tại, mọi vai trò có session và profile. AUTH-02.

## Student · DashboardLayout

- `/student/dashboard` — Tổng quan học tập, tiếp tục bài gần đây và kết quả gần nhất. STU-01, STU-03.
- `/student/my-courses` — Danh sách ghi danh cá nhân, gồm khóa archived đã ghi danh. STU-01, STU-02.
- `/learn/:courseId/:lessonId` — Bài học và outline riêng, lấy theo cặp ID cùng khóa và enrollment. Khóa published hoặc archived đã ghi danh. STU-02.
- `/quiz/:quizId` — Làm quiz thuộc khóa đủ điều kiện học. Khi nộp thành công, chuyển sang lịch sử và tập trung vào lượt mới. STU-03.
- `/student/results` — Lịch sử cá nhân. `?attempt=<uuid>` định vị kết quả qua dữ liệu có scope Student hiện tại. STU-03.

## Instructor · DashboardLayout

- `/instructor/dashboard` — Tổng quan khóa sở hữu theo trạng thái và số lượt ghi danh thuộc các khóa đó. INS-01.
- `/instructor/courses` — Danh sách khóa sở hữu, bộ lọc trạng thái, tìm kiếm và phân trang. INS-01.
- `/instructor/courses/create` — Tạo khóa nháp, chuyển sang editor sau khi lưu. Đường dẫn `/instructor/courses/new` chuyển tới đây. INS-01.
- `/instructor/courses/:courseId/edit` — Tab thông tin, nội dung, quiz; chỉ sửa draft/rejected. INS-01–03.
- `/instructor/courses/:courseId/students` — Danh sách và điểm của người ghi danh vào khóa thuộc sở hữu. INS-04.

## Admin · DashboardLayout

- `/admin/dashboard` — Số liệu hiện hành và biểu đồ đơn giản. ADM-04.
- `/admin/users` — Tìm theo tên, lọc vai trò và phân trang qua `q`, `role`, `page`. `?role=instructor` mở danh sách giảng viên. Admin xác nhận khóa hoặc mở khóa tài khoản ngoài Admin. ADM-01.
- `/admin/courses` — Danh sách duyệt, mặc định chờ duyệt, có `status` và `page`. ADM-02.
- `/admin/courses/:courseId` — Xem nội dung gửi duyệt và lịch sử, quyết định theo vòng duyệt và lưu trữ khóa đã xuất bản. ADM-02.
- `/admin/categories` — Danh mục có tham số `page`. Tạo, sửa và xóa có xác nhận, báo khi trùng tên hoặc khi danh mục đang được dùng. ADM-03.

## Thứ tự kiểm tra

1. Đợi SDK xác định phiên và tải profile trước khi render layout riêng. Nếu profile chưa sẵn sàng do lỗi, hiện lỗi kèm thử lại. Nếu chưa đăng nhập, đưa sang `/login` với đích đã lưu từ route được nhận diện.
2. Chỉ khôi phục path nội bộ khớp route được phép. Đường dẫn chi tiết công khai hợp lệ khi có đúng một UUID. Từ chối URL tuyệt đối, path bắt đầu bằng `//`, chuỗi không khớp router, callback và chuỗi có dấu gạch chéo ngược. Giữ tham số đã xác thực.
3. Vai trò sai ở nhóm route đã biết hiển thị 403. Với route đúng vai trò, tài nguyên ngoài scope hoặc ID sai hiển thị 404. Đường dẫn không khớp router dùng 404. Server xác định quyền truy cập dữ liệu độc lập với route.
4. Điều hướng trực tiếp và tải lại phải hoạt động dưới Vite dev, Docker và Vercel SPA fallback. Refresh giữa luồng quiz đang làm có thể mất câu trả lời chưa nộp; sau khi nộp thành công luôn đọc được kết quả từ lịch sử.
