# LearnHub · Đặc tả giao diện

## V2 U02 · Các khu vực LearnHub

- **Public và Auth.** Home vẫn có catalog và chi tiết khóa học. Điều hướng mời đăng ký học viên hoặc tìm hiểu khu vực giảng viên. Auth có khung riêng cho login, signup, callback và recovery khi được bật. `/register` chuyển đến `/register/student`, giữ đích nội bộ đã lưu. Trang giảng viên công khai giải thích trạng thái đăng ký, biểu mẫu vô hiệu hóa chỉ hiện ở dev. Notice kiểm tra email giữ người nhận và nhắc kiểm tra Thư rác. Trạng thái khóa tài khoản chỉ xem trước ở dev.
- **Student.** Điều hướng ngang từ 1024 px, drawer ở màn hình nhỏ hơn. Dashboard nhấn mạnh lời chào, thư viện học và khóa có thể học tiếp. Thẻ khóa dùng tiến độ do API trả. Đề cương dùng Accordion và giữ link bài, trạng thái hoàn thành, media và phụ đề đã có.
- **Instructor.** Sidebar có CTA khóa mới, điều hướng danh sách sở hữu theo công việc và thống kê. Bài giảng và Bài kiểm tra mở lần lượt `?tab=curriculum` và `?tab=quiz` của editor. Học viên mở danh sách theo khóa sở hữu. Tab, form, moderation status và xác nhận thao tác dùng primitive hiện có.
- **Admin.** Sidebar dành cho quản trị, bộ lọc Giảng viên dùng `/admin/users?role=instructor`, hàng duyệt mặc định chờ duyệt. KPI và bảng có bố cục gọn, dựa trên dữ liệu RPC hiện có. Hồ sơ dùng chung route theo vai trò đã xác minh.
- **Token và responsive.** Giữ indigo, font hệ thống tiếng Việt, kích thước control và focus outline. Tách token bề mặt chào mừng Student và sidebar Instructor/Admin. Admin ưu tiên bề mặt phẳng và chiều rộng bảng. Chuyển động trang trí chỉ ở Home và tắt theo reduced motion. Drawer giữ focus khi mở và trả focus khi đóng. Bảng rộng cuộn trong vùng riêng.

