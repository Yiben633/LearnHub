# LearnHub / Learn365 — V5.1.4: Nâng cấp nội dung bài học

> Prompt Vibe Coding để gắn vào bản cập nhật tiếp theo. Số phiên bản là đề xuất, không phải phiên bản đã triển khai. Giữ nguyên các sửa lỗi xác thực OTP và giao diện V5 đã thực hiện.

## 1. Mục tiêu

Nâng cấp chức năng tạo, chỉnh sửa và xem bài học cho phép giảng viên kết hợp nội dung văn bản, video lưu trữ riêng, video YouTube, tài liệu trực tuyến, tệp đính kèm và phụ đề. Học viên có thể học bằng các nguồn tài nguyên phù hợp mà không bắt buộc tải video lên Supabase.

## 2. Prompt triển khai

Hãy đọc cấu trúc repository, schema, migration, chính sách RLS, các component và luồng tạo/xem bài học hiện tại trước khi sửa. Tái sử dụng kiến trúc React/TypeScript và hệ thống giao diện đã có. Không xóa dữ liệu cũ, không đổi luồng OTP 8 chữ số, phân quyền, điều hướng đa vai trò hoặc thiết lập bảo mật hiện có.

### 2.1. Biểu mẫu giảng viên

Cập nhật biểu mẫu tạo và chỉnh sửa bài học bằng tiếng Việt với các trường:

| Trường             | Quy tắc                                                                                                                       |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| Tiêu đề bài học    | Bắt buộc, không cho phép chuỗi rỗng                                                                                           |
| Thời lượng (giây)  | Số nguyên không âm; giữ tương thích dữ liệu hiện tại; có gợi ý số phút                                                        |
| Văn bản bài học    | Nội dung lý thuyết; hỗ trợ xuống dòng, danh sách, liên kết                                                                    |
| Video riêng        | Không bắt buộc; chọn/tải tệp nếu có chức năng upload; lưu đường dẫn đối tượng trong bucket lesson-media, không lưu URL ký tạm |
| Video YouTube      | Không bắt buộc; nhận URL YouTube hợp lệ, chuẩn hóa video ID để nhúng                                                          |
| Tài liệu tham khảo | Không bắt buộc; cho phép thêm nhiều tài liệu gồm tiêu đề và URL HTTPS                                                         |
| Tệp đính kèm       | Không bắt buộc; PDF, PPTX, DOCX; có tên hiển thị, trạng thái tải và nút xóa                                                   |
| Đường dẫn phụ đề   | Không bắt buộc; tệp VTT dành cho video riêng nếu có                                                                           |

Cho phép bài học chỉ có văn bản hoặc tài liệu tham khảo, chỉ có video, hoặc kết hợp nhiều tài nguyên. Không bắt buộc giảng viên phải cung cấp video. Nên yêu cầu ít nhất một loại nội dung học tập khi xuất bản (bản nháp có thể chưa đủ nếu hệ thống hỗ trợ). Giữ trạng thái nhập khi API lỗi, tránh gửi nhiều lần, báo lỗi rõ theo trường và hiển thị kết quả lưu.

Bố trí các nhóm Nội dung bài học, Video, Tài liệu học tập. Giữ dark/light theme, màu tím indigo, responsive và các component hiện có. Không để các trường nhập tràn chiều rộng trên màn hình nhỏ.

### 2.2. Xem bài học của học viên

- Hiển thị tiêu đề, thời lượng, nội dung văn bản có định dạng dễ đọc.
- Hiển thị video riêng bằng trình phát khi có đối tượng và quyền truy cập.
- Hiển thị video YouTube bằng trình phát nhúng được kiểm soát; nếu video không cho nhúng, cung cấp nút mở YouTube.
- Hiển thị các tài liệu tham khảo dưới dạng liên kết có tên, có thể mở tab mới.
- Hiển thị danh sách tệp đính kèm và cho phép xem/tải theo quyền hiện hành.
- Chỉ hiển thị phần tương ứng khi có dữ liệu. Bài học không có video vẫn sử dụng bình thường, không hiển thị trình phát lỗi hoặc khoảng trống lớn.
- Phụ đề VTT gắn vào video riêng phù hợp; không tự giả định URL phụ đề có thể dùng trong YouTube.
- Giữ luồng đánh dấu hoàn thành, tiến độ, điều hướng giữa bài học và chức năng kiểm tra hiện tại. Không tự đánh dấu hoàn thành chỉ vì mở liên kết bên ngoài.

