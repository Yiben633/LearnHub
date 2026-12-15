# LearnHub — bản mô tả giao diện để thiết kế lại

> Cập nhật từ mã nguồn ngày 15/12/2026. Đây là mô tả **giao diện và luồng đang có**, không phải ảnh chụp hoặc xác nhận rằng mọi màn hình đã được kiểm thử bằng trình duyệt. Dùng tài liệu này làm đầu vào cho một thiết kế mới; đối chiếu lại với ứng dụng khi triển khai.

## 1. Sản phẩm và người dùng

LearnHub là ứng dụng học trực tuyến bằng tiếng Việt, có bốn không gian: công khai, Học viên (Student), Giảng viên (Instructor) và Quản trị viên (Admin). Người xem tìm khóa học miễn phí; Học viên ghi danh, học bài và làm quiz; Giảng viên soạn khóa học và gửi duyệt; Admin quản lý người dùng, danh mục và quyết định xuất bản. Dữ liệu nội dung và số liệu lấy từ backend; không thiết kế các trạng thái thành công giả.

Mục tiêu của bản thiết kế mới: làm rõ thứ bậc thông tin, thao tác chính và trạng thái của từng vai trò, đồng thời giữ nguyên luồng nghiệp vụ và quyền truy cập hiện tại. Nội dung giao diện dùng tiếng Việt. Chưa có chức năng thanh toán, livestream, chat, AI tutor, chứng chỉ PDF hay gamification.

## 2. Ngôn ngữ thị giác hiện tại

- Phong cách sáng, gọn, thiên về các panel trắng trên nền xám tím rất nhạt. Màu chính Indigo `#4F46E5`; chữ chính `#191731`; nền trang `#F7F7FC`; đường viền `#DEDDEC`; vùng nhấn tím nhạt `#EEEDFF`. Success, warning và danger có màu chữ/nền riêng. Khu vực portal hỗ trợ bảng màu tối theo thiết lập hệ điều hành.
- Font hệ thống (`system-ui`, `Segoe UI`, sans-serif). Khoảng cách theo bước 4 px, bội 8 px. Bo góc điều khiển khoảng 8 px, panel 16 px, section 20 px; bóng đổ panel nhẹ. Icon Lucide đi cùng nhãn chữ.
- Thành phần tái sử dụng: nút chính/phụ/cảnh báo, input/select/textarea có nhãn và lỗi, badge trạng thái, thẻ khóa học có ảnh hoặc ảnh thay thế, thanh tiến độ, bảng dữ liệu, phân trang, tab, accordion, dialog xác nhận, toast, skeleton, trạng thái trống và lỗi có nút thử lại.
- Trang chủ có hero lớn với ảnh học tập và nền trang trí CSS. Trang chi tiết học dùng dải nền tím nhạt. Sidebar Instructor và Admin có sắc nền riêng. Đồ họa trang trí tắt khi người dùng yêu cầu giảm chuyển động.

## 3. Khung trang và điều hướng

### Công khai

Header có logo LearnHub và các liên kết **Khóa học**, **Đăng nhập**, **Đăng ký học viên**, **Trở thành giảng viên**. Khi đã đăng nhập, menu chuyển thành **Khóa học**, **Tổng quan**, **Hồ sơ**. Ở trang chủ, nhóm điều hướng có nền indigo; trang khác dùng nền trung tính. Nội dung rộng tối đa khoảng 1152 px, canh giữa. Footer có tên nền tảng và đường tới danh mục khóa học.

### Tài khoản

Các trang đăng nhập/đăng ký/xác nhận email/khôi phục mật khẩu dùng khung công khai với biểu mẫu canh giữa, rộng tối đa khoảng 576 px; panel có viền nhấn màu chính ở mép trên. Header chỉ giữ đường tới Khóa học và Đăng nhập. Thông báo, lỗi trường và nút hành động nằm cùng luồng đọc từ trên xuống.

### Portal theo vai trò

- **Học viên:** topbar và thanh menu ngang từ 1024 px; màn hình nhỏ dùng nút Menu mở drawer. Mục: Tổng quan, Khóa học của tôi, Kết quả quiz, Danh mục khóa học, Hồ sơ.
- **Giảng viên:** sidebar cố định bên trái từ 1024 px, có CTA **Khóa học mới**. Mục: Tổng quan, Khóa học, Bài giảng, Bài kiểm tra, Học viên, Thống kê, Hồ sơ. Một số mục là bộ lọc/tab của trang hiện có, không phải màn hình độc lập.
- **Admin:** sidebar cố định bên trái từ 1024 px. Mục: Tổng quan, Người dùng, Giảng viên (bộ lọc danh sách người dùng), Khóa học chờ duyệt, Danh mục, Thống kê, Hồ sơ. Yêu cầu đăng ký quyền Admin được mở qua khu quản trị hiện có.
- Portal có topbar, breadcrumb, vùng nội dung rộng tối đa khoảng 1280 px; Admin rộng hơn để chứa bảng. Trên màn hình nhỏ, điều hướng nằm trong drawer. Bảng rộng cuộn ngang trong chính panel bảng.