Các nguyên tắc áp dụng gồm tổ chức panel/Accordion của SuperHi, phân vùng editor của Canva, mật độ bảng của PlainAdmin, field wrapper của Ninja Forms và reduced motion của Linear. Thiết kế dùng tài sản và primitive của LearnHub. [Truy vết quy tắc nguồn](FE_SKILL_AUDIT.md#quy-tắc-nguồn--thiết-kế-learnhub--cách-kiểm-chứng)

Router chuyển focus đến vùng nội dung chính khi đường dẫn đổi giữa Public, Auth và portal. Thay đổi bộ lọc hoặc tab qua query string giữ focus tại điều khiển đang dùng.

## Hệ thống thiết kế và layout

- Chủ đạo Indigo `#4F46E5`, nền sáng trung tính, font sans-serif có ký tự tiếng Việt, spacing 4/8 px và màu semantic cho thành công, cảnh báo, lỗi. Dùng Lucide cùng nhãn văn bản hoặc accessible name. Badge trạng thái có chữ.
- PublicLayout có header, điều hướng, tìm khóa và footer. AccountLayout giữ link về dashboard. DashboardLayout có sidebar theo role, topbar, breadcrumb và nội dung. LearningLayout ưu tiên player/bài và outline; menu học tập hoạt động với phím Tab và Escape ở dạng drawer.
- Mobile 375 px dùng nội dung một cột, lọc/danh mục bài theo drawer và sidebar qua nút Menu. Tablet 768 px dùng lưới hai cột nơi phù hợp và sidebar thu gọn theo ngữ cảnh. Desktop 1440 px hiện sidebar cố định, catalog 3–4 cột và editor/preview rộng. Chỉ vùng bảng có chủ đích được cuộn ngang, có nhãn và thao tác truy cập được.
- Thành phần tái sử dụng gồm Button, Field, Select, Tabs, Accordion, Badge, Dialog, Toast, Skeleton, CourseCard, SearchInput, Pagination, EmptyState, ErrorState, ConfirmDialog, DataTable và Progress. Form dùng React Hook Form và Zod, hiển thị lỗi server cạnh field tương ứng.
- Trang giới thiệu gom điều hướng vào khung indigo với chữ trắng. Layout công khai và layout tài khoản dùng chung nền bốn hình CSS. Nền trong khu vực tài khoản dịu hơn để dễ đọc biểu mẫu, bảng và bài học. Các hình không nhận tương tác. Hiệu ứng chạy khi chuyển trang, dừng sau 4,8 giây và tắt theo thiết lập giảm chuyển động của thiết bị.

### Điều chỉnh theo bộ tham chiếu Fe_skill

- Trang chủ dùng tiêu đề lớn, ảnh học tập và nhóm nút rõ ràng trong một khung tím đậm. Danh mục trên trang chủ vẫn dẫn tới bộ lọc tương ứng. [Mẫu học tập SuperHi](https://github.com/Yiben633/Fe_skill/tree/main/ai/demos/superhi-learning-platform-ui)
- Danh mục gom bộ lọc trong một khung, hiển thị số kết quả từ API và ưu tiên tiêu đề trên thẻ. Trang chi tiết mở đề cương cạnh khung ghi danh trên desktop, xếp thành một cột trên mobile. [Mẫu thư viện Study4](https://github.com/Yiben633/Fe_skill/tree/main/ai/demos/study4-test-library)
- Đăng nhập và đăng ký giữ khung căn giữa, nhãn trên trường, lỗi theo trường và nút gửi cùng chiều rộng. [Mẫu biểu mẫu Ninja Forms](https://github.com/Yiben633/Fe_skill/tree/main/ai/demos/ninja-forms-field-layout-system)
- Khu vực tài khoản dùng sidebar sáng, đánh dấu mục đang mở, thẻ số liệu và bảng có header dễ quét. Trang học và quiz dùng cùng bề mặt indigo nhạt và bảng trắng. [Mẫu PlainAdmin](https://github.com/Yiben633/Fe_skill/tree/main/ai/demos/plainadmin-analytics-dashboard-ui)

## Phase 03 · Token và thành phần

- [Token CSS](../src/index.css) dùng font system sans hỗ trợ tiếng Việt, spacing 4 px và bội số 8 px, radius 8 px cho control, 12 px cho panel, 16 px cho section. Dùng `background` cho bề mặt, `canvas` cho nền, `border` cho khung và `input` cho viền control. Indigo `#4F46E5` dùng cho primary và ring. Các trạng thái success/warning/danger có cặp màu chữ và nền. `focus-ring` dùng outline 2 px có offset, animation trang trí có chế độ giảm chuyển động.
- **Layout.** [PublicLayout](../src/layouts/public-layout.tsx) có header, nav, skip link, vùng nội dung và footer. [DashboardLayout](../src/layouts/dashboard-layout.tsx) ghép [Sidebar](../src/layouts/sidebar.tsx), [Topbar](../src/layouts/topbar.tsx) và [Breadcrumb](../src/components/common/breadcrumb.tsx). Sidebar nhận menu từ caller. Drawer dùng portal và chuyển focus tới section tương ứng khi chọn mục trong preview.
- **Control và biểu mẫu.** [Button](../src/components/ui/button.tsx) có default, outline, ghost và destructive. [Field](../src/components/ui/field.tsx) nối label, hint và lỗi với [Input](../src/components/ui/input.tsx) hoặc [Select](../src/components/ui/select.tsx). Select dùng phần tử HTML native. [SearchInput](../src/components/common/search-input.tsx) có nhãn, nút xóa và trả focus về trường tìm kiếm.
- **Thành phần tương tác.** [Dialog](../src/components/ui/dialog.tsx) hỗ trợ hộp thoại giữa trang và drawer trái. [ConfirmDialog](../src/components/common/confirm-dialog.tsx) dùng alert dialog với focus mặc định tại Hủy. [Tabs](../src/components/ui/tabs.tsx), [Accordion](../src/components/ui/accordion.tsx) và [Toast](../src/components/ui/toast.tsx) dùng Radix để xử lý tương tác bàn phím, focus và thông báo.
- **Danh mục và trạng thái.** [CourseCard](../src/features/courses/components/course-card.tsx) hiển thị ảnh hoặc fallback, cấp độ, thời lượng, giảng viên và thẻ `progress` có nhãn. [Pagination](../src/components/common/pagination.tsx) hiển thị trang hiện tại, nút trước/sau và số trang ở màn hình đủ rộng. [DataTable<T>](../src/components/common/data-table.tsx) nhận cột có kiểu và khóa hàng, có caption, header và vùng cuộn focus được. [Badge](../src/components/ui/badge.tsx), [Skeleton](../src/components/ui/skeleton.tsx), [EmptyState và ErrorState](../src/components/common/feedback-state.tsx) dùng chung cho dữ liệu và phản hồi.

### Responsive của UI kit

- Tại 375 CSS px, thẻ và bộ lọc xếp một cột. Menu trong drawer. Vùng bảng rộng tối thiểu 544 px cuộn riêng.
- Tại 768 CSS px, lưới thẻ có hai cột và bộ lọc nằm cùng hàng. Drawer vẫn dùng dưới 1024 CSS px.
- Sidebar chuyển sang cột cố định từ 1024 CSS px. Tại 1440 CSS px, lưới thẻ có ba cột. Điểm chuyển lưới hiện tại là 640 và 1280 CSS px. Nhãn, tiêu đề và thông tin có thể xuống dòng ở mọi kích thước.

### Mở preview

Chạy `npm run dev` và mở `/dev/ui-kit` hoặc chọn “Bộ giao diện” ở footer. [Fixture](../src/features/dev-ui/fixtures.ts) là dữ liệu hư cấu. Bộ chọn vai trò thay đổi menu xem trước. Tab “Biểu mẫu” trình diễn validation, lưu cục bộ, toast và xác nhận đặt lại. Tab “Trạng thái” trình diễn loading, empty và error/retry. Route và fixture chỉ được nạp bởi dev server.

## Màn hình

Route đầy đủ và guard ở [ROUTES.md](ROUTES.md). Mỗi màn hình dùng mẫu trạng thái phía dưới.

- **Trang chủ, Catalog và Chi tiết khóa** · PUB-01/02. Trang chủ hiển thị ba khóa mới nhất và danh mục công khai. Catalog dùng thẻ 1/2/3 cột theo điểm ngắt, bộ lọc và phân trang có trạng thái URL. Khi đổi trang bằng bàn phím, focus đến tiêu đề kết quả. Chi tiết có đề cương accordion, tổng thời lượng và CTA phù hợp vai trò. Ảnh thiếu hoặc tải lỗi chuyển sang biểu tượng sách. Khóa ngoài phạm vi hiển thị 404, catalog trống có “Xóa bộ lọc” khi đang lọc.
- **Đăng ký, Đăng nhập, Callback và Hồ sơ** · AUTH-01/02. Label email/mật khẩu có autocomplete thích hợp, toggle mật khẩu có nhãn, tên hiển thị và thông báo xác nhận email. Profile chỉ có trường tên chỉnh được, giữ input khi lỗi mạng, hiện “Đã lưu hồ sơ” sau phản hồi.
- **Dashboard Student và Khóa của tôi** · STU-01. Số khóa, tiến độ, kết quả gần đây và tiếp tục học. Chưa ghi danh hiển thị “Khám phá khóa học”. Khóa archived có nhãn “Đã lưu trữ” và link học còn hiệu lực.
- **Bài học** · STU-02. Tiêu đề, player có phụ đề khi cần, nội dung đọc, bài trước/sau, outline và nút “Đánh dấu hoàn thành”. Số bài và tiến độ đọc được ngoài thanh màu. Tải lại URL video khi hết hạn, giữ nội dung văn bản hỗ trợ.
- **Quiz và Kết quả** · STU-03. Radio group có legend, số câu đã trả lời, danh sách câu để đi tới, trạng thái chưa đủ câu và dialog xác nhận nộp. Nếu mất kết nối sau khi gửi, cho thử lại cùng ID và nguyên tập lựa chọn hoặc mở lịch sử để kiểm tra kết quả. Kết quả hiển thị điểm, ngưỡng, đạt/chưa đạt và thời gian. Khi rỗng có đường về Khóa của tôi.
- **Dashboard/Danh sách Instructor và Tạo khóa** · INS-01. Thống kê theo trạng thái, tìm và lọc danh sách, nút “Tạo khóa học”, xác nhận xóa khi đủ điều kiện. Tạo thành công chuyển focus tới tiêu đề editor.
- **Editor Instructor** · INS-01–03. Tab “Thông tin”, “Nội dung”, “Quiz”. Bài học và câu hỏi có nút di chuyển với accessible name. Hiển thị lỗi gửi duyệt có liên kết về mục cần sửa. Pending/published/archived chỉ đọc, rejected hiện lý do. Lỗi lưu giữ nội dung đang nhập.
- **Học viên của khóa Instructor** · INS-04. Bảng tên hiển thị, thời gian ghi danh, tiến độ, kết quả theo quiz. Trống báo “Chưa có học viên” hoặc “Chưa có kết quả”.
- **Dashboard và Người dùng Admin** · ADM-01/04. Số liệu thật kèm tóm tắt văn bản cho biểu đồ. Danh sách có tìm theo tên, lọc role, dialog đổi vai trò nêu rõ quyền thay đổi và xác nhận sau khi lưu.
- **Kiểm duyệt Admin** · ADM-02. Hàng đợi theo trạng thái, preview đọc nội dung và trạng thái hợp lệ của quiz, hiển thị vòng hiện tại, xác nhận duyệt và nhập lý do khi từ chối. Sau xung đột, tải quyết định hiện hành và diễn giải lỗi. Lưu trữ có xác nhận riêng.
- **Danh mục Admin** · ADM-03. Danh sách và form tên, xác nhận xóa, thông báo trùng tên hoặc đang có khóa tham chiếu.
- **403, 404, offline và lỗi cấu hình** · Trang có hướng quay lại phù hợp hoặc nút thử lại. Trang offline mô tả thao tác cần kết nối. Thông báo cấu hình dùng tiếng Việt và bỏ thông tin nhạy cảm.

## Trạng thái và keyboard

- **Loading.** Skeleton giữ bố cục, vùng cập nhật dùng `aria-busy`. Khóa thao tác gửi đang chờ và giữ focus. Chờ xác định quyền trước khi mở màn riêng.
- **Empty.** Giữ tiêu đề và lọc có thể sửa, dùng thông báo cụ thể theo màn hình. Dùng “Chưa có dữ liệu” khi số liệu chưa có mẫu, hiển thị 0 khi API xác nhận giá trị 0.
- **Error.** Lỗi field được liên kết với input; lỗi từ server có hành động phù hợp như thử lại, đăng nhập, tải lại vòng duyệt hoặc đổi bộ lọc. Focus tới tóm tắt/field lỗi khi gửi form.
- **Success.** Đồng bộ dữ liệu trước khi hiển thị kết quả thật, dùng toast hoặc live region cho ghi danh, hoàn thành, lưu và kiểm duyệt. Trang chi tiết quiz cung cấp kết quả thường trực qua lịch sử kết quả.
- **Forbidden.** Route sai vai trò hiển thị 403. Tài nguyên ngoài scope hiển thị 404 và xóa dữ liệu từng hiển thị khi quyền thay đổi.
- **Accessibility.** Skip link, thứ tự heading và focus hợp lý, nhãn được liên kết, thiết kế contrast AA, tôn trọng reduced motion. Dialog giữ focus trong lúc mở, Escape đóng khi an toàn, trả focus về nút gọi hoặc mục tiếp theo nếu mục cũ bị xóa. Header hoặc thanh cố định không che hoàn toàn phần tử đang có focus. Bố cục ở 320 CSS px tương đương không mất nội dung hay chức năng. Chỉ phần cần trình bày hai chiều như bảng dữ liệu có thể cuộn ngang riêng. Bảng có caption và header, biểu đồ có bản tóm tắt đọc được. [WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [W3C Understanding Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow)