### 2.3. Dữ liệu và bảo mật

- Đối chiếu tên bảng/cột hiện hữu trước khi tạo migration. Ưu tiên thay đổi bổ sung, tương thích ngược; không tự đổi tên hoặc xóa cột hiện có.
- Lưu metadata video YouTube, liên kết tham khảo và tệp đính kèm theo mô hình dữ liệu phù hợp với repository. Có thể dùng bảng tài nguyên liên quan bài học hoặc cấu trúc dữ liệu hiện có; không tạo bảng trùng chức năng.
- Giữ đường dẫn video và phụ đề cũ; không biến URL trang tài liệu thành đường dẫn video.
- Kiểm tra URL HTTPS, giới hạn định dạng URL YouTube được hỗ trợ; không cho phép javascript:, data: hoặc iframe tùy ý. Nếu hiển thị Markdown/HTML, dùng renderer an toàn, không thực thi script do người dùng nhập.
- Nếu triển khai upload, kiểm tra loại tệp, kích thước và quyền ở phía máy chủ/Storage; dùng tên đối tượng không trùng. Giữ bucket riêng tư và cấp URL ký hết hạn theo quyền truy cập hiện có. Không đưa service-role key vào frontend.
- Giảng viên chỉ được sửa khóa học/bài học thuộc phạm vi quản lý; học viên chỉ truy cập bài học/tệp được phép; kiểm tra chính sách RLS ở backend và quyền Storage, không chỉ ẩn nút frontend.
- Không tự cấp quyền quản trị viên, không làm yếu chính sách truy cập hiện tại.
- Nếu thêm tài nguyên ngoài, không tự tải hoặc sao chép video của bên thứ ba; tuân thủ quyền sử dụng và chính sách nhúng.

### 2.4. Kiểm thử nghiệm thu

- Tạo bài học chỉ có văn bản và liên kết tài liệu, không video.
- Tạo bài học chứa video riêng và kiểm tra quyền đọc.
- Tạo bài học có video YouTube hợp lệ; xử lý video lỗi hoặc không cho nhúng.
- Thêm/sửa/xóa nhiều liên kết tham khảo và tệp đính kèm; kiểm tra dữ liệu sau khi tải lại trang.
- Từ chối đường dẫn nguy hiểm, video sai loại, tệp sai định dạng.
- Kiểm tra giảng viên không sửa bài học của người khác, học viên không truy cập bài chưa được phép.
- Kiểm tra dữ liệu bài học cũ và luồng tiến độ không bị ảnh hưởng.
- Kiểm tra desktop, tablet, mobile và hai chế độ sáng/tối.
- Chạy lint, TypeScript typecheck, test và build theo script của repository. Báo cáo file thay đổi, migration, kết quả kiểm thử thực tế và phần còn cần xác minh.

## 3. Dữ liệu khóa học mẫu để demo

Không tự động ghi đè dữ liệu hoặc xuất bản khóa học trên hệ thống thật. Có thể nhập thủ công hoặc tạo seed tùy chọn cho môi trường phát triển.

- **Tên khóa học:** Lập trình React và TypeScript cơ bản
- **Danh mục:** Công nghệ thông tin — Lập trình Front-end
- **Mức độ:** Cơ bản
- **Mô tả:** Học viên làm quen với React, JSX, Component, Props, State, Hooks và TypeScript thông qua bài học lý thuyết và thực hành xây dựng ứng dụng web.
- **Yêu cầu đầu vào:** Kiến thức cơ bản về HTML, CSS, JavaScript.
- **Chương trình dự kiến:** 5 chương, 15 bài học.

### Chương 1. Tổng quan về React

| Tiêu đề                              | Tài liệu tham khảo                              |
| ------------------------------------ | ----------------------------------------------- |
| Bài 1. Giới thiệu React              | https://react.dev/learn                         |
| Bài 2. Cài đặt môi trường phát triển | https://vite.dev/guide/                         |
| Bài 3. Làm quen với JSX              | https://react.dev/learn/writing-markup-with-jsx |

### Chương 2. Component và Props

