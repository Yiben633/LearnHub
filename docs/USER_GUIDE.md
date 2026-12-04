# LearnHub · Hướng dẫn sử dụng

Dùng tài khoản hư cấu trên stack thử nghiệm hoặc chọn trang đăng ký Học viên hay Giảng viên tương ứng. Admin dùng tài khoản do người vận hành bootstrap. Các màn hình yêu cầu phiên đăng nhập chuyển khách về Login. Trang 403 báo vai trò hiện tại thiếu quyền. Trang 404 xuất hiện khi đường dẫn không tồn tại hoặc bản ghi nằm ngoài phạm vi được phép. [Thiết lập local](../README.md#supabase-local-và-dữ-liệu-demo)

## Student · Học và xem kết quả

1. Đăng ký tại `/register`. Nếu có yêu cầu xác nhận email, mở liên kết bằng trình duyệt đã đăng ký rồi đăng nhập tại `/login`. Với demo local có thể đăng nhập bằng tài khoản Student đã được seed.
2. Mở **Khóa học**, tìm theo tiêu đề, lọc danh mục/cấp độ hoặc đổi thứ tự. Có thể sao chép URL để mở lại cùng bộ lọc. Trên trang chi tiết, chọn **Ghi danh miễn phí**, sau đó chọn **Tiếp tục học**. Trang tổng quan và **Khóa học của tôi** gom các khóa bạn đã ghi danh.
3. Chọn bài trong đề cương. Trên màn hình hẹp, mở đề cương bằng nút trên trang học. Đọc bài hoặc dùng trình phát video nếu bài có nguồn. Khi nguồn hết hạn, dùng thao tác tải nguồn mới. Bấm nút hoàn thành sau khi học xong. Tải lại trang để thấy tiến độ đã lưu.
4. Mở quiz nếu khóa có bài kiểm tra, chọn một phương án mỗi câu và kiểm tra đã trả lời đủ. Xác nhận nộp. Mở **Kết quả học tập** để xem điểm, đạt/chưa đạt và thời gian. Khi mạng gián đoạn trong lúc nộp, dùng nút thử lại trên form đang mở. Nếu đã rời form, xem lịch sử trước khi bắt đầu lượt mới.
5. Vào **Hồ sơ** để sửa tên hiển thị. Đăng xuất khi dùng máy chung.

Khóa archived rời danh mục công khai. Student đã ghi danh vẫn mở khóa đó từ portal cá nhân. Khi ngoại tuyến, LearnHub đưa ra hướng dẫn kết nối lại. Bài học riêng và thao tác ghi cần kết nối.

## Instructor · Soạn khóa và gửi duyệt

1. Mở **Khóa học** trong khu vực giảng viên, tạo khóa với tiêu đề, mô tả, danh mục và cấp độ. Có thể lọc trạng thái để tìm lại khóa sở hữu.
2. Trong editor, dùng tab nội dung để tạo mục và ít nhất một bài có văn bản hoặc nguồn video được phép. Dùng nút lên/xuống để xếp thứ tự. Với video thực, dùng đường dẫn riêng do quy trình vận hành Storage cấp cùng phụ đề khi cần. Một bài văn bản đủ để chạy demo.
3. Ở tab Quiz, tạo bộ câu hỏi nếu khóa cần đánh giá. Mỗi câu có 2–6 lựa chọn với đúng một đáp án. Đặt ngưỡng đạt từ 0–100. Lưu nội dung từng phần trước khi gửi.
4. Chọn gửi duyệt và xác nhận. Khi trạng thái là chờ duyệt, editor hiển thị chỉ đọc. Nếu bị từ chối, xem lý do, chỉnh nội dung rồi gửi lại theo vòng mới. Khóa đã xuất bản giữ nội dung đã duyệt. Khi cần phiên bản mới, tạo bản nháp riêng để duyệt lại.
5. Mở danh sách học viên từ khóa sở hữu để xem người ghi danh và kết quả được cấp quyền. Xóa bản nháp chỉ khi đáp ứng điều kiện về trạng thái và lịch sử.

## Admin · Kiểm duyệt và quản trị

1. Mở `/admin/courses`, lọc **Chờ duyệt** và chọn khóa. Đọc thông tin, xem đề cương và preview phù hợp. Duyệt để công khai hoặc từ chối kèm lý do cụ thể. Nếu vòng duyệt đã thay đổi, tải lại trước khi ra quyết định.
2. Trong **Người dùng**, tìm theo tên hoặc lọc vai trò. Mục **Giảng viên** mở danh sách đã lọc. Chọn **Khóa tài khoản** hoặc **Mở khóa tài khoản**, rồi xác nhận. Tài khoản mở khóa trở lại với vai trò ban đầu. Admin dùng quy trình bootstrap của môi trường.
3. Vào `/admin/categories` để tạo, sửa hoặc xóa danh mục chưa được khóa nào tham chiếu. Hệ thống báo khi tên trùng hoặc danh mục đang được dùng.
4. Xem số liệu thực tại `/admin/dashboard`. Dùng hành động lưu trữ trên khóa đã xuất bản khi cần ngừng hiển thị công khai và ghi danh mới.

[Định tuyến và quyền](ROUTES.md) · [Kịch bản demo](DEMO_SCRIPT.md) · [Đặc tả nghiệp vụ](SRS.md)