## 4. Bản đồ màn hình cần thiết kế

### A. Công khai và tài khoản

1. **Trang chủ `/`:** hero gồm tiêu đề lớn, mô tả ngắn, hai CTA tới catalog/đăng ký và ảnh học tập. Dưới hero là lưới danh mục, mỗi ô có icon và mũi tên; tiếp theo là ba khóa mới nhất dưới dạng CourseCard. Cuối trang có CTA đăng ký cho khách hoặc lối về portal cho người đã đăng nhập. Các phần danh mục và khóa có skeleton, trạng thái rỗng và lỗi riêng.
2. **Catalog `/courses`:** tiêu đề và mô tả ngắn; một panel lọc gồm ô tìm theo tên, danh mục, trình độ, cách sắp xếp. Vùng kết quả cho biết số khóa, hiển thị thẻ theo lưới và phân trang. Bộ lọc giữ trong URL để chia sẻ. Khi không có kết quả, cho xóa bộ lọc; khi tải lỗi, cho thử lại. Chỉ hiển thị khóa đã xuất bản.
3. **Chi tiết khóa `/courses/:courseId`:** breadcrumb/đường quay lại, badge trình độ, tiêu đề lớn, tên giảng viên. Desktop chia hai cột: trái là giới thiệu và đề cương accordion theo chương/bài; phải là card ảnh bìa, giá **Miễn phí**, tổng thời lượng và CTA ghi danh/tiếp tục học thích hợp. Mobile xếp một cột. Bài học riêng tư không được lộ cho khách; khóa không tồn tại hiển thị 404.
4. **Đăng nhập `/login`:** panel có email, mật khẩu với nút hiện/ẩn, nút đăng nhập, đường quên mật khẩu khi cấu hình cho phép và đường chọn loại tài khoản. Lỗi nhập liệu nằm cạnh trường; lỗi xác thực có thông báo rõ; khi gửi, nút bị khóa và hiển thị trạng thái đang xử lý.
5. **Chọn đăng ký `/register`:** hai lựa chọn rõ ràng dẫn tới Học viên và Giảng viên, kèm đường quay lại Đăng nhập. **Đăng ký Học viên `/register/student`** có họ tên, Gmail, mật khẩu, xác nhận mật khẩu. **Đăng ký Giảng viên `/register/instructor`** có thêm các trường thông tin giảng viên tùy chọn theo form hiện tại. Không có tùy chọn tự đăng ký Admin. Sau đăng ký có màn kiểm tra email, xác nhận liên kết và trạng thái chờ duyệt tùy loại tài khoản.
6. **Khôi phục mật khẩu:** `/forgot-password` nhập email; sau gửi là thông báo kiểm tra email và khả năng gửi lại. `/auth/recovery` xác nhận liên kết; `/reset-password` nhập mật khẩu mới và xác nhận. Chỉ hiển thị các route này khi tính năng recovery được bật. Luồng xác nhận đăng ký qua `/auth/confirm` và `/auth/check-email` tách khỏi recovery.
7. **Trạng thái tài khoản:** trang chờ phê duyệt Instructor, tài khoản bị khóa và lỗi liên kết xác nhận có thông điệp + hành động kế tiếp cụ thể. Không vẽ chúng như màn dashboard có quyền truy cập đầy đủ.

### B. Học viên

1. **Tổng quan `/student/dashboard`:** vùng chào mừng với CTA tìm khóa/đi tới khóa của tôi; nhóm số liệu học tập; phần khóa gần đây có card, tiến độ và nút **Tiếp tục học**; phần kết quả quiz gần đây có badge đạt/chưa đạt. Nếu chưa ghi danh, hiển thị CTA khám phá khóa học.
2. **Khóa học của tôi `/student/my-courses`:** danh sách khóa đã ghi danh bằng card/panel, mỗi khóa có tiêu đề, trạng thái lưu trữ nếu có, tiến độ và lối tiếp tục học. Có phân trang và trạng thái trang rỗng.
3. **Bài học `/learn/:courseId/:lessonId`:** desktop rộng chia cột đề cương bên trái và nội dung bên phải; dưới 1280 px, đề cương chuyển vào drawer mở bằng nút. Banner đầu bài có tên, thời lượng, tiến độ khóa. Nội dung gồm video khi có, văn bản bài học, nút đánh dấu hoàn thành và điều hướng bài trước/bài sau. Đề cương accordion cho biết bài hiện tại và bài đã hoàn thành. Video riêng tư có trạng thái tải/lỗi; không lưu URL truy cập lâu dài trong UI.
4. **Làm quiz `/quiz/:quizId`:** banner tên quiz và ngưỡng đạt. Khối tiến độ hiển thị số câu đã trả lời, thanh progress, các nút nhảy câu. Mỗi lần xem một câu với các lựa chọn radio dạng ô lớn; nút câu trước/tiếp theo. Chỉ cho nộp khi đã trả lời đủ; dialog xác nhận trước khi gửi. Khi gửi lỗi, giữ nguyên lựa chọn và có đường gửi lại cùng lần nộp hoặc xem lịch sử.
5. **Kết quả `/student/results`:** lịch sử lượt nộp quiz có tên, điểm, đạt/chưa đạt, ngày và đường xem chi tiết kết quả; có phân trang và trạng thái chưa có kết quả. Kết quả được server chấm; giao diện trước khi nộp không hiển thị đáp án đúng.