| Tiêu đề                           | Tài liệu tham khảo                                   |
| --------------------------------- | ---------------------------------------------------- |
| Bài 4. Xây dựng Component         | https://react.dev/learn/your-first-component         |
| Bài 5. Truyền dữ liệu bằng Props  | https://react.dev/learn/passing-props-to-a-component |
| Bài 6. Hiển thị danh sách dữ liệu | https://react.dev/learn/rendering-lists              |

### Chương 3. State và React Hooks

| Tiêu đề                                | Tài liệu tham khảo                                 |
| -------------------------------------- | -------------------------------------------------- |
| Bài 7. Quản lý trạng thái với useState | https://react.dev/learn/state-a-components-memory  |
| Bài 8. Xử lý sự kiện trong React       | https://react.dev/learn/responding-to-events       |
| Bài 9. Tìm hiểu useEffect              | https://react.dev/learn/synchronizing-with-effects |

### Chương 4. TypeScript trong React

| Tiêu đề                             | Tài liệu tham khảo                                                 |
| ----------------------------------- | ------------------------------------------------------------------ |
| Bài 10. Các kiểu dữ liệu TypeScript | https://www.typescriptlang.org/docs/handbook/2/everyday-types.html |
| Bài 11. Interface và Type           | https://www.typescriptlang.org/docs/handbook/2/objects.html        |
| Bài 12. Kết hợp React và TypeScript | https://react.dev/learn/typescript                                 |

### Chương 5. Thực hành xây dựng ứng dụng

| Tiêu đề                                     | Tài liệu tham khảo                                   |
| ------------------------------------------- | ---------------------------------------------------- |
| Bài 13. Xây dựng biểu mẫu nhập liệu         | https://react.dev/learn/reacting-to-input-with-state |
| Bài 14. Hiển thị giao diện theo điều kiện   | https://react.dev/learn/conditional-rendering        |
| Bài 15. Xây dựng ứng dụng quản lý công việc | https://react.dev/learn                              |

## 4. Nội dung nhập mẫu cho Bài 1

- **Tiêu đề:** Bài 1. Giới thiệu React
- **Thời lượng:** 600 giây (10 phút đọc và thực hành dự kiến).
- **Video riêng:** Để trống.
- **Video YouTube:** Để trống khi chưa chọn video phù hợp.
- **Phụ đề:** Để trống.
- **Tài liệu tham khảo:** Giới thiệu React — https://react.dev/learn
- **Tệp đính kèm:** Để trống.

### Văn bản bài học

**1. React là gì?**

React là thư viện JavaScript mã nguồn mở được phát triển bởi Meta, sử dụng để xây dựng giao diện người dùng cho các ứng dụng web.

**2. Đặc điểm của React**

- Xây dựng giao diện dựa trên Component.
- Cho phép tái sử dụng các thành phần giao diện.
- Hỗ trợ cú pháp JSX.
- Quản lý và cập nhật trạng thái giao diện.
- Có thể kết hợp với TypeScript.

**3. Ứng dụng của React**

- Website thương mại điện tử.
- Hệ thống quản lý học tập trực tuyến.
- Trang quản trị và Dashboard.
- Mạng xã hội.
- Ứng dụng web tương tác.

**4. Yêu cầu thực hành**

- Tìm hiểu cấu trúc của một ứng dụng React.
- Phân biệt React với JavaScript thông thường.
- Tìm hiểu khái niệm Component và JSX.

**5. Tài liệu học tập**

https://react.dev/learn

> Với biểu mẫu cũ chưa có trường tài liệu tham khảo, để liên kết trong văn bản bài học và bỏ trống video riêng. Sau khi nâng cấp, đặt liên kết trong trường tài liệu tham khảo, không đặt vào đường dẫn video.

## 5. Bài tập cuối khóa

Xây dựng ứng dụng Todo List bằng React và TypeScript. Hỗ trợ thêm, sửa, xóa công việc, đánh dấu hoàn thành, tìm kiếm/lọc và giao diện responsive. Nộp đường dẫn GitHub hoặc tệp ZIP.

## 6. Phạm vi và tình trạng

Đây là đặc tả nâng cấp và nội dung mẫu, chưa chỉnh sửa source code, migration, Supabase Storage hoặc bản triển khai thực tế. Tên schema, giới hạn tệp, quyền truy cập và các quyết định triển khai phải được đối chiếu với repo hiện hành trước khi thay đổi.