### C. Giảng viên

1. **Tổng quan `/instructor/dashboard`:** tiêu đề và CTA tới danh sách/tạo khóa; các chỉ số khóa học, học viên và lượt làm quiz; danh sách khóa gần đây bằng bảng. Chế độ Thống kê dùng cùng route với `?view=stats`.
2. **Danh sách `/instructor/courses`:** bảng khóa của chính giảng viên, tìm kiếm, lọc trạng thái, sắp xếp, phân trang, CTA tạo khóa. Các trạng thái gồm bản nháp, chờ duyệt, đã xuất bản, bị từ chối, đã lưu trữ. Mục Bài giảng/Bài kiểm tra/Học viên trong menu dẫn tới ngữ cảnh công việc của danh sách, không tạo dữ liệu riêng.
3. **Tạo khóa `/instructor/courses/create`:** form tiêu đề, mô tả, danh mục, trình độ, URL ảnh bìa. Sau khi tạo chuyển tới editor. Lỗi trường hiển thị ngay tại form.
4. **Editor `/instructor/courses/:id/edit`:** đầu trang có tiêu đề khóa, badge trạng thái, lý do từ chối nếu có, nút xem học viên và nút **Gửi duyệt** khi đủ điều kiện. Ba tab **Thông tin chung**, **Nội dung**, **Quiz**; tab phản ánh trong URL. Tab Nội dung quản lý chương và bài, thứ tự, thời lượng, văn bản, video và phụ đề. Tab Quiz quản lý tiêu đề, ngưỡng đạt, câu hỏi, lựa chọn và đáp án. Form thêm/sửa hiện trong panel hoặc dialog, thao tác xóa cần xác nhận. Khóa chờ duyệt/đã xuất bản là chỉ đọc; lỗi lưu giữ nội dung đang nhập.
5. **Học viên của khóa `/instructor/courses/:id/students`:** tên khóa, bảng học viên đã ghi danh với thời gian, tiến độ; bảng kết quả quiz của khóa. Hai bảng có empty state riêng. Chỉ hiện dữ liệu thuộc khóa do giảng viên sở hữu.

### D. Admin

1. **Tổng quan `/admin/dashboard`:** tiêu đề, CTA mở hàng đợi duyệt và quản lý người dùng. Năm KPI: người dùng, khóa đã xuất bản, khóa chờ duyệt, lượt ghi danh, lượt nộp quiz. Bên dưới là biểu đồ số khóa theo trạng thái có mô tả chữ và trạng thái không có dữ liệu. Chế độ Thống kê dùng `?view=stats`.
2. **Người dùng `/admin/users`:** ô tìm theo tên, lọc vai trò, bảng người dùng với tên, email/vai trò/trạng thái tài khoản và thao tác được phép như khóa hoặc mở khóa. Mục Giảng viên mở cùng bảng với `?role=instructor`. Mọi thay đổi quyền hoặc trạng thái cần xác nhận; không hiển thị thao tác Admin không được phép.
3. **Yêu cầu quyền Admin `/admin/registration-requests`:** bảng yêu cầu chờ duyệt, thông tin người gửi và nút quyết định theo quyền. Trạng thái rỗng ghi rõ chưa có yêu cầu. Đây là quy trình dành cho Admin hiện hữu, không phải form đăng ký Admin công khai.
4. **Hàng đợi khóa `/admin/courses`:** bảng khóa theo trạng thái, mặc định ưu tiên chờ duyệt, có lọc và phân trang. Mỗi hàng mở trang xem xét riêng.
5. **Xem xét khóa `/admin/courses/:id`:** header tên khóa, badge trạng thái, thông tin giảng viên/vòng duyệt; phần preview mô tả, ảnh bìa, chương/bài và quiz. Khóa chờ duyệt có nút **Duyệt và xuất bản** (dialog xác nhận) và **Từ chối khóa học** (dialog nhập lý do bắt buộc). Khóa đã xuất bản có **Lưu trữ khóa học**. Nếu trạng thái server đã đổi, hiện lỗi xung đột và nút tải lại.
6. **Danh mục `/admin/categories`:** bảng danh mục và thao tác thêm/sửa/xóa. Form tên danh mục có validation; xóa cần xác nhận, lỗi trùng tên hoặc còn khóa tham chiếu phải dễ hiểu.

### E. Hồ sơ và trang hệ thống

1. **Hồ sơ `/:role/profile`:** tiêu đề hồ sơ, avatar và thông tin cơ bản, form sửa tên hiển thị và các trường riêng theo vai trò, khu bảo mật với email chỉ đọc và thao tác đổi mật khẩu theo cấu hình. Avatar có chọn/cắt/xóa và trạng thái tải, lỗi. Các nhóm thông tin chỉ hiển thị dữ liệu cá nhân được phép xem.
2. **403 / 404 / offline / lỗi cấu hình:** mỗi màn có tiêu đề rõ, lời giải thích ngắn và đường quay lại/thử lại phù hợp. Offline phải nói rằng đăng nhập, học riêng tư, nộp quiz và ghi tiến độ cần kết nối mạng. Thiếu cấu hình backend là lỗi rõ ràng, không thay bằng dữ liệu mẫu.

## 5. Quy tắc responsive và trạng thái

- Thiết kế tại 375, 768 và 1440 CSS px. Mobile một cột; tablet thường hai cột; catalog desktop ba cột. Từ 1024 px, Instructor/Admin có sidebar cố định và Student có menu ngang. Bộ lọc, hành động và heading được phép xuống dòng; chỉ bảng dữ liệu cuộn ngang có chủ đích.
- Mỗi màn lấy dữ liệu phải có ít nhất bốn trạng thái: đang tải, có dữ liệu, rỗng và lỗi/thử lại. Form có trạng thái chưa sửa, lỗi validation, đang gửi, thành công và lỗi server. Lệnh có ảnh hưởng dữ liệu dùng xác nhận khi cần.
- Dùng heading theo thứ bậc, nhãn cho mọi trường, focus rõ, thao tác bằng bàn phím, dialog giữ/trả focus. Không dựa vào màu để truyền đạt trạng thái. Tránh chuyển động khi `prefers-reduced-motion` được bật. Ngôn ngữ thông báo phải cụ thể, ngắn và bằng tiếng Việt.
- Bảo vệ các ranh giới quyền trong thiết kế: khách chỉ thấy metadata khóa đã xuất bản; Student chỉ thấy khóa đã ghi danh và kết quả của mình; Instructor chỉ sửa khóa sở hữu; Admin mới có thao tác kiểm duyệt/quản lý. Thiết kế lại không thêm form chọn vai trò Admin, đáp án đúng trước khi nộp hoặc hành động giả.

## 6. Yêu cầu đầu ra cho công cụ thiết kế mới

Hãy tạo một hệ thống giao diện mới cho LearnHub dựa trên các màn hình và luồng ở trên. Bắt đầu bằng 4 khung chính (Public, Auth, Student, Instructor/Admin), sau đó thiết kế các màn hình có nhiều tương tác nhất: Catalog, Chi tiết khóa, Bài học, Quiz, Editor Giảng viên và Duyệt khóa Admin. Mỗi màn có bản desktop/mobile và các trạng thái loading, empty, error, success phù hợp. Dùng dữ liệu minh họa hư cấu, giữ toàn bộ nhãn bằng tiếng Việt. Chỉ thay đổi cách trình bày và trải nghiệm thao tác; giữ nguyên điều kiện truy cập, nghiệp vụ và đường đi chính. Hãy trình bày token màu/chữ/khoảng cách, component dùng chung, sơ đồ điều hướng và quyết định responsive để có thể triển khai bằng React/Tailwind hiện tại.

## 7. Nguồn đối chiếu trong repo

- Route thực tế: `src/app/router/app-routes.tsx`.
- Token, layout, menu: `src/index.css`, `src/layouts/`.
- Trang và tương tác: `src/features/{courses,auth,lessons,instructor,admin,profile}/`.
- Đặc tả trước đây: `docs/UI_SPEC.md`, `docs/ROUTES.md`.
- Các yêu cầu nghiệp vụ: `docs/SRS.md`, `docs/PROJECT_PLAN.md`.

Lưu ý: bản brief này dựa trên đọc mã nguồn và tài liệu. Chưa chụp/so sánh ảnh màn hình thực tế trong phiên này; các chi tiết hiển thị cuối cùng có thể thay đổi theo dữ liệu, cấu hình Auth và kích thước viewport.
